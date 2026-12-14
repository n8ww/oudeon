{
const $ = s => document.querySelector(s), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => t * t * (3 - 2 * t), seg = (p, a, b) => ease(clamp((p - a) / (b - a))), mix = (a, b, t) => a + (b - a) * t;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

// التواصل
const ways = [['واتساب', CONTACT.whatsapp, v => 'https://wa.me/' + v.replace(/\D/g, ''), 'يُضاف الرقم'], ['إنستقرام', CONTACT.instagram, v => 'https://instagram.com/' + v.replace('@', ''), 'يُضاف الحساب'], ['البريد', CONTACT.email, v => 'mailto:' + v, 'يُضاف البريد']];
for (const [name, v, url, none] of ways) { const e = document.createElement(v ? 'a' : 'div'); if (v) e.href = url(v); const s = document.createElement('span'); s.textContent = v || none; if (!v) s.style.direction = 'rtl'; e.append(name, s); $('#ways').append(e); }

// لون الترويسة حسب الأرضية
const head = $('header'), hero = $('#hero'), grounds = [...document.querySelectorAll('[data-ground]')];
let inHall = true, prog = 0;
function ground() {
  const s = grounds.find(x => { const r = x.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; }) || hero;
  head.classList.toggle('ink', s === hero ? !document.documentElement.classList.contains('still') && prog > .47 : s.dataset.ground === 's' && s.id !== 'name' && s.id !== 'gift');
}

// الممر
let hall = null; const root = document.documentElement, canvas = $('#hall');
if (!still && window.corridor) try { hall = corridor(canvas); root.classList.add('live'); } catch (e) { hall = null; }
if (!hall) root.classList.add('still');
const HALL = .55, all = $('#m-all'), word = $('#m-word'), mir = $('#m-mir'), dots = [$('#m-top'), $('#m-bot')], line = $('#line'), says = [...document.querySelectorAll('.say')];
let mx = 0, my = 0, tx = 0, ty = 0, last = '', shown = -1;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
function frame() {
  const r = hero.getBoundingClientRect(), vh = canvas.clientHeight, p = clamp(-r.top / (r.height - vh));
  inHall = r.bottom > 0;
  if (hall && inHall) {
    shown = shown < 0 ? p : shown + (p - shown) * .16; if (Math.abs(p - shown) < .0002) shown = p;
    mx += (tx - mx) * .05; my += (ty - my) * .05; prog = shown;
    const key = [shown.toFixed(4), mx.toFixed(3), my.toFixed(3), innerWidth, vh].join();
    if (key !== last) {
      last = key;
      const a = hall.draw(clamp(shown / HALL), mx, my), q = clamp((shown - HALL) / (1 - HALL)), w = canvas.clientWidth;
      const lift = seg(q, 0, .12), part = seg(q, .3, .46), join = seg(q, .6, .76);
      const k0 = a.s * 3.3 / 172.25, kw = Math.min(w * .8 / 330, vh * .5 / 205), k = mix(k0, mix(Math.min(k0, vh * .5 / 172, w * .62 / 157), kw, join), lift);
      const cx = mix(433.13, mix(411, 516, join), part), cy = mix(904.74, mix(909, 888, join), part);
      all.setAttribute('transform', `translate(${mix(a.x, w / 2, lift).toFixed(2)} ${mix(a.y, vh * .4, lift).toFixed(2)}) scale(${k.toFixed(4)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`);
      mir.setAttribute('opacity', 1 - part); mir.setAttribute('transform', `translate(${(part * 60).toFixed(2)} 0)`);
      dots[0].setAttribute('transform', `translate(0 ${(-part * 40).toFixed(2)})`); dots[1].setAttribute('transform', `translate(0 ${(part * 40).toFixed(2)})`); dots.forEach(d => d.setAttribute('opacity', 1 - part));
      word.setAttribute('opacity', join); word.setAttribute('transform', `translate(${((1 - join) * 40).toFixed(2)} 0)`);
      line.style.opacity = 1 - seg(shown, .02, .12); line.style.visibility = shown > .13 ? 'hidden' : '';
      [[.06, .14, .26, .32], [.36, .44, .56, .62], [.68, .78, 2, 3]].forEach((t, i) => { const o = seg(q, t[0], t[1]) * (1 - seg(q, t[2], t[3])); says[i].style.opacity = o; says[i].style.visibility = o ? '' : 'hidden'; });
    }
  }
  ground(); smoke(); requestAnimationFrame(frame);
}
addEventListener('resize', () => { hall && hall.size(); last = ''; fit(); });

// الدخان: حزمة خطوط متصلة تصعد من المبخرة وتميل مع المؤشر
const sc = $('#smoke'), cx2 = sc.getContext('2d'), pot = $('#mabkhara'), burn = $('#burn'); let sw = 0, sh = 0, drew = false, wind = 0;
function fit() { const d = Math.min(devicePixelRatio || 1, 2); sw = burn.clientWidth; sh = burn.clientHeight; sc.width = sw * d; sc.height = sh * d; cx2.setTransform(d, 0, 0, d, 0, 0); drew = false; }
function smoke() {
  const b = burn.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight || (still && drew)) return;
  if (!pot.clientWidth) return; drew = true; wind += (tx - wind) * .02;
  const T = still ? 3 : performance.now() / 1000, x0 = pot.offsetLeft + pot.clientWidth * .53, y0 = pot.offsetTop + pot.clientHeight * .13, W = pot.clientWidth, n = sw < 800 ? 34 : 54, g = cx2.createLinearGradient(0, y0, 0, y0 - W * .22);
  g.addColorStop(0, '#C7B39B00'); g.addColorStop(1, '#C7B39B'); cx2.clearRect(0, 0, sw, sh); cx2.strokeStyle = g; cx2.lineWidth = .8;
  const H = sw < 800 ? Math.min(y0 + 10, W * 1.02) : y0 + 10;
  for (let i = 0; i < n; i++) {
    const s = i / (n - 1) * 2 - 1; cx2.globalAlpha = (.2 + .6 * (1 - Math.abs(s))) * (sw < 800 ? .8 : 1); cx2.beginPath();
    for (let j = 0; j <= 90; j++) {
      const t = j / 90, env = Math.pow(t, .8), c = x0 + Math.sin(t * 5.2 + .3 - T * .5) * W * .13 * env - t * t * W * .2 + wind * t * t * W * .5;
      const w = W * (.025 + .3 * Math.pow(t, 1.15)) * Math.cos(t * 6.4 + .2 + s * .55 - T * .32), x = c + s * w + Math.sin(t * 9 + s * 2 - T * .7) * W * .02 * t, y = y0 - t * H;
      j ? cx2.lineTo(x, y) : cx2.moveTo(x, y);
    }
    cx2.stroke();
  }
  if (sw < 800) { cx2.globalAlpha = 1; cx2.globalCompositeOperation = 'destination-out'; const m = cx2.createLinearGradient(0, y0 - H, 0, y0 - H * .55); m.addColorStop(0, '#000'); m.addColorStop(1, '#0000'); cx2.fillStyle = m; cx2.fillRect(0, y0 - H - 4, sw, H * .46); cx2.globalCompositeOperation = 'source-over'; }
}
fit(); pot.addEventListener('load', fit); new ResizeObserver(fit).observe(burn); requestAnimationFrame(frame);
}
