// Movement for both pages. Nothing is hidden in the HTML or CSS, so without this file the pages are simply still.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate || !window.IntersectionObserver) return;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rise = 'cubic-bezier(.2,.8,.2,1)', pop = 'cubic-bezier(.3,1.5,.5,1)', all = [], scenes = new Map();

  // A piece waits in its starting pose until its scene comes into view, then settles into its normal place.
  const add = (scene, els, from, { at = 0, gap = 70, dur = 800, ease = rise } = {}) => {
    if (!scene) return;
    if (!scenes.has(scene)) scenes.set(scene, []);
    els.filter(Boolean).forEach((el, i) => {
      const pose = typeof from === 'function' ? from(i) : from;
      const a = el.animate([{ ...pose, easing: ease }, {}], { duration: dur, delay: at + i * gap, fill: 'backwards' });
      a.pause(); all.push(a); scenes.get(scene).push(a);
    });
  };
  const wipe = { clipPath: 'polygon(0 0,0 0,-60% 100%,-60% 100%)' }, full = 'polygon(0 0,160% 0,100% 100%,-60% 100%)';
  const crayon = (scene, el, at) => {
    if (!scene || !el) return;
    if (!scenes.has(scene)) scenes.set(scene, []);
    const a = el.animate([wipe, { clipPath: full }], { duration: 1100, delay: at, fill: 'backwards', easing: 'steps(14)' });
    a.pause(); all.push(a); scenes.get(scene).push(a);
  };
  const word = i => ({ translate: '0 .7em', rotate: `${i % 2 ? 5 : -5}deg`, opacity: 0 });
  const stamp = i => ({ scale: '1.7', rotate: `${i % 2 ? 9 : -9}deg`, opacity: 0 });
  const up = { translate: '0 60px', opacity: 0 };

  // Opening: the wordmark climbs in, the scribble draws itself, then the headline, photo and notes arrive.
  const mast = $('.mast'), hero = $('.hero');
  if (mast) {
    add(mast, $$('.wmk > *', mast), i => ({ translate: `0 ${900 + i * 60}px` }), { gap: 65, dur: 900 });
    const line = $('.scrib path', mast), box = $('.scrib', mast).getBoundingClientRect();
    const len = line.getTotalLength() * Math.max(box.width / 400, box.height / 420) * 1.05;
    add(mast, [line], { strokeDasharray: `${len}px ${len}px`, strokeDashoffset: `${len}px` }, { at: 450, dur: 1500, ease: 'ease-in-out' });
    const draw = scenes.get(mast).at(-1);
    draw.effect.setKeyframes([{ strokeDasharray: `${len}px ${len}px`, strokeDashoffset: `${len}px` }, { strokeDasharray: `${len}px ${len}px`, strokeDashoffset: '0px' }]);
    add(mast, [$('.dot')], { translate: '0 -420%', opacity: 0 }, { at: 900, dur: 700, ease: 'cubic-bezier(.3,1.7,.6,1)' });
    add(mast, $$('.by span'), { translate: '0 14px', opacity: 0 }, { at: 700, gap: 90 });
    add(mast, [$('.stamp', mast)], { translate: '40px -60px', rotate: '18deg', opacity: 0 }, { at: 850, dur: 500, ease: pop });
    add(mast, [$('.cancel', mast)], { scale: '1.6', opacity: 0 }, { at: 1500, dur: 300, ease: pop });
    add(hero, $$('h1 .w', hero), word, { at: 450, gap: 70 });
    add(hero, $$('.lead,.acts', hero), up, { at: 950, gap: 120 });
    add(hero, [$('.cutt img')], { translate: '0 100%' }, { at: 500, dur: 1100 });
    crayon(hero, $('.cutt .cray'), 1000);
    add(hero, $$('.cutt .note'), stamp, { at: 1450, gap: 160, dur: 500, ease: pop });
  }

  // Outlines draw themselves round the cutouts, like someone tracing a photo with a pen.
  $$('.ol').forEach(o => {
    const scene = o.closest('.cutt') ? hero : o.closest('.who'), at = scene === hero ? 1500 : 900;
    add(scene, $$('path', o), { strokeDashoffset: 1 }, { at, gap: 260, dur: 2200, ease: 'cubic-bezier(.5,0,.3,1)' });
    (scenes.get(scene) || []).slice(-$$('path', o).length).forEach(a => a.effect.setKeyframes([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }]));
  });
  // Tiles turn face up in a wave; the photo letters rise out of their bands; the scrawl is stamped on.
  const tiles = $('.tiles'); if (tiles) [...tiles.children].forEach((t, i) => add(t, [t], { transform: 'rotateY(-100deg)', opacity: 0 }, { at: (i % 4) * 110, dur: 900, ease: pop }));
  $$('.band svg').forEach(b => add(b.parentNode, [b], { translate: '0 75%' }, { dur: 1300 }));
  const scrawl = $('.scrawl'); if (scrawl) add(scrawl, $$('.w', scrawl), stamp, { at: 300, gap: 220, dur: 500, ease: pop });

  // Headings: every lettered word is its own piece.
  $$('main h2').forEach(h => {
    const w = $$('.w', h), marker = h.classList.contains('mk') || h.closest('#contact');
    w.length ? add(h, w, marker ? stamp : word, marker ? { gap: 90, dur: 500, ease: pop } : {}) : add(h, [h], up);
  });
  $$('.split > div, #ideas .lead, #contact .desk2 > *').forEach(e => add(e, [e], up));

  // Each marker word lands on its line, one after another.
  $$('.chain p').forEach((p, i) => add(p, [$('.mk .w', p)], () => stamp(i), { at: 250, dur: 480, ease: pop }));

  // The doughnut grows from its centre and the idea travels from outside the limit into the ring.
  const d = $('#dough');
  if (d) {
    const fig = $('figure svg', d);
    $$('.z', fig).forEach(c => c.style.transformOrigin = '320px 320px');
    add(d, $$('.z', fig), { scale: '0' }, { gap: 140, dur: 900, ease: 'cubic-bezier(.3,1.25,.5,1)' });
    add(d, [...$$('g:not(.idea)', fig), ...$$('text', fig)], { opacity: 0 }, { at: 850, gap: 90, dur: 500 });
    add(d, [$('.idea', fig)], { translate: '0 84px' }, { at: 1500, dur: 900, ease: 'cubic-bezier(.4,1.5,.5,1)' });
    add(d, $$('.qs > *', d), { translate: '70px 0', opacity: 0 }, { at: 350, gap: 100 });
  }

  // Panels, tiles and bars.
  add($('.nyt'), $$('.nyt > p'), up, { gap: 120 });
  // Photos drop onto the page and the receipt prints itself out.
  $$('.pol, .qs').forEach((e, i) => add(e, [e], { translate: '0 -70px', rotate: `${i % 2 ? -9 : 9}deg`, opacity: 0 }, { dur: 650, ease: pop }));
  $$('.res').forEach(e => add($('.slip'), [e], { clipPath: 'inset(0 0 100% 0)', translate: '0 -30px' }, { dur: 1500, ease: 'steps(18)' }));
  $$('.bars').forEach(b => add(b, $$('i', b), { clipPath: 'inset(0 100% 0 0)' }, { at: 200, gap: 250, dur: 1100 }));
  $$('.folder').forEach(t => {
    const x = $('.txt', t); add(x, [...x.children], up, { gap: 80 });
    const c = $('.cut', t); if (c) { add(c, [c], { translate: '0 60%', opacity: 0 }, { dur: 1000 }); crayon(c, $('.cray', t), 600); }
    $$('.tags', t).forEach(u => add(u, [...u.children], i => ({ translate: '90px 0', rotate: `${i % 2 ? 8 : -8}deg`, opacity: 0 }), { gap: 100, ease: pop }));
  });
  $$('.board > .p').forEach((t, i) => add(t, [t], { translate: '0 60px', rotate: `${i % 2 ? 5 : -5}deg`, opacity: 0 }, { at: (i % 4) * 70 }));
  $$('.dotk').forEach(d => add(d, [d], stamp, { at: 500, dur: 400, ease: pop }));
  const how = $('.how ol');
  if (how) add(how, [...how.children], i => ({ translate: `${-(i + 1) * 100}% 0`, rotate: `${-(i + 1) * 100}deg`, opacity: 0 }), { gap: 60, dur: 1100 });
  const who = $('.who'); add(who, [$('img', who || document)], { translate: '0 100%' }, { dur: 1100 });
  if (who) add(who, [$('.note', who)], stamp, { at: 900, dur: 500, ease: pop });
  $$('.cols').forEach(c => add(c, [...c.children], up, { gap: 110 }));
  $$('.coef').forEach(c => add(c, [...c.children], { translate: '50px 0', opacity: 0 }, { gap: 110 }));
  // The envelope: on a tall enough screen it opens as you scroll and hands over three cards. Elsewhere the cards are simply laid out.
  const hello = $('#hello'), env = $('.env'), flap = $('.flap'), cards = $$('.card');
  let fit = null;
  const measure = () => {
    if (!hello) return;
    hello.classList.remove('live');
    if (innerWidth >= 1000) {
      hello.classList.add('live');
      const ch = Math.max(...cards.map(c => c.offsetHeight));
      if (innerHeight >= ch + 130) { fit = { ch, eh: env.offsetHeight, cw: cards[0].offsetWidth }; return; }
      hello.classList.remove('live');
    }
    fit = null; [env, flap, ...cards].forEach(e => e.removeAttribute('style'));
  };
  measure();
  if (!fit) cards.forEach((c, i) => add(c, [c], { translate: '0 90px', rotate: `${i % 2 ? 7 : -7}deg`, opacity: 0 }, { dur: 900 }));

  const contact = $('#contact'); crayon(contact && $('h2', contact), contact && $('.cray', contact), 350);
  const foot = $('footer.ink > svg'); if (foot) add(foot, [...foot.children], i => ({ translate: `0 ${900 + i * 60}px` }), { gap: 65, dur: 900 });

  const play = s => { (scenes.get(s) || []).forEach(a => a.play()); scenes.delete(s); };
  const io = new IntersectionObserver(es => es.forEach(e => {
    // Anything already scrolled past plays too, so jumping down the page never leaves a gap.
    if (e.isIntersecting || e.boundingClientRect.top < 0) { io.unobserve(e.target); play(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  [...scenes.keys()].forEach(s => s === mast || s === hero ? play(s) : io.observe(s));
  document.addEventListener('focusin', e => { for (const s of [...scenes.keys()]) if (s.contains(e.target)) play(s); });
  addEventListener('beforeprint', () => all.forEach(a => a.finish()));

  // Scroll: layers of the same picture move at different speeds, so they shift against each other.
  if (!hero) return;
  const small = matchMedia('(max-width:760px)'), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const set = (el, p, v) => el && (el.style[p] = v);
  const scrib = $('.mast .scrib'), dot = $('.dot'), notes = $$('.cutt .note'), lines = $$('.chain p'), chain = $('.chain');
  const bands = $$('.band'), tick = $('.tick'), team = $('.duo'), howS = $('.how');
  if (scrib) scrib.style.transformOrigin = '50% 50%';
  let y = scrollY, busy = false;
  const seen = el => { if (!el) return null; const r = el.getBoundingClientRect(), off = scrollY - y; return r.bottom + off > -200 && r.top + off < innerHeight + 200 ? (r.top + off + r.height / 2 - innerHeight / 2) / innerHeight : null; };
  const span = (p, a, b) => { const t = clamp((p - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const post = () => {
    if (!fit) return;
    const H = innerHeight, p = (y - hello.offsetTop) / (hello.offsetHeight - H);
    if (p < -.6 || p > 1.4) return;
    const open = span(p, .04, .24), slide = span(p, .16, .5), rest = Math.max(fit.ch + 42, H * .66);
    env.style.transform = `translateY(${(H - fit.eh) / 2 * (1 - slide) + rest * slide}px) rotate(${-4 * (1 - open)}deg)`;
    flap.style.transform = `rotateX(${180 * open}deg)`; flap.style.zIndex = open > .5 ? 2 : 5;
    cards.forEach((c, i) => {
      const t = span(p, .22 + i * .13, .5 + i * .13), s = .5 + .5 * t;
      c.style.transform = `translate(${(i - 1) * (fit.cw + 26) * t}px,${(fit.eh * .94) * (1 - t) - Math.sin(t * Math.PI) * 50 + (i === 1 ? 34 : 4) * t}px) rotate(${[-3, 1.2, 3.4][i] * t}deg) scale(${s})`;
      c.style.visibility = open > .3 ? '' : 'hidden';
    });
  };
  const paint = () => {
    post();
    const k = small.matches ? .5 : 1, h = clamp(y, 0, 1500);
    set(scrib, 'rotate', `${h * .16}deg`); set(dot, 'translate', `${h * .5 * k}px 0`); set(dot, 'rotate', `${h * .6}deg`);
    set($('.cutt img'), 'translate', `0 ${h * .1 * k}px`); set($('.cutt .ol'), 'translate', `${h * .03 * k}px ${h * .06 * k}px`); set($('.cutt .cray'), 'translate', `${-h * .05 * k}px ${h * .02 * k}px`); set($('.cutt .cray'), 'rotate', `${-h * .012}deg`);
    notes.forEach((n, i) => set(n, 'translate', `0 ${-h * (small.matches ? [0, .05, .02] : [.1, .2, .06])[i]}px`));
    set($('.mast .stamped'), 'rotate', `${h * -.02}deg`);
    const c = seen(chain); if (c !== null) lines.forEach((l, i) => set(l, 'translate', `${clamp(c * 1.1 - .12 + i * .09, 0, 1) * 46 * k}vw 0`));
    const t = seen(team); if (t !== null) { set($('.cray', team), 'translate', `0 ${t * 70 * k}px`); set($('.cray', team), 'rotate', `${t * 8}deg`); }
    const w = seen(howS); if (w !== null) { set($('.who img'), 'translate', `0 ${Math.max(0, w) * 90 * k}px`); set($('.who .note'), 'translate', `0 ${w * -70 * k}px`); }
    bands.forEach((b, i) => { const s = seen(b); if (s !== null) set($('image', b), 'transform', `translateY(${clamp(s, -1, 1) * (i ? -9 : 9)}%)`); });
    const tk = seen(tick); if (tk !== null) set($('p', tick), 'translate', `${(tk - 1) * 34 * k}vw 0`);
    const sc = seen(scrawl); if (sc !== null) set(scrawl, 'translate', `${sc * -120 * k}px 0`);
    const e = seen(contact); if (e !== null) set($('.cray', contact), 'translate', `${e * -110 * k}px 0`);
  };
  const step = () => {
    y += (scrollY - y) * .16; if (Math.abs(scrollY - y) < .4) y = scrollY;
    paint(); y === scrollY ? busy = false : requestAnimationFrame(step);
  };
  const go = () => { if (!busy) { busy = true; requestAnimationFrame(step); } };
  addEventListener('scroll', go, { passive: true }); addEventListener('resize', () => { measure(); go(); }); addEventListener('load', () => { measure(); go(); }); paint();
  // Tabbing to a card's link brings the open envelope into view.
  hello && hello.addEventListener('focusin', () => fit && scrollTo(0, hello.offsetTop + (hello.offsetHeight - innerHeight) * .92));
})();
