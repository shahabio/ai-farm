/* Our proposal, five pages.
   Option A = 4 GPUs in each server, always color b. Option B = 8 GPUs in each server, always color a. */
(() => {
  const { unit, rack, tx, pop, draw, dot, chip } = KIT;
  const page = (id, name, sub, body) => PAGES.push({ id: 'proposal-' + id, name: 'Our proposal: ' + name, html: `<h2>Our proposal: ${name}</h2><p class="sub">${sub}</p><svg viewBox="0 0 1600 900">${body}</svg>` });
  const lab = (x, y, a, b) => tx(x, y, a, 't mid') + (b ? tx(x, y + 42, b, 's mid fm') : '');

  /* 1 hardware: two racks between three cooling units */
  const cool = (x, d) => pop(`<rect class="fp" style="stroke:var(--a);stroke-width:3" x="${x}" y="190" width="56" height="496" rx="6"/><text class="s mid" transform="translate(${x + 38},476) rotate(-90)">Cooling, 60 kW</text>`, d, -60);
  const farm = (x, n, d) => pop(rack(x, 190, 370, [{ h: 48, t: 'Patch panels' }, { h: 48, t: 'Service switch', c: 'a', led: 4 }, { h: 48, t: 'InfiniBand switch', c: 'b', led: 4 }, { h: 48, t: 'CPU server', led: 3 }, { h: 236, t: 'GPU server ' + n, c: 'b', gpu: 8, solid: 4, led: 3 }]) + tx(x + 185, 738, 'Rack ' + n, 't mid'), d, -60);
  const tiles = (x, y, rows = 1) => Array.from({ length: 8 * rows }, (_, i) => `<rect class="fb" x="${x + i % 4 * 50 + (i % 8 > 3 ? 216 : 0)}" y="${y + (i >> 3) * 50}" width="42" height="42" rx="4"/>`).join('');
  const link = 'M526,286 H622', fast = 'M526,344 H622';
  page('hardware', 'hardware', 'In-house AI for 250 users, on two servers with NVIDIA H200 GPUs.',
    cool(80, .1) + cool(546, .3) + cool(1012, .5) + farm(156, 'A', .15) + farm(622, 'B', .35) + draw(link, 'la', 1, 'stroke-width:7') + draw(fast, 'lb', 1.1, 'stroke-width:7') + dot(link, 'fa', 6) +
    pop(tx(1112, 226, 'Option A', 't') + tiles(1112, 252) + tx(1112, 368, '8 GPUs', 'h') + tx(1112, 412, '1,128 GB of GPU memory'), .8) +
    pop(tx(1112, 512, 'Option B', 't') + tiles(1112, 538, 2) + tx(1112, 708, '16 GPUs', 'h') + tx(1112, 752, '2,256 GB of GPU memory'), 1.1));

  /* 2 high availability: every 16 s server B stops for a while and A takes its questions */
  const pair = (x, n, d) => [272, 572].map((y, i) => pop(unit(x, y, 200, 76, { t: `${n} ${i + 1}`, c: 'a', led: 2 }), d + i * .1, -40)).join('');
  const person = (x, y, k) => `<g transform="translate(${x},${y}) scale(${k})"><path class="face fa" d="M-62,128 C-62,36 62,36 62,128 Z"/><circle class="face fa" r="38"/></g>`;
  const wire = (d, t) => draw(d, 'la', t, 'stroke-width:6');
  const gpus = (y, n) => rack(1140, y, 380, [{ h: 128, t: 'GPU server ' + n, c: 'b', gpu: 4, led: 3 }]);
  page('ha', 'high availability', 'If one server stops, the other carries everyone. Target: new questions work again within 30 seconds.',
    wire('M230,430 C280,430 270,310 330,310', .4) + wire('M230,470 C280,470 270,610 330,610', .4) + wire('M530,310 H590 M530,610 H590', .6) + wire('M790,310 H850 M790,610 H850', .8) +
    wire('M1050,310 H1140 M1050,610 C1100,610 1090,330 1140,330', 1) + `<g class="ha-up">${wire('M1050,610 H1140 M1050,310 C1100,310 1090,590 1140,590', 1)}</g>` +
    dot('M230,430 C280,430 270,310 330,310 H1140', 'fa', 12) +
    pop(person(158, 400, 1) + lab(158, 586, '250 users'), .1) + pair(330, 'Firewall', .3) + pair(590, 'Switch', .45) + pair(850, 'Router', .6) +
    pop(gpus(232, 'A') + `<g class="ha-up">${tx(1330, 214, '64 questions', 't mid')}</g><g class="ha-down">${tx(1330, 214, '128 questions', 't mid')}</g>`, .8, -40) +
    pop(`<g class="ha-dim">${gpus(532, 'B')}</g><g class="ha-up">${tx(1330, 734, '64 questions', 't mid')}</g><g class="ha-down">${tx(1330, 734, 'Stopped', 't mid')}</g>`, .9, -40) +
    draw('M1330,388 V424 M1330,496 V532', 'li', 1.2, 'stroke-width:6') + pop(tx(1330, 470, 'Documents in both racks', 's mid'), 1.2) +
    pop(unit(330, 706, 300, 62, { t: 'Voting server', led: 2 }) + tx(654, 730, 'Third vote, outside both racks', 's fm') + tx(654, 768, 'Own power and network', 's fm'), 1.4));

  /* 3 software: what runs on the CPU and GPU servers, the way in (top) and the way back (bottom) */
  const shield = '<path class="face fa" d="M0,-84 L74,-56 V4 C74,48 40,72 0,88 C-40,72 -74,48 -74,4 V-56 Z"/><path style="fill:none;stroke:var(--bg);stroke-width:15;stroke-linecap:round;stroke-linejoin:round" d="M-32,2 L-8,28 L36,-24"/>';
  const disk = '<path class="face fg" d="M-78,-52 v104 a78,26 0 0 0 156,0 v-104"/><path class="li" d="M-78,0 a78,26 0 0 0 156,0"/><ellipse class="face fa" cy="-52" rx="78" ry="26"/>';
  const card = (x, y, w, h, c, icon, a, b) => `<rect class="fp" style="stroke:var(--${c});stroke-width:4" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/><g transform="translate(${x + 62},${y + h / 2}) scale(.48)">${icon}</g>` + tx(x + 122, y + h / 2 - 6, a, 't') + tx(x + 122, y + h / 2 + 34, b, 's fm');
  const zone = (x, w, name, d) => pop(`<rect class="fg" style="stroke:var(--line);stroke-width:4" x="${x}" y="230" width="${w}" height="370" rx="12"/>` + tx(x + 4, 214, name, 's fm'), d);
  const layer = (y, a, b, d) => pop(`<rect class="face fp" x="390" y="${y}" width="1130" height="68" rx="8"/>` + tx(418, y + 46, a, 't') + tx(1494, y + 45, b, 's end fm'), d, 40);
  const ask = 'M320,365 C370,365 360,309 414,309', find = 'M628,364 V398', pick = 'M842,440 C866,440 850,390 874,390', toA = 'M982,390 C1034,390 1028,325 1080,325', toB = 'M982,390 C1034,390 1028,491 1080,491', back = 'M1060,574 H218 a18,18 0 0 1 -18,-18 V462';
  const w7 = 'stroke-width:7';
  page('software', 'software', 'Search and routing run on the CPU servers. The AI model runs on the GPU servers.',
    zone(390, 620, 'CPU servers', .1) + zone(1060, 460, 'GPU servers, vLLM or SGLang', .2) +
    draw(back, 'li', 1.5, w7) + draw('M182,480 L200,458 L218,480', 'li', 2.2, w7) +
    draw(ask, 'la', .5, w7) + draw(find, 'la', .7, w7) + draw(pick, 'la', .9, w7) + draw(toA, 'lb', 1.1, w7) + draw(toB, 'lb', 1.1, w7) +
    dot(ask, 'fa', 8) + dot(back, 'fi', 16, 3) +
    pop(tx(84, 214, '250 users', 's fm') + '<rect class="face fp" x="80" y="275" width="240" height="180" rx="12"/><path class="li" d="M80,318 H320"/><path class="la" style="stroke-width:11" d="M116,420 H232"/>' + tx(114, 380, 'Portal', 't'), .3, -40) +
    pop(card(414, 254, 428, 110, 'a', shield, 'Sign-in, access', 'OIDC or SAML'), .5, -40) +
    pop(card(414, 398, 428, 110, 'a', disk, 'Document search', 'Milvus, BGE-M3'), .7, -40) +
    pop('<path class="face fa" d="M926,334 L982,390 L926,446 L870,390 Z"/><path style="fill:none;stroke:var(--bg);stroke-width:8;stroke-linecap:round;stroke-linejoin:round" d="M900,390 H917 L944,370 M917,390 L944,410"/>' + tx(926, 494, 'AI router', 't mid'), .9, -40) +
    pop(card(1080, 250, 420, 150, 'b', chip, 'DeepSeek Flash', 'V4.1, server A'), 1.1, -40) + pop(card(1080, 416, 420, 150, 'b', chip, 'DeepSeek Flash', 'V4.1, server B'), 1.2, -40) +
    pop(tx(418, 556, 'Answer with sources'), 1.7) +
    layer(618, 'Kubernetes', 'keeps two copies running', 1.4) + layer(698, 'Ubuntu Server', 'on every server', 1.5) +
    pop('<rect class="face fp" x="80" y="618" width="240" height="148" rx="8"/>' + tx(108, 664, 'Grafana', 't') + '<path class="la wave" style="stroke-width:7" d="M108,734 L142,712 L176,726 L216,692 L254,718 L292,700"/>', 1.6, 40));

  /* 4 AI router: five rules decide between our own servers and an outside provider */
  const home = 'M910,400 C980,400 960,300 1040,300', out = 'M910,520 C980,520 960,650 1040,650';
  page('router', 'AI router', 'Our own AI answers first. Claude or GPT helps when it is allowed.',
    draw('M250,460 H560', 'li', .4, 'stroke-width:7') + draw(home, 'lb', .9, 'stroke-width:9') + draw(out, 'la', 1.1, 'stroke-width:7') + dot('M250,460 H560', 'fi', 10) + dot(home, 'fb', 10, 2) +
    pop(`<path class="face fp" d="M100,376 H260 a18,18 0 0 1 18,18 V506 a18,18 0 0 1 -18,18 H176 L132,566 V524 H100 a18,18 0 0 1 -18,-18 V394 a18,18 0 0 1 18,-18 Z"/>` + tx(180, 482, '?', 'h mid', 'style="font-size:92px"') + lab(180, 624, 'Question'), .1) +
    pop(rack(560, 212, 350, ['Privacy', 'Difficulty', 'Load', 'Health', 'Budget'].map(t => ({ h: 82, t, cls: 't', c: 'a', led: 3 }))) + lab(735, 744, 'AI router'), .3, -60) +
    pop(`<path class="face fg" d="M1040,420 V230 L1280,178 L1520,230 V420 Z"/>` + tx(1072, 268, 'In-house', 's fm') + tx(1072, 314, 'DeepSeek Flash', 't') + unit(1072, 338, 200, 60, { t: 'Server A', c: 'b', led: 3 }) + unit(1288, 338, 200, 60, { t: 'Server B', c: 'b', led: 3 }), .7, -60) +
    pop(`<path class="face fp" d="M1120,760 C1010,760 1010,630 1110,626 C1130,548 1250,530 1300,584 C1370,540 1460,580 1456,642 C1540,650 1540,760 1450,760 Z"/>` + lab(1284, 672, 'Claude or GPT', 'hard questions, if approved'), .9, 60) +
    draw('M1130,420 V590', 'li', 1.4, 'stroke-width:5;stroke-dasharray:1') + pop(tx(1156, 468, 'A small sample is checked,') + tx(1156, 508, 'a person settles any doubt', 's fm'), 1.5) +
    pop(`<rect class="face fa" x="918" y="684" width="88" height="46" rx="23"/><circle class="face fi" cx="983" cy="707" r="17"/>` + tx(962, 770, 'Off switch', 's mid'), 1.3));

  /* 5 estimated measurements: four factors, options A and B */
  const X0 = 960, R = 66, C = 2 * Math.PI * R, col = ['fb', 'fa'];
  const rows = y => [0, 42, 100, 142].map(d => y + d);
  const names = y => tx(690, y + 48, 'Both running') + tx(690, y + 148, 'One down') + rows(y).map((v, i) => tx(X0 - 18, v + 28, 'AB'[i % 2], 't end')).join('');
  const grow = (x, y, w, c, d, o = 1) => `<rect class="grow ${c}" style="--d:${d}s;opacity:${o}" x="${x}" y="${y}" width="${w}" height="34" rx="4"/>`;
  const time = [[13, 26], [7, 16], [26, 52], [13, 26]].map(([a, b], i) => { const y = rows(252)[i], d = .6 + i * .15; return grow(X0, y, a * 8 - 2, col[i % 2], d, .45) + grow(X0 + a * 8, y, (b - a) * 8, col[i % 2], d + .5) + pop(tx(X0 + a * 4, y + 27, a, 's mid') + tx(X0 + (b > 24 && b < 35 ? 35 : b) * 8 + 16, y + 29, b + ' s', 't'), d + .7, 0); }).join('');
  const rate = [40, 60, 20, 40].map((v, i) => { const y = rows(560)[i], d = 1 + i * .15; return grow(X0, y, v * 7, col[i % 2], d) + pop(tx(X0 + v * 7 + 16, y + 29, i === 2 ? 'about 20' : v, 't'), d + .6, 0); }).join('');
  page('estimates', 'estimates', 'Targets to test, with 128 questions at once. A has 4 GPUs in each server, B has 8.',
    pop(tx(80, 230, 'Performance', 't') + `<circle cx="156" cy="340" r="${R}" style="fill:none;stroke:var(--line);stroke-width:26"/><circle cx="156" cy="340" r="${R}" transform="rotate(-90 156 340)" style="fill:none;stroke:var(--ink);stroke-width:26;stroke-dasharray:${(C * .99).toFixed(1)} ${C.toFixed(1)}"/>` + tx(268, 348, '99%', 'h') + tx(268, 392, 'of answers accepted') + tx(268, 430, '248 of 250 test questions', 's fm'), .2) +
    pop(tx(80, 538, 'Token Usage', 't') + '<rect class="fm" x="80" y="566" width="380" height="76" rx="5"/><rect class="fi" x="464" y="566" width="20" height="76" rx="5"/>' + tx(268, 614, '9,488 in', 't mid fg') + tx(500, 614, '512 out', 's') + tx(80, 722, '10,000', 'h') + tx(278, 722, 'tokens per question, at most'), .4) +
    pop(tx(690, 230, 'Response Time', 't') + tx(X0, 230, 'first word, then full answer', 's fm') + names(252), .4) + time +
    draw(`M${X0 + 280},244 V440`, 'li', 1.4, 'stroke-width:3') + pop(tx(X0 + 280, 472, '35 s limit', 's mid'), 1.5) +
    pop(tx(690, 538, 'Token/Second', 't') + tx(X0, 538, 'for each user, at least', 's fm') + names(560), .8) + rate);
})();
