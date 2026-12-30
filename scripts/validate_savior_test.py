#!/usr/bin/env python3
"""Check one BKV Savior Test book against the numbered KJV corpus and Jekyll index.

This is a structural and quotation checker, not a theological or natural-reading verdict.
"""
import argparse
import re
from pathlib import Path

def norm(text):
    return " ".join(text.replace("’", "'").split())

def scalar(text, key):
    m = re.search(r"^" + re.escape(key) + r":\s*(.*?)\s*$", text, re.M)
    return m.group(1).strip('"\'') if m else None

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", default=".")
    parser.add_argument("--book", required=True)
    parser.add_argument("--prefix", required=True)
    parser.add_argument("--chapters", required=True, type=int)
    parser.add_argument("--kjv", required=True, help="Directory containing numbered KJV Markdown books")
    args = parser.parse_args()
    root = Path(args.root)
    bible = {}
    for file in Path(args.kjv).glob("[0-9][0-9]_*.md"):
        text = file.read_text(encoding="utf-8")
        header = re.search(r"^# (.+)$", text, re.M)
        if not header:
            continue
        book = header.group(1).strip()
        chapter = None
        for line in text.splitlines():
            match = re.fullmatch(r"## Chapter (\d+)\s*", line)
            if match:
                chapter = int(match[1])
            match = re.match(r"^\*\*(\d+)\*\* (.+)$", line)
            if match and chapter is not None:
                bible[(book, chapter, int(match[1]))] = norm(match[2])
    if not bible:
        raise SystemExit("No verses found in numbered KJV corpus")
    canon = max((c for b,c,v in bible if b == args.book), default=0)
    if canon != args.chapters:
        raise SystemExit(f"Corpus gives {canon} chapters for {args.book}, expected {args.chapters}")
    index = (root / "_data/chapters.yaml").read_text(encoding="utf-8")
    # Major books and books nested under the Minor Prophets use different indentation.
    match = re.search(r"(?ms)^( {4}| {6})- title: " + re.escape(args.book) + r"[ \t]*\n(.*?)(?=^ {0,6}- (?:title|section):|\Z)", index)
    if not match:
        raise SystemExit("Book not found in chapters.yaml")
    entries = {}
    chapter_indent = match[1] + "  "
    field_indent = chapter_indent + "  "
    entry_pattern = r"(?m)^" + chapter_indent + r"- chapter: (\d+)\s*\n" + field_indent + r"bkv_title: (.+)\n" + field_indent + r"url: (/.+?/)"
    for m in re.finditer(entry_pattern, match[2]):
        n = int(m[1])
        assert n not in entries, f"Duplicate chapter {n} in index"
        entries[n] = (m[2].strip().strip('"\''), m[3])
    errors = []
    overview = (root / f"{args.prefix}00.md").read_text(encoding="utf-8")
    for n in range(args.chapters+1):
        num = f"{n:02}"
        path = root / f"{args.prefix}{num}.md"
        url = f"/{args.prefix}{num}/"
        if not path.exists():
            errors.append(f"Missing {path.name}")
            continue
        text = path.read_text(encoding="utf-8")
        segments = text.split("---",2)
        if not text.startswith("---\n") or len(segments) != 3:
            errors.append(f"{path.name}: invalid front matter")
            continue
        header, body = segments[1:]
        title = scalar(header, "title")
        if scalar(header,"book") != args.book or int(scalar(header,"chapter") or -1) != n or scalar(header,"permalink") != url:
            errors.append(f"{path.name}: metadata mismatch")
        if entries.get(n) != (title,url):
            errors.append(f"{path.name}: title or URL missing/mismatched in index")
        if n and url not in overview:
            errors.append(f"{path.name}: no linked chapter in overview")
        if body.count("## The Savior Test") != 1:
            errors.append(f"{path.name}: missing or duplicate Savior Test")
            continue
        section = body.split("## The Savior Test",1)[1]
        qm = re.search(r"(?m)^> (.+)\n>\s*\n> ([1-3]? ?[A-Za-z ]+?) (\d+):(\d+)(?:[–-](\d+))?\s*$",section)
        if not qm:
            errors.append(f"{path.name}: cannot parse confirming quotation/reference")
            continue
        book,chapter,first,last = qm[2].strip(),int(qm[3]),int(qm[4]),int(qm[5] or qm[4])
        verse = " ".join(bible.get((book,chapter,i),"") for i in range(first,last+1))
        if norm(qm[1]) not in norm(verse):
            errors.append(f"{path.name}: quotation differs from KJV {book} {chapter}:{first}")
        if n and not re.search(r"\*\*MSFR:\*\*",body):
            errors.append(f"{path.name}: MSFR missing")
        if re.search(r"(?i)\bquiet(?:ly)?\b|—", re.sub(r"(?m)^#+.*$", "", body)):
            errors.append(f"{path.name}: prohibited prose wording or em dash")
    if set(entries) != set(range(args.chapters+1)):
        errors.append("Missing, extra or unlinked book index entries")
    if errors:
        raise SystemExit("\n".join(errors))
    print(f"PASS: {args.book} 00–{args.chapters:02}; {len(entries)} index entries and {len(entries)} KJV Savior Test quotations. Editorial review remains separate.")

if __name__ == "__main__":
    main()
