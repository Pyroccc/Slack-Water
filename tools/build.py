"""Inline every script into one HTML file: dist/Slack-Water.html"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / 'index.html').read_text(encoding='utf-8')
html, n = re.subn(r'<script src="(\w+\.js)"></script>', lambda m: '<script>\n' + (root / m.group(1)).read_text(encoding='utf-8') + '\n</script>', html)
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist' / 'Slack-Water.html').write_text(html, encoding='utf-8')
print(f'{n} scripts inlined, {len(html) // 1024} KB')
