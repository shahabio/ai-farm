/* Estimated cost: total price of each option, in euros. Each option has two racks with one GPU server and one CPU server. */
(() => {
  const { rack, tx, pop } = KIT;
  const X = 800, W = 720, MAX = 1415146;
  const box = (x, y, r, solid, d) => pop(rack(x, y, 330, [{ h: 52, t: 'CPU server ' + r, led: 3 }, { h: 148, t: 'GPU server ' + r, c: 'b', gpu: 8, solid, led: 3 }]), d, -60);
  const option = (n, y, solid, total, c, d) => box(80, y, 'A', solid, d) + box(430, y, 'B', solid, d + .15) +
    pop(tx(X, y + 30, 'Option ' + n, 't') + tx(X + W, y + 30, `${solid * 2} × NVIDIA H200, 141 GB`, 's end') + tx(X, y + 120, '€' + total.toLocaleString('en-US'), 'h', 'style="font-size:96px"') + tx(X, y + 164, 'Total for all 4 servers'), d + .3) +
    `<rect class="grow ${c}" style="--d:${d + .5}s" x="${X}" y="${y + 186}" width="${(total / MAX * W).toFixed(1)}" height="50" rx="5"/>`;
  PAGES.push({
    id: 'cost', name: 'Estimated cost',
    html: `<h2>Estimated cost</h2><p class="sub">Each rack has one GPU server (Supermicro 5126GS-TNRT2) and one CPU server (Supermicro X14DBI-T).</p><svg viewBox="0 0 1600 900">
      ${option('A', 200, 4, 1044800, 'fb', .1)}${option('B', 490, 8, 1415146, 'fa', .5)}${pop(tx(245, 776, 'Rack A', 't mid') + tx(595, 776, 'Rack B', 't mid'), 1)}</svg>`,
  });
})();
