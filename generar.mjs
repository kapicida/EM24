import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { amplifierDetail, bodeExample, featuredBoard, nodalExample, waveCover } from './laboratorio.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(readFileSync(path.join(root, 'proyectos.json'), 'utf8'));
const projects = data.proyectos;
const groups = [...new Set(projects.map(p => p.grupo))];
const feature = projects.find(p => p.slug === data.destacado) ?? projects[0];
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const projectUrl = p => `/proyectos/${p.slug}/`;
const asset = file => '/assets/' + encodeURIComponent(file);
const zipUrl = p => '/descargas/' + encodeURIComponent(p.descarga);
const zipSize = p => Math.round(statSync(path.join(root, 'descargas', p.descarga)).size / 1024) + ' KiB';
const discipline = data.disciplina || 'Ingeniería Electrónica';
const campus = data.institucionBreve || data.institucion;
const homeTitle = `${data.nombre} · Portafolio de ${discipline}`;

const icons = {
  signal: '<path d="M2 12h4l3-8 4 16 3-12 2 4h4"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',
  play: '<path d="M7 4.5v15L19 12z"/>',
  calculator: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8.5 6h7v4h-7zM9 14h1m4 0h1m-6 3.5h1m4 0h1"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/>',
  zoom: '<circle cx="10.3" cy="10.3" r="6.8"/><path d="m16 16 5 5M7 10.3h6.5m-3.2-3.2v6.4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>'
};

function icon(name) {
  return `<svg class="icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

function installation() {
  return `<details class="disclosure"><summary>Cómo instalar una app en la HP Prime</summary><div>
    <ol><li>Descargá y descomprimí el ZIP. Conservá la carpeta completa que termina en <code>.hpappdir</code>.</li>
    <li>Conectá la calculadora por USB y abrí HP Connectivity Kit en la computadora.</li>
    <li>Arrastrá la carpeta sobre el nombre de la calculadora en el kit. Al terminar, abrí <strong>Apps</strong> en la HP Prime y elegí la aplicación.</li></ol>
    <a href="https://h10032.www1.hp.com/ctg/Manual/c05332952.pdf#page=18">Consultar el manual de HP Connectivity Kit (PDF en inglés)</a></div></details>`;
}

function downloads() {
  const files = projects.filter(p => p.descarga);
  if (!files.length) return '';
  return `<section class="download-section" id="descargas" aria-labelledby="dl-title"><div class="shell split-section">
    <div><p class="kicker">HP Prime</p><h2 id="dl-title">Descargas</h2>
    <p class="section-intro">Instalá las aplicaciones en tu calculadora con HP Connectivity Kit.</p></div>
    <div><ul class="file-list">${files.map(p => `<li><span class="file-icon">${icon('calculator')}</span>
      <div class="file-name"><a href="${projectUrl(p)}">${esc(p.titulo)}</a><small>${esc(p.tecnologia)} · ZIP · ${zipSize(p)}</small></div>
      <a class="file-download" href="${zipUrl(p)}" download="${esc(p.descarga)}" aria-label="Descargar ${esc(p.titulo)} en ZIP">${icon('download')}<span>Descargar ZIP</span></a></li>`).join('')}</ul>
    ${installation()}</div></div></section>`;
}

function card(p) {
  const preview = p.demostracion === 'amplificador' ? waveCover() :
    `<div class="card-preview ${esc(p.arte ?? 'general')}"><img src="${asset(p.portada)}" alt="" loading="lazy" width="640" height="480"></div>`;
  const verbs = {amplificador:'Probar el osciloscopio', nodos:'Ver el desarrollo nodal', bode:'Probar el diagrama de Bode'};
  const demoLink = verbs[p.demostracion] ? `<a class="card-action" href="${projectUrl(p)}#${p.slug}-ejemplo">${verbs[p.demostracion]}</a>` : '';
  return `<article class="project-card" data-group="${esc(p.grupo)}">
    ${preview}
    <div class="card-copy"><p class="card-line"><span>${esc(p.categoria)}</span><span>${esc(p.tecnologia)}</span></p>
      <h3><a class="project-title-link" href="${projectUrl(p)}">${esc(p.titulo)}</a></h3><p>${esc(p.resumen)}</p>
      ${demoLink}</div></article>`;
}

function homeContents() {
  const buttons = ['', ...groups].map((group, i) => {
    const count = group ? projects.filter(p => p.grupo === group).length : projects.length;
    return `<button type="button" aria-pressed="${i===0}" data-filter="${esc(group)}">${esc(group || 'Todos')} <span>${count}</span></button>`;
  }).join('');
  const [first, ...rest] = data.nombre.split(' ');
  const title = `<span>${esc(first)}</span> <em>${esc(rest.join(' '))}<span>.</span></em>`;
  const primaryFeature = feature?.accion ? `<a class="quiet-button" href="${esc(feature.accion.url)}">${icon('play')}${feature.demostracion === 'amplificador' ? 'Ver exposición AB' : esc(feature.accion.texto)}</a>` : '';
  const subject = feature?.ficha.find(([key]) => key === 'Materia')?.[1] ?? feature?.categoria;
  const showcase = feature?.demostracion === 'amplificador' ? featuredBoard(esc(feature.titulo), esc(subject)) :
    feature ? `<a class="alternative-cover" href="${projectUrl(feature)}"><img src="${asset(feature.imagen)}" alt="${esc(feature.imagenAlt)}"><strong>${esc(feature.titulo)}</strong></a>` : '';
  return `<section class="hero"><div class="shell hero-grid"><div class="hero-intro">
      <p class="kicker blue">Portafolio · ${esc(discipline)}</p><h1>${title}</h1>
      <p class="lead">${esc(data.presentacion)}</p><div class="actions"><a class="button-primary" href="#proyectos">Explorar proyectos</a>${primaryFeature}</div>
      <p class="affiliation">${icon('pin')}${esc(data.ubicacion)} <span aria-hidden="true">/</span> ${esc(campus)}</p>
    </div>${showcase}</div></section>
    <section id="proyectos" class="shell projects" aria-labelledby="pr-title"><div class="projects-head">
    <h2 id="pr-title">Proyectos</h2><div class="filter-buttons" role="group" aria-label="Filtrar proyectos" data-enhance hidden>${buttons}</div></div>
    <div class="cards">${projects.map(card).join('')}</div><p role="status" class="sr-only" id="resultados"></p></section>
    ${downloads()}
    <section class="shell split-section about" id="sobre-mi" aria-labelledby="sobre-title"><h2 id="sobre-title">Sobre mí</h2>
      <div><p>${esc(data.sobre)}</p><div class="about-links"><span>${esc(data.institucion)}</span>
      ${data.perfilGitHub ? `<a href="${esc(data.perfilGitHub)}">Mi perfil en GitHub</a>` : ''}</div></div></section>`;
}

function projectFigure(p) {
  return `<figure class="case-figure ${esc(p.arte ?? 'general')}">
    <div class="case-image"><a href="${asset(p.imagen)}" data-zoom aria-label="Ampliar imagen de ${esc(p.titulo)}">
      <img src="${asset(p.imagen)}" alt="${esc(p.imagenAlt)}"><span class="zoom-chip">${icon('zoom')} Ampliar</span></a></div>
    <figcaption>${esc(p.pie)}</figcaption></figure>`;
}

const demos = {amplificador:amplifierDetail, nodos:nodalExample, bode:bodeExample};
const demoLinks = {amplificador:'Probar el osciloscopio', nodos:'Ver ejemplo paso a paso', bode:'Probar el Bode'};

function caseContents(p) {
  const text = p.secciones.map(s => `<section class="case-section"><h2>${esc(s.titulo)}</h2>${s.texto ? `<p>${esc(s.texto)}</p>` : ''}
    ${s.lista ? `<ul>${s.lista.map(item => `<li>${esc(item)}</li>`).join('')}</ul>` : ''}</section>`).join('');
  const action = p.descarga ?
    `<a class="button-primary" href="${zipUrl(p)}" download="${esc(p.descarga)}">${icon('download')}Descargar app</a>` :
    p.accion ? `<a class="button-primary" href="${esc(p.accion.url)}">${icon('play')}${esc(p.accion.texto)}</a>` : '';
  const demo = demoLinks[p.demostracion];
  return `<div class="shell case"><nav class="breadcrumb" aria-label="Ruta de navegación"><a href="/">Inicio</a><span aria-hidden="true">/</span><a href="/#proyectos">Proyectos</a><span aria-hidden="true">/</span><span aria-current="page">${esc(p.titulo)}</span></nav>
    <header class="case-head"><div><p class="kicker blue">${esc(p.categoria)} · ${esc(p.fecha)}</p>
      <h1>${esc(p.titulo)}</h1><p class="lead">${esc(p.intro)}</p><div class="actions">${action}
      ${demo ? `<a href="#${p.slug}-ejemplo" class="quiet-button">${demo}</a>` : ''}</div>${p.descarga ? `<p class="download-meta">${esc(p.tecnologia)} · ZIP · ${zipSize(p)}</p>` : ''}</div>${projectFigure(p)}</header>
    <div class="case-body"><div class="case-text">${demo ? demos[p.demostracion](p.slug) : ''}${text}${p.descarga ? installation() : ''}</div>
    <aside class="facts" aria-labelledby="ficha-${p.slug}"><h2 id="ficha-${p.slug}">Ficha técnica</h2>
      <dl>${p.ficha.map(([k,v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></aside></div>
    <div class="case-back"><a href="/#proyectos" class="text-link">Volver a todos los proyectos</a></div></div>`;
}

function layout(title, description, contents, portable = false) {
  const files = projects.some(p => p.descarga);
  const css = portable ? `<style>${readFileSync(path.join(root,'assets/estilos.css'),'utf8')}</style>` : '<link rel="stylesheet" href="/assets/estilos.css">';
  const script = portable ? `<script>${readFileSync(path.join(root,'assets/interacciones.js'),'utf8')}</script>` : '<script defer src="/assets/interacciones.js"></script>';
  return `<!doctype html>
<html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description)}"><meta name="theme-color" content="#f7f8fc">
<meta property="og:locale" content="es_AR"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<link rel="icon" href="/assets/marca.svg" type="image/svg+xml">${css}</head>
<body><a class="skip" href="#contenido">Saltar al contenido</a>
<header class="top"><div class="shell bar"><a class="brand" href="/" aria-label="${esc(data.nombre)}, inicio"><span class="brand-mark">${icon('signal')}</span><span class="brand-name">${esc(data.nombre)}</span></a>
<nav aria-label="Navegación principal"><a href="/#proyectos">Proyectos</a><a href="/#sobre-mi">Sobre mí</a>
${files ? `<a class="nav-download" href="/#descargas">${icon('download')}Descargas</a>` : ''}</nav></div></header>
<main id="contenido" tabindex="-1">${contents}</main>
<footer><div class="shell foot"><span class="signature">${icon('signal')} ${esc(data.nombre)}</span><span>${esc(discipline)} · ${esc(campus)}</span><a href="/">Inicio del portafolio</a></div></footer>
<dialog class="image-dialog" aria-labelledby="imagen-ampliada"><div class="dialog-head"><strong id="imagen-ampliada">Vista ampliada</strong><button type="button" data-close-dialog>${icon('close')} Cerrar</button></div><img alt=""><p></p></dialog>
${script}</body></html>`;
}

const localLinks = /\b(href|src)="\/(?!\/)([^"]*)"/g;

function webDocument(html, prefix) {
  return html.replace(localLinks, (match, attr, target) => {
    const [pathname, anchor] = target.split('#');
    if (!prefix && !pathname && anchor) return `${attr}="#${anchor}"`;
    const file = !pathname || pathname.endsWith('/') ? pathname + 'index.html' : pathname;
    return `${attr}="${prefix || './'}${file}${anchor ? '#' + anchor : ''}"`;
  });
}

function standalone(pages, destination) {
  const panels = pages.map(({id, title, content}) =>
    `<div id="${id}" data-page data-title="${esc(title)}" tabindex="-1">${content}</div>`).join('');
  const types = {'.svg':'image/svg+xml', '.webp':'image/webp', '.zip':'application/zip', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.avif':'image/avif'};
  const assetCache = new Map();
  const html = layout(homeTitle, data.presentacion, panels, true).replace(localLinks, (match, attr, target) => {
    const [pathname, anchor] = target.split('#');
    if (!pathname || pathname.endsWith('/')) {
      const slug = pathname.split('/')[1];
      return `${attr}="#${anchor || (slug ? 'proyecto-' + slug : 'inicio')}"`;
    }
    if (!assetCache.has(pathname)) {
      const mime = types[path.extname(pathname).toLowerCase()];
      if (!mime) throw new Error('Formato sin tipo MIME para la copia portable: ' + pathname);
      const file = readFileSync(path.join(root, decodeURIComponent(pathname)));
      assetCache.set(pathname, `data:${mime};base64,${file.toString('base64')}`);
    }
    return `${attr}="${assetCache.get(pathname)}"`;
  });
  writeFileSync(destination, html);
}

const slugs = new Set();
for (const p of projects) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug) || slugs.has(p.slug)) throw new Error('Identificador inválido o repetido: ' + p.slug);
  slugs.add(p.slug);
  for (const filename of [p.portada, p.imagen]) {
    if (path.basename(filename) !== filename || !existsSync(path.join(root, 'assets', filename))) throw new Error('Revisá la imagen: ' + filename);
  }
  if (p.descarga) zipSize(p);
}
const pages = [{id:'inicio', title:homeTitle, description:data.presentacion, content:homeContents(), folder:root}];
for (const p of projects) {
  pages.push({id:'proyecto-'+p.slug, title:p.titulo+' · '+data.nombre, description:p.resumen, content:caseContents(p), folder:path.join(root,'proyectos',p.slug)});
}
for (const page of pages) {
  mkdirSync(page.folder, {recursive:true});
  writeFileSync(path.join(page.folder,'index.html'), webDocument(layout(page.title, page.description, page.content), page.folder === root ? '' : '../../'));
}
if (process.argv[2] === '--portable') {
  if (!process.argv[3]) throw new Error('Indicá el archivo de destino después de --portable.');
  standalone(pages, path.resolve(process.argv[3]));
}
console.log(`Portafolio generado con ${projects.length} proyectos.`);
