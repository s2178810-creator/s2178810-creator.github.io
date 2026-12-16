import * as THREE from './three.module.js';

/* ============================================================
   0. helpers
   ============================================================ */
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

/* ============================================================
   1. loader
   ============================================================ */
const loader = $('#loader');
const bar    = $('#loaderBar');
const num    = $('#loaderNum');
document.body.classList.add('is-loading');

let p = 0;
const tick = () => {
  p = Math.min(100, p + Math.random() * 13 + 4);
  bar.style.width = p + '%';
  num.textContent = Math.round(p);
  if (p < 100) setTimeout(tick, 70 + Math.random() * 90);
  else setTimeout(finishLoad, 260);
};
const finishLoad = () => {
  loader.classList.add('is-done');
  document.body.classList.remove('is-loading');
  document.body.classList.add('is-ready');
  setTimeout(() => loader.remove(), 1000);
  startHero();
};
requestAnimationFrame(() => setTimeout(tick, 140));

/* ============================================================
   2. split text + hero entrance
   ============================================================ */
$$('[data-split]').forEach((el) => {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  let i = 0;
  words.forEach((w) => {
    const word = document.createElement('span');
    word.className = 'word';
    [...w].forEach((ch) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = ch;
      s.style.transitionDelay = 40 * i++ + 'ms';
      word.appendChild(s);
    });
    el.appendChild(word);
    if (w !== words[words.length - 1]) el.appendChild(document.createTextNode(' '));
  });
});

function startHero() {
  $$('.hero__title').forEach((t) => t.classList.add('is-lit'));
  $$('.hero [data-reveal]').forEach((el, i) => {
    setTimeout(() => el.classList.add('is-in'), 180 + i * 110);
  });
}

/* ============================================================
   3. reveal on scroll
   ============================================================ */
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.matches('.num')) {
        const b = $('b', e.target);
        countTo(b, +b.dataset.count);
      }
      io.unobserve(e.target);
    });
  },
  { threshold: 0.16, rootMargin: '0px 0px -6% 0px' }
);
$$('[data-reveal]').forEach((el) => io.observe(el));
$$('.num').forEach((el) => io.observe(el));

function countTo(el, target) {
  if (!el) return;
  const dur = 1400;
  const t0 = performance.now();
  const pad = target < 10 ? 2 : 2;
  const run = (t) => {
    const k = clamp((t - t0) / dur, 0, 1);
    const eased = 1 - Math.pow(1 - k, 3);
    el.textContent = String(Math.round(target * eased)).padStart(pad, '0');
    if (k < 1) requestAnimationFrame(run);
  };
  requestAnimationFrame(run);
}

/* ============================================================
   4. nav state + scroll progress
   ============================================================ */
const nav = $('#nav');
const progressBar = $('#progressBar');
let scrollY = window.scrollY;
const onScroll = () => {
  scrollY = window.scrollY;
  nav.classList.toggle('is-stuck', scrollY > 40);
  const h = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + '%';
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ============================================================
   5. cursor
   ============================================================ */
if (!isTouch) {
  const cur = $('#cursor');
  const dot = $('.cursor__dot', cur);
  const ring = $('.cursor__ring', cur);
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let dx = mx, dy = my, rx = mx, ry = my;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    cur.classList.add('on');
  });
  window.addEventListener('mouseleave', () => cur.classList.remove('on'));

  const loop = () => {
    dx = lerp(dx, mx, 0.55); dy = lerp(dy, my, 0.55);
    rx = lerp(rx, mx, 0.14); ry = lerp(ry, my, 0.14);
    dot.style.transform = `translate(${dx}px,${dy}px) translate(-50%,-50%)`;
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  };
  loop();

  $$('a, button, [data-cursor="link"]').forEach((el) => {
    el.addEventListener('mouseenter', () => cur.classList.add('is-link'));
    el.addEventListener('mouseleave', () => cur.classList.remove('is-link'));
  });
}

/* ============================================================
   6. magnetic buttons
   ============================================================ */
if (!isTouch && !reduced) {
  $$('[data-magnetic]').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.22;
      const y = (e.clientY - r.top - r.height / 2) * 0.32;
      el.style.transform = `translate(${x}px,${y}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
}

/* ============================================================
   7. 3D tilt on cards
   ============================================================ */
if (!isTouch && !reduced) {
  $$('.pcard').forEach((card) => {
    const inner = card.querySelector('.pcard__inner');
    inner.style.transformStyle = 'preserve-3d';
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      inner.style.transform =
        `perspective(1400px) rotateY(${px * 4}deg) rotateX(${-py * 4}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      inner.style.transform = '';
    });
  });
}

/* ============================================================
   8. ticker loop + role rotator
   ============================================================ */
['#tickerTrack', '#marquee'].forEach((sel) => {
  const el = $(sel);
  if (el) el.innerHTML += el.innerHTML;
});

/* ============================================================
   9. WebGL scene
   ============================================================ */
const canvas = $('#scene');
if (canvas && !reduced) initScene(canvas);

function initScene(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07040f, 0.055);

  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 220);
  camera.position.set(0, 0, 7);

  /* ---------- particle vortex ---------- */
  const COUNT = window.innerWidth < 760 ? 3600 : 9000;
  const pos = new Float32Array(COUNT * 3);
  const col = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  const siz = new Float32Array(COUNT);

  const cA = new THREE.Color('#C9A6FF');
  const cB = new THREE.Color('#7C3AED');
  const cC = new THREE.Color('#F0ABFC');
  const tmp = new THREE.Color();

  for (let i = 0; i < COUNT; i++) {
    const r = 2.8 + Math.pow(Math.random(), 0.72) * 17;
    const a = Math.random() * Math.PI * 2;
    const h = (Math.random() - 0.5) * 26;
    pos[i * 3]     = Math.cos(a) * r;
    pos[i * 3 + 1] = h * 0.42;
    pos[i * 3 + 2] = Math.sin(a) * r;

    const m = Math.random();
    tmp.copy(m < 0.55 ? cA : m < 0.86 ? cB : cC);
    col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;

    seed[i] = Math.random() * Math.PI * 2;
    siz[i] = 0.34 + Math.pow(Math.random(), 2.1) * 2.0;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aColor', new THREE.BufferAttribute(col, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(siz, 1));

  const pMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPixel: { value: renderer.getPixelRatio() },
    },
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aSeed;
      attribute float aSize;
      uniform float uTime;
      uniform float uScroll;
      uniform float uPixel;
      varying vec3 vColor;
      varying float vFade;

      void main() {
        vColor = aColor;
        vec3 p = position;

        float swirl = uTime * 0.16 + aSeed;
        float rad = length(p.xz);
        float ang = atan(p.z, p.x) + swirl * (0.55 + 1.4 / (rad + 1.0));

        p.x = cos(ang) * rad;
        p.z = sin(ang) * rad;
        p.y += sin(uTime * 0.7 + aSeed * 2.0) * 0.55;

        /* scroll pushes the field past the camera */
        p.z += uScroll * 26.0;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float dist = -mv.z;
        vFade = smoothstep(0.0, 7.0, dist) * (1.0 - smoothstep(30.0, 72.0, dist));

        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * uPixel * (92.0 / max(dist, 0.8));
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      varying float vFade;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        if (d > 0.5) discard;
        float a = pow(1.0 - d * 2.0, 2.2);
        gl_FragColor = vec4(vColor, a * vFade * 0.46);
      }
    `,
  });

  const points = new THREE.Points(geo, pMat);
  scene.add(points);

  /* ---------- glowing knot ---------- */
  const knotGeo = new THREE.TorusKnotGeometry(1.12, 0.3, 200, 24, 2, 3);
  const knotMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uFade: { value: 1 },
      uA: { value: new THREE.Color('#C9A6FF') },
      uB: { value: new THREE.Color('#7C3AED') },
      uC: { value: new THREE.Color('#F0ABFC') },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vN;
      varying vec3 vView;
      varying float vWave;

      void main() {
        vec3 p = position;
        float w = sin(p.x * 2.4 + uTime * 1.1) * cos(p.y * 2.1 - uTime * 0.9) * 0.11;
        p += normalize(normal) * w;
        vWave = w;

        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vN = normalize(normalMatrix * normal);
        vView = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uA; uniform vec3 uB; uniform vec3 uC;
      uniform float uTime;
      uniform float uFade;
      varying vec3 vN;
      varying vec3 vView;
      varying float vWave;

      void main() {
        float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vView))), 2.2);
        vec3 col = mix(uB, uA, fres);
        col = mix(col, uC, smoothstep(0.35, 1.0, fres) * 0.55);
        float pulse = 0.75 + 0.25 * sin(uTime * 1.6 + vWave * 18.0);
        gl_FragColor = vec4(col, (fres * 0.85 + 0.06) * pulse * uFade);
      }
    `,
  });
  const knot = new THREE.Mesh(knotGeo, knotMat);
  knot.position.set(3.3, -0.7, -2.4);
  scene.add(knot);

  /* wireframe shell around it */
  const shellGeo = new THREE.IcosahedronGeometry(2.15, 1);
  const shellMat = new THREE.MeshBasicMaterial({
    color: 0x8b5cf6, wireframe: true, transparent: true, opacity: 0.1,
  });
  const shell = new THREE.Mesh(shellGeo, shellMat);
  shell.position.copy(knot.position);
  scene.add(shell);

  /* ---------- interaction state ---------- */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('mousemove', (e) => {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  let scrollNorm = 0;
  const onScrollScene = () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    scrollNorm = h > 0 ? clamp(window.scrollY / h, 0, 1) : 0;
  };
  window.addEventListener('scroll', onScrollScene, { passive: true });

  const clock = new THREE.Clock();

  const render = () => {
    const t = clock.getElapsedTime();
    mouse.x = lerp(mouse.x, mouse.tx, 0.045);
    mouse.y = lerp(mouse.y, mouse.ty, 0.045);

    pMat.uniforms.uTime.value = t;
    pMat.uniforms.uScroll.value = lerp(pMat.uniforms.uScroll.value, scrollNorm * 1.6, 0.05);

    knotMat.uniforms.uTime.value = t;
    const heroFade = 1 - Math.min(1, scrollNorm / 0.055);
    knotMat.uniforms.uFade.value = heroFade;
    knot.visible = heroFade > 0.01;
    shell.visible = knot.visible;
    shellMat.opacity = 0.1 * heroFade;
    knot.rotation.y = t * 0.28 + mouse.x * 0.5;
    knot.rotation.x = t * 0.19 + mouse.y * 0.32;
    knot.position.x = 3.3 - mouse.x * 0.5;
    knot.position.y = -0.7 - mouse.y * 0.4;
    knot.position.z = -2.4 + scrollNorm * 5.5;
    knot.scale.setScalar(1 - scrollNorm * 0.35);

    shell.rotation.y = -t * 0.13;
    shell.rotation.z = t * 0.08;
    shell.position.x = knot.position.x;
    shell.position.y = knot.position.y;
    shell.position.z = knot.position.z;
    shell.scale.setScalar(1 - scrollNorm * 0.28);

    camera.position.x = mouse.x * 0.7;
    camera.position.y = -mouse.y * 0.5;
    camera.position.z = 7 + scrollNorm * 4;
    camera.lookAt(0, 0, 0);

    points.rotation.y = t * 0.02;

    renderer.render(scene, camera);
    requestAnimationFrame(render);
  };
  render();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    pMat.uniforms.uPixel.value = renderer.getPixelRatio();
    const k = window.innerWidth < 760 ? 0.42 : 1;
    knot.position.x = 3.3 * k;
    shell.position.x = knot.position.x;
  });
  if (window.innerWidth < 760) {
    knot.position.x = 1.4;
    shell.position.x = 1.4;
    knot.scale.setScalar(0.62);
  }
}


/* ============================================================
   10. scroll choreography — GSAP + ScrollTrigger
   ============================================================ */
function initScroll() {
  if (!window.gsap || !window.ScrollTrigger || reduced) return;
  const gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  const morphs = gsap.utils.toArray('.hero__morph-inner');
  if (morphs.length) {
    const tl = gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: 0.5 },
    });
    morphs.forEach((m, i) => {
      tl.fromTo(m, { yPercent: 115, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 1, ease: 'power2.out' }, i * 2);
      if (i < morphs.length - 1) {
        tl.to(m, { yPercent: -115, opacity: 0, duration: 1, ease: 'power2.in' }, i * 2 + 1);
      }
    });
    tl.to('.hero__inner', { opacity: 0.05, scale: 0.97, ease: 'none', duration: 1.6 }, '+=1');
  }

  const shots = gsap.utils.toArray('.shot');
  shots.forEach((shot) => {
    const inner = shot.querySelector('.shot__inner');
    gsap.fromTo(inner, { y: 70, opacity: 0, scale: 0.985 },
      { y: 0, opacity: 1, scale: 1, ease: 'power2.out',
        scrollTrigger: { trigger: shot, start: 'top 88%', end: 'top 42%', scrub: 0.6 } });
    const num = shot.querySelector('.shot__num');
    if (num) {
      gsap.fromTo(num, { x: -40, opacity: 0 },
        { x: 0, opacity: 1, ease: 'power2.out',
          scrollTrigger: { trigger: shot, start: 'top 80%', end: 'top 40%', scrub: 0.6 } });
    }
  });

  const tiles = gsap.utils.toArray('.tile');
  if (tiles.length) {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: '#stack',
        start: 'top top',
        end: '+=180%',
        scrub: 0.7,
        pin: '.gather__pin',
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
    const n = tiles.length;
    const GOLD = 2.399963229728653;
    tiles.forEach((t, i) => {
      const ang = i * GOLD + 0.7;
      const rad = Math.sqrt((i + 0.7) / n);
      const rx = Math.cos(ang) * rad * (window.innerWidth * 0.44);
      const ry = Math.sin(ang) * rad * (window.innerHeight * 0.36);
      const rr = Math.sin(ang * 1.7) * 16;
      tl.fromTo(
        t,
        { x: rx, y: ry, rotate: rr, scale: 0.35, opacity: 0 },
        { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, ease: 'power2.out', duration: 1 },
        i * 0.032
      );
    });
    tl.fromTo('#gatherNote', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5 }, 1.5);
  }

  const track = document.getElementById('track');
  if (track) {
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth + 40);
    gsap.to(track, {
      x: () => -dist(),
      ease: 'none',
      scrollTrigger: {
        trigger: '#road',
        start: 'top top',
        end: () => '+=' + dist(),
        scrub: 0.6,
        pin: '.journey__pin',
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
  }

  // ---------- project list: cursor-following preview ----------
  const peek = document.getElementById('plistPeek');
  const rows = gsap.utils.toArray('.plist a[data-img]');
  if (peek && rows.length) {
    document.body.appendChild(peek);
    const img = peek.querySelector('img');
    const px = gsap.quickTo(peek, 'x', { duration: 0.45, ease: 'power3' });
    const py = gsap.quickTo(peek, 'y', { duration: 0.45, ease: 'power3' });
    let on = false;
    rows.forEach((row) => {
      row.addEventListener('mouseenter', () => {
        const src = row.dataset.img;
        if (!src) { gsap.to(peek, { opacity: 0, duration: 0.25 }); on = false; return; }
        img.src = src;
        gsap.to(peek, { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' });
        on = true;
      });
      row.addEventListener('mouseleave', () => {
        gsap.to(peek, { opacity: 0, scale: 0.94, duration: 0.3 });
        on = false;
      });
    });
    window.addEventListener('mousemove', (e) => {
      if (!on) return;
      px(e.clientX + 26);
      py(e.clientY - 90);
    });
  }

  window.addEventListener('load', () => window.ScrollTrigger.refresh());
  setTimeout(() => window.ScrollTrigger.refresh(), 900);
}
initScroll();


/* ============================================================
   11. chapter rail
   ============================================================ */
(() => {
  const links = $$('.rail a');
  if (!links.length) return;
  const map = new Map();
  links.forEach((a) => {
    const sec = document.querySelector('#' + a.dataset.ch);
    if (sec) map.set(sec, a);
  });
  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.classList.remove('is-active'));
        const a = map.get(e.target);
        if (a) a.classList.add('is-active');
      });
    },
    { rootMargin: '-45% 0px -45% 0px', threshold: 0 }
  );
  map.forEach((_, sec) => spy.observe(sec));
})();


/* ============================================================
   12. accordion
   ============================================================ */
(() => {
  const items = $$('.acc__item');
  if (!items.length) return;
  items.forEach((item) => {
    const q = item.querySelector('.acc__q');
    const a = item.querySelector('.acc__a');
    q.addEventListener('click', () => {
      const open = item.classList.contains('is-open');
      items.forEach((o) => {
        o.classList.remove('is-open');
        o.querySelector('.acc__a').style.maxHeight = '0px';
      });
      if (!open) {
        item.classList.add('is-open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });
})();


/* ============================================================
   13. hero panel drift + contact form
   ============================================================ */
(() => {
  const panel = document.getElementById('heroPanel');
  if (!panel) return;
  let tx = 0, ty = 0, cx = 0, cy = 0;
  window.addEventListener('mousemove', (e) => {
    tx = (e.clientX / window.innerWidth - 0.5) * 14;
    ty = (e.clientY / window.innerHeight - 0.5) * 10;
  });
  const loop = () => {
    cx = lerp(cx, tx, 0.05); cy = lerp(cy, ty, 0.05);
    panel.style.transform =
      `perspective(1200px) rotateY(${-13 + cx}deg) rotateX(${7 - cy}deg) translate3d(${cx * 0.6}px,${cy * 0.6}px,0)`;
    requestAnimationFrame(loop);
  };
  loop();
})();

(() => {
  const form = document.getElementById('cform');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const name = (d.get('name') || '').toString().trim();
    const email = (d.get('email') || '').toString().trim();
    const msg = (d.get('message') || '').toString().trim();
    const body = 'Name: ' + name + '\nEmail: ' + email + '\n\n' + msg;
    window.location.href =
      'mailto:samaressamelsayed@gmail.com?subject=' +
      encodeURIComponent('Project enquiry — ' + (name || 'website')) +
      '&body=' + encodeURIComponent(body);
  });
})();

/* ============================================================
   14. cairo clock in the nav
   ============================================================ */
(() => {
  const el = document.getElementById('clock');
  if (!el) return;
  const tickClock = () => {
    el.textContent = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
    }).format(new Date());
  };
  tickClock();
  setInterval(tickClock, 1000);
})();

/* project card clips: fetch and play only when the card is near the viewport */
(function () {
  var vids = Array.prototype.slice.call(document.querySelectorAll('video.shot__vid'));
  if (!vids.length) return;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function load(v) {
    if (v.dataset.loaded === '1') { play(v); return; }
    v.dataset.loaded = '1';
    var sources = v.querySelectorAll('source[data-src]');
    for (var i = 0; i < sources.length; i++) sources[i].src = sources[i].getAttribute('data-src');
    v.load(); play(v);
  }
  if (reduce && reduce.matches) return;
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) load(v);
      else if (v.dataset.loaded === '1') v.pause();
    });
  }, { rootMargin: '250px 0px', threshold: 0.01 });
  vids.forEach(function (v) { io.observe(v); });
})();
