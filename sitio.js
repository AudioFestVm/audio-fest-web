// AudioFest: menú, fechas de temporada, luces de la portada, galería y videos
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// data-hasta="AAAA-MM-DD" = último día en que se muestra ese bloque
document.querySelectorAll('[data-hasta]').forEach(el => {
  if (new Date() > new Date(el.dataset.hasta + 'T23:59:59')) el.classList.add('fuera-de-fecha');
});

{ // Menú del celular
  const menu = document.querySelector('.menu'), boton = document.querySelector('.abrir');
  const poner = si => { menu.classList.toggle('abierto', si); boton.setAttribute('aria-expanded', si); };
  boton.addEventListener('click', () => poner(!menu.classList.contains('abierto')));
  addEventListener('keydown', e => { if (e.key === 'Escape') poner(false); });
}

{ // Luces: los haces siguen al mouse y los botones cambian el color
  const lienzo = document.getElementById('haces');
  if (lienzo) {
    const x = lienzo.getContext('2d'), portada = lienzo.parentElement, foto = portada.querySelector('img');
    let color = [176, 77, 255], actual = [...color], mira = null, visible = true, pedido = 0, W, H;
    const medir = () => { W = lienzo.width = Math.ceil(lienzo.offsetWidth / 2); H = lienzo.height = Math.ceil(lienzo.offsetHeight / 2); };
    const haces = [.46, .58, .70, .82, .94].map((p, i) => ({ p, fase: i * 1.3, a: 0 }));
    const dibujar = t => {
      pedido = 0;
      actual = actual.map((v, i) => calmo ? color[i] : v + (color[i] - v) * .06);
      const c = actual.map(Math.round).join(',');
      x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
      for (const h of haces) {
        const ox = h.p * W, oy = -10, largo = H * 1.15;
        const meta = mira ? Math.atan2(mira.x * W - ox, Math.max(mira.y * H, 60)) : Math.sin(t / 2300 + h.fase) * .42;
        h.a = calmo ? Math.sin(h.fase) * .35 : h.a + (Math.max(-1, Math.min(1, meta)) - h.a) * .05;
        x.save(); x.translate(ox, oy); x.rotate(-h.a);
        const g = x.createLinearGradient(0, 0, 0, largo);
        g.addColorStop(0, `rgba(${c},.85)`); g.addColorStop(.25, `rgba(${c},.34)`); g.addColorStop(1, `rgba(${c},0)`);
        x.fillStyle = g;
        for (const k of [.05, .1, .15]) { x.beginPath(); x.moveTo(-3, 0); x.lineTo(3, 0); x.lineTo(largo * k, largo); x.lineTo(-largo * k, largo); x.globalAlpha = .4; x.fill(); }
        x.restore();
      }
      if (visible && !calmo) pedir();
    };
    const pedir = () => { if (!pedido) pedido = requestAnimationFrame(dibujar); };
    medir(); pedir();
    addEventListener('resize', () => { medir(); pedir(); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) pedir(); }).observe(portada);
    portada.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const r = portada.getBoundingClientRect(); mira = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; } });
    portada.addEventListener('pointerleave', () => { mira = null; });
    const botones = document.querySelectorAll('.luces button');
    botones.forEach(b => b.addEventListener('click', () => {
      botones.forEach(o => o.setAttribute('aria-pressed', o === b));
      color = b.dataset.rgb.split(',').map(Number);
      foto.style.filter = `hue-rotate(${b.dataset.giro}deg)`;
      pedir();
    }));
  }
}

{ // Guirnalda de fin de año
  const caja = document.querySelector('.guirnalda');
  if (caja && !caja.classList.contains('fuera-de-fecha')) {
    const colores = ['#ff4b3e', '#ffc247', '#3ccf6e', '#4aa8ff'], paso = 130;
    const dibujar = () => {
      const n = Math.ceil(caja.offsetWidth / paso); let cable = 'M0 4', focos = '';
      for (let i = 0; i < n; i++) {
        const x = i * paso; cable += ` Q${x + paso / 2} 40 ${x + paso} 4`;
        [.2, .5, .8].forEach((t, k) => { const y = 4 * (1 - t) ** 2 + 80 * t * (1 - t) + 4 * t * t; focos += `<ellipse class="foco" cx="${x + paso * t}" cy="${y + 8}" rx="4.5" ry="7" fill="${colores[(i * 3 + k) % 4]}"/>`; });
      }
      caja.innerHTML = `<svg width="${n * paso}" height="46"><path d="${cable}" fill="none" stroke="#0d3a25" stroke-width="2.5"/>${focos}</svg>`;
    };
    dibujar(); addEventListener('resize', dibujar);
  }
}

{ // Nieve de fin de año
  const c = document.getElementById('nieve');
  if (c && !calmo && !c.classList.contains('fuera-de-fecha')) {
    const x = c.getContext('2d'), medir = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    medir(); addEventListener('resize', medir);
    const copos = Array.from({ length: innerWidth < 768 ? 22 : 45 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + .8, v: Math.random() * .6 + .3, f: Math.random() * 6.3 }));
    (function caer() {
      requestAnimationFrame(caer);
      if (scrollY > c.height) return;
      x.clearRect(0, 0, c.width, c.height); x.fillStyle = 'rgba(255,255,255,.7)';
      copos.forEach(p => { p.y += p.v / c.height; p.f += .01; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); } x.beginPath(); x.arc(p.x * c.width + Math.sin(p.f) * 14, p.y * c.height, p.r, 0, 6.3); x.fill(); });
    })();
  }
}

{ // Galería: foto en grande
  const visor = document.querySelector('.visor'), fotos = [...document.querySelectorAll('.fotos button')];
  if (visor) {
    const img = visor.querySelector('img'); let n = 0;
    const ver = i => { n = (i + fotos.length) % fotos.length; img.src = fotos[n].dataset.grande; img.alt = fotos[n].querySelector('img').alt; };
    fotos.forEach((b, i) => b.addEventListener('click', () => { ver(i); visor.showModal(); }));
    visor.querySelector('.antes').addEventListener('click', () => ver(n - 1));
    visor.querySelector('.despues').addEventListener('click', () => ver(n + 1));
    visor.querySelector('.salir').addEventListener('click', () => visor.close());
    visor.addEventListener('click', e => { if (e.target === visor) visor.close(); });
    visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') ver(n - 1); if (e.key === 'ArrowRight') ver(n + 1); });
  }
}

{ // Videos de YouTube
  const caja = document.querySelector('.reproductor');
  if (caja) {
    const marco = caja.querySelector('div');
    document.querySelectorAll('.videos button').forEach(b => b.addEventListener('click', () => {
      marco.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0" title="Video de AudioFest" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      caja.showModal();
    }));
    caja.addEventListener('close', () => { marco.innerHTML = ''; });
    caja.addEventListener('click', e => { if (e.target === caja) caja.close(); });
    caja.querySelector('.redondo').addEventListener('click', () => caja.close());
  }
}

{ // Video de la pista: corre solo cuando está en pantalla y se puede pausar
  const video = document.querySelector('.en-vivo video'), pausa = document.querySelector('.pausa');
  if (video) {
    let quiero = !calmo;
    const texto = () => { pausa.textContent = quiero ? 'Pausar video' : 'Reproducir video'; };
    const correr = () => video.play().catch(() => { quiero = false; texto(); });
    texto();
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) video.pause(); else if (quiero) correr(); }, { threshold: .15 }).observe(video);
    pausa.addEventListener('click', () => { quiero = !quiero; texto(); quiero ? correr() : video.pause(); });
  }
}

{ // Contador de visitas (servicio gratuito Abacus): suma una por sesión, no por página
  const caja = document.querySelector('.visitas');
  const enVivo = ['audiofestvm.github.io', 'audiofest.com.ar', 'www.audiofest.com.ar'].includes(location.hostname);
  if (caja && enVivo) {
    let contada = false;
    try { contada = !!sessionStorage.getItem('visita'); } catch {}
    fetch(`https://abacus.jasoncameron.dev/${contada ? 'get' : 'hit'}/audiofestvm/visitas-web`)
      .then(r => r.ok ? r.json() : Promise.reject(new Error(r.status)))
      .then(({ value }) => {
        if (!Number.isFinite(value)) return;
        try { sessionStorage.setItem('visita', '1'); } catch {}
        caja.querySelector('b').textContent = value.toLocaleString('es-AR');
        caja.querySelector('span').textContent = value === 1 ? 'visita' : 'visitas';
        caja.hidden = false;
      }).catch(e => console.warn('Contador:', e.message));
  }
}
