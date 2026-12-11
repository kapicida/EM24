import { readFileSync } from 'node:fs';

const waves = JSON.parse(readFileSync(new URL('./assets/oscilogramas.json', import.meta.url), 'utf8'));
const fmt = (v, decimals) => v.toLocaleString('es-AR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
const chartWidth = 400;
const chartHeight = 160;

function tracePath(samples) {
  const count = samples.length * 2;
  return Array.from({ length: count + 1 }, (_, i) => {
    const x = chartWidth * i / count;
    const y = (10 - samples[i % samples.length]) * chartHeight / 20;
    return `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join(' ');
}

export function waveCover() {
  return `<div class="wave-cover" aria-hidden="true">
    <span class="wave-key">Salida sobre 32 Ω</span>
    <svg viewBox="0 0 400 160" preserveAspectRatio="none" focusable="false">
      <path class="wave-axis" d="M0 80H400"/><path class="wave-line" d="${tracePath(waves['70'].output)}"/>
    </svg><span class="wave-time">1 kHz</span></div>`;
}

function tabset(id, label, views, className = '') {
  const controls = views.map(([key, title], i) =>
    `<button type="button" id="${id}-btn-${key}" data-tab="${key}" role="tab"
      aria-controls="${id}-${key}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${title}</button>`).join('');
  const panels = views.map(([key, title, content]) =>
    `<section id="${id}-${key}" class="tab-panel" data-panel="${key}" aria-label="${title}">
      <h3 class="fallback-heading">${title}</h3>${content}</section>`).join('');
  return `<div class="tabset ${className}" data-tabs>
    <div class="tab-strip" role="tablist" aria-label="${label}" hidden>${controls}</div>${panels}</div>`;
}

function board(side) {
  const front = side === 'front';
  const image = front ? 'placa-superior.webp' : 'placa-completa.webp';
  const alt = front
    ? 'Cara superior de la placa. Los diodos del rectificador están a la izquierda y los capacitores de filtrado en el centro.'
    : 'Cara inferior de la misma placa. Se ven las pistas entre los terminales y la serigrafía del proyecto.';
  return `<div class="board-stage"><div class="registration" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="board-print"><div class="board-crop ${side}"><img src="/assets/${image}" alt="${alt}"
    width="${front ? 663 : 1518}" height="${front ? 661 : 913}" ${front ? 'fetchpriority="high"' : 'loading="lazy"'}></div></div>
    </div><div class="board-caption"><span>${front ? 'Cara superior' : 'Cara inferior'}</span><span>79 × 79 mm</span></div>`;
}

const amplitudes = Object.keys(waves);

function scope(id) {
  const initial = waves['70'];
  const buttons = amplitudes.map(mv =>
    `<button type="button" data-mv="${mv}" aria-pressed="${mv === '70'}" aria-label="Entrada de ${mv} milivoltios pico">${mv} mV</button>`).join('');
  const paths = amplitudes.map(mv => {
    const w = waves[mv];
    return `<path class="wave-line${mv === '70' ? ' is-active' : ''}" data-trace="${mv}"
      data-power="${fmt(w.power, 2)}" data-thd="${fmt(w.thd, 2)}" data-volts="${fmt(w.fundamental, 2)}"
      d="${tracePath(w.output)}"/>`;
  }).join('');
  return `<div class="scope" data-scope>
    <div class="scope-legend"><span><i></i> Salida (V)</span><span>1 kHz · 32 Ω</span></div>
    <div class="scope-axes"><div class="y-ticks" aria-hidden="true"><span>+10</span><span>0</span><span>−10</span></div>
    <svg class="signal-plot" viewBox="0 0 400 160" preserveAspectRatio="none" role="img" aria-labelledby="${id}-plot-title ${id}-plot-desc">
      <title id="${id}-plot-title">Tensión de salida durante dos períodos</title>
      <desc id="${id}-plot-desc" data-description>Simulación a 1 kHz con una entrada de 70 mV pico.</desc>
      <path class="wave-axis" d="M0 80H400"/>${paths}</svg>
    <div class="x-ticks" aria-hidden="true"><span>0</span><span>0,5</span><span>1</span><span>1,5</span><span>2 ms</span></div></div>
    <div class="scope-input" data-enhance hidden><span>Entrada pico</span><div class="segmented" role="group" aria-label="Amplitud de entrada">${buttons}</div></div>
    <noscript><p class="static-note">Entrada de 70 mV pico.</p></noscript>
    <dl class="scope-values">
      <div><dt>Potencia</dt><dd><b data-power-read>${fmt(initial.power, 2)}</b> W</dd></div>
      <div><dt>THD</dt><dd><b data-thd-read>${fmt(initial.thd, 2)}</b> %</dd></div>
      <div><dt>Fundamental</dt><dd><b data-volts-read>${fmt(initial.fundamental, 2)}</b> V<sub>p</sub></dd></div>
    </dl><p class="sr-only" role="status" data-scope-status></p>
  </div>`;
}

export function featuredBoard(title, subject) {
  return `<figure class="workbench" aria-labelledby="mesa-title">
    <figcaption class="bench-caption"><span class="bench-kicker">${subject}</span>
      <span id="mesa-title" class="bench-title">${title}</span></figcaption>
    ${tabset('mesa', 'Vista del amplificador', [
      ['componentes', 'Componentes', board('front')],
      ['pistas', 'Pistas', board('back')],
      ['senal', 'Osciloscopio', scope('inicio-ab')]
    ], 'bench-tabs')}</figure>`;
}

export function amplifierDetail(id) {
  const rows = amplitudes.map(mv => {
    const w = waves[mv];
    return `<tr><th scope="row">${mv} mV</th><td>${fmt(w.power, 2)} W</td><td>${fmt(w.thd, 2)} %</td></tr>`;
  }).join('');
  return `<section class="experiment" aria-labelledby="${id}-ejemplo">
    <h2 id="${id}-ejemplo">El amplificador bajo carga</h2>
    <p>Elegí la amplitud de entrada y observá los picos de la señal. Las tres simulaciones usan la misma carga de 32 Ω y la misma frecuencia de 1 kHz.</p>
    <div class="scope-shell"><div class="instrument-head"><strong>Osciloscopio</strong><span>ngspice</span></div>${scope('ficha-'+id)}</div>
    <details class="disclosure"><summary>Comparar las tres simulaciones</summary><div>
      <table><caption>Salida a 1 kHz sobre 32 Ω</caption><thead><tr><th scope="col">Entrada pico</th><th scope="col">Potencia</th><th scope="col">THD</th></tr></thead><tbody>${rows}</tbody></table>
      <p>Al pasar de 70 a 100 mV, los extremos de la onda se aplanan cerca de ±8,5 V. La potencia sube a 1,54 W y la distorsión armónica total (THD) llega al 13,06 %.</p>
    </div></details></section>`;
}

function fraction(top, bottom) {
  return `<span class="frac"><span>${top}</span><span>${bottom}</span></span>`;
}

function equation(spoken, visual) {
  return `<div class="equation" role="math" aria-label="${spoken}"><div aria-hidden="true">${visual}</div></div>`;
}

function nodalCircuit(id) {
  return `<svg class="circuit" role="img" aria-labelledby="${id}-rlc-t ${id}-rlc-d" viewBox="0 0 310 152">
    <title id="${id}-rlc-t">Circuito del ejemplo</title><desc id="${id}-rlc-d">Una resistencia conecta la entrada con el nodo de salida. La bobina y el capacitor conectan ese mismo nodo a masa, en paralelo.</desc>
    <g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M28 40h27l4-8 8 16 8-16 8 16 8-16 8 16 4-8h171M156 40v21c-15 0-15 10 0 10-15 0-15 10 0 10-15 0-15 10 0 10-15 0-15 10 0 10v16h74V88m0-15V40m-15 34h30m-30 11h30m-15 0v5M192 117v12m-12 0h24m-20 6h16m-12 6h8"/>
      <circle cx="24" cy="40" r="4"/><circle cx="278" cy="40" r="4"/></g>
    <g fill="currentColor"><circle cx="156" cy="40" r="3.9"/><circle cx="230" cy="40" r="3.9"/></g>
    <g class="circuit-label"><text x="11" y="25">Vᵢ</text><text x="71" y="23">R</text><text x="267" y="24">Vₒ</text><text x="166" y="86">L</text><text x="249" y="87">C</text></g>
  </svg>`;
}

export function nodalExample(id) {
  const vo = 'V<sub>o</sub>', vi = 'V<sub>i</sub>';
  const steps = [
    ['planteo', 'Nodo', `<p>Tomá la línea inferior como referencia. En el nodo de salida, sumá las corrientes por la resistencia, la bobina y el capacitor.</p>
      ${equation('V de salida menos V de entrada, sobre R, más V de salida sobre s L, más s C por V de salida, igual a cero.', `${fraction(`${vo} − ${vi}`, 'R')} + ${fraction(vo, 'sL')} + sC${vo} = 0`)}`],
    ['despeje', 'Transferencia', `<p>Agrupá los términos que contienen la tensión de salida. Al dividir por la tensión de entrada queda la transferencia simbólica.</p>
      ${equation('H de s es s L sobre R, dividido por uno más s L sobre R más s al cuadrado L C.', `H(s) = ${fraction('sL/R', '1 + sL/R + s²LC')}`)}`],
    ['valores', 'Valores', `<p>Con R = 32 Ω, L = 0,2 H y C = 500 µF, el circuito deja pasar la frecuencia de resonancia con ganancia unitaria. Se obtiene ω₀ = 100 rad/s.</p>
      ${equation('H de s es 0,00625 s dividido por uno más 0,00625 s más 0,0001 s al cuadrado.', `H(s) = ${fraction('0,00625s', '1 + 0,00625s + 0,0001s²')}`)}`]
  ];
  return `<section class="experiment" aria-labelledby="${id}-ejemplo"><h2 id="${id}-ejemplo">Del nodo a la transferencia</h2>
    <p>Seguí el ejemplo RLC de la app desde la ley de corrientes de Kirchhoff hasta el resultado numérico.</p>
    <div class="node-work"><div class="circuit-sheet">${nodalCircuit(id)}</div>
    ${tabset(id+'-pasos', 'Paso del desarrollo nodal', steps, 'node-tabs')}</div></section>`;
}

function bodePoint(omega) {
  const real = 3 - 2 * omega * omega;
  const imag = 6 * omega;
  return [omega, -20 * Math.log10(Math.hypot(real, imag)), -Math.atan2(imag, real) * 180 / Math.PI];
}

export function bodeExample(id) {
  const frequencies = Array.from({ length: 401 }, (_, i) => 10 ** (-2 + i / 100));
  frequencies.push(0.634);
  const points = frequencies.sort((a, b) => a - b).map(bodePoint);
  const initialIndex = frequencies.indexOf(0.634);
  const [w, db, phase] = points[initialIndex];
  const x = omega => (Math.log10(omega) + 2) * 100;
  function curve(column, span) {
    return points.map((p, i) => `${i ? 'L' : 'M'}${x(p[0]).toFixed(2)} ${(-p[column] * chartHeight / span).toFixed(2)}`).join(' ');
  }
  const packed = JSON.stringify(points.map(p => p.map(n => Number(n.toPrecision(8)))));
  return `<section class="experiment" aria-labelledby="${id}-ejemplo"><h2 id="${id}-ejemplo">Leé el diagrama de Bode</h2>
    <p>Mové el cursor de frecuencia para leer el módulo y la fase en el mismo punto. El ejemplo de la vista previa usa <span class="inline-formula">H(s) = 1 / (3 + 6s + 2s²)</span>.</p>
    <div class="bode-instrument" data-bode>
    <div class="bode-head"><strong data-mode-title>Módulo (dB)</strong><div role="group" aria-label="Curva de Bode" class="segmented" data-enhance hidden>
      <button type="button" data-mode="db" aria-pressed="true">Módulo</button><button type="button" data-mode="phase" aria-pressed="false">Fase</button></div></div>
    <div class="bode-axes"><div class="y-ticks" data-bode-axis aria-hidden="true"><span>0</span><span>−25</span><span>−50</span><span>−75</span><span>−100</span></div>
    <div class="bode-graph"><svg viewBox="0 0 400 160" preserveAspectRatio="none" role="img" aria-labelledby="${id}-plot-title">
      <title id="${id}-plot-title">Módulo frente a frecuencia angular en escala logarítmica</title>
      <path class="bode-line" data-curve="db" d="${curve(1, 100)}"/><path class="bode-line" data-curve="phase" style="display:none" d="${curve(2, 180)}"/></svg>
      <span class="bode-cursor" data-cursor style="left:${x(w)/4}%;--dot:${-db}%" aria-hidden="true"></span></div>
      <div class="x-ticks" aria-hidden="true"><span>0,01</span><span>0,1</span><span>1</span><span>10</span><span>100</span></div></div>
    <label class="bode-slider" data-enhance hidden><span>Frecuencia angular <small>(rad/s)</small></span>
      <input type="range" min="0" max="${points.length-1}" value="${initialIndex}" step="1" aria-valuetext="0,634 radianes por segundo"></label>
    <dl class="bode-values"><div><dt>Frecuencia</dt><dd><b data-reading="omega">${fmt(w,3)}</b> rad/s</dd></div>
      <div><dt>Módulo</dt><dd><b data-reading="db">${fmt(db,2)}</b> dB</dd></div><div><dt>Fase</dt><dd><b data-reading="phase">${fmt(phase,1)}</b>°</dd></div></dl>
    <script type="application/json" data-bode-points>${packed}</script></div></section>`;
}
