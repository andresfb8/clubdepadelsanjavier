// Netlify ejecuta esta función sola, por su nombre, cada vez que entra una solicitud válida (no spam).
// Envía con Brevo el aviso al club y la confirmación al cliente. La clave vive solo en las variables
// de entorno de Netlify (BREVO_API_KEY). Sin clave no hace nada: la solicitud queda igualmente en Netlify.
import { leerSolicitud, correoClub, correoCliente } from '../lib/correos.mjs';

const CLUB = 'info@clubdepadelsanjavier.es';

async function enviar(clave, { remite, para, responderA, correo }) {
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': clave, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: remite, email: CLUB },
      to: [{ email: para }],
      ...(responderA && { replyTo: { email: responderA } }),
      subject: correo.asunto,
      htmlContent: correo.html,
      textContent: correo.texto,
    }),
    signal: AbortSignal.timeout(8000),
  });
  // Solo el código de error: en los registros no se guardan datos personales
  if (!r.ok) throw new Error(`Brevo ${r.status} ${(await r.json().catch(() => ({}))).code ?? ''}`);
}

export const handler = async (event) => {
  const { payload } = JSON.parse(event.body);
  if (!['viajes-de-padel', 'padel-trips'].includes(payload?.form_name)) return { statusCode: 200 };

  const clave = process.env.BREVO_API_KEY;
  if (!clave) {
    console.warn('Falta BREVO_API_KEY: no se envían correos');
    return { statusCode: 200 };
  }

  const s = leerSolicitud(payload);
  const envios = [['club', enviar(clave, { remite: 'Web del club', para: CLUB, responderA: s.email, correo: correoClub(s) })]];
  if (s.email) envios.push(['cliente', enviar(clave, { remite: 'Club de Pádel San Javier', para: s.email, responderA: CLUB, correo: correoCliente(s) })]);

  const res = await Promise.allSettled(envios.map(([, e]) => e));
  res.forEach((x, i) => { if (x.status === 'rejected') console.error(`Correo ${envios[i][0]}: ${x.reason.message}`); });
  return { statusCode: res[0].status === 'fulfilled' ? 200 : 502 };
};
