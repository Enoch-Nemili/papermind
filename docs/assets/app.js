const PAPERS = [
  { f: 'attention-is-all-you-need.pdf', t: 'Attention Is All You Need', y: 2017, p: 15, c: '#7a2e22' },
  { f: 'bert.pdf', t: 'BERT', y: 2018, p: 16, c: '#2f4f6b' },
  { f: 'sentence-bert.pdf', t: 'Sentence-BERT', y: 2019, p: 11, c: '#3c6e71' },
  { f: 't5.pdf', t: 'T5: Limits of Transfer Learning', y: 2019, p: 67, c: '#5b4a7a' },
  { f: 'gpt3-few-shot-learners.pdf', t: 'Language Models are Few-Shot Learners', y: 2020, p: 75, c: '#8a5a2b' },
  { f: 'dense-passage-retrieval.pdf', t: 'Dense Passage Retrieval', y: 2020, p: 13, c: '#46664a' },
  { f: 'rag-original.pdf', t: 'Retrieval-Augmented Generation', y: 2020, p: 19, c: '#6b3a55' },
  { f: 'lora.pdf', t: 'LoRA', y: 2021, p: 26, c: '#2d5d57' },
  { f: 'chain-of-thought.pdf', t: 'Chain-of-Thought Prompting', y: 2022, p: 43, c: '#7a6328' },
  { f: 'llama.pdf', t: 'LLaMA', y: 2023, p: 27, c: '#4a5a7a' },
  { f: 'vllm-pagedattention.pdf', t: 'vLLM: PagedAttention', y: 2023, p: 16, c: '#8c3b2f' },
  { f: 'acsos-vision-semantic-cps.pdf', t: 'Semantic Resource Elasticity (ACSOS)', y: null, p: 6, c: '#55606b' },
  { f: 'transformer-anomaly-detection.pdf', t: 'Transformer Anomaly Detection in Power Systems', y: null, p: 6, c: '#6d6650' },
];
const byFile = Object.fromEntries(PAPERS.map(p => [p.f, p]));
const $ = id => document.getElementById(id);
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---- shelf
const shelf = $('shelf');
for (const p of PAPERS) {
  const b = document.createElement('div');
  b.className = 'book'; b.tabIndex = 0; b.setAttribute('role', 'listitem'); b.dataset.f = p.f;
  b.style.height = (110 + Math.min(p.p, 75) * 1.75) + 'px';
  b.style.background = `linear-gradient(90deg, ${p.c}, ${p.c}dd 70%, ${p.c})`;
  b.innerHTML = `<span>${esc(p.t)}</span>`;
  b.setAttribute('aria-label', `${p.t}, ${p.p} pages`);
  const show = () => { $('shelfInfo').innerHTML = `<span><b>${esc(p.t)}</b>${p.y ? ' · ' + p.y : ''}</span><span>${p.p} pages · <code style="font:12.5px var(--mono)">${p.f}</code> · ${DATA.questions.filter(q => q.paper === p.f).length} eval questions</span>`; };
  b.addEventListener('mouseenter', show); b.addEventListener('focus', show);
  shelf.appendChild(b);
}

// ---- question explorer
let qset = 'all', method = 'sem', current = null;
function renderList() {
  const box = $('qlist'); box.replaceChildren();
  const missOnly = $('missOnly').checked;
  DATA.questions.forEach((q, i) => {
    if (qset !== 'all' && q.set !== qset) return;
    const hit = q[method] === q.paper;
    if (missOnly && hit) return;
    const b = document.createElement('button');
    b.className = 'q' + (current === i ? ' on' : '');
    b.innerHTML = `<span class="ic ${hit ? 'ok' : 'no'}">${hit ? '✓' : '✗'}</span><span>${esc(q.q)}</span><span class="tag">${q.set === 'exact' ? 'exact' : 'plain'}</span>`;
    b.onclick = () => { current = i; renderList(); show(i); };
    box.appendChild(b);
  });
}
function show(i) {
  const q = DATA.questions[i], got = q[method], hit = got === q.paper;
  $('aq').textContent = '“' + q.q + '”';
  $('aexp').innerHTML = `<b>${esc(byFile[q.paper].t)}</b>`;
  $('agot').innerHTML = `<b>${esc(byFile[got].t)}</b>`;
  $('ares').innerHTML = hit ? '<span class="verdict ok">✓ Hit at rank 1</span>' : '<span class="verdict no">✗ Miss at rank 1</span>';
  const why = $('awhy');
  if (!hit && got === 't5.pdf') { why.hidden = false; why.textContent = 'Long-document bias: T5 runs 67 pages and touches nearly every topic, so it wins many plain-English questions. This is tracked as an open issue.'; }
  else if (!hit) { why.hidden = false; why.textContent = 'A near miss: the question is phrased in everyday words, and a related paper shares more of its meaning. Recall@5 shows whether the right paper still made the top five.'; }
  else if (q.set === 'exact') { why.hidden = false; why.textContent = 'Exact technical terms: the embedding model handled all 10 of these on its own, without needing keyword search.'; }
  else why.hidden = true;
  document.querySelectorAll('.book').forEach(b => {
    b.classList.remove('expect', 'got', 'dim'); b.querySelector('.flag')?.remove();
    const f = b.dataset.f;
    if (f === q.paper) { b.classList.add('expect'); flag(b, hit ? 'found ✓' : 'expected', 'var(--good)'); }
    else if (f === got) { b.classList.add('got'); flag(b, 'ranked #1', 'var(--bad)'); }
    else b.classList.add('dim');
  });
}
function flag(b, text, color) { const s = document.createElement('i'); s.className = 'flag'; s.style.fontStyle = 'normal'; s.style.background = color; s.textContent = text; b.appendChild(s); }
document.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { qset = b.dataset.set; document.querySelectorAll('[data-set]').forEach(x => x.setAttribute('aria-pressed', x === b)); renderList(); });
document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { method = b.dataset.m; document.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-pressed', x === b)); renderList(); if (current != null) show(current); });
$('missOnly').onchange = renderList;
renderList();
show(0); current = 0; renderList();

// ---- weight chart
let ds = 'combined', selM = 'hybrid w=0.5';
const LABEL = m => m.replace('hybrid ', '');
function drawChart() {
  const rows = DATA.tables[ds], W = 640, H = 300, L = 44, R = 16, T = 16, B = 40;
  const x = i => L + i * (W - L - R) / (rows.length - 1);
  const y = v => T + (1 - (v - 0.5) / 0.5) * (H - T - B);
  const svg = $('chart');
  let s = '';
  [0.5, 0.6, 0.7, 0.8, 0.9, 1].forEach(v => { s += `<line class="gl" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v.toFixed(1)}</text>`; });
  const si = rows.findIndex(r => r.method === selM);
  if (si >= 0) s += `<rect class="sel" x="${x(si) - 26}" y="${T - 6}" width="52" height="${H - T - B + 12}" rx="8"/>`;
  rows.forEach((r, i) => { s += `<text x="${x(i)}" y="${H - 14}" text-anchor="middle" style="fill:${r.method === selM ? 'var(--ink)' : 'var(--muted)'};font-weight:${r.method === selM ? 600 : 400}">${LABEL(r.method)}</text>`; });
  const series = [['hit1', 'var(--accent)', v => v / 100], ['r5', 'var(--good)', v => v / 100], ['mrr', 'var(--ink)', v => v]];
  for (const [k, c, f] of series) {
    s += `<path class="ln" stroke="${c}" d="${rows.map((r, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(Math.max(0.5, f(r[k])))).join(' ')}"/>`;
    rows.forEach((r, i) => { s += `<circle class="pt" data-m="${r.method}" cx="${x(i)}" cy="${y(Math.max(0.5, f(r[k])))}" r="${r.method === selM ? 5.5 : 3.5}" fill="${c}"/>`; });
  }
  svg.innerHTML = s;
  svg.querySelectorAll('.pt').forEach(p => p.addEventListener('click', () => pick(p.dataset.m)));
  const m = $('methods'); m.replaceChildren();
  rows.forEach(r => { const b = document.createElement('button'); b.className = 'mbtn'; b.textContent = r.method; b.setAttribute('aria-pressed', r.method === selM); b.onclick = () => pick(r.method); m.appendChild(b); });
  const sel = rows.find(r => r.method === selM) || rows[0];
  $('r1').textContent = sel.hit1 + '%'; $('r5').textContent = sel.r5 + '%'; $('rm').textContent = sel.mrr.toFixed(3);
}
function pick(m) { selM = m; drawChart(); }
document.querySelectorAll('[data-ds]').forEach(b => b.onclick = () => { ds = b.dataset.ds; document.querySelectorAll('[data-ds]').forEach(x => x.setAttribute('aria-pressed', x === b)); resetRule(); drawChart(); });
function resetRule() { document.querySelectorAll('#rule li').forEach(li => li.classList.remove('on')); }
$('runRule').onclick = async () => {
  const rows = DATA.tables[ds].filter(r => r.method.startsWith('hybrid') || r.method === 'semantic' || r.method === 'keyword');
  const lis = document.querySelectorAll('#rule li'); resetRule();
  const best = rows.reduce((a, b) => b.mrr > a.mrr ? b : a);
  lis[0].classList.add('on'); pick(best.method); await new Promise(r => setTimeout(r, 700));
  const close = rows.filter(r => best.mrr - r.mrr <= 0.02 + 1e-9);
  $('rule2').innerHTML = `Within <b>0.02</b> of ${best.mrr.toFixed(3)}: ${close.map(r => `<b>${r.method}</b> (${r.mrr.toFixed(3)})`).join(', ')}.`;
  lis[1].classList.add('on'); await new Promise(r => setTimeout(r, 700));
  const win = close.reduce((a, b) => b.r5 > a.r5 ? b : a);
  const ties = close.filter(r => r.r5 === win.r5);
  $('rule3').innerHTML = ties.length > 1 ? `Tie on recall@5 (${win.r5}%) between ${ties.map(r => `<b>${r.method}</b>`).join(', ')}: all equally good here.` : `Highest recall@5 among them: <b>${win.method}</b> at <b>${win.r5}%</b>.`;
  lis[2].classList.add('on'); pick(win.method);
  $('ruleOut').innerHTML = ds === 'combined' ? `Winner on all 36 questions: <b>${win.method}</b>, the shipped default.` : `On this subset the rule picks <b>${win.method}</b>. The shipped default was chosen on the combined set.`;
};
drawChart();

// ---- RRF toy
const SEM = ['LoRA', 'T5', 'GPT-3', 'Sentence-BERT', 'DPR'];
const KW = ['T5', 'DPR', 'LoRA', 'BERT', 'GPT-3'];
function rrf() {
  const w = parseFloat($('w').value); $('wv').textContent = w.toFixed(1);
  const names = [...new Set([...SEM, ...KW])];
  const sc = names.map(n => {
    const rs = SEM.indexOf(n), rk = KW.indexOf(n);
    return { n, s: (rs >= 0 ? 1 / (60 + rs + 1) : 0) + (rk >= 0 ? w / (60 + rk + 1) : 0), rs, rk };
  }).sort((a, b) => b.s - a.s);
  const fl = $('fuL');
  if (!fl.children.length) names.forEach(n => { const li = document.createElement('li'); li.dataset.n = n; fl.appendChild(li); });
  fl.style.height = (names.length * 44) + 'px';
  sc.forEach((r, i) => {
    const li = fl.querySelector(`[data-n="${r.n}"]`);
    li.style.transform = `translateY(${i * 44}px)`;
    li.className = i === 0 ? 'top' : '';
    li.innerHTML = `<span>${i + 1}. ${r.n}</span><small>${r.s.toFixed(4)}</small>`;
  });
}
$('semL').innerHTML = SEM.map((n, i) => `<li><span>${i + 1}. ${n}</span><small>1/${61 + i}</small></li>`).join('');
$('kwL').innerHTML = KW.map((n, i) => `<li><span>${i + 1}. ${n}</span><small>1/${61 + i}</small></li>`).join('');
$('w').oninput = rrf; rrf();
