/* Scene life, drawn in code over the existing art: dust in the light, fog, candlelight, drifting lights in Pip's room,
   portraits that breathe, a hop on lines that end with "!", and Pip's flickering glow. Screen shake and Flashes in Options turn the stronger parts off. */
const ambEl = document.createElement('div');
ambEl.id = 'amb';
ambEl.setAttribute('aria-hidden', 'true');
$('#world').insertBefore(ambEl, $('#spots'));
const AMB = {
  shop: 'dust',
  shopnight: 'dust night',
  agency: 'dust',
  comics: 'dust',
  corner: 'dust',
  hall: 'fog candle',
  door: 'fog',
  classroom: 'candle',
  dorm: 'fog',
  dorm_dawn: 'fog dawn',
  piproom: 'wisps candle'
};
const rnd = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
function ambSet() {
  const k = AMB[curBg] || '';
  if (ambEl.dataset.k === k) return;
  ambEl.dataset.k = k;
  ambEl.className = k;
  const n = k.includes('wisps') ? 7 : k.includes('dust') ? 16 : 0;
  ambEl.innerHTML =
    (k.includes('fog') ? '<b class="fg"></b><b class="fg f2"></b>' : '') +
    (k.includes('candle') ? '<b class="cd"></b>' : '') +
    Array.from(
      { length: n },
      () =>
        `<i style="left:${rnd(2, 98)}%;top:${rnd(5, 90)}%;--d:${rnd(9, 20)}s;--dl:-${rnd(0, 20)}s;--s:${rnd(0.5, 1.3)}"></i>`
    ).join('');
}
const _drawBg = drawBg;
drawBg = function (id) {
  _drawBg(id);
  ambSet();
};
/* a quick hop when a line ends with an exclamation mark */
const _showLine = showLine;
showLine = function (kind, who, text) {
  _showLine(kind, who, text);
  if (kind === 'say' && /!["'’”]?$/.test(text.trim())) {
    const w = who.replace(/c$/, '');
    document.querySelectorAll(`.tp[data-w="${w}"]`).forEach(t => {
      t.classList.remove('hop');
      void t.offsetWidth;
      t.classList.add('hop');
      t.addEventListener('animationend', e => {
        if (e.animationName === 'hop') t.classList.remove('hop');
      });
    });
  }
};
