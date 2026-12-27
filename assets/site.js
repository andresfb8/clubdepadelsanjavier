// Comportamiento común de todas las páginas
(function () {
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const en = document.documentElement.lang === 'en';
  document.documentElement.classList.add('js');

  // Menú móvil
  const boton = document.querySelector('[data-menu]');
  const menu = document.getElementById('menu');
  if (boton && menu) {
    const abrir = (si) => {
      menu.hidden = !si;
      boton.setAttribute('aria-expanded', String(si));
      boton.textContent = si ? (en ? 'Close' : 'Cerrar') : (en ? 'Menu' : 'Menú');
      document.body.style.overflow = si ? 'hidden' : '';
    };
    boton.addEventListener('click', () => abrir(menu.hidden));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => abrir(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { abrir(false); boton.focus(); } });
    matchMedia('(min-width: 1000px)').addEventListener('change', () => abrir(false));
  }

  // Cabecera: fondo al bajar
  const cab = document.querySelector('.cab');
  if (cab) {
    const f = () => cab.classList.toggle('baja', scrollY > 24);
    addEventListener('scroll', f, { passive: true }); f();
  }

  if (quieto) $$('video').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });

  // Selector con pestañas (portada de A)
  $$('[role="tablist"]').forEach((lista) => {
    const tabs = $$('[role="tab"]', lista);
    const elegir = (t, foco) => {
      tabs.forEach((x) => {
        const si = x === t;
        x.setAttribute('aria-selected', String(si));
        x.tabIndex = si ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !si;
      });
      if (foco) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => elegir(t));
      t.addEventListener('keydown', (e) => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); elegir(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    elegir(tabs[0]);
  });

  // Mensaje de WhatsApp a medida
  const form = document.querySelector('[data-mensaje]');
  if (form) {
    const frases = {
      adultos: 'me interesa la escuela de adultos', menores: 'busco clases para mi hijo o hija',
      particular: 'quiero una clase particular', competir: 'quiero jugar las ligas y los minitorneos',
      viaje: 'voy unos días y quiero jugar al pádel',
    };
    const niveles = { cero: 'Empezamos de cero', medio: 'El nivel es medio', alto: 'El nivel es avanzado' };
    const cuando = { manana: 'nos viene mejor por la mañana', tarde: 'nos viene mejor por la tarde', igual: 'tenemos horario flexible' };
    const uno = { cero: 'Empiezo de cero', medio: 'Tengo nivel medio', alto: 'Tengo nivel avanzado' };
    const cuandoUno = { manana: 'me viene mejor por la mañana', tarde: 'me viene mejor por la tarde', igual: 'tengo horario flexible' };
    const ingles = (d) => {
      const hijo = d.get('quien') === 'menores';
      const q = { adultos: "I'm interested in adult classes", menores: "I'm looking for classes for my child", particular: "I'd like a private lesson", competir: "I'd like to play in the leagues and mini-tournaments", viaje: "I'm coming for a few days and I'd like to play padel" }[d.get('quien')];
      const n = { cero: 'beginner', medio: 'intermediate', alto: 'advanced' }[d.get('nivel')];
      const c = { manana: 'mornings suit us best', tarde: 'evenings suit us best', igual: 'our times are flexible' }[d.get('cuando')];
      return `Hi, I found you on the website and ${q}. ${hijo ? 'Their' : 'My'} level is ${n} and ${hijo ? c : c.replace('suit us', 'suit me').replace('our times', 'my times')}. What would you recommend?`;
    };
    const salida = document.querySelector('[data-texto]');
    const enlace = document.querySelector('[data-enviar]');
    const pintar = () => {
      const d = new FormData(form);
      const hijo = d.get('quien') === 'menores';
      const n = hijo ? { cero: 'Empieza de cero', medio: 'Tiene nivel medio', alto: 'Tiene nivel avanzado' } : uno;
      const texto = en ? ingles(d) : `Hola, vengo de la web y ${frases[d.get('quien')]}. ${n[d.get('nivel')]} y ${(hijo ? cuando : cuandoUno)[d.get('cuando')]}. ¿Qué me recomendáis?`;
      if (salida) salida.textContent = texto;
      enlace.href = 'https://wa.me/34722193369?text=' + encodeURIComponent(texto);
    };
    form.addEventListener('change', pintar);
    form.addEventListener('submit', (e) => { e.preventDefault(); open(enlace.href, '_blank', 'noopener'); });
    $$('[data-elige]').forEach((a) => a.addEventListener('click', () => {
      const c = form.elements.quien;
      c.value = a.dataset.elige; pintar();
    }));
    pintar();
  }

  // Reseñas de Google: si la función de Netlify responde, sustituyen a las fijas
  // Junta las de Google (máximo cinco, las elige él) con las guardadas en resenas.json y enseña otras en cada visita
  const caja = document.querySelector('[data-resenas]');
  if (caja) {
    const cuantas = Number(caja.dataset.resenas) || 4;
    const pedir = (url) => fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    const limpio = (s) => String(s || '').normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
    Promise.all([pedir(`/api/reviews?lang=${en ? 'en' : 'es'}`), pedir('/assets/resenas.json')]).then(([google, guardadas]) => {
      if (google?.rating) $$('[data-nota]').forEach((n) => { n.textContent = en ? Number(google.rating).toFixed(1) : Number(google.rating).toFixed(1).replace('.', ','); });
      const vivas = (google?.reviews || []).map((r) => ({ autor: r.author, estrellas: r.rating, texto: r.text, fecha: r.relativeTime }));
      // Si una guardada también viene de Google, vale la de Google; las que llevan "idioma" conservan su texto original
      (guardadas || []).filter((r) => r.idioma).forEach((r) => {
        const v = vivas.find((x) => limpio(x.autor).startsWith(limpio(r.autor)));
        if (v) Object.assign(v, { texto: en ? r.en : r.es, idioma: r.idioma, destacada: r.destacada });
      });
      const otras = (guardadas || []).map((r) => ({ autor: r.autor, estrellas: r.estrellas, texto: en ? r.en : r.es, fecha: '', idioma: r.idioma, destacada: r.destacada }))
        .filter((r) => !vivas.some((v) => limpio(v.autor).startsWith(limpio(r.autor))));
      const buenas = [...vivas, ...otras].filter((r) => r.estrellas >= 4 && limpio(r.texto).length >= 15);
      if (buenas.length < cuantas) return;
      for (let i = buenas.length - 1; i > 0; i--) {
        const k = Math.floor(Math.random() * (i + 1));
        [buenas[i], buenas[k]] = [buenas[k], buenas[i]];
      }
      // Las destacadas salen más a menudo: en 6 de cada 10 visitas se les reserva sitio; en el resto, por sorteo
      const d = buenas.findIndex((r) => r.destacada);
      if (d >= cuantas && Math.random() < 0.6) {
        const k = Math.floor(Math.random() * cuantas);
        [buenas[d], buenas[k]] = [buenas[k], buenas[d]];
      }
      const molde = caja.firstElementChild;
      caja.replaceChildren(...buenas.slice(0, cuantas).map((r) => {
        const c = molde.cloneNode(true);
        c.querySelector('blockquote').textContent = r.texto;
        if (r.idioma) c.querySelector('blockquote').lang = r.idioma;
        c.querySelector('b').textContent = r.autor;
        c.querySelector('.fecha').textContent = r.fecha;
        const e = c.querySelector('.estrellas');
        e.textContent = '★'.repeat(Math.round(r.estrellas));
        e.setAttribute('aria-label', `${r.estrellas} ${en ? 'out of' : 'de'} 5`);
        return c;
      }));
    });
  }

  // Fotos con profundidad: se mueven más despacio que la página
  const moviles = $$('[data-mueve]');
  if (moviles.length && !quieto) {
    let pedido = false;
    const paso = () => {
      pedido = false;
      const alto = innerHeight;
      moviles.forEach((m) => {
        const r = m.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > alto + 200) return;
        const k = (r.top + r.height / 2 - alto / 2) / alto;
        const n = m.dataset.mueve;
        const v = Math.max(-1, Math.min(1, k)) * (n.endsWith('%') ? parseFloat(n) / 100 * r.height : Number(n));
        m.style.transform = m.dataset.eje === 'x' ? `translate3d(${v}px,0,0)` : `translate3d(0,${v}px,0)`;
      });
    };
    const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(paso); } };
    addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); paso();
  }

  // Flechas de la fila de coaches (B)
  $$('[data-fila]').forEach((b) => b.addEventListener('click', () => {
    const f = document.getElementById(b.getAttribute('aria-controls'));
    f.scrollBy({ left: Number(b.dataset.fila) * f.clientWidth * 0.7, behavior: quieto ? 'auto' : 'smooth' });
  }));

  // Medición: solo si hay permiso (gtag no existe hasta entonces). Nunca se envían datos personales ni mensajes
  const medir = (nombre, desde) => {
    if (!window.gtag) return;
    const zona = desde.closest('.barra') ? 'barra_movil' : desde.closest('.cab, .menu') ? 'menu' : desde.closest('.pie') ? 'pie' : desde.closest('section')?.id || 'portada';
    window.gtag('event', nombre, { zona, idioma: en ? 'en' : 'es' });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    if (a.hostname === 'wa.me') medir('clic_whatsapp', a);
    else if (a.hostname === 'app.padelcore.es') medir('clic_inscripcion', a);
  });

  // Formulario de viajes (Netlify Forms)
  const viaje = document.querySelector('form[data-netlify]');
  if (viaje) viaje.addEventListener('submit', (e) => {
    e.preventDefault();
    const b = viaje.querySelector('[type="submit"]');
    const msg = viaje.querySelector('.msg');
    const decir = (estado, texto) => { msg.dataset.estado = estado; msg.textContent = texto; };
    b.disabled = true;
    fetch(location.pathname, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(viaje)).toString() })
      .then((r) => { if (!r.ok) throw new Error(r.status); medir('solicitud_viaje', viaje); viaje.reset(); decir('ok', en ? "Got it! We'll be in touch very soon." : '¡Recibido! Te escribimos muy pronto.'); })
      .catch(() => decir('error', en ? "That didn't send. Message us on WhatsApp and we'll sort it." : 'No se ha podido enviar. Escríbenos por WhatsApp y lo vemos.'))
      .finally(() => { b.disabled = false; });
  });

  // Entrada de las secciones, una sola vez. Solo se esconde lo que aún está por debajo de la pantalla,
  // y lo esconde este script: si no se ejecuta, todo se ve igual
  if (document.body.hasAttribute('data-anima') && !quieto && 'IntersectionObserver' in window) {
    const enGrupo = '.fila, .op'; // aparecen enteros, con sus tarjetas en cascada
    const sueltos = 'main h2:not(.nota h2), .inc > figure, .inc li, .jor > .co, .preg > div > .btn, .cabz > p, .cabz .der, .mos > .pz, .tar, .pie-t, .vie figure, .pt, .lig li, .vie .btn, .nota, .plan > div, .sit li, .fra, .env, .dos > div, .preg .sede, .mapa, .preg details';
    const entrar = (el, orden) => el.animate(
      [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
      { duration: 700, delay: Math.min(orden, 5) * 45, easing: 'ease-out', fill: 'backwards' });
    const vigia = new IntersectionObserver((avisos) => {
      let orden = 0;
      avisos.filter((x) => x.isIntersecting).forEach(({ target: el }) => {
        vigia.unobserve(el);
        el.classList.remove('espera');
        if (el.matches(enGrupo)) [...el.children].forEach((h, i) => entrar(h, i));
        else entrar(el, orden++);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$(`${sueltos}, ${enGrupo}`).filter((el) => el.getBoundingClientRect().top > innerHeight).forEach((el) => {
      el.classList.add('espera');
      vigia.observe(el);
    });
  }

  $$('[data-year]').forEach((n) => { n.textContent = new Date().getFullYear(); });
})();
