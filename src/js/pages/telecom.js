/* Telecom projects. Each has its name, one line of text, one big diagram and one slow moving part. */
(() => {
  const { iso, poly, cube, stack, rack, tx, pop, draw, dot } = KIT;
  const head = (title, line, x = 80) => `<h2 style="left:${x}px">${title}</h2><p class="sub" style="left:${x}px">${line}</p>`;
  const page = (id, name, heads, svg) => PAGES.push({ id, name, html: `${heads}<svg viewBox="0 0 1600 900">${svg}</svg>` });
  const lab = (x, y, a, b) => tx(x, y, a, 't mid') + (b ? tx(x, y + 42, b, 's mid') : '');
  const arrow = (x1, y, x2, c = 'la') => `<path class="${c}" style="stroke-width:6" d="M${x1},${y} H${x2} M${x2 - 16},${y - 14} L${x2},${y} L${x2 - 16},${y + 14}"/>`;
  const mast = (x, y, h) => `<path class="li" d="M${x - h * .19},${y} L${x - 6},${y - h} H${x + 6} L${x + h * .19},${y} M${x - h * .14},${y - h * .28} H${x + h * .14} M${x - h * .09},${y - h * .6} H${x + h * .09}"/>` + [-30, -8, 14].map((d, i) => `<rect class="face fa" x="${x + d}" y="${y - h - (i === 1 ? 34 : 22)}" width="16" height="58" rx="4"/>`).join('');

  /* Zitel: a packet travels from the phone to CGNAT */
  const Y = 640, TX = 380;
  let lattice = ''; for (let i = 0; i < 5; i++) { const y = Y - i * 66, w = 62 - i * 9.6, v = w - 9.6; lattice += `M${TX - w},${y} L${TX + v},${y - 66} M${TX + w},${y} L${TX - v},${y - 66} `; }
  const tower = `<path class="l" d="${lattice}"/><path class="li" d="M${TX - 62},${Y} L${TX - 13},${Y - 334} H${TX + 13} L${TX + 62},${Y}"/>` + [-54, -10, 34].map((d, i) => `<rect class="fi" x="${TX + d}" y="${i === 1 ? 212 : 230}" width="20" height="100" rx="4"/>`).join('');
  const dish = (x, s) => `<path class="li" d="M${x},${Y} V420 M${x - s * 14},410 H${x + s * 30}"/><path class="face fp" d="M${x + s * 4},356 Q${x - s * 48},410 ${x + s * 4},464 Z"/>`;
  const way = `M160,540 C230,500 300,360 380,330 L640,410 H850 L1110,560 H1400`;
  page('zitel', 'Zitel', head('Zitel', 'Our founders helped establish Zitel and built its mobile network end to end.'),
    draw(`M80,${Y} H1520`, 'l', .1) + pop(`<path class="la" style="stroke-width:6" d="M690,410 H800"/><path class="la" style="stroke-width:6" d="M1110,560 H1400"/>`, .9) +
    pop(tower, .2, -60) + pop(dish(640, 1) + dish(850, -1), .4, -60) + dot(way, 'fa', 14) +
    pop(`<rect class="face fp" x="100" y="500" width="76" height="140" rx="12"/><path class="la" style="stroke-width:6" d="M120,536 h36 M120,560 h22"/>`, .1) +
    pop(stack(1110, Y, 108), .6, -60) + pop(stack(1400, Y, 96, 2), .8, -60) +
    pop(lab(138, 696, 'Phone') + lab(TX, 696, 'Radio') + lab(745, 696, 'Backhaul') + lab(1110, 696, '4G and 5G core') + lab(1400, 696, 'CGNAT'), 1));

  /* 4G and 5G core: user traffic moves along the data plane */
  const C = 412, D = 654, W = 72, mid = 62;
  const band = (y, a) => `<rect class="fp" style="opacity:.55" x="80" y="${y - 146}" width="1440" height="208" rx="14"/>` + tx(870, y - 52, a, 's mid fm') + tx(870, y - 16, 'plane', 's mid fm');
  const gen = (xs, ctl, dat, end, xe, d) => {
    const n = xs.length;
    return pop(`<path class="li" d="M${xs[0]},${C - mid} H${xs[n - 1]} ${xs.map((x, i) => `M${x},${C + 54} V${D - (i ? 125 : 150)}`).join(' ')}"/>` + arrow(xs[0] + 30, D - mid, xe) + dot(`M${xs[0]},${D - mid} H${xe}`, 'fa', 10) +
      ctl.map((s, i) => stack(xs[i], C, W, 2, { led: 'fi' }) + tx(xs[i], C + 44, s, 't mid')).join('') + mast(xs[0], D, 112) + dat.slice(1).map((s, i) => stack(xs[i + 1], D, W, 2, { top: 'fa' })).join('') + dat.map((s, i) => tx(xs[i], D + 44, s, 't mid')).join('') + tx(xe, D + 44, end, 's end fm'), d);
  };
  page('core', '4G and 5G core', head('4G and 5G core', 'The control plane manages each connection, and the data plane carries the traffic.'),
    pop(band(C, 'Control') + band(D, 'Data'), .1) + pop(tx(105, 240, '4G', 'h', 'style="font-size:54px"') + tx(985, 240, '5G', 'h', 'style="font-size:54px"'), .3) +
    gen([180, 390, 600], ['MME', 'SGW-C', 'PGW-C'], ['eNB', 'SGW-U', 'PGW-U'], 'Internet', 792, .4) + gen([1060, 1270], ['AMF', 'SMF'], ['gNB', 'UPF'], 'Data network', 1512, .7));

  /* MCI and TCI share a page: each core has its own private tunnel, and the wide pipe flows */
  const t1 = 'M230,325 H620', t2 = 'M230,563 H620';
  const tube = d => `<path class="l" style="stroke-width:40" d="${d}"/><path class="la" style="stroke-width:6" d="${d}"/>`;
  const office = oy => { const P = iso(630, oy); return cube(P, 0, 0, 80, 80, 116) + [34, 62, 90].map(z => `<path class="la" style="stroke-width:7" d="${poly([P(18, 80, z), P(62, 80, z)])} ${poly([P(80, 62, z), P(80, 18, z)])}"/>`).join(''); };
  const house = y => `<path class="face fp" d="M860,${y} L916,${y - 44} L972,${y} V${y + 50} H860 Z"/><rect class="face fa" x="902" y="${y + 12}" width="28" height="38"/>`, homes = [320, 440, 560];
  const [gx, gy, r] = [1438, 440, 82];
  page('operators', 'MCI and TCI', head('MCI', 'LTE packet core, 5G core and private networks') + head('TCI', 'Carrier-grade NAT for its internet services', 860),
    draw('M810,80 V720', 'l', .1) +
    pop(tube(t1) + tube(t2) + dot(t1, 'fi', 12) + dot(t2, 'fi', 12, 5), .5) + pop(stack(230, 394, 88, 2), .1, -80) + pop(stack(230, 632, 88, 2, { top: 'fa' }), .3, -80) + pop(lab(230, 438, 'LTE packet core') + lab(230, 680, '5G core'), .5) +
    pop(office(346), .4, -60) + pop(office(584) + mast(752, 632, 120), .6, -60) + pop(lab(630, 438, 'Enterprise APN') + lab(630, 680, 'Private 5G', '(for industries)'), .8) +
    pop(homes.map(y => `<path class="la" style="stroke-width:6" d="M972,${y + 14} C1040,${y + 14} 1040,440 1110,440"/>`).join('') + `<path class="l" style="stroke-width:46;stroke-linecap:butt" d="M1150,440 H1380"/><path class="la flow" style="stroke-width:12" d="M1150,440 H1380"/>`, .8) +
    pop(homes.map(house).join(''), .4, -50) + pop(stack(1150, 556, 94), .5, -80) +
    pop(`<circle class="face fp" cx="${gx}" cy="${gy}" r="${r}"/><path class="la" d="M${gx - r},${gy} h${2 * r} M${gx},${gy - r} v${2 * r} M${gx - 70},${gy - 43} h140 M${gx - 70},${gy + 43} h140"/><ellipse class="la" cx="${gx}" cy="${gy}" rx="38" ry="${r}"/>`, .7, -50) +
    pop(lab(916, 680, 'Users') + lab(gx, 680, 'Internet') + tx(1150, 680, '2 Tbps', 'h mid', 'style="font-size:88px"'), 1));

  /* IRIS: a ring pulses around the faulty site */
  const S = [[220, 330], [430, 300], [340, 540], [610, 480], [790, 310]], bad = S[3];
  const fan = (x, y, c) => [-90, 30, 150].map(a => { const p = t => [(x + 58 * Math.cos(t * Math.PI / 180)).toFixed(1), (y + 58 * Math.sin(t * Math.PI / 180)).toFixed(1)]; return `<path class="face ${c}" d="M${x},${y} L${p(a - 27)} A58,58 0 0 1 ${p(a + 27)} Z"/>`; }).join('') + `<circle class="face fg" cx="${x}" cy="${y}" r="11"/>`;
  page('iris', 'IRIS', head('IRIS', 'Network intelligence that watches Zitel’s radio, backhaul and core.'),
    pop(`<rect class="face fp" x="80" y="215" width="850" height="420" rx="16"/>` + [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [1, 4]].map(([a, b]) => `<path class="l" style="stroke-width:6" d="M${S[a]} L${S[b]}"/>`).join('') + draw(`M${S[0]} L${S[1]} L${S[3]}`, 'lb', 1.2, 'stroke-width:10') + `<circle class="lb ring" cx="${bad[0]}" cy="${bad[1]}" r="66"/>` + S.map((p, i) => fan(p[0], p[1], i === 3 ? 'fb' : 'fa')).join(''), .1, -60) + pop(lab(505, 700, 'Finds the cause'), .5) +
    pop(`<path class="l" d="M1040,225 V390 H1480"/><path class="la" style="stroke-width:8" d="M1056,360 C1110,350 1140,290 1190,310 S1250,330 1280,290"/><path class="lb" style="stroke-width:8;stroke-dasharray:4 20" d="M1296,280 C1350,250 1390,270 1460,232"/>`, .5) + pop(lab(1260, 446, 'Forecasts demand'), .7) +
    pop(`<path class="face fb" d="M1136,510 h248 a16,16 0 0 1 16,16 v76 a16,16 0 0 1 -16,16 h-170 l-40,34 v-34 h-38 a16,16 0 0 1 -16,-16 v-76 a16,16 0 0 1 16,-16 Z"/><path style="fill:none;stroke:var(--bg);stroke-width:10;stroke-linecap:round" d="M1156,548 h200 M1156,582 h120"/>`, .8) + pop(lab(1260, 700, 'Answers questions'), 1));

  /* Contact center: the caller's voice moves */
  const human = (x, y) => `<path class="face fp" d="M${x - 100},${y + 190} C${x - 100},${y + 62} ${x + 100},${y + 62} ${x + 100},${y + 190} Z"/><circle class="face fp" cx="${x}" cy="${y}" r="62"/>`;
  const bars = [44, 92, 60, 124, 76, 110, 50].map((h, i) => `<rect class="fa wave" style="animation-delay:${(-i * .7).toFixed(1)}s" x="${444 + i * 32}" y="${430 - h / 2}" width="18" height="${h}" rx="9"/>`).join('');
  page('contact', 'AI contact center', head('AI contact center', 'Zitel processes every call in its own data center, and a person can take over.'),
    pop(`<rect class="l" style="stroke-dasharray:16 14" x="380" y="290" width="710" height="372" rx="20"/>` + tx(735, 706, 'Zitel data center', 's mid fm'), .1) +
    pop(arrow(290, 430, 412) + arrow(695, 430, 812) + arrow(1030, 430, 1222) + `<path class="lb" style="stroke-width:6" d="M920,310 C920,185 185,185 185,310 M171,294 L185,310 L199,294"/>` + tx(553, 260, 'Spoken reply', 's mid'), .9) +
    pop(human(185, 396), .2, -50) + pop(lab(185, 640, 'Customer'), .4) +
    pop(`<rect class="face fp" x="424" y="340" width="258" height="180" rx="14"/>${bars}`, .35, -50) + pop(lab(553, 592, 'Speech to text', 'Own Persian model'), .55) +
    pop(stack(920, 544, 94, 3, { top: 'fb', led: 'fb' }), .5, -50) + pop(lab(920, 592, 'Voice agent', 'Qwen'), .7) +
    pop(human(1335, 396) + `<path class="la" style="stroke-width:10" d="M1267,400 A68,68 0 0 1 1403,400"/><rect class="face fa" x="1254" y="386" width="26" height="48" rx="11"/><rect class="face fa" x="1390" y="386" width="26" height="48" rx="11"/>`, .65, -50) + pop(lab(1335, 640, 'Human agent', 'Gets the transcript'), .85));

  /* AI server: the tuning loop turns around one server */
  const orbit = 'M330,440 A470,200 0 0 1 1270,440 A470,200 0 0 1 330,440';
  const stops = [[-1, -1, 'Adapt', 'to Zitel’s data'], [1, -1, 'Compress', 'to fit the GPU'], [1, 1, 'Serve', 'in batches'], [-1, 1, 'Measure', 'after each change']];
  page('ai-server', 'AI server', head('Zitel AI server', 'Speech recognition, the voice agent and the internal chatbot share one server.'),
    draw(orbit, 'l', .3, 'stroke-width:6') + dot(orbit, 'fa', 20) + pop(rack(610, 276, 380, [...['Speech recognition', 'Voice agent', 'Internal chatbot'].map(t => ({ h: 58, t, c: 'a', led: 3 })), { h: 96, c: 'b', tile: 'NVIDIA A100' }]), .1, -80) +
    stops.map(([a, b, s, t], i) => { const x = 800 + a * 332, y = 440 + b * 141, e = a < 0 ? ' end' : ''; return pop(`<circle class="face fg" cx="${x}" cy="${y}" r="20"/>` + tx(x + a * 10, b < 0 ? y - 74 : y + 62, s, 't' + e) + tx(x + a * 10, b < 0 ? y - 34 : y + 102, t, 's' + e), (.6 + i * .2).toFixed(1)); }).join(''));
})();
