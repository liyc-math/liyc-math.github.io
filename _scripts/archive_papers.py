"""Publish new paper records from a push, never replace an existing release.
No private data, separate repository commits, or external services are used.
"""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

RECORD = re.compile(r"papers/([a-z0-9]+(?:-[a-z0-9]+)*)/v([1-9][0-9]{0,3})/record\.md\Z")
PAPER_FILE = re.compile(r"papers/[a-z0-9]+(?:-[a-z0-9]+)*/v[1-9][0-9]{0,3}/(?:record\.md|paper\.pdf|paper\.tex)\Z")
SHA = re.compile(r"[0-9a-f]{40}\Z")
REPO = "liyc-math/liyc-math.github.io"


def capture(*args):
    return subprocess.check_output(args)


def git_diff(before, after, diff_filter):
    return capture("git", "diff", "--no-renames", "--name-only", "-z", f"--diff-filter={diff_filter}", before, after, "--", "papers/").decode().split("\0")


def plan(before, after):
    if not SHA.fullmatch(before) or not SHA.fullmatch(after) or before == "0" * 40:
        raise ValueError("Expected a normal push with two existing Git commit IDs.")
    if capture("git", "rev-parse", "HEAD").decode().strip() != after:
        raise ValueError("Checked-out commit differs from the push commit.")
    if subprocess.run(["git", "merge-base", "--is-ancestor", before, after]).returncode != 0:
        raise ValueError("Non-fast-forward push: refusing to create evidence automatically.")
    added = sorted(path for path in git_diff(before, after, "A") if RECORD.fullmatch(path))
    new_dirs = {str(Path(p).parent) for p in added}
    changed = [p for p in git_diff(before, after, "MDT") if PAPER_FILE.fullmatch(p)]
    late = [p for p in git_diff(before, after, "A") if PAPER_FILE.fullmatch(p) and str(Path(p).parent) not in new_dirs]
    return added, sorted(set(changed + late))


def sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def prepare(record, after, destination):
    match = RECORD.fullmatch(record)
    if match is None:
        raise ValueError("Unexpected record path")
    slug, version = match.groups()
    source = Path(record).parent
    files = [source / "record.md"]
    for name in ("paper.pdf", "paper.tex"):
        p = source / name
        if p.exists() or p.is_symlink():
            files.append(p)
    for p in files:
        if not p.is_file() or p.is_symlink() or p.stat().st_size == 0:
            raise ValueError(f"Not a nonempty regular file: {p}")
        # Hash the exact Git blob checked out for this release. Ensure a clean file.
        expected = capture("git", "rev-parse", f"{after}:{p.as_posix()}").decode().strip()
        actual = capture("git", "hash-object", "--no-filters", str(p)).decode().strip()
        if expected != actual:
            raise ValueError(f"Working file differs from committed bytes: {p}")
    manifest = destination / "SHA256SUMS.txt"
    manifest.write_text("".join(f"{sha256(p)}  {p.name}\n" for p in files), encoding="ascii")
    tag = f"paper-{slug}-v{version}"
    notes = destination / "release-notes.md"
    notes.write_text(
        f"Archive record: `{record}`\n\n"
        f"Source commit: https://github.com/{REPO}/commit/{after}\n\n"
        "The attached SHA256SUMS.txt records the exact committed files. "
        "The GitHub Release publication time records this archive release, "
        "not necessarily the first public disclosure or authorship. "
        "No previously published release is overwritten by this workflow.\n",
        encoding="utf-8",
    )
    return tag, files + [manifest], notes


def release(record, after):
    with tempfile.TemporaryDirectory() as tmp:
        tag, assets, notes = prepare(record, after, Path(tmp))
        # Fail closed when a conflicting tag already exists. Never move tags.
        existing = subprocess.run(["gh", "release", "view", tag, "--repo", REPO,
                                   "--json", "isDraft,url"], text=True, capture_output=True)
        if existing.returncode == 0:
            info = json.loads(existing.stdout)
            if info["isDraft"]:
                raise RuntimeError(f"Existing draft {tag}; inspect it before retrying.")
            print(f"Release already exists; unchanged: {info['url']}")
            return
        remote = capture("git", "ls-remote", "--tags", "origin", f"refs/tags/{tag}").strip()
        if remote:
            raise RuntimeError(f"Tag {tag} already exists; refusing to reuse it.")
        # gh creates a draft, uploads all assets and publishes it. Repository
        # release immutability must be enabled separately before publication.
        subprocess.run(["gh", "release", "create", tag, *map(str, assets), "--repo", REPO,
                        "--target", after, "--title", f"{tag[6:]}", "--notes-file", str(notes),
                        "--latest=false"], check=True)


def main():
    if os.environ.get("GITHUB_REPOSITORY") != REPO:
        raise RuntimeError("Wrong repository; no releases created.")
    before, after = sys.argv[1:]
    added, changed = plan(before, after)
    # Restore the original archive tree after the layout change in 2b87f15.
    # Only a direct successor of that commit can qualify. Check every path,
    # object and mode against the entire pre-change papers tree. This cannot
    # accept a different archive, add a paper, or create or replace a Release.
    if (before == "2b87f150530a66fc8cc26b60fa12612965b8acbf"
            and not added and len(changed) == 1
            and capture("git", "rev-parse", f"{after}^") == (before + "\n").encode()
            and capture("git", "rev-parse", f"{after}:papers") ==
            capture("git", "rev-parse", "1dcad78ba30a1fef9c72030ee4526f20a9701e59:papers")):
        print("Restored papers/ exactly as in 1dcad78. No release operations.")
        return 0
    if changed:
        print("::error::Existing paper-version files changed, removed, or added separately. Create a new version instead: " + ", ".join(changed))
        print("This workflow cannot undo a push; existing Releases remain untouched.")
        return 1
    for record in added:
        release(record, after)
    print(f"Processed {len(added)} newly added record(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
