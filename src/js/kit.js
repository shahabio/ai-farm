/* Shared drawing helpers. */
const KIT = (() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const f = n => +n.toFixed(1);
  /* isometric ground: x runs down-right, y runs down-left, z is up */
  const iso = (ox, oy) => (x, y, z = 0) => [f(ox + x - y), f(oy + (x + y) * .3 - z)];
  const poly = (pts, close) => 'M' + pts.map(p => p.join(',')).join(' L') + (close ? ' Z' : '');
  const cube = (P, x, y, w, d, h, top = 'fp', z = 0) => {
    const a = P(x, y, z + h), b = P(x + w, y, z + h), c = P(x + w, y + d, z + h), e = P(x, y + d, z + h), dn = p => [p[0], f(p[1] + h)];
    return `<path class="face fg" d="${poly([e, c, dn(c), dn(e)], 1)}"/><path class="face fp" d="${poly([c, b, dn(b), dn(c)], 1)}"/><path class="face ${top}" d="${poly([a, b, c, e], 1)}"/>`;
  };
  /* server lights: each one gets its own speed and start, so they never blink together */
  let lights = 0;
  const blink = () => { const i = lights++; return `--t:${f(2.2 + i * 7 % 10 * .17)}s;--s:${f(-(i * 13 % 23) * .21)}s`; };
  /* small server symbol for the project pages: a stack of units with two lights each.
     cx = middle, by = bottom corner, w = half width, n = units, k = slope of the ground */
  const stack = (cx, by, w, n = 3, { top = 'fp', led = 'fa', k = .44, chips = '' } = {}) => {
    const h = w * k, t = w * .36; let o = '', y;
    for (let i = 0; i < n; i++) {
      y = by - h - t - i * w * .58;
      const L = [f(cx - w), f(y)], R = [f(cx + w), f(y)], F = [cx, f(y + h)], B = [cx, f(y - h)], dn = p => [p[0], f(p[1] + t)];
      o += `<path class="face fg" d="${poly([L, F, dn(F), dn(L)], 1)}"/><path class="face fp" d="${poly([F, R, dn(R), dn(F)], 1)}"/><path class="face ${i === n - 1 ? top : 'fp'}" d="${poly([B, R, F, L], 1)}"/>` +
        [.28, .5].map(u => `<circle class="led ${led}" style="${blink()}" cx="${f(cx + w * u)}" cy="${f(y + h * (1 - u) + t / 2)}" r="${f(Math.max(3.5, w * .05))}"/>`).join('');
    }
    /* chips = color of a 4 x 2 set of GPUs on the lid */
    if (chips) for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) { const q = (u, v) => [f(cx + (u - v) * w), f(y - h + (u + v) * h)], u = .07 + a * .225, v = .1 + b * .42; o += `<path class="${chips}" d="${poly([q(u, v), q(u + .17, v), q(u + .17, v + .36), q(u, v + .36)], 1)}"/>`; }
    return o;
  };
  const tx = (x, y, s, c = 's', e = '') => `<text x="${x}" y="${y}" class="${c}" ${e}>${s}</text>`;
  /* Server and GPU diagrams are drawn from the front, as in the rack sample.
     unit: t = name, s = second line, c = line color, led = lights, gpu = number of GPU tiles, solid = how many are filled, tile = one named GPU bar, spec = lines of parts under the name, cols = GPU tiles in a row */
  const unit = (x, y, w, h, { t = '', s = '', c = 'line', led = 0, gpu = 0, solid = gpu, tile = '', g = 'fb', cls = 's', spec = null, cols = 4 } = {}) => {
    const low = gpu > 1 || spec, top = spec ? 44 + spec.length * 32 : 56, ty = spec ? y + 33 : low ? y + 40 : y + h / 2 + (s ? -8 : 11), on = c === 'line' ? 'fa' : 'f' + c[0];
    let o = `<rect class="fp" style="stroke:var(--${c === 'ink' ? 'ink' : c});stroke-width:3" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>` + (t ? tx(x + 18, ty, t, cls) : '') + (s ? tx(x + 18, ty + 40, s, 's fm') : '') + (spec || []).map((l, i) => tx(x + 18, ty + 32 * (i + 1), l, 's fm')).join('');
    for (let i = 0; i < led; i++) o += `<circle class="led ${on}" style="opacity:${[1, .45, 1, .45, .25][i % 5]};${blink()}" cx="${x + w - 20 - i * 17}" cy="${low ? y + 30 : y + h / 2}" r="5.5"/>`;
    if (gpu > 1) { const cw = (w - 32 - (cols - 1) * 8) / cols, rows = Math.ceil(gpu / cols), ch = (h - top - (spec ? 10 : 14) - (rows - 1) * 8) / rows; for (let i = 0; i < gpu; i++) o += `<rect class="${i < solid ? g : 'opt'}" x="${f(x + 16 + (i % cols) * (cw + 8))}" y="${f(y + top + Math.floor(i / cols) * (ch + 8))}" width="${f(cw)}" height="${f(ch)}" rx="4"/>`; }
    if (gpu === 1) o += `<rect class="${g}" x="${f(x + w - h * .7 - 14)}" y="${y + 14}" width="${f(h * .7)}" height="${h - 28}" rx="4"/>`;
    if (tile) o += `<rect class="${g}" x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" rx="4"/>` + tx(x + w / 2, y + h / 2 + 12, tile, 't mid fg');
    return o;
  };
  /* units are placed from top to bottom; {h, gap: 1} leaves open space, {head} writes a group name */
  const rack = (x, y, w, units, pad = 14, gap = 10) => {
    let cy = y + pad, o = '';
    units.forEach(u => { o += u.head ? tx(x + pad + 4, cy + u.h - 12, u.head, 's fm') : u.gap ? '' : unit(x + pad, cy, w - 2 * pad, u.h, u); cy += u.h + gap; });
    return `<rect class="face fg" style="stroke-width:4" x="${x}" y="${y}" width="${w}" height="${cy - gap + pad - y}"/>` + o;
  };
  const pop = (s, d = 0, from = 16) => `<g class="pop" style="--d:${d}s;--from:${from}px">${s}</g>`;
  const draw = (d, c = 'l', t = 0, css = '') => `<path pathLength="1" class="draw ${c}" style="--d:${t}s;${css}" d="${d}"/>`;
  /* one slow dot; at most two on a page */
  const dot = (d, c, t = 12, b = 0) => calm ? '' : `<circle r="9" class="pk ${c}"><animateMotion dur="${t}s" begin="${b}s" repeatCount="indefinite" path="${d}"/></circle>`;

  /* Bonanza side view, nose to the right, about 620 x 215 */
  const BODY = 'M20,118 C120,108 220,98 272,84 C300,50 360,42 410,46 C450,50 470,78 492,92 C540,96 580,104 592,126 C598,146 588,166 570,172 C500,186 380,190 320,184 C220,172 100,146 20,132 Z';
  const FIN = 'M26,120 L4,40 C2,32 8,28 16,28 L50,30 L108,109 Z';
  const plane = `<path class="face fp" d="${FIN}"/><path class="li" d="M350,196 V212 M540,176 V214"/><circle class="face fg" cx="350" cy="222" r="15"/><circle class="face fg" cx="540" cy="224" r="13"/>
    <path class="face fp" d="${BODY}"/><path class="lb" d="M30,126 C200,126 380,140 584,140"/>
    <path class="face fa" d="M298,90 L318,64 H352 V91 Z M362,91 V62 H402 V92 Z M413,92 V62 C440,64 456,80 468,94 Z"/>
    <path class="face fp" d="M14,124 L72,114 L84,121 L24,134 Z"/><path class="face fp" d="M300,168 L440,170 L474,184 L264,204 Q238,206 246,197 Z"/>
    <path class="face fb" d="M592,122 Q618,137 592,153 Z"/><path class="li" d="M604,74 V202"/>`;
  const dart = `<path class="fi" d="${BODY} ${FIN} M300,168 L440,170 L474,184 L264,204 Q238,206 246,197 Z"/>`;
  const chip = '<path class="lb" style="stroke-width:10" d="M-40,-92 V92 M0,-92 V92 M40,-92 V92 M-92,-40 H92 M-92,0 H92 M-92,40 H92"/><rect class="face fb" x="-70" y="-70" width="140" height="140" rx="12"/><rect class="fg" x="-34" y="-34" width="68" height="68" rx="6"/>';
  return { calm, iso, poly, cube, stack, unit, rack, tx, pop, draw, dot, chip, plane, dart };
})();
