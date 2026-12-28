(() => {
const S = window.SITE, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = (w, h) => Object.assign(document.createElement('canvas'), {width: w, height: h});
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/* ختم الشمع: خريطة ارتفاع ثم إضاءة */
function makeSeal(n = 240) {
  const h = cv(n, n), g = h.getContext('2d'), c = n / 2;
  const blob = (r, wob, col) => { g.fillStyle = col; g.beginPath();
    for (let a = 0; a <= 6.29; a += .05) { const k = r * (1 + wob * (Math.sin(a*5+1) + Math.sin(a*9))*.5); g.lineTo(c + Math.cos(a)*k, c + Math.sin(a)*k); }
    g.fill(); };
  g.filter = 'blur(5px)'; blob(n*.45, .045, '#999');
  g.filter = 'blur(2px)'; blob(n*.35, .008, '#ddd'); blob(n*.31, 0, '#555');
  for (let i = 0; i < 5; i++) {
    g.save(); g.translate(c, c); g.rotate(i*1.2566 + .3);
    g.fillStyle = '#bbb'; g.beginPath(); g.ellipse(0, -n*.15, n*.11, n*.135, 0, 0, 7); g.fill();
    g.strokeStyle = '#666'; g.lineWidth = 3;
    for (const x of [-.05, 0, .05]) { g.beginPath(); g.moveTo(0, -n*.04); g.quadraticCurveTo(x*n*.6, -n*.14, x*n*1.3, -n*.23); g.stroke(); }
    g.restore();
  }
  g.filter = 'blur(1px)'; blob(n*.07, 0, '#888');
  for (let i = 0; i < 14; i++) { g.fillStyle = '#eee'; g.beginPath(); g.arc(c + Math.cos(i*.45)*n*(.05 + (i%2)*.035), c + Math.sin(i*.45)*n*(.05 + (i%2)*.035), 3.4, 0, 7); g.fill(); }
  const src = g.getImageData(0, 0, n, n).data, out = cv(n, n), o = out.getContext('2d'), img = o.createImageData(n, n);
  const H = (x, y) => src[(y*n + x)*4] * src[(y*n + x)*4 + 3] / 255;
  for (let y = 1; y < n-1; y++) for (let x = 1; x < n-1; x++) {
    const i = (y*n + x)*4, a = src[i+3]; if (a < 40) continue;
    const nx = (H(x-1,y) - H(x+1,y))/22, ny = (H(x,y-1) - H(x,y+1))/22, l = Math.hypot(nx, ny, 1);
    const dot = (-nx*.5 - ny*.65 + .58)/l, d = .25 + .9*Math.max(0, dot), sp = Math.pow(Math.max(0, dot), 18)*130;
    img.data.set([128*d + sp, 14*d + sp*.55, 30*d + sp*.55, Math.min(255, a*1.6)], i);
  }
  o.putImageData(img, 0, 0); return out.toDataURL();
}
const seal = makeSeal(); $$('.seal').forEach(e => e.src = seal);

/* التلج اللي على الظرف والكروت */
const cap = 'M2 16C4 4 18 3 27 9C36 0 54 1 62 8C73 1 90 2 98 8C110 0 128 1 137 8C148 2 164 1 173 8C184 0 204 1 212 8C223 2 240 2 248 9C258 1 276 2 282 8C292 4 299 9 298 17C297 24 286 22 280 20L246 21Q243 22 242 31Q239 37 237 30Q236 21 230 21L220 21Q218 35 214 35Q210 35 209 22L150 20Q147 21 146 28Q143 33 141 27Q140 20 133 21L82 21Q80 37 76 37Q72 37 71 23Q67 20 63 28Q60 33 58 27Q57 20 50 21L14 21C6 24 1 22 2 16Z';
const capInner = `<path d="${cap}" fill="#fbfdff" stroke="#cfdbe8" stroke-width=".8"/>`;

/* ---------- الظرف ---------- */
$('#envTitle').textContent = S.envelopeTitle;
$('#env .snowcap').innerHTML = capInner;
const digits = t => t.trim().toLowerCase().replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
let opened = false;
$('#lock').addEventListener('submit', e => {
  e.preventDefault(); if (opened) return;
  if (digits($('#pw').value) !== digits(S.password)) {
    $('#err').textContent = 'كلمة السر مش صح، جربي تاني';
    const f = $('#lock'); f.classList.remove('bad'); void f.offsetWidth; f.classList.add('bad'); return;
  }
  opened = true; $('#pw').blur(); $('#err').textContent = '';
  $('#env').classList.add('open'); startMusic();
  setTimeout(() => $('#gate').style.opacity = 0, 1900);
  setTimeout(() => show('letter'), 2600);
});

function show(id) {
  $$('.screen').forEach(s => s.hidden = s.id !== id);
  scrollTo(0, 0);
  if (id === 'letter') { drawLace(); typeLetter(); }
  if (id === 'memories') { render(); reveal(); }
  clearInterval(auto); if (id === 'memories') auto = setInterval(next, 2000);
}

/* ---------- إطار الدانتيل ---------- */
function drawLace() {
  const c = $('#lace'), r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), W = r.width, H = r.height;
  c.width = W*k; c.height = H*k; const g = c.getContext('2d'); g.scale(k, k);
  const dot = (x, y, rad, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); };
  const around = (inset, step, fn) => { const w = W-inset*2, h = H-inset*2, nx = Math.round(w/step), ny = Math.round(h/step);
    for (let i = 0; i <= nx; i++) { fn(inset + w*i/nx, inset); fn(inset + w*i/nx, H-inset); }
    for (let i = 1; i < ny; i++) { fn(inset, inset + h*i/ny); fn(W-inset, inset + h*i/ny); } };
  around(13, 24, (x, y) => dot(x, y, 13, '#eadbb8'));
  g.fillStyle = '#eadbb8'; g.fillRect(13, 13, W-26, H-26);
  around(10, 24, (x, y) => { dot(x, y, 6, '#f6ecd2'); dot(x, y, 2.6, '#8d6a4a'); for (let a = 0; a < 6.2; a += .785) dot(x + Math.cos(a)*8.6, y + Math.sin(a)*8.6, 1.2, '#a98a62'); });
  const inX = W*.11, inY = H*.095;
  for (let y = 22; y < H-20; y += 6) for (let x = 22 + (y%12 ? 3 : 0); x < W-20; x += 6)
    if (x < inX || x > W-inX || y < inY || y > H-inY) dot(x, y, 1.5, '#b99b7088');
  const flower = (x, y, s) => { for (let a = 0; a < 6.2; a += 1.047) dot(x + Math.cos(a)*s, y + Math.sin(a)*s, s*.72, '#f8efd8'); dot(x, y, s*.5, '#c8ab7c'); };
  around(25, 34, (x, y) => flower(x, y, 5));
  g.strokeStyle = '#fbf4e2'; g.lineWidth = 2.2;
  for (const sy of [inY*.62, H-inY*.62]) for (const d of [-1, 1]) {
    g.beginPath(); g.moveTo(W/2, sy); for (let i = 0; i < 3; i++) g.arc(W/2 + d*(16 + i*28), sy, 12 - i*2, d < 0 ? 0 : 3.14, d < 0 ? 5 : 8.2); g.stroke();
    flower(W/2, sy, 8);
  }
  around(Math.min(inX, inY) - 5, 11, (x, y) => dot(clamp(x, inX-5, W-inX+5), clamp(y, inY-5, H-inY+5), 2.4, '#fbf4e2'));
  g.fillStyle = '#eedcb8'; g.fillRect(inX, inY, W-inX*2, H-inY*2);
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* هولي وشجرة */
(function holly() {
  const g = $('#holly').getContext('2d');
  const leaf = (x, y, a, len) => { g.save(); g.translate(x, y); g.rotate(a);
    const gr = g.createLinearGradient(0, -40, 0, 40); gr.addColorStop(0, '#3f7a3a'); gr.addColorStop(1, '#10391c');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0);
    for (const s of [-1, 1]) { const p = s < 0 ? [0,1,2,3] : [3,2,1,0];
      for (const i of p) { const x0 = len*(i + (s < 0 ? 0 : 1))/4, x1 = len*(i + (s < 0 ? 1 : 0))/4, tip = (i === 3 && s < 0) || (i === 3 && s > 0);
        g.quadraticCurveTo((x0+x1)/2, s*len*.13, x1, tip && s < 0 ? 0 : (x1 === 0 ? 0 : s*len*(.34 - Math.abs(x1/len - .45)*.35))); } }
    g.fill(); g.strokeStyle = '#8fb27a99'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(len*.85, 0); g.stroke(); g.restore(); };
  g.strokeStyle = '#5a3a20'; g.lineWidth = 7; g.beginPath(); g.moveTo(90, 300); g.quadraticCurveTo(120, 220, 160, 165); g.stroke();
  leaf(165, 160, -1.85, 155); leaf(160, 165, -2.95, 140); leaf(165, 170, .45, 165);
  for (const [x, y] of [[150,150],[188,160],[165,185],[200,190],[140,182]]) {
    const gr = g.createRadialGradient(x-7, y-8, 2, x, y, 22); gr.addColorStop(0, '#ff8a7a'); gr.addColorStop(.3, '#d0202a'); gr.addColorStop(1, '#6d0a12');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, 21, 0, 7); g.fill(); }
})();
(function tree() {
  const g = $('#tree').getContext('2d'); seed = 11;
  g.fillStyle = '#4a2d18'; g.fillRect(135, 370, 30, 45);
  for (let i = 0; i < 2600; i++) {
    const t = Math.pow(rnd(), .75), y = 45 + t*335, tier = ((t*5) % 1), w = 12 + t*120*(.7 + tier*.4), x = 150 + (rnd()*2-1)*w;
    g.strokeStyle = `hsl(${105 + rnd()*40} ${35 + rnd()*20}% ${12 + rnd()*22}%)`; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x-150)*.12 + rnd()*10-5, y + 6 + rnd()*9); g.stroke(); }
  for (let i = 0; i < 34; i++) { const t = .08 + rnd()*.9, y = 45 + t*335, x = 150 + (rnd()*2-1)*(8 + t*115), r = 5 + rnd()*5;
    const gr = g.createRadialGradient(x-2, y-2, 1, x, y, r); gr.addColorStop(0, '#fff3c0'); gr.addColorStop(.5, '#d9a83c'); gr.addColorStop(1, '#6b4a10');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  for (let i = 0; i < 55; i++) { const t = rnd(), y = 55 + t*320, x = 150 + (rnd()*2-1)*(8 + t*110); g.fillStyle = '#ffe9a8'; g.shadowColor = '#ffcf60'; g.shadowBlur = 8; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
  g.fillStyle = '#f5c95a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i*.628 - 1.57, r = i%2 ? 12 : 28; g.lineTo(150 + Math.cos(a)*r, 38 + Math.sin(a)*r); } g.fill();
})();

/* كتابة الرسالة حرف حرف (بالكلمة عشان العربي يفضل متوصل) */
let typer, paused = false;
function typeLetter() {
  const box = $('#text'); box.innerHTML = ''; clearInterval(typer); paused = false; $('#pause').textContent = '⏸︎';
  const words = S.letter.map(line => { const p = box.appendChild(document.createElement('p')); return line.split(' ').map(w => [p, w]); }).flat();
  let i = 0;
  const step = () => { if (paused) return; const [p, w] = words[i++]; p.textContent += (p.textContent ? ' ' : '') + w; box.scrollTop = box.scrollHeight; if (i >= words.length) clearInterval(typer); };
  if (calm) while (i < words.length) step(); else typer = setInterval(step, 320);
}
$('#pause').onclick = () => { paused = !paused; $('#pause').textContent = paused ? '▶︎' : '⏸︎'; };
$('#next').onclick = () => show('memories');
const surprise = $('#surprise');
const heartSky = $('#heartSky');
function closeSurprise() { surprise.hidden = true; heartSky.replaceChildren(); }
$('#again').onclick = () => {
  closeSurprise();
  surprise.hidden = false;
  for (let i = 0; i < 42; i++) {
    const heart = document.createElement('span');
    heart.className = 'flying-heart';
    heart.textContent = '♥';
    heart.style.setProperty('--x', `${Math.random() * 100}%`);
    heart.style.setProperty('--drift', `${Math.random() * 180 - 90}px`);
    heart.style.setProperty('--delay', `${Math.random() * 2.2}s`);
    heart.style.setProperty('--duration', `${3.2 + Math.random() * 3.4}s`);
    heartSky.appendChild(heart);
  }
};
$('#closeSurprise').onclick = closeSurprise;
$('#backToLetter').onclick = () => { closeSurprise(); show('letter'); };
surprise.onclick = e => { if (e.target === surprise) closeSurprise(); };
addEventListener('resize', () => { if (!$('#letter').hidden) drawLace(); });

/* ---------- تقليب الصور ---------- */
const deck = $('#deck'), N = S.photos.length;
let cur = 0, auto, busy = false;
const cards = S.photos.map(p => { const f = document.createElement('figure'); f.className = 'card';
  const im = f.appendChild(document.createElement('img')); im.src = 'images/' + p.src; im.alt = p.cap || 'صورة لينا سوا'; if (p.pos) im.style.objectPosition = p.pos;
  if (p.cap) f.appendChild(document.createElement('figcaption')).textContent = p.cap;
  deck.appendChild(f); return f; });
function render() {
  cards.forEach((c, i) => { const d = (i - cur + N) % N;
    c.style.zIndex = N - d; c.style.opacity = d < 3 ? 1 : 0;
    c.style.transform = d === 0 ? 'none' : `rotate(${d === 1 ? 3.5 : -3}deg) translateY(${Math.min(d, 2)*5}px) scale(${1 - Math.min(d, 2)*.02})`; });
  $('#count').textContent = `${cur + 1} / ${N}`;
}
function fling(dir) {
  if (busy) return; busy = true; const c = cards[cur];
  c.style.transform = `translateX(${dir*115}%) rotate(${dir*16}deg)`; c.style.opacity = 0;
  setTimeout(() => { cur = (cur + 1) % N; render(); busy = false; }, 420);
}
const next = () => fling(-1);
const restart = () => { clearInterval(auto); auto = setInterval(next, 2000); };
let x0 = null;
deck.onpointerdown = e => x0 = e.clientX;
deck.onpointerup = e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; fling(dx > 20 ? 1 : -1); restart(); };
deck.onpointercancel = () => x0 = null;
deck.onkeydown = e => { if (['Enter', ' ', 'ArrowLeft', 'ArrowRight'].includes(e.key)) { e.preventDefault(); fling(e.key === 'ArrowRight' ? 1 : -1); restart(); } };
render();

/* ---------- العداد والتواريخ ---------- */
const start = new Date(S.since);
function tick() { let t = Math.max(0, Math.floor((Date.now() - start)/1000));
  $('#d').textContent = Math.floor(t/86400); $('#h').textContent = Math.floor(t/3600)%24; $('#m').textContent = Math.floor(t/60)%60; $('#s').textContent = t%60; }
tick(); setInterval(tick, 1000);
$('#since').textContent = S.sinceLabel; $('#note').textContent = S.sinceNote;
S.dates.forEach(d => { const li = document.createElement('li');
  li.innerHTML = `<img class="seal" alt=""><div class="note"><svg class="snowcap" viewBox="0 0 300 40" preserveAspectRatio="none">${capInner}</svg><p></p><time></time></div>`;
  li.querySelector('img').src = seal; li.querySelector('p').textContent = d.text; li.querySelector('time').textContent = '— ' + d.date; $('#line').appendChild(li); });
function reveal() {
  if (calm || !window.IntersectionObserver) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('wait'); io.unobserve(e.target); } }));
  $$('#line li').forEach(li => { li.classList.add('wait'); io.observe(li); });
}

/* ---------- الموسيقى ---------- */
let audio, ac, loop, playing = false;
function startMusic() {
  $('#music').hidden = false; if (playing) return; playing = true; $('#music').setAttribute('aria-pressed', 'true');
  if (S.music) { audio = audio || Object.assign(new Audio(S.music), {loop: true}); audio.play().catch(stopMusic); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = ac || new AC(); ac.resume();
  const chords = [[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]]; let n = 0;
  const note = () => { const ch = chords[Math.floor(n/6)%4], m = ch[[0,1,2,3,2,1][n%6]] + 12; n++;
    const t = ac.currentTime, o = ac.createOscillator(), v = ac.createGain();
    o.type = 'sine'; o.frequency.value = 440*Math.pow(2, (m-69)/12);
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.09, t+.02); v.gain.exponentialRampToValueAtTime(.001, t+1.6);
    o.connect(v).connect(ac.destination); o.start(t); o.stop(t+1.7); };
  note(); loop = setInterval(note, 420);
}
function stopMusic() { playing = false; $('#music').setAttribute('aria-pressed', 'false'); clearInterval(loop); audio && audio.pause(); }
$('#music').onclick = () => playing ? stopMusic() : startMusic();

/* ---------- التلج ---------- */
const sn = $('#snow'), g = sn.getContext('2d'); let flakes = [];
function size() { sn.width = innerWidth; sn.height = innerHeight;
  flakes = Array.from({length: Math.min(90, innerWidth/6)}, (_, i) => ({x: Math.random()*sn.width, y: Math.random()*sn.height, r: 1 + Math.random()*2.2, v: .25 + Math.random()*.6, p: Math.random()*7, star: i%7 === 0})); }
function snow() { g.clearRect(0, 0, sn.width, sn.height);
  for (const f of flakes) { f.y += f.v; f.p += .01; f.x += Math.sin(f.p)*.3; if (f.y > sn.height + 8) { f.y = -8; f.x = Math.random()*sn.width; }
    g.globalAlpha = .7;
    if (f.star) { g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); for (let a = 0; a < 3; a++) { const c = Math.cos(a*1.047 + f.p)*(f.r+2.5), s = Math.sin(a*1.047 + f.p)*(f.r+2.5); g.moveTo(f.x-c, f.y-s); g.lineTo(f.x+c, f.y+s); } g.stroke(); }
    else { g.fillStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 5; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 7); g.fill(); g.shadowBlur = 0; } }
  if (!calm) requestAnimationFrame(snow); }
size(); addEventListener('resize', size); snow();
})();


