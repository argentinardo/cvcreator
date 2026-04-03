const input = ($input.first().json['Oferta de Trabajo'] || '').trim();
const extras = ($input.first().json['Instrucciones Adicionales'] || '').trim();
const portalManual = ($input.first().json['Portal de empleo'] || '').trim();
const urlOfertaManual = ($input.first().json['URL de la oferta'] || '').trim();

/**
 * Solo acepta http(s); ignora texto suelto.
 */
function normalizarUrlOferta(u) {
  const t = String(u || '').trim();
  if (!t) return '';
  if (/^https?:\/\//i.test(t)) return t;
  return '';
}

const inputEsUrl = /^https?:\/\//i.test(input);
const urlCampoOpcional = normalizarUrlOferta(urlOfertaManual);

// Enlace para la tabla / portal: si el 1er campo es URL, ese; si pegaste texto, el campo "URL de la oferta"
const urlParaEnlaceYPortal = inputEsUrl ? input : urlCampoOpcional;

// URL Original guardada para Generar HTML (misma regla)
const urlOriginal = urlParaEnlaceYPortal;

/**
 * Nombre legible del portal a partir de la URL de la oferta.
 */
function portalDesdeUrl(url) {
  try {
    const h = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
    const map = [
      [/indeed\./i, 'Indeed'],
      [/linkedin\./i, 'LinkedIn'],
      [/infojobs/i, 'InfoJobs'],
      [/tecnoempleo/i, 'Tecnoempleo'],
      [/hays\./i, 'Hays'],
      [/pagepersonnel/i, 'Page Personnel'],
      [/jobtome/i, 'Jobtome'],
      [/jooble/i, 'Jooble'],
      [/glassdoor/i, 'Glassdoor'],
      [/monster/i, 'Monster'],
      [/computrabajo/i, 'CompuTrabajo'],
      [/empleate\.gob/i, 'SEPE / Empleate'],
      [/plexus/i, 'Plexus'],
      [/greenhouse\.io/i, 'Greenhouse'],
      [/lever\.co/i, 'Lever'],
      [/workable/i, 'Workable'],
      [/bamboohr/i, 'BambooHR'],
      [/smartrecruiters/i, 'SmartRecruiters'],
      [/teamtailor/i, 'Teamtailor'],
      [/welcometothejungle/i, 'Welcome to the Jungle'],
      [/talent\.com/i, 'Talent.com'],
      [/ziprecruiter/i, 'ZipRecruiter'],
    ];
    for (let i = 0; i < map.length; i++) {
      if (map[i][0].test(h)) return map[i][1];
    }
    const parts = h.split('.').filter(Boolean);
    const core = parts.length >= 2 ? parts[parts.length - 2] : parts[0] || '';
    if (!core) return '';
    return core.charAt(0).toUpperCase() + core.slice(1);
  } catch (e) {
    return '';
  }
}

let portal_empleo = portalManual;
if (!portal_empleo && urlParaEnlaceYPortal) {
  portal_empleo = portalDesdeUrl(urlParaEnlaceYPortal);
}
if (!portal_empleo) portal_empleo = '—';

let ofertaTexto = input;
let htmlCrudo = '';

/**
 * Detecta catalán / inglés / español a partir del texto plano de la oferta
 * y, si hay HTML (URL), del atributo lang y fragmento inicial.
 */
function detectOfferLanguage(plainText, htmlSnippet) {
  const html = String(htmlSnippet || '');
  const raw = String(plainText || '');
  if (!raw.trim() && !html.trim()) return 'Español';

  const langM =
    html.match(/<\s*html[^>]*\blang\s*=\s*["']([a-z]{2})/i) ||
    html.match(/<meta[^>]+http-equiv\s*=\s*["']content-language["'][^>]+content\s*=\s*["']([a-z]{2})/i);
  if (langM) {
    const c = langM[1].toLowerCase();
    if (c === 'ca') return 'Català';
    if (c === 'en') return 'English';
    if (c === 'es') return 'Español';
  }

  const lower = raw.toLowerCase();
  let ca = 0;
  let en = 0;
  let es = 0;

  const caHits = lower.match(
    /\b(perquè|pel que|pels|també|aquest|aquesta|dels|d'un|l'empresa|sol·licitud|requisits|formació|titulació|llengua|jornada|retribució|incorporació|oferta de feina|lloc de treball|coneixements|valorem|tindràs|barcelona)\b/gi
  );
  const esHits = lower.match(
    /\b(para|también|años|donde|trabajo|solicitud|requisitos|buscamos|ofrecemos|formación|retribución|incorporación|empresa|barcelona|año)\b/gi
  );
  const enHits = lower.match(
    /\b(the|and|with|from|that|this|your|our|team|looking for|years of experience|requirements|skills|apply|full[\s-]?time|remote|hybrid|job description|about the role|responsibilities|qualifications|nice to have|we are hiring|deadline|submit)\b/gi
  );

  ca = (caHits || []).length;
  es = (esHits || []).length;
  en = (enHits || []).length;

  if (/sol·licitud|l·l\b|ŀ|perquè|també|pel\s+l|d'acord|lloc\s+de/i.test(raw)) ca += 5;

  if (en >= 12 && en >= es + 4 && en >= ca + 4) return 'English';
  if (ca >= 4 && ca >= es + 1) return 'Català';
  if (es >= 5 && es > ca + 1) return 'Español';
  if (ca > es + 1) return 'Català';
  if (en > es && en > ca) return 'English';

  return 'Español';
}

if (inputEsUrl) {
  const fetchUrl = (url, hops = 0) =>
    new Promise((resolve, reject) => {
      if (hops > 5) return reject(new Error('Too many redirects'));
      const lib = url.startsWith('https') ? require('https') : require('http');
      const req = lib.get(
        url,
        {
          headers: {
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
            Accept: 'text/html,application/xhtml+xml,*/*',
            'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8,ca;q=0.7',
          },
        },
        (res) => {
          if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
            const next = res.headers.location.startsWith('http')
              ? res.headers.location
              : new URL(res.headers.location, url).href;
            fetchUrl(next, hops + 1).then(resolve).catch(reject);
            return;
          }
          let body = '';
          res.on('data', (d) => (body += d));
          res.on('end', () => resolve(body));
        }
      );
      req.on('error', reject);
      req.setTimeout(15000, () => {
        req.destroy();
        reject(new Error('Timeout'));
      });
    });

  const html = await fetchUrl(input);
  htmlCrudo = html.substring(0, 14000);
  ofertaTexto = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .substring(0, 15000);
}

const idioma_perfil = detectOfferLanguage(ofertaTexto, htmlCrudo);

return [
  {
    json: {
      'Texto de la Oferta': ofertaTexto,
      'Instrucciones Adicionales': extras,
      idioma_perfil,
      'Es URL': inputEsUrl,
      'URL Original': urlOriginal,
      portal_empleo,
    },
  },
];
