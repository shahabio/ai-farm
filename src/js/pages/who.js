/* Who we are: five teams as five layers, one or two big objects on each. */
(() => {
  const { iso, poly, cube, stack, tx, pop, draw } = KIT;
  const CX = 790, GAP = 122, TOP = 640, W = 285;
  /* a plate is 285 x 285 on the ground, so 570 wide and 171 deep on screen */
  const at = i => iso(CX, TOP - 86 - i * GAP);
  const upright = (P, x, y, len, h, ax) => { const q = (t, z) => ax === 'x' ? P(x + len * t, y, z) : P(x, y - len * t, z); return [q, `<path class="face fg" d="${poly([q(0, 0), q(1, 0), q(1, h), q(0, h)], 1)}"/><path class="li" d="${poly([q(0, h - 15), q(1, h - 15)])}"/>`]; };
  const art = [
    P => { const [x, y] = P(75, 225), t = y - 66; return `<path class="la" d="${poly([P(75, 225), P(215, 225)])}"/><path class="li" d="M${x - 15},${y} L${x - 3},${t} H${x + 3} L${x + 15},${y} M${x - 10},${y - 26} H${x + 10}"/>` + cube(P, 165, 165, 95, 95, 30); },
    P => [[232, 72], [72, 232], [220, 220]].map(([x, y]) => stack(...P(x + 20, y + 20), 60, 2, { k: .3 })).join(''),
    P => { const y = P(140, 140)[1] + 36, d = `M${CX},${y} C${CX + 42},${y - 38} ${CX + 140},${y - 38} ${CX + 140},${y} C${CX + 140},${y + 38} ${CX + 42},${y + 38} ${CX},${y} C${CX - 42},${y - 38} ${CX - 140},${y - 38} ${CX - 140},${y} C${CX - 140},${y + 38} ${CX - 42},${y + 38} ${CX},${y}`;
      return `<path class="la" style="stroke-width:7" d="${d}"/><path class="face fg" d="M${CX},${y - 40} l28,10 v26 c0,20 -16,32 -28,38 c-12,-6 -28,-18 -28,-38 v-26 Z"/><path class="lb" style="stroke-width:5" d="M${CX - 12},${y - 5} l9,10 l16,-20"/>`; },
    P => { const [p, a] = upright(P, 70, 250, 170, 66, 'x'), [q, b] = upright(P, 250, 210, 160, 66, 'y'); return b + [.2, .45, .7].map((t, i) => `<path class="la" style="stroke-width:12;stroke-linecap:butt" d="${poly([q(t + .05, 8), q(t + .05, [24, 40, 32][i])])}"/>`).join('') + a + `<path class="la" d="${poly([p(.12, 36), p(.7, 36)])}"/><path class="l" d="${poly([p(.12, 20), p(.5, 20)])}"/>`; },
    P => cube(P, 55, 55, 175, 175, 26) + cube(P, 98, 98, 89, 89, 10, 'fb', 26),
  ];
  const names = ['Network engineers', 'Infrastructure engineers', 'DevSecOps engineers', 'Software engineers', 'AI engineers'];
  const rail = `M${CX - W},${TOP} V${TOP - 4 * GAP}`;
  const layers = names.map((n, i) => { const P = at(i), y = TOP - i * GAP, d = (.15 + i * .2).toFixed(2); return pop(cube(P, 0, 0, W, W, 16, 'fp', -16) + art[i](P), d, -90) + pop(tx(CX + W + 50, y + 12, n, 't'), (+d + .4).toFixed(2)); }).join('');
  PAGES.push({ id: 'who', name: 'Who we are', html: `<h2>One team for every layer</h2><svg viewBox="0 0 1600 900">${draw(rail, 'l', 1.2)}${draw(rail.replace(CX - W, CX + W), 'l', 1.2)}${layers}</svg><div class="who-id">${LOGO}</div>` });
})();
