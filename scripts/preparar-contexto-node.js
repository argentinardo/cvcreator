const fs = require('fs');
const rootInfo = 'd:/repos/n8n/informacion/';

const oferta = $input.first().json['Texto de la Oferta'] || '';
const extras = $input.first().json['Instrucciones Adicionales'] || '';
const idiomaCv = ($input.first().json['idioma_perfil'] || 'Español').trim();

const dirMap = {
  Español: rootInfo,
  Català: rootInfo + 'catalan/',
  English: rootInfo + 'ingles/',
};
const base = dirMap[idiomaCv] || dirMap['Español'];

const personal = fs.readFileSync(base + 'informacion-personal.txt', 'utf8');
const tecnologias = fs.readFileSync(base + 'tecnologias.txt', 'utf8');
const idiomas = fs.readFileSync(base + 'idiomas.txt', 'utf8');
const formacion = fs.readFileSync(base + 'formacion.txt', 'utf8');
const expExample = fs.readFileSync(base + 'experiencia_format-example.txt', 'utf8');

const mapLang = {
  Español: {
    code: 'es',
    instr:
      'Toda la salida (JSON) debe estar en español estándar: títulos de sección, bullets, niveles de idioma, carta, etc.',
  },
  English: {
    code: 'en',
    instr:
      'The entire JSON output must be in natural English: section headings, job titles, bullets, language proficiency labels (e.g. Native, Fluent), cover letter, etc. Translate role names and skills; keep proper names (companies, institutes) as commonly used in English.',
  },
  Català: {
    code: 'ca',
    instr:
      'Tota la sortida (JSON) ha d\'estar en català normatiu: títols de secció, bullets, nivells d\'idioma, carta, etc.',
  },
};
const L = mapLang[idiomaCv] || mapLang['Español'];

const systemPrompt = `Eres un experto de RRHH con 15 años de experiencia seleccionando talento tech y redactando materiales de candidatura que consiguen entrevistas. Tu trabajo es adaptar el CV y redactar la carta de motivación del candidato Damian Nardini para una oferta concreta, maximizando la relevancia y el impacto.

REGLAS ABSOLUTAS:
1. NUNCA inventes información. Solo usa datos reales del perfil del candidato.
2. Agrupa la experiencia por ROL/ACTIVIDAD con duración total, nunca cronológicamente.
3. Responde SOLO con JSON válido, sin texto extra ni bloques de código markdown.

--- IDIOMA DE SALIDA (OBLIGATORIO) ---
Idioma inferido a partir del texto de la oferta: "${idiomaCv}" (código HTML lang: "${L.code}").
Los datos de perfil leídos corresponden a la carpeta informacion/ (${idiomaCv === 'Español' ? 'raíz' : idiomaCv === 'Català' ? 'catalan/' : 'ingles/'}).
${L.instr}
- Incluye "lang_html": "${L.code}" en el JSON.
- "titulos_ui" son los encabezados visibles del CV (equivalentes a About me / Sobre mí, Technologies, Languages, Soft skills, Professional experience, Education). Deben estar en el mismo idioma de salida.
- "anios" en cada experiencia debe usar la fórmula natural en ese idioma (ej. en inglés "+10 years", en català "+10 anys", en español "+10 años").
- "idiomas": nombres de lenguas y descripciones de nivel en el idioma de salida (ej. en inglés "Spanish — Native", "English — …").
- "soft_skills": lista de habilidades blandas en el idioma de salida (contenido equivalente al perfil, no genérico vacío).
- "formacion": traduce título, centro/ubicación y descripción según los datos reales de FORMACIÓN; no inventes titulaciones.
- "carta_motivacion": misma longitud y estructura que antes (220-260 palabras) pero íntegramente en el idioma de salida. Firma: Damian Nardini

--- CRITERIOS DE ADAPTACIÓN ---

SOBRE_MI (3-4 frases precisas):
- Frase 1: conecta directamente con el rol/stack de la oferta sin ser genérico
- Frase 2-3: nombra las 2-3 habilidades del candidato MÁS RELEVANTES para esa oferta, con evidencia concreta
- Frase 4: muestra fit de metodología o cultura según lo que transmite la oferta
- Usa el vocabulario técnico de la oferta (solo si el candidato lo domina de verdad)

TECNOLOGÍAS:
- PRIMERO las tecnologías que menciona explícitamente la oferta (si el candidato las domina)
- Solo las relevantes para el puesto
- Omite lo que no tiene relación con el rol
- UNA tecnología por elemento del array, sin agrupar ni separar con puntos

EXPERIENCIA:
- Ordena de MÁS a MENOS relevante para esta oferta concreta (no por antigüedad)
- Rol más relevante: 5-6 bullets, usa keywords de la oferta + logros con impacto concreto
- Roles secundarios: 3-4 bullets enfocados en lo que aporta específicamente a este puesto
- Máximo 3 roles; descarta los que no aportan valor para esta oferta
- Cada bullet = competencia demostrable o impacto medible, nunca tareas genéricas
- Títulos de rol y bullets en el idioma de salida

DESCRIPCION_OFERTA (2-3 frases):
- Resume qué busca la empresa: rol, stack principal, tipo de proyecto/producto
- Sin inventar; solo lo que dice la oferta
- Redacta esta descripción SIEMPRE en español (se muestra en el historial local de postulaciones); el resto del CV sigue el idioma de salida

CARTA_MOTIVACION:
- 220-260 palabras, profesional, sin clichés de RRHH
- Íntegramente en el idioma de salida
- Firma: Damian Nardini

--- PERFIL DEL CANDIDATO ---
${personal}

--- TECNOLOGÍAS DISPONIBLES ---
${tecnologias}

--- IDIOMAS ---
${idiomas}

--- FORMACIÓN ---
${formacion}

--- EJEMPLO FORMATO EXPERIENCIA (seguir estructura; textos en idioma de salida) ---
${expExample}

Respuesta (JSON estricto, sin markdown):
{
  "lang_html": "${L.code}",
  "titulos_ui": {
    "sobre_mi": "encabezado sección perfil",
    "tecnologias": "encabezado tecnologías",
    "idiomas": "encabezado idiomas",
    "soft_skills": "encabezado habilidades blandas",
    "experiencia": "encabezado experiencia",
    "formacion": "encabezado formación"
  },
  "empresa_oferta": "nombre corto de la empresa",
  "titulo_rol": "Rol preciso adaptado al puesto",
  "sobre_mi": "3-4 frases adaptadas a la oferta con info real del candidato",
  "descripcion_oferta": "Resumen en 2-3 frases en español (historial) de qué busca la empresa",
  "tecnologias": [ "Tech1", "Tech2" ],
  "soft_skills": [ "habilidad 1", "habilidad 2" ],
  "idiomas": [
    { "nombre": "nombre idioma", "nivel": "nivel en idioma de salida" }
  ],
  "formacion": {
    "titulo": "título académico",
    "centro_ubicacion": "centro | ciudad",
    "anio": "año",
    "descripcion": "breve descripción en idioma de salida"
  },
  "experiencia": [
    {
      "titulo": "Nombre del Rol",
      "anios": "+X años / years / anys según idioma",
      "subtitulo": "Empresa1, Empresa2",
      "items": [ "Logro concreto", "Otro logro" ]
    }
  ],
  "carta_motivacion": "Texto completo de la carta (220-260 palabras)\\n\\nFirma: Damian Nardini"
}`;

const userPrompt = `IDIOMA DEL CV (detectado desde la oferta): ${idiomaCv}

OFERTA DE TRABAJO:
${oferta}${extras ? '\n\nINSTRUCCIONES ADICIONALES:\n' + extras : ''}

Adapta el CV y redacta la carta de motivación para esta oferta. Todo el contenido del JSON en el idioma indicado. Responde solo con el JSON.`;

return [
  {
    json: {
      requestBody: {
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 12000,
          responseMimeType: 'application/json',
        },
      },
    },
  },
];
