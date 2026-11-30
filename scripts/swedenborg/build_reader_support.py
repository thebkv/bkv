#!/usr/bin/env python3
"""Build navigation and subdivision excerpts without rewriting existing site data.

Usage: python3 build_reader_support.py <corpus_root> <repo_root>
Input text is never changed. Duplicate printed subdivision labels retain all occurrences.
"""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

WIDTH = 1400


def clean(text):
    return ' '.join(text.split())


def excerpt(text, tail=False):
    text = clean(text)
    if len(text) <= WIDTH:
        return text
    if tail:
        return '…' + text[-WIDTH:].split(' ', 1)[-1]
    return text[:WIDTH].rsplit(' ', 1)[0] + '…'


def chunk_of(work, ident):
    m = re.fullmatch(re.escape(work) + r' (\d+)[a-z]?', ident)
    return str(int(m[1]) // 100) if m else 'all'


def page_at(section, offset):
    # Footnotes were removed from the body; restore their page breaks for provenance.
    breaks = section['text'][:offset].count('\f')
    for cut, note in zip(section['footnote_cuts'], section['footnotes']):
        if cut['text_offset'] <= offset:
            breaks += note['text'].count('\f')
    return section['source']['start']['pdf_page'] + breaks


def build(corpus, repo):
    out = repo / 'meta/swedenborg/data/reader'
    total = sub_count = 0
    for file in sorted((corpus / 'Stage_05_Works/works').glob('*.json')):
        work = json.loads(file.read_text())
        sections = work['sections']
        chunks = defaultdict(dict)
        for i, section in enumerate(sections):
            text = section['text']
            record = {'prev': sections[i-1]['id'] if i else None,
                      'next': sections[i+1]['id'] if i+1 < len(sections) else None,
                      'subs': {}}
            subs = section['subdivisions']
            for j, sub in enumerate(subs):
                start = sub['text_offset']
                end = subs[j+1]['text_offset'] if j+1 < len(subs) else len(text)
                record['subs'].setdefault(sub['value'], []).append({
                    'x': excerpt(text[start:end]), 'page': page_at(section, start),
                    'label': sub['label']})
                sub_count += 1
            # An end-reference must show the end, even if no subdivision is printed.
            record['end'] = {'x': excerpt(text, tail=True),
                             'page': page_at(section, max(0, len(text)-1))}
            chunks[chunk_of(work['work_id'], section['id'])][section['id']] = record
            total += 1
        for chunk, records in chunks.items():
            dest = out / work['work_id'] / (chunk + '.json')
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(json.dumps(records, ensure_ascii=False, separators=(',', ':')))
    print(f'Reader support: {total} sections, {sub_count} printed subdivisions')


if __name__ == '__main__':
    build(Path(sys.argv[1]), Path(sys.argv[2]))
