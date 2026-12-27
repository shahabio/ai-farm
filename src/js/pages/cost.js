/* Estimated cost: total price of each option, in euros. Each option has two racks with one GPU server and one CPU server.
   The parts are the same in both options, so they are listed once below the racks. */
(() => {
  const { rack, unit, tx, pop } = KIT;
  const X = 800, W = 720, MAX = 1895749;
  const box = (x, y, r, solid, d) => pop(rack(x, y, 330, [{ h: 46, t: 'CPU server ' + r, led: 3 }, { h: 100, t: 'GPU server ' + r, c: 'b', gpu: 8, cols: 8, solid, led: 3 }]), d, -60);
  const option = (n, y, solid, total, c, d) => box(80, y, 'A', solid, d) + box(430, y, 'B', solid, d + .15) +
    pop(tx(X, y + 28, 'Option ' + n, 't') + tx(X + W, y + 28, `${solid * 2} × NVIDIA H200, 141 GB`, 's end') + tx(X, y + 116, '€' + total.toLocaleString('en-US'), 'h', 'style="font-size:88px"') + tx(X + W, y + 116, 'Total for all 4 servers', 's end'), d + .3) +
    `<rect class="grow ${c}" style="--d:${d + .5}s" x="${X}" y="${y + 144}" width="${(total / MAX * W).toFixed(1)}" height="40" rx="5"/>`;
  PAGES.push({
    id: 'cost', name: 'Estimated cost',
    html: `<h2>Estimated cost</h2><p class="sub">Each rack has one GPU server and one CPU server.</p><svg viewBox="0 0 1600 900">
      ${option('A', 186, 4, 1266160, 'fb', .1)}${option('B', 394, 8, 1895749, 'fa', .4)}${pop(tx(245, 616, 'Rack A', 't mid') + tx(595, 616, 'Rack B', 't mid'), .7)}
      ${pop(unit(80, 648, 710, 116, { t: 'Each CPU server: Supermicro X14DBI-T', spec: ['2 × Intel Xeon 6730P', '16 × 32 GB Micron DDR5-6400'], led: 3 }), .9)}
      ${pop(unit(810, 648, 710, 116, { t: 'Each GPU server: Supermicro 5126GS-TNRT2', spec: ['2 × AMD EPYC 9455', '24 × 96 GB Micron DDR5-6400'], c: 'b', led: 3 }), 1.05)}</svg>`,
  });
})();
