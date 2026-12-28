#!/usr/bin/env python3
import json
import re
import sys
from pathlib import Path

def sanitize_text(s):
    text = str(s)
    text = re.sub(r'</?([A-Za-z][A-Za-z0-9_-]*)(?:\s[^>]*)?/?>', r'[\1]', text)
    return text.replace('<', '').replace('>', '')

ROOT = Path(__file__).resolve().parents[1]
sub = json.loads((ROOT / 'subscription/beta.json').read_text(encoding='utf-8'))
item = next(x for x in sub.get('items', []) if x.get('id') == 'qidian-next-beta')
changes = [sanitize_text(x) for x in (item.get('changelog') or [])]
tags = item.get('tags') or []
sections = []
if changes:
    sections.append({'title': '本版更新', 'text': '；'.join(changes)})
sections.append({'title': '版本状态', 'text': '当前为 Beta / 测试通道，需真机确认后才会晋升正式版。'})
sections.append({'title': '更新方式', 'text': f"从本订阅页重新导入/更新即可覆盖现有 {item.get('name') or '🌈 聚合阅读 · Beta'}。"})

detail = {
    'kind': 'source',
    'title': sanitize_text(item.get('name') or '🌈 聚合阅读 · Beta'),
    'summary': sanitize_text(item.get('summary') or ''),
    'badges': ['Beta', item.get('version') or ''] + ([tags[2]] if len(tags) > 2 else []),
    'sections': sections,
    'sourceUrl': item.get('sourceUrl') or '',
    'backupUrl': item.get('backupUrl') or '',
    'importUrl': item.get('importUrl') or '',
}

out = ROOT / 'rss/data/details/beta/qidian-next.json'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(detail, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'synced {item.get("version")} -> {out.relative_to(ROOT)}')

if '--purge' in sys.argv[1:]:
    sys.path.insert(0, str(ROOT / 'tools'))
    import purge_jsdelivr_cache
    purge_jsdelivr_cache.main([])
