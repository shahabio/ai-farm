/* Questions, in three groups. */
(() => {
  const { tx, pop } = KIT;
  /* one small icon per category, each in a box from -20 to 20 */
  const icon = {
    chip: '<path fill="currentColor" fill-rule="evenodd" d="M-12,-12 H12 V12 H-12 Z M-5,-5 V5 H5 V-5 Z"/><path fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" d="M-6,-18 V-12 M6,-18 V-12 M-6,18 V12 M6,18 V12 M-18,-6 H-12 M-18,6 H-12 M18,-6 H12 M18,6 H12"/>',
    bars: '<path fill="currentColor" d="M-18,6 h9 v12 h-9 Z M-4.5,-5 h9 v23 h-9 Z M9,-18 h9 v36 h-9 Z"/>',
    building: '<path fill="currentColor" fill-rule="evenodd" d="M-18,-6 L0,-19 L18,-6 Z M-15,-2 H15 V18 H-15 Z M-4,6 V18 H4 V6 Z"/>',
  };
  const big = 'style="font-size:38px"';
  /* left edge of the column, icon and heading, then a bullet and a two-line question per row */
  const group = (x, d, c, ic, t, list) => pop(`<g style="color:var(--${c})" transform="translate(${x + 28},202) scale(1.5)">${icon[ic]}</g>` + tx(x + 72, 217, t, 't', 'style="font-size:42px"'), d, -30) +
    list.map(([q, r], i) => pop(`<circle fill="var(--${c})" cx="${x + 28}" cy="${294 + i * 126}" r="8"/>` + tx(x + 72, 307 + i * 126, q, 's', big) + tx(x + 72, 353 + i * 126, r, 's', big), (d + .2 + i * .15).toFixed(2), 40)).join('');
  PAGES.push({
    id: 'questions', name: 'Questions',
    html: '<h2>Questions</h2><svg viewBox="0 0 1600 900">' +
      group(80, .2, 'a', 'chip', 'How you use AI', [['What will you', 'use AI for?'], ['Why DeepSeek Flash?', 'Open to others?'], ['Which AI tools', 'do you use now?'], ['API, router or own?', 'One key or many?']]) +
      group(590, .5, 'b', 'bars', 'How much you use', [['How many users,', 'and at peak hours?'], ['How many tokens', 'per day?'], ['How many requests', 'per minute?'], ['How much extra', 'room to grow?']]) +
      group(1100, .8, 'a', 'building', 'Your site', [['Power and cooling,', 'total and per rack?'], ['Do you have', 'a data center?']]) + '</svg>',
  });
})();
