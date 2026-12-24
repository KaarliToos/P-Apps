"""Assemble src/*.js + src/template.html into ../index.html (single file served by Vercel)."""
import pathlib
here = pathlib.Path(__file__).parent
s = here / 'src'
js = '\n'.join((s / f).read_text() for f in ['data.js', 'art.js', 'engine.js', 'render.js', 'audio.js', 'game.js', 'ui.js', 'main.js'])
html = (s / 'template.html').read_text().replace('/*__SCRIPTS__*/', js)
(here.parent / 'index.html').write_text(html)
print('index.html', len(html), 'octets')
