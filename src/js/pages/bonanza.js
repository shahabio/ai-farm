/* Bonanza, three pages. H100 is always color b, L40S always color a. */
(() => {
  const { calm, iso, poly, cube, unit, rack, tx, pop, draw, dot, plane, dart } = KIT;

  /* requirements */
  const icon = [
    'M10,42 L30,62 L70,18',
    'M40,16 V42 L58,54 M40,4 a38,38 0 1 0 .1,0',
    'M6,18 H74 M6,42 H74 M6,66 H44',
    'M4,64 A36,36 0 1 1 76,64 M40,64 L58,34',
  ];
  const need = (i, name, val, sub) => { const x = 80 + i * 375; return pop(`<path class="la" style="stroke-width:7" transform="translate(${x},560) scale(.8)" d="${icon[i]}"/>` + tx(x + 80, 606, name, 't') + [].concat(val).map((v, j) => tx(x + j * 150, 710, v, 'h') + tx(x + j * 150, 754, [].concat(sub)[j])).join(''), (.8 + i * .15).toFixed(2)); };
  const person = (x, y, k, c) => `<g transform="translate(${x},${y}) scale(${k})"><path class="face ${c}" d="M-62,128 C-62,36 62,36 62,128 Z"/><circle class="face ${c}" r="38"/></g>`;
  PAGES.push({
    id: 'bonanza-needs', name: 'Bonanza: requirements',
    html: `<h2>Bonanza: requirements</h2><p class="sub">An AI chatbot that answers questions from aircraft manuals. Targets, not tested yet.</p><svg viewBox="0 0 1600 900">
      <path class="l" d="M80,476 H960"/><g class="flight"><g transform="translate(110,172) scale(1.28)">${plane}</g></g>
      ${pop(person(1078, 262, 1, 'fp') + person(1218, 262, 1, 'fp') + person(1148, 296, 1.15, 'fa'), .5)}${pop(tx(1300, 372, '45', 'h', 'style="font-size:190px"') + tx(1390, 440, 'concurrent users', 's mid'), .7)}
      ${need(0, 'Performance', '43 of 45', 'answers accepted')}${need(1, 'Response Time', ['4 s', '35 s'], ['first word', 'full answer'])}${need(2, 'Token Usage', '8,704', 'tokens per question')}${need(3, 'Token/Second', '20', 'for each user, at least')}</svg>`,
  });

  /* solution: manuals feed search and fine-tuning, both feed the live servers */
  const lab = (x, y, a, b) => tx(x, y, a, 't mid') + (b ? tx(x, y + 42, b, 's mid') : '');
  const books = [0, 1, 2].map(i => { const P = iso(192 + [0, 12, -8][i], 432 - i * 42); return cube(P, 0, 0, 150, 110, 34) + `<path class="${i % 2 ? 'lb' : 'la'}" style="stroke-width:7" d="${poly([P(150, 34, 17), P(150, 76, 17)])}"/>`; }).join('');
  const up = 'M212,440 C400,440 400,270 610,270 C860,270 830,440 1010,440 H1415', down = 'M212,440 C400,440 400,590 610,590 C860,590 830,440 1010,440 H1415';
  PAGES.push({
    id: 'bonanza-solution', name: 'Bonanza: solution',
    html: `<h2>Bonanza: solution</h2><p class="sub">Qwen learns from the manuals, then answers 45 users live.</p><svg viewBox="0 0 1600 900">
      ${draw(up, 'lb', .5, 'stroke-width:6')}${draw(down, 'la', .5, 'stroke-width:6')}${dot(up, 'fb', 16)}${dot(down, 'fa', 16, -8)}
      ${pop(books, .1, -60)}${pop(lab(212, 580, 'Manuals'), .4)}
      ${pop(rack(440, 188, 340, [{ h: 176, t: 'GPU server, 8 × H200', c: 'b', gpu: 8 }]), .35, -60)}${pop(lab(610, 440, 'Fine-tuning Qwen'), .6)}
      ${pop(`<path class="face fp" d="M525,530 v120 a85,28 0 0 0 170,0 v-120"/><path class="li" d="M525,590 a85,28 0 0 0 170,0"/><ellipse class="face fa" cx="610" cy="530" rx="85" ry="28"/>`, .5, -60)}${pop(lab(610, 734, 'Milvus + BGE-M3'), .75)}
      ${pop(rack(870, 186, 320, [{ h: 52, t: 'Service switch', c: 'a', led: 4 }, { h: 52, t: 'CPU server', led: 3 }, { h: 114, t: 'H100', cls: 't', c: 'b', gpu: 1 }, { h: 114, t: 'L40S', cls: 't', c: 'a', gpu: 1, g: 'fa' }]), .7, -60)}${pop(lab(1030, 624, 'Live service', 'Qwen, in hybrid mode') + tx(1030, 708, 'on Supermicro servers', 's mid'), .95)}
      ${pop(`<g transform="translate(-27,0)">${unit(1335, 502, 160, 46, { led: 5 })}<rect class="face fp" x="1305" y="346" width="220" height="146" rx="10"/><rect class="fa" x="1396" y="368" width="106" height="36" rx="8"/><path class="l" style="stroke-width:9" d="M1332,434 h120 M1332,464 h78"/></g>`, .9, -60)}${pop(lab(1388, 624, 'DGX Spark', 'C++ / Qt app'), 1.15)}</svg>`,
  });

  /* results */
  const G = [{ n: 'H100', c: 'fb', end: 3.22, rate: 83.8 }, { n: 'L40S', c: 'fa', end: 7.82, rate: 33.6 }];
  const X = 700, X0 = 908, K = 50, Y = [300, 398], R = 66, C = 2 * Math.PI * R;
  const gpu = (g, y) => unit(X, y - 34, 190, 68, { t: g.n, cls: 't', c: g.c[1], gpu: 1, g: g.c });
  const time = 'class="h time" style="font-size:52px"';
  const race = G.map((g, i) => gpu(g, Y[i]) + `<rect class="bar ${g.c}" x="${X0}" y="${Y[i] - 18}" width="${g.end * K}" height="36" rx="5"/><g class="dart" transform="translate(${X0 + g.end * K},${Y[i]})"><g transform="translate(-66,-29) scale(.22)">${dart}</g></g><text ${time} x="${X0 + g.end * K + 82}" y="${Y[i] + 18}">${g.end.toFixed(2)} s</text>`).join('');
  const rate = G.map((g, i) => { const y = 580 + i * 98, w = g.rate / 83.8 * 391; return pop(gpu(g, y + 28), .8) + `<rect class="grow ${g.c}" style="--d:${.9 + i * .15}s" x="${X0}" y="${y}" width="${w.toFixed(1)}" height="56" rx="5"/>` + pop(tx(X0 + w + 20, y + 47, g.rate, 'h', 'style="font-size:52px"'), 1.4 + i * .15); }).join('');
  PAGES.push({
    id: 'bonanza-results', name: 'Bonanza: results',
    html: `<h2>Bonanza: results</h2><p class="sub">Estimates for 45 questions at once, on one GPU at a time, tested with Qwen2.5-7B.</p><svg viewBox="0 0 1600 900">
      ${pop(tx(80, 236, 'Performance', 't') + `<circle cx="156" cy="342" r="${R}" style="fill:none;stroke:var(--line);stroke-width:26"/><circle cx="156" cy="342" r="${R}" transform="rotate(-90 156 342)" style="fill:none;stroke:var(--ink);stroke-width:26;stroke-dasharray:${(C * 43 / 45).toFixed(1)} ${C.toFixed(1)}"/>` + tx(268, 350, '43 of 45', 'h') + tx(268, 394, 'target, not measured yet'), .2)}
      ${pop(tx(X, 236, 'Response Time', 't') + race, .4)}
      ${pop(tx(80, 544, 'Token Usage', 't') + `<rect class="fm" x="80" y="580" width="300" height="76" rx="5"/><rect class="fi" x="386" y="580" width="150" height="76" rx="5"/>` + tx(230, 628, '512 in', 't mid fg') + tx(461, 628, '256 out', 't mid fg') + tx(80, 736, '768', 'h') + tx(212, 736, 'tokens per question'), .6)}
      ${pop(tx(X, 544, 'Token/Second', 't') + tx(X + 250, 544, 'for one reply', 's fm'), .8)}${rate}</svg>`,
    init(el) {
      const bars = [...el.querySelectorAll('.bar')], darts = [...el.querySelectorAll('.dart')], times = [...el.querySelectorAll('.time')]; let raf;
      const frame = t => G.forEach((g, i) => { const s = Math.min(t, g.end), x = X0 + s * K; bars[i].setAttribute('width', s * K); darts[i].setAttribute('transform', `translate(${x},${Y[i]})`); times[i].setAttribute('x', x + 82); times[i].textContent = s.toFixed(2) + ' s'; });
      /* plays once, in real seconds, when the page opens */
      this.enter = () => { cancelAnimationFrame(raf); if (calm) return; const t0 = performance.now() + 500; (function f(now) { const t = Math.max(0, now - t0) / 1000; frame(t); if (t < G[1].end) raf = requestAnimationFrame(f); })(performance.now()); };
      this.leave = () => { cancelAnimationFrame(raf); frame(99); };
    },
  });
})();
