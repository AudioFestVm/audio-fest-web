// ═══ FIESTAS Y PROMO: se ocultan solas al pasar la fecha ═══
// data-hasta="AAAA-MM-DD" = último día en que se muestra
document.querySelectorAll('[data-hasta]').forEach(el => {
  if (new Date() > new Date(el.dataset.hasta + 'T23:59:59')) el.classList.add('fuera-de-fecha');
});

// Guirnalda del ancho de la pantalla
(function guirnalda() {
  const caja = document.querySelector('.guirnalda');
  if (!caja || caja.classList.contains('fuera-de-fecha')) return;
  const colores = ['#ff4b3e', '#ffc247', '#3ccf6e', '#4aa8ff'];
  function dibujar() {
    const ancho = caja.offsetWidth, paso = 130, n = Math.ceil(ancho / paso);
    let cable = 'M0 4', focos = '';
    for (let i = 0; i < n; i++) {
      const x = i * paso;
      cable += ` Q${x + paso / 2} 40 ${x + paso} 4`;
      [0.2, 0.5, 0.8].forEach((t, k) => {
        const y = 4 * (1 - t) ** 2 + 80 * t * (1 - t) + 4 * t * t;
        const c = colores[(i * 3 + k) % 4];
        focos += `<ellipse class="foco" cx="${x + paso * t}" cy="${y + 8}" rx="5" ry="7.5" fill="${c}" style="filter:drop-shadow(0 0 6px ${c})"/>`;
      });
    }
    caja.innerHTML = `<svg width="${n * paso}" height="46" aria-hidden="true"><path d="${cable}" fill="none" stroke="#1d3b28" stroke-width="2.5"/>${focos}</svg>`;
  }
  dibujar();
  window.addEventListener('resize', dibujar);
})();

// Nieve suave en el inicio
(function nieve() {
  const c = document.getElementById('nieveCanvas');
  if (!c || c.classList.contains('fuera-de-fecha') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const x = c.getContext('2d');
  const medir = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
  medir();
  window.addEventListener('resize', medir);
  const copos = Array.from({ length: innerWidth < 768 ? 35 : 70 }, () => ({
    x: Math.random(), y: Math.random(), r: Math.random() * 2.4 + 1, v: Math.random() * 0.6 + 0.3, f: Math.random() * 6.3
  }));
  (function caer() {
    x.clearRect(0, 0, c.width, c.height);
    x.fillStyle = 'rgba(255,255,255,0.75)';
    copos.forEach(p => {
      p.y += p.v / c.height; p.f += 0.01;
      if (p.y > 1.02) { p.y = -0.02; p.x = Math.random(); }
      x.beginPath(); x.arc(p.x * c.width + Math.sin(p.f) * 14, p.y * c.height, p.r, 0, 6.3); x.fill();
    });
    requestAnimationFrame(caer);
  })();
})();
