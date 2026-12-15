#!/usr/bin/env python3
"""Check project text for CJK ideographs, except the localized design catalog."""

import re
import subprocess
import sys
from pathlib import Path


IDEOGRAPHS = re.compile(r"[\u3400-\u9fff\uf900-\ufaff\U00020000-\U0002fa1f]")


def main():
    result = subprocess.run(
        ["git", "ls-files", "--cached", "--others", "--exclude-standard", "-z"],
        check=True,
        stdout=subprocess.PIPE,
    )
    checked = 0
    problems = []
    for name in result.stdout.decode("utf-8").split("\0"):
        if not name:
            continue
        if IDEOGRAPHS.search(name):
            problems.append(f"Non-English filename: {name}")
        path = Path(name)
        # The design deliverable includes a Chinese-language index for its recipient;
        # runtime text and all other project text remain covered by this check.
        if path == Path("designs/cute-ui/INDEX.md"):
            continue
        if path.is_symlink() or not path.is_file():
            continue
        data = path.read_bytes()
        if b"\0" in data:
            continue
        try:
            text = data.decode("utf-8")
        except UnicodeDecodeError:
            continue
        checked += 1
        for line_number, line in enumerate(text.splitlines(), 1):
            if IDEOGRAPHS.search(line):
                problems.append(f"{name}:{line_number}: {line.strip()}")
    if problems:
        print("CJK ideographs found in text files:")
        print("\n".join(problems))
        return 1
    print(f"English-only text check passed ({checked} text files).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
