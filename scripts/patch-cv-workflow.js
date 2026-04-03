const fs = require('fs');
const path = require('path');

const wfPath = path.join(__dirname, '..', 'cv-personalizer.json');
const raw = fs.readFileSync(wfPath, 'utf8').replace(/^\uFEFF/, '');
const wf = JSON.parse(raw);

const gen = fs.readFileSync(path.join(__dirname, 'generar-html-node.js'), 'utf8');
const prep = fs.readFileSync(path.join(__dirname, 'preparar-contexto-node.js'), 'utf8');
const obt = fs.readFileSync(path.join(__dirname, 'obtener-oferta-node.js'), 'utf8');

const genNode = wf.nodes.find((n) => n.name === 'Generar HTML');
const prepNode = wf.nodes.find((n) => n.name === 'Preparar Contexto');
const obtNode = wf.nodes.find((n) => n.name === 'Obtener Oferta');
const formNode = wf.nodes.find((n) => n.name === 'Formulario CV');

if (!genNode || !prepNode || !obtNode || !formNode) {
  console.error('Missing node');
  process.exit(1);
}

genNode.parameters.jsCode = gen;
prepNode.parameters.jsCode = prep;
obtNode.parameters.jsCode = obt;

const vals = formNode.parameters.formFields.values;
formNode.parameters.formFields.values = vals.filter((f) => f.fieldLabel !== 'Idioma del CV');

fs.writeFileSync(wfPath, JSON.stringify(wf, null, 2));
console.log('cv-personalizer.json actualizado (Obtener Oferta, Preparar Contexto, Generar HTML; form sin Idioma del CV).');
