// Fechas de AudioFest, leídas de Google Calendar: un día con evento cuenta como ocupado
const CALENDAR_ID = 'stintegradosinf@gmail.com';
const API_KEY = 'AIzaSyDob3FwirttZkURlM8GuPnTf79_zCL-EY8';
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const clave = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const waLink = texto => 'https://wa.me/5492657295032?text=' + encodeURIComponent(texto);

async function traerOcupados() {
  const hoy = new Date(), ocupados = new Set();
  const desde = new Date(hoy.getFullYear(), hoy.getMonth() - 6, 1).toISOString();
  const hasta = new Date(hoy.getFullYear() + 1, hoy.getMonth() + 1, 1).toISOString();
  const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(CALENDAR_ID)}/events?key=${API_KEY}&timeMin=${desde}&timeMax=${hasta}&singleEvents=true&orderBy=startTime&maxResults=250&fields=items(start,end)`;
  const datos = await (await fetch(url)).json();
  if (datos.error) throw new Error(datos.error.message);
  for (const ev of datos.items || []) {
    if (!ev.start || !ev.end) continue;
    const [a, m, d] = (ev.start.date || ev.start.dateTime.slice(0, 10)).split('-').map(Number);
    const [a2, m2, d2] = (ev.end.date || ev.end.dateTime.slice(0, 10)).split('-').map(Number);
    const dia = new Date(a, m - 1, d), fin = new Date(a2, m2 - 1, d2);
    // En eventos de día completo Google da como final el día siguiente
    if (ev.end.date && fin > dia) fin.setDate(fin.getDate() - 1);
    for (; dia <= fin; dia.setDate(dia.getDate() + 1)) ocupados.add(clave(dia));
  }
  return ocupados;
}

{ // Portada: próximos sábados libres
  const lista = document.querySelector('.sabados');
  if (lista) traerOcupados().then(ocupados => {
    const d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
    let html = '', n = 0;
    for (let i = 0; i < 50 && n < 6; i++, d.setDate(d.getDate() + 7)) {
      if (ocupados.has(clave(d))) continue;
      const fecha = `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;
      html += `<li><a href="${waLink(`Hola AudioFest! Quiero consultar por el sábado ${fecha}.`)}" target="_blank" rel="noopener">Sábado<b>${d.getDate()}</b>${MESES[d.getMonth()]} ${d.getFullYear()}</a></li>`; n++;
    }
    if (n) { lista.innerHTML = html; lista.closest('section').hidden = false; }
  }).catch(e => console.warn('Google Calendar:', e.message));
}

{ // Página Disponibilidad
  const dias = document.getElementById('dias');
  if (dias) {
    const hoy = new Date(), titulo = document.getElementById('mes'), estado = document.getElementById('estado');
    const dialogo = document.querySelector('.formulario'), form = dialogo.querySelector('form');
    let ano = hoy.getFullYear(), mes = hoy.getMonth(), ocupados = null, elegida = '';
    const enPalabras = k => { const [a, m, d] = k.split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; };
    const pintar = () => {
      titulo.textContent = MESES[mes][0].toUpperCase() + MESES[mes].slice(1) + ' ' + ano;
      dias.textContent = '';
      for (let i = new Date(ano, mes, 1).getDay(); i > 0; i--) dias.append(document.createElement('i'));
      const ultimo = new Date(ano, mes + 1, 0).getDate(), inicio = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
      for (let d = 1; d <= ultimo; d++) {
        const f = new Date(ano, mes, d), k = clave(f), pasado = f < inicio, ocupado = ocupados?.has(k), libre = !pasado && !ocupado;
        const el = document.createElement(libre ? 'button' : 'div');
        el.textContent = d;
        el.className = 'dia ' + (ocupado ? 'ocupado' : pasado ? '' : ocupados ? 'libre' : 'sin-dato') + (pasado ? ' pasado' : '') + (+f === +inicio ? ' hoy' : '');
        if (libre) { el.type = 'button'; el.setAttribute('aria-label', `Consultar por el ${enPalabras(k)}`); el.addEventListener('click', () => { elegida = k; dialogo.querySelector('#fecha').textContent = enPalabras(k); dialogo.showModal(); }); }
        else if (ocupado) el.setAttribute('aria-label', `${enPalabras(k)}, ocupado`);
        dias.append(el);
      }
    };
    const mover = n => { const f = new Date(ano, mes + n, 1); ano = f.getFullYear(); mes = f.getMonth(); pintar(); };
    document.getElementById('antes').addEventListener('click', () => mover(-1));
    document.getElementById('despues').addEventListener('click', () => mover(1));
    pintar(); estado.textContent = 'Cargando fechas…';
    traerOcupados().then(o => { ocupados = o; estado.textContent = 'Tocá una fecha verde para consultarla.'; pintar(); })
      .catch(e => { console.warn('Google Calendar:', e.message); estado.textContent = 'No pudimos cargar las fechas ocupadas. Tocá un día y te confirmamos por WhatsApp.'; });
    dialogo.querySelector('.cerrar').addEventListener('click', () => dialogo.close());
    dialogo.addEventListener('click', e => { if (e.target === dialogo) dialogo.close(); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = n => form.elements[n].value.trim();
      const texto = ['Hola AudioFest! Quiero consultar disponibilidad para:', '', `*Fecha:* ${enPalabras(elegida)}`, `*Nombre:* ${v('nombre')}`, `*Teléfono:* ${v('telefono')}`, `*Tipo de evento:* ${v('tipo')}`,
        v('personas') && `*Personas:* ${v('personas')}`, v('lugar') && `*Lugar:* ${v('lugar')}`, v('comentarios') && `*Comentarios:* ${v('comentarios')}`].filter((l, i) => l || i === 1).join('\n');
      open(waLink(texto), '_blank', 'noopener'); dialogo.close(); form.reset();
    });
  }
}
