const fs = require('fs');
const path = require('path');

// --- Parsear respuesta de Gemini ---
const res = $input.first().json;
let d;
try {
  const text = res.candidates?.[0]?.content?.parts?.[0]?.text;
  d = JSON.parse(text || '{}');
} catch (e) {
  return [{ json: { error: 'Error parseando respuesta IA: ' + e.message } }];
}

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escAttr(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;');
}

function escMultiline(s) {
  return String(s || '')
    .split('\n')
    .map((line) => esc(line))
    .join('<br>');
}

// --- Reemplazar contenido entre dos marcadores ---
function replaceContent(html, startMark, endMark, newContent) {
  const s = html.indexOf(startMark);
  if (s === -1) return html;
  const contentStart = s + startMark.length;
  const e = html.indexOf(endMark, contentStart);
  if (e === -1) return html;
  return html.substring(0, contentStart) + newContent + html.substring(e);
}

// --- Leer HTML base ---
let html = fs.readFileSync('d:/repos/n8n/cv.html', 'utf8');

const empresa = (d.empresa_oferta || 'empresa').replace(/[<>"':\\/|?*]/g, '').trim();
const baseName = `damian nardini cv - ${empresa}`;
const rootDir = 'd:\\repos\\n8n';
const outDir = 'd:\\repos\\n8n\\trabajos';

const t = d.titulos_ui || {};
const defTitulos = {
  sobre_mi: 'Sobre mí',
  tecnologias: 'Tecnologías',
  idiomas: 'Idiomas',
  soft_skills: 'Soft Skills',
  experiencia: 'Experiencia Profesional',
  formacion: 'Formación',
};
function T(k) {
  return t[k] || defTitulos[k] || defTitulos.sobre_mi;
}

const langHtml = d.lang_html || 'es';

// --- Extraer CSS y guardarlo como archivo externo ---
const styleOpen = '<style>';
const styleClose = '</style>';
const styleStart = html.indexOf(styleOpen);
const styleEnd = html.indexOf(styleClose, styleStart);
if (styleStart !== -1 && styleEnd !== -1) {
  const cssContent = html.substring(styleStart + styleOpen.length, styleEnd);
  const cssFilename = baseName + '.css';
  fs.writeFileSync(path.join(outDir, cssFilename), cssContent.trim(), 'utf8');
  html =
    html.substring(0, styleStart) +
    `<link rel="stylesheet" href="${cssFilename}">` +
    html.substring(styleEnd + styleClose.length);
}

// 0. Idioma del documento
html = html.replace(/<html[^>]*>/, `<html lang="${escAttr(langHtml)}">`);

// 1. Título de la pestaña
html = html.replace(/<title>[^<]*<\/title>/, `<title>Damian Nardini CV – ${esc(empresa)}</title>`);

// 1b. Meta tag con el nombre del archivo (para cv-editor.js)
const filename = baseName + '.html';
html = html.replace('</head>', `<meta name="cv-file" content="${escAttr(filename)}">\n</head>`);

// 2. Rol bajo el nombre
html = replaceContent(html, '<p class="role">', '</p>', esc(d.titulo_rol || ''));

// 3. Perfil (texto bajo "Sobre mí" — el h2 sigue en español en plantilla hasta el paso final)
const profileIdx = html.indexOf('<h2>Sobre mí</h2>');
if (profileIdx !== -1) {
  const pOpen = html.indexOf('<p>', profileIdx) + 3;
  const pClose = html.indexOf('</p>', pOpen);
  html = html.substring(0, pOpen) + (d.sobre_mi || '') + html.substring(pClose);
}

// 4. Tecnologías
const techItems =
  (d.tecnologias || [])
    .flatMap((x) => x.split(' · '))
    .map((x) => `\n          <li>${esc(x.trim())}</li>`)
    .join('') + '\n        ';
html = replaceContent(html, '<ul class="tech-list">', '</ul>', techItems);

// 5. Idiomas (solo el bloque de esta sección; no borrar Soft Skills)
const langItemsHtml = (d.idiomas || [])
  .map(
    (i) =>
      `\n        <div class="lang-item">\n          <strong>${esc(i.nombre)}</strong>\n          <span>${i.nivel}</span>\n        </div>`
  )
  .join('');
const idiomasInner = '\n        ' + langItemsHtml + '\n      </div>';
html = replaceContent(
  html,
  '<h2>Idiomas</h2>',
  '\n\n      <div class="sidebar-section">\n        <h2>Soft Skills</h2>',
  idiomasInner
);

// 6. Soft skills (lista generada por la IA en el idioma de salida)
const softArr = d.soft_skills;
if (Array.isArray(softArr) && softArr.length > 0) {
  const softItems =
    softArr.map((s) => `\n          <li>${esc(s)}</li>`).join('') + '\n        ';
  html = replaceContent(html, '<ul class="soft-skills-list">', '</ul>', softItems);
}

// 7. Experiencia
const expItems = (d.experiencia || [])
  .map((e) => {
    const bullets = (e.items || []).map((i) => `<li>${esc(i)}</li>`).join('\n            ');
    return `\n\n        <div class="exp-entry">\n          <div class="exp-header">\n            <span class="exp-title">${esc(e.titulo)}</span>\n            <span class="exp-years">(${esc(e.anios)})</span>\n          </div>\n          <p class="exp-subtitle">${esc(e.subtitulo)}</p>\n          <ul class="exp-list">\n            ${bullets}\n          </ul>\n        </div>`;
  })
  .join('');
html = replaceContent(
  html,
  '<h2 class="section-title">Experiencia Profesional</h2>',
  '\n\n      </section>',
  expItems
);

// 8. Formación (texto íntegro en idioma de salida)
const fo = d.formacion || {};
if (fo.titulo || fo.descripcion) {
  const formMark = '<h2 class="section-title">Formación</h2>';
  const formIdx = html.indexOf(formMark);
  if (formIdx !== -1) {
    const sectionClose = html.indexOf('</section>', formIdx + formMark.length);
    if (sectionClose !== -1) {
      const formBlock = `\n        <h2 class="section-title">${esc(T('formacion'))}</h2>\n        <div class="edu-entry">\n          <p class="edu-title">${esc(fo.titulo)}</p>\n          <p class="edu-school">\n            <span>${esc(fo.centro_ubicacion || '')}</span>\n            <span>${esc(fo.anio || '')}</span>\n          </p>\n          <p class="edu-desc">${escMultiline(fo.descripcion || '')}</p>\n        </div>\n      `;
      html = html.substring(0, formIdx) + formBlock + html.substring(sectionClose);
    }
  }
}

// 9. Títulos de sección visibles (plantilla en español)
html = html.replace('<h2>Sobre mí</h2>', `<h2>${esc(T('sobre_mi'))}</h2>`);
html = html.replace('<h2>Tecnologías</h2>', `<h2>${esc(T('tecnologias'))}</h2>`);
html = html.replace('<h2>Idiomas</h2>', `<h2>${esc(T('idiomas'))}</h2>`);
html = html.replace('<h2>Soft Skills</h2>', `<h2>${esc(T('soft_skills'))}</h2>`);
html = html.replace(
  '<h2 class="section-title">Experiencia Profesional</h2>',
  `<h2 class="section-title">${esc(T('experiencia'))}</h2>`
);
html = html.replace(
  '<h2 class="section-title">Formación</h2>',
  `<h2 class="section-title">${esc(T('formacion'))}</h2>`
);

// --- Guardar HTML del CV ---
const outPath = path.join(outDir, filename);
fs.writeFileSync(outPath, html.replace('src="cv-editor.js"', 'src="../cv-editor.js"'), 'utf8');

// --- Guardar carta de motivación ---
let cartaFile = '';
if (d.carta_motivacion) {
  cartaFile = `carta-motivacion-${empresa}.txt`;
  fs.writeFileSync(path.join(outDir, cartaFile), d.carta_motivacion.trim(), 'utf8');
}

// --- Info de la oferta ---
const urlOriginal = $('Obtener Oferta').first().json['URL Original'] || '';
const ofertaTexto = $('Obtener Oferta').first().json['Texto de la Oferta'] || '';
// Historial (index.html): siempre etiquetas y fecha en español
const now = new Date();
const fecha = now.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
const descripcion = (d.descripcion_oferta || ofertaTexto.substring(0, 280))
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const verOferta = 'Ver oferta ↗';
const verCv = 'Ver CV';
const verCarta = 'Ver carta ↗';

const urlCell = urlOriginal
  ? `<a href="${urlOriginal}" target="_blank" rel="noopener">${verOferta}</a>`
  : '<span style="color:#aaa">—</span>';
const cartaAttr = cartaFile
  ? (d.carta_motivacion || '').trim().replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/\n/g, '&#10;')
  : '';
const cartaCell = cartaFile
  ? `<a href="trabajos/${cartaFile}" target="_blank" data-carta="${cartaAttr}">${verCarta}</a>`
  : '<span style="color:#aaa">—</span>';
const sentKey = empresa.replace(/["']/g, '');

const portalRaw = ($('Obtener Oferta').first().json['portal_empleo'] || '—').trim();
const portalCell = esc(portalRaw);

// Orden fijo de columnas (historial index.html): Empresa | Portal | Fecha | Descripción | Oferta | CV | Carta | Enviado
const newRow = `        <tr>\n          <td><strong>${empresa}</strong></td>\n          <td class="portal">${portalCell}</td>\n          <td class="date">${fecha}</td>\n          <td class="desc">${descripcion}</td>\n          <td>${urlCell}</td>\n          <td><a target="_blank" href="trabajos/${filename}">${verCv}</a></td>\n          <td>${cartaCell}</td>\n          <td class="tc"><input type="checkbox" class="cve-sent" data-key="${sentKey}"></td>\n        </tr>`;

// --- Actualizar index.html (marcador <!-- ROWS -->; si falta, se inserta antes de </tbody>) ---
const indexPath = path.join(rootDir, 'index.html');
if (fs.existsSync(indexPath)) {
  let indexHtml = fs.readFileSync(indexPath, 'utf8');
  const marker = '<!-- ROWS -->';
  if (!indexHtml.includes(marker)) {
    indexHtml = indexHtml.replace(
      /(<tbody[^>]*id\s*=\s*["']tbody["'][^>]*>)/i,
      '$1\n        ' + marker
    );
  }
  if (indexHtml.includes(marker)) {
    indexHtml = indexHtml.replace(marker, newRow + '\n        ' + marker);
  }
  fs.writeFileSync(indexPath, indexHtml, 'utf8');
}

return [{ json: { empresa, filename, outPath } }];
