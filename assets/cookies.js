// Aviso de cookies: Analytics, Instagram y Google Maps no se cargan hasta que la persona los acepta
(function () {
  const en = document.documentElement.lang === 'en';
  const CLAVE = 'cookies-sj';
  const ANO = 365 * 864e5;
  const ID = 'G-X9BEJ5WG8E';
  const politica = document.querySelector('[data-politica]')?.getAttribute('href') || '#cookies';
  const t = en ? {
    titulo: 'Cookies on this site', texto: 'With your permission we use Google Analytics to count visits, and we show Instagram posts and the Google map. If you say no, the site still works.',
    mas: 'More about cookies', si: 'Accept', no: 'Reject', elegir: 'Choose', guardar: 'Save my choice',
    a: 'Statistics (Google Analytics)', e: 'Instagram posts and Google map',
  } : {
    titulo: 'Cookies en esta web', texto: 'Si nos dejas, usamos Google Analytics para contar visitas y mostramos las publicaciones de Instagram y el mapa de Google. Si dices que no, la web funciona igual.',
    mas: 'Más sobre las cookies', si: 'Aceptar', no: 'Rechazar', elegir: 'Elegir', guardar: 'Guardar mi elección',
    a: 'Estadísticas (Google Analytics)', e: 'Publicaciones de Instagram y mapa de Google',
  };

  const leer = () => {
    try {
      const d = JSON.parse(localStorage.getItem(CLAVE));
      return d && Date.now() - d.t < ANO ? d : null;
    } catch { return null; }
  };
  const script = (src) => { const s = document.createElement('script'); s.src = src; s.async = true; document.head.append(s); };

  const cargar = {
    mapa() {
      document.querySelectorAll('iframe[data-src]').forEach((f) => { f.src = f.dataset.src; f.removeAttribute('data-src'); f.hidden = false; });
      document.querySelectorAll('[data-pide="mapa"]').forEach((p) => p.remove());
    },
    instagram() {
      const caja = document.querySelector('.embedsocial-hashtag');
      if (!caja || !caja.hidden) return;
      caja.hidden = false;
      document.querySelectorAll('[data-pide="instagram"]').forEach((p) => p.remove());
      script('https://embedsocial.com/cdn/ht.js');
    },
    analitica() {
      // Ni en local ni en las vistas previas de Netlify se mide nada
      if (window.gtag || /^(localhost|127\.)|--.*\.netlify\.app$/.test(location.hostname)) return;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', ID);
      script('https://www.googletagmanager.com/gtag/js?id=' + ID);
    },
  };
  const aplicar = (d) => { if (d.a) cargar.analitica(); if (d.e) { cargar.mapa(); cargar.instagram(); } };

  const borrarAnalitica = () => {
    const partes = location.hostname.split('.');
    document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter((n) => n.startsWith('_ga')).forEach((n) => {
      document.cookie = `${n}=; Max-Age=0; path=/`;
      for (let i = 0; i < partes.length - 1; i++) document.cookie = `${n}=; Max-Age=0; path=/; domain=.${partes.slice(i).join('.')}`;
    });
  };

  let aviso = null;
  const guardar = (a, e) => {
    const antes = leer();
    try { localStorage.setItem(CLAVE, JSON.stringify({ a, e, t: Date.now() })); } catch { /* sin almacenamiento: se vuelve a preguntar */ }
    aviso?.remove(); aviso = null;
    if (!a) borrarAnalitica();
    // Lo que ya estaba cargado solo se retira recargando
    if (antes && ((antes.a && !a) || (antes.e && !e))) { location.reload(); return; }
    aplicar({ a, e });
  };

  const abrir = (foco) => {
    if (aviso) { if (foco) aviso.focus(); return; }
    const d = leer() || { a: false, e: false };
    aviso = document.createElement('section');
    aviso.className = 'galle'; aviso.tabIndex = -1;
    aviso.setAttribute('aria-label', t.titulo);
    aviso.innerHTML = `<h2>${t.titulo}</h2><p>${t.texto} <a>${t.mas}</a>.</p>
      <div class="ops" hidden><label><input type="checkbox" name="a"><span>${t.a}</span></label><label><input type="checkbox" name="e"><span>${t.e}</span></label></div>
      <div class="bots"><button type="button" class="btn" data-v="si">${t.si}</button><button type="button" class="btn" data-v="no">${t.no}</button><button type="button" class="btn osc" data-v="elegir" aria-expanded="false">${t.elegir}</button></div>`;
    aviso.querySelector('a').href = politica;
    const [ca, ce] = aviso.querySelectorAll('input');
    ca.checked = d.a; ce.checked = d.e;
    aviso.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-v]');
      if (!b) return;
      if (b.dataset.v === 'si') guardar(true, true);
      if (b.dataset.v === 'no') guardar(false, false);
      if (b.dataset.v === 'guardar') guardar(ca.checked, ce.checked);
      if (b.dataset.v === 'elegir') {
        aviso.querySelector('.ops').hidden = false;
        b.textContent = t.guardar; b.dataset.v = 'guardar'; b.removeAttribute('aria-expanded'); ca.focus();
      }
    });
    document.querySelector('.salta').after(aviso);
    if (foco) aviso.focus();
  };

  document.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-cookies]')) { ev.preventDefault(); abrir(true); }
    const p = ev.target.closest('[data-carga]');
    if (p) cargar[p.dataset.carga]();
  });

  const elegido = leer();
  if (elegido) aplicar(elegido); else abrir(false);
})();
