"""Make form/index.html (the form) and form/questions.html (only the questions, in English) from questions.md, the two templates and the deck's Cold aisle yellow theme and logo.
Run: python3 form/build.py [path to questions.md]"""
import re, sys
from html import escape
from pathlib import Path
here = Path(__file__).resolve().parent
src = here.parent / 'src'
questions = Path(sys.argv[1]) if len(sys.argv) > 1 else here.parent.parent / 'questions.md'

sections = []
for line in questions.read_text(encoding='utf-8').splitlines():
    if line.startswith('## '):
        en, _, fa = line[3:].partition('|')
        sections.append((en.strip(), fa.strip() or en.strip(), []))
    elif line.lstrip().startswith('- '):
        m = re.fullmatch(r'- \*\*(.+?):\*\*\s*(.+)', line.strip())
        if not m or not sections:
            sys.exit(f'Cannot read this line. Use "- **Topic:** Question?" under a "## " title:\n{line}')
        if line.startswith('- '):
            sections[-1][2].append([m.groups(), m.groups()])  # English stands in until the Farsi line below replaces it
        elif sections[-1][2]:
            sections[-1][2][-1][1] = m.groups()
sections = [s for s in sections if s[2]]
topics = [en[0] for *_, qs in sections for en, _ in qs]
for *_, qs in sections:
    for en, fa in qs:
        if en is fa or en == fa:
            print('No Farsi text for:', en[0])
if len(set(topics)) != len(topics):
    sys.exit('Two questions have the same topic. Each topic is a column in the sheet, so it must be unique.')

def two(en, fa):
    fa = fa.replace('،', '،\u200f')  # keeps a list of English names in right-to-left order
    return f'<span lang="en">{escape(en)}</span><span lang="fa">{escape(fa)}</span>'

# one shape per section, in order: the chip, bars and building from the deck's Questions page
shapes = re.findall(r"^    \w+: '(<path.+)',$", (src / 'js/pages/questions.js').read_text(encoding='utf-8'), re.M)

rack = body = plain = ''
n = 0
for i, (title, title_fa, qs) in enumerate(sections, 1):
    leds = cards = rows = ''
    shape = f'<svg class="shape" viewBox="-20 -20 40 40" aria-hidden="true">{shapes[i - 1]}</svg>' if i <= len(shapes) else ''
    for (topic, text), (topic_fa, text_fa) in qs:
        n += 1
        rows += f'<div><dt>{escape(topic)}</dt><dd>{escape(text)}</dd></div>\n'
        leds += f'<i data-led="q{n}"></i>'
        cards += f'<div class="q"><label for="q{n}"><b>{two(topic, topic_fa)}</b><small>{two(text, text_fa)}</small></label><textarea id="q{n}" name="{escape(topic)}" maxlength="5000"></textarea></div>\n'
    plain += f'<section><h2>{shape}{escape(title)}</h2>\n<dl>\n{rows}</dl></section>\n'
    rack += f'<a href="#s{i}">{shape}{two(title, title_fa)}<span class="leds" aria-hidden="true">{leds}</span></a>'
    body += f'<section id="s{i}"><h2>{shape}{two(title, title_fa)}</h2>\n{cards}</section>\n'

themes = '\n'.join(l for l in (src / 'css/deck.css').read_text(encoding='utf-8').splitlines() if l.startswith((':root{', '[data-theme=cold-yellow]')))
logo = re.search(r'const LOGO = `(.+?)`', (src / 'js/logo.js').read_text(encoding='utf-8'), re.S)[1]
for template, page, marks in [
    ('template.html', 'index.html', {'<!--RACK-->': rack, '<!--SECTIONS-->': body}),
    ('questions.template.html', 'questions.html', {'<!--SECTIONS-->': plain}),
]:
    html = (here / template).read_text(encoding='utf-8')
    for mark, value in {'/*THEMES*/': themes, '<!--LOGO-->': logo, **marks}.items():
        assert mark in html, mark
        html = html.replace(mark, value)
    (here / page).write_text(html, encoding='utf-8')
    print(f'form/{page}: {len(sections)} sections, {n} questions')
