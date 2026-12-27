// Diseño de los dos correos de la solicitud de viaje: el aviso al club y la confirmación al cliente.
// Todo lo que escribe la persona se limpia antes de ponerlo en el HTML.

const WEB = 'https://www.clubdepadelsanjavier.es';
const WHATSAPP = 'https://wa.me/34722193369';
const LETRA = "font-family:'Inter Tight',Inter,'Segoe UI',Helvetica,Arial,sans-serif;";

const NIVELES = {
  Beginner: 'Iniciación',
  Intermediate: 'Medio',
  Advanced: 'Avanzado',
  'Mixed-level group': 'Grupo con niveles mezclados',
};

const html = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const linea = (s, max) => String(s ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const esCorreo = (s) => /^[^\s@<>"',;:()]+@[^\s@<>"',;:()]+\.[^\s@<>"',;:()]{2,}$/.test(s);

// Los dos formularios usan nombres de campo distintos: aquí se unifican
export function leerSolicitud(payload) {
  const d = payload?.data ?? {};
  const en = payload?.form_name === 'padel-trips';
  const nivel = linea(en ? d.level : d.nivel, 60);
  const email = linea(d.email, 200);
  return {
    en,
    nombre: linea(en ? d.name : d.nombre, 80),
    email: esCorreo(email) ? email : '',
    fechas: linea(en ? d.dates : d.fechas, 120),
    personas: linea(en ? d.people : d.personas, 10),
    nivel: NIVELES[nivel] ?? nivel,
    mensaje: String((en ? d.message : d.mensaje) ?? '').replace(/\r\n?/g, '\n').trim().slice(0, 4000),
  };
}

// El nombre solo se usa en la confirmación si parece un nombre: así nadie puede colar textos ni enlaces a terceros
const saludo = (nombre) => {
  const primero = nombre.split(' ')[0];
  return /^[\p{L}'’-]{2,20}$/u.test(primero) ? primero : '';
};

const boton = (href, texto, fondo = '#0A6BA6', color = '#ffffff') => `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td bgcolor="${fondo}" style="border-radius:8px"><a href="${html(href)}" style="display:inline-block;padding:15px 26px;${LETRA}font-size:17px;font-weight:700;line-height:1.2;color:${color};text-decoration:none">${html(texto)}</a></td></tr></table>`;

const marco = ({ idioma, titulo, avance, cuerpo, pie }) => `<!DOCTYPE html>
<html lang="${idioma}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${html(titulo)}</title>
<style>@media(max-width:480px){.hueco{padding-left:22px!important;padding-right:22px!important}.dato{display:block!important;width:auto!important;padding-right:0!important}}</style></head>
<body style="margin:0;padding:0;background:#F6F9FA">
<div style="display:none;max-height:0;overflow:hidden">${html(avance)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#F6F9FA"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
<tr><td class="hueco" bgcolor="#0A6BA6" style="padding:22px 36px;border-radius:12px 12px 0 0"><img src="${WEB}/img/web/logo-correo.png" width="118" height="64" alt="Club de Pádel San Javier" style="display:block;border:0;${LETRA}font-size:18px;font-weight:700;color:#ffffff"></td></tr>
<tr><td class="hueco" bgcolor="#ffffff" style="padding:34px 36px 38px;border-radius:0 0 12px 12px;${LETRA}font-size:17px;line-height:1.55;color:#0B2233">
${cuerpo}
</td></tr>
<tr><td class="hueco" style="padding:20px 36px 0;${LETRA}font-size:14px;line-height:1.55;color:#4A5F6E">${pie}</td></tr>
</table></td></tr></table></body></html>`;

const h1 = (t) => `<h1 style="margin:0 0 10px;${LETRA}font-size:30px;line-height:1.12;letter-spacing:-.03em;font-weight:800;color:#0B2233">${html(t)}</h1>`;
const p = (t, extra = '') => `<p style="margin:0 0 16px;${extra}">${t}</p>`;

export function correoClub(s) {
  const nombre = s.nombre || 'Alguien';
  const gente = s.personas ? `${s.personas} ${s.personas === '1' ? 'persona' : 'personas'}` : '';
  const asunto = linea(`Nuevo viaje de pádel: ${[nombre, gente, s.fechas].filter(Boolean).join(', ')}`, 150);
  const dato = (n, v) => `<td class="dato" width="50%" valign="top" style="padding:0 14px 18px 0;${LETRA}"><span style="display:block;font-size:15px;line-height:1.4;color:#4A5F6E">${n}</span><span style="display:block;font-size:20px;line-height:1.3;font-weight:700;color:#0B2233">${html(v || 'Sin indicar')}</span></td>`;
  const responder = s.email && `mailto:${encodeURIComponent(s.email).replace('%40', '@')}?subject=${encodeURIComponent(s.en ? 'Your padel trip to San Javier' : 'Tu viaje de pádel a San Javier')}`;
  const cuerpo = `${h1(`${nombre} quiere venir a jugar`)}
${p(s.en ? 'Ha escrito desde la página en <b>inglés</b>. Contéstale en inglés.' : 'Ha escrito desde la página en español.', 'color:#4A5F6E;margin-bottom:26px')}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${dato('Fechas', s.fechas)}${dato('Cuántos son', gente)}</tr><tr>${dato('Nivel', s.nivel)}${dato('Correo', s.email || 'No válido')}</tr></table>
${s.mensaje ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 26px"><tr><td bgcolor="#E6EFF3" style="padding:20px 22px;border-radius:8px;${LETRA}font-size:17px;line-height:1.55;color:#0B2233">${html(s.mensaje).replace(/\n/g, '<br>')}</td></tr></table>` : p('No ha dejado ningún mensaje.', 'color:#4A5F6E;margin-bottom:26px')}
${responder ? boton(responder, `Responder a ${saludo(s.nombre) || 'esta persona'}`) : ''}`;
  const texto = [`${nombre} quiere venir a jugar`, `Página: ${s.en ? 'inglés' : 'español'}`, '', `Fechas: ${s.fechas}`, `Cuántos son: ${gente}`, `Nivel: ${s.nivel}`, `Correo: ${s.email || 'no válido'}`, '', s.mensaje || 'Sin mensaje.'].join('\n');
  return {
    asunto,
    html: marco({ idioma: 'es', titulo: asunto, avance: [gente, s.fechas, s.nivel].filter(Boolean).join(' · '), cuerpo, pie: 'Solicitud enviada desde el formulario de viajes de la web. También queda guardada en Netlify.' }),
    texto,
  };
}

export function correoCliente(s) {
  const n = saludo(s.nombre);
  const t = s.en
    ? {
      asunto: 'We’ve got your padel trip request',
      titulo: n ? `Thanks, ${n}!` : 'Thanks for writing!',
      parrafos: ['We’ve received your padel trip request and we’ll get back to you very soon with a proposal, no strings attached.', 'Want to add something, or in a hurry? Reply to this email or message us on WhatsApp.'],
      boton: 'Message us on WhatsApp',
      wa: 'Hi, I sent a padel trip request on your website',
      ver: 'See what to do around here',
      enlace: `${WEB}/en/padel-trips/#zona`,
      pie: `You’re getting this email because someone filled in the padel trips form on our website with this address. If it wasn’t you, just ignore it. <a href="${WEB}/en/privacy/" style="color:#0A6BA6">Privacy policy</a>`,
    }
    : {
      asunto: 'Hemos recibido tu solicitud de viaje',
      titulo: n ? `¡Gracias, ${n}!` : '¡Gracias por escribirnos!',
      parrafos: ['Hemos recibido tu solicitud de viaje de pádel. Te escribimos muy pronto con una propuesta, sin compromiso.', '¿Quieres añadir algo o tienes prisa? Responde a este correo o escríbenos por WhatsApp.'],
      boton: 'Escribir por WhatsApp',
      wa: 'Hola, he enviado una solicitud de viaje de pádel desde la web',
      ver: 'Mira qué ver y qué comer en la zona',
      enlace: `${WEB}/es/viajes-de-padel/#zona`,
      pie: `Recibes este correo porque alguien ha rellenado el formulario de viajes de nuestra web con esta dirección. Si no has sido tú, no tienes que hacer nada. <a href="${WEB}/es/privacidad/" style="color:#0A6BA6">Política de privacidad</a>`,
    };
  const wa = `${WHATSAPP}?text=${encodeURIComponent(t.wa)}`;
  const cuerpo = `${h1(t.titulo)}
${p(html(t.parrafos[0]))}
${p(html(t.parrafos[1]), 'margin-bottom:26px')}
${boton(wa, t.boton)}
<p style="margin:24px 0 0"><a href="${t.enlace}" style="color:#0A6BA6;font-weight:600">${html(t.ver)}</a></p>`;
  return {
    asunto: t.asunto,
    html: marco({ idioma: s.en ? 'en' : 'es', titulo: t.asunto, avance: t.parrafos[0], cuerpo, pie: `Club de Pádel San Javier · Calle Cabo Ras, 31, 30730 San Javier (Murcia)<br><br>${t.pie}` }),
    texto: [t.titulo, '', ...t.parrafos, '', wa, '', 'Club de Pádel San Javier', WEB].join('\n'),
  };
}
