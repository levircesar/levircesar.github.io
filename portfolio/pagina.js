// ---------- idioma ----------
const textos = [...document.querySelectorAll('[data-en]')].map(e => [e, e.textContent, e.dataset.en]);
const botao = document.getElementById('idioma'), pausa = document.getElementById('pausa');
let ingles = false;
function trocar(en) {
  ingles = en;
  document.documentElement.lang = en ? 'en' : 'pt-BR';
  for (const [e, pt, ing] of textos) e.textContent = en ? ing : pt;
  document.title = en ? 'Levir César · QA, development and applied AI' : 'Levir César · QA, desenvolvimento e IA aplicada';
  botao.textContent = en ? 'PT' : 'EN'; botao.lang = en ? 'pt-BR' : 'en';
  botao.setAttribute('aria-label', en ? 'Mudar para português' : 'Switch to English');
  rotulo();
}
botao.onclick = () => { trocar(!ingles); try { localStorage.idioma = ingles ? 'en' : 'pt'; } catch {} };

// ---------- nave contra os bugs ----------
const tela = document.getElementById('ceu'), c = tela.getContext('2d');
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
let L, A, parado = calmo, visivel = true, antes = 0, pontos = 0, tiro = 0, novo = 0, mira = null, ultimaMira = -9e9, laco = 0;
const nave = { x: 60, y: 200, v: 0 }, tiros = [], bugs = [], faiscas = [];
const estrelas = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() }));
const sorte = (a, b) => a + Math.random() * (b - a);
function rotulo() { pausa.textContent = parado ? (ingles ? 'Play' : 'Animar') : (ingles ? 'Pause' : 'Pausar'); }
function medir() {
  const d = Math.min(devicePixelRatio || 1, 2);
  L = tela.clientWidth; A = tela.clientHeight; tela.width = L * d; tela.height = A * d; c.setTransform(d, 0, 0, d, 0, 0);
  nave.y = Math.min(nave.y, A - 30); desenhar(0);
}
const bugNovo = x => ({ x, y: sorte(40, A - 40), v: sorte(38, 75), f: sorte(0, 6), t: sorte(.85, 1.25) });
tela.addEventListener('pointermove', e => { mira = e.offsetY; ultimaMira = performance.now(); });
tela.addEventListener('pointerdown', e => { mira = e.offsetY; ultimaMira = performance.now(); });
pausa.onclick = () => { parado = !parado; rotulo(); ligar(); };

function andar(s, agora) {
  if ((novo -= s) < 0 && bugs.length < 7) { bugs.push(bugNovo(L + 30)); novo = sorte(.5, 1.1); }
  const alvo = bugs.filter(b => b.x > nave.x + 50).sort((a, b) => a.x - b.x)[0];
  // sem ninguém no mouse, a nave se vira sozinha
  const y = agora - ultimaMira < 2500 ? mira : alvo ? alvo.y : A / 2;
  nave.v = Math.max(-330, Math.min(330, (y - nave.y) * 6)); nave.y = Math.max(26, Math.min(A - 26, nave.y + nave.v * s));
  if ((tiro -= s) < 0) { tiros.push({ x: nave.x + 32, y: nave.y }); tiro = .3; }
  for (const t of tiros) t.x += 560 * s;
  for (const b of bugs) { b.x -= b.v * s; b.f += s * 9; b.y += Math.sin(b.f / 5) * 14 * s; }
  for (const f of faiscas) { f.x += f.vx * s; f.y += f.vy * s; f.vida -= s * 1.8; }
  for (const e of estrelas) { e.x -= s * .03 * e.z; if (e.x < 0) e.x = 1; }
  for (const b of bugs) for (const t of tiros) if (!b.fim && !t.fim && Math.abs(t.x - b.x) < 20 * b.t && Math.abs(t.y - b.y) < 17 * b.t) {
    b.fim = t.fim = true; document.getElementById('pontos').textContent = ++pontos;
    for (let i = 0; i < 14; i++) { const a = sorte(0, 6.3), v = sorte(40, 190); faiscas.push({ x: b.x, y: b.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, cor: i % 2 ? '#5ee0a0' : '#ffd479' }); }
  }
  for (const [l, ok] of [[tiros, t => !t.fim && t.x < L + 20], [bugs, b => !b.fim && b.x > -30], [faiscas, f => f.vida > 0]]) l.splice(0, l.length, ...l.filter(ok));
}
function forma(cor, ...p) { c.fillStyle = cor; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); }
function desenhar(agora) {
  c.clearRect(0, 0, L, A);
  for (const e of estrelas) { c.fillStyle = `rgba(255,255,255,${.25 + e.z * .4})`; c.fillRect(e.x * L, e.y * A, e.z * 1.7, e.z * 1.7); }
  for (const t of tiros) { c.fillStyle = '#ff6bcb'; c.fillRect(t.x, t.y - 1.5, 18, 3); }
  for (const b of bugs) {
    c.save(); c.translate(b.x, b.y); c.scale(b.t, b.t);
    c.strokeStyle = '#ffb347'; c.lineWidth = 2; c.beginPath();
    for (const i of [-7, 0, 7]) for (const d of [-1, 1]) { const p = Math.sin(b.f + i) * 3; c.moveTo(i, d * 6); c.lineTo(i + p, d * 17); }
    c.moveTo(-14, -3); c.lineTo(-22, -9); c.moveTo(-14, 3); c.lineTo(-22, 9); c.stroke();
    c.fillStyle = '#e5484d'; c.beginPath(); c.ellipse(1, 0, 14, 10, 0, 0, 7); c.fill();
    c.fillStyle = '#7d1f27'; c.beginPath(); c.arc(-12, 0, 6, 0, 7); c.fill(); c.fillRect(-6, -1, 20, 2);
    for (const [x, y] of [[0, -5], [8, -4], [0, 5], [8, 4]]) { c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill(); }
    c.restore();
  }
  for (const f of faiscas) { c.globalAlpha = Math.max(0, f.vida); c.fillStyle = f.cor; c.fillRect(f.x, f.y, 4, 4); } c.globalAlpha = 1;
  c.save(); c.translate(nave.x, nave.y); c.rotate(nave.v / 1400);
  forma('#ffb347', -20, -6, -38 - Math.sin(agora / 40) * 7, 0, -20, 6);
  forma('#e8eefc', 34, 0, -6, -9, -22, -22, -18, -6, -24, 0, -18, 6, -22, 22, -6, 9);
  forma('#ff6bcb', -22, -22, -6, -9, -18, -6); forma('#ff6bcb', -22, 22, -6, 9, -18, 6);
  c.fillStyle = '#4cc9f0'; c.beginPath(); c.ellipse(6, 0, 9, 4.5, 0, 0, 7); c.fill(); c.restore();
}
function quadro(agora) {
  const s = Math.min(.05, (agora - antes) / 1000); antes = agora;
  andar(s, agora); desenhar(agora);
  laco = parado || !visivel ? 0 : requestAnimationFrame(quadro);
}
function ligar() { if (!parado && visivel && !laco) { antes = performance.now(); laco = requestAnimationFrame(quadro); } }
A = tela.clientHeight; L = tela.clientWidth; nave.y = A / 2;
for (const f of [.45, .66, .88]) bugs.push(bugNovo(L * f));
medir(); addEventListener('resize', medir);
new IntersectionObserver(([e]) => { visivel = e.isIntersecting; ligar(); }).observe(tela);

let salvo; try { salvo = localStorage.idioma; } catch {}
trocar(new URLSearchParams(location.search).get('lang') === 'en' || (salvo ? salvo === 'en' : !/^pt/i.test(navigator.language)));
ligar();
