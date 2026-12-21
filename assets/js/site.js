/* The Science Talk: all site behaviour in one file. No libraries. */
(function () {
  'use strict';
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const set = (els, name, value) => els.forEach(e => e && e.setAttribute(name, value));

  /* Desktop menu: hover (short delays, so a slip of the mouse does not open or close it), keyboard and touch */
  const menu = document.getElementById('m-menu-primary');
  if (menu) {
    menu.classList.remove('m-no-js');
    const top = $$(':scope > li.m-menu-item-has-children', menu);
    const state = (li, open, pin) => {
      if (pin !== undefined) li.classList.toggle('m-toggle-on', pin);
      set([li.firstElementChild], 'aria-expanded', open);
    };
    top.forEach(li => {
      const link = li.firstElementChild;
      let timer;
      const later = (open, ms) => { clearTimeout(timer); timer = setTimeout(() => state(li, open, open), ms); };
      li.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') later(true, 100); });
      li.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') later(false, 300); });
      li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget)) state(li, false, false); });
      link.addEventListener('keydown', e => {
        if (e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); const o = !li.classList.contains('m-toggle-on'); state(li, o, o); }
      });
      li.addEventListener('keydown', e => { if (e.key === 'Escape') { state(li, false, false); link.focus(); } });
      let touch = false;
      link.addEventListener('pointerdown', e => { touch = e.pointerType === 'touch'; });
      link.addEventListener('click', e => { // first tap opens, second tap follows the link
        if (touch && !li.classList.contains('m-toggle-on')) { e.preventDefault(); top.forEach(x => state(x, x === li, x === li)); }
      });
    });
    document.addEventListener('pointerdown', e => { if (!menu.contains(e.target)) top.forEach(li => state(li, false, false)); });
  }

  /* Mobile menu */
  const burger = document.querySelector('#t-mobile-header .menu-toggle');
  const nav = document.querySelector('#t-mobile-header .main-header-bar-navigation');
  if (burger && nav) {
    const panel = nav.closest('.t-mobile-header-content');
    const sub = (li, open) => {
      li.classList.toggle('t-submenu-expanded', open);
      set([li.querySelector('.menu-link'), li.querySelector('.dropdown-menu-toggle'), li.querySelector('.t-menu-toggle')], 'aria-expanded', open);
      li.querySelector('.sub-menu').style.display = open ? 'block' : 'none';
    };
    const parents = $$('.menu-item-has-children', nav);
    burger.addEventListener('click', () => {
      const open = !burger.classList.contains('toggled');
      burger.classList.toggle('toggled', open);
      burger.setAttribute('aria-expanded', open);
      nav.classList.toggle('toggle-on', open);
      nav.querySelector('nav').classList.toggle('toggled', open);
      nav.style.display = open ? 'block' : '';
      if (panel) panel.style.display = open ? 'block' : '';
      parents.forEach(li => sub(li, false));
    });
    $$('.t-menu-toggle', nav).forEach(b => b.addEventListener('click', e => {
      e.preventDefault();
      const li = b.parentElement, open = !li.classList.contains('t-submenu-expanded');
      parents.forEach(x => { if (x !== li && x.parentElement === li.parentElement) sub(x, false); });
      sub(li, open);
    }));
  }

  /* Back to top, and smooth scrolling to #links on the same page */
  const up = document.getElementById('t-scroll-top');
  if (up) {
    const show = () => { up.style.display = window.scrollY > 300 ? 'block' : 'none'; };
    const go = () => window.scrollTo({ top: 0, behavior: 'smooth' });
    show();
    window.addEventListener('scroll', show, { passive: true });
    up.addEventListener('click', go);
    up.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || a.getAttribute('role') === 'tab' || a.classList.contains('skip-link') || e.defaultPrevented) return;
    const u = new URL(a.href, location.href);
    if (u.pathname !== location.pathname || u.hash.length < 2) return;
    const t = document.getElementById(decodeURIComponent(u.hash.slice(1)));
    if (t) { e.preventDefault(); history.pushState(null, '', u.hash); t.scrollIntoView({ behavior: 'smooth' }); }
  });

  /* Tabs */
  $$('.x-tabs__wrap').forEach(wrap => {
    const tabs = $$('.x-tabs__panel > li', wrap), links = tabs.map(t => t.querySelector('a'));
    const panes = [...wrap.querySelector('.x-tabs__body-wrap').children];
    const show = (n, hide) => tabs.forEach((t, i) => {
      const on = i === n;
      t.classList.toggle('x-tabs__active', on);
      set([links[i]], 'aria-selected', on);
      links[i].tabIndex = on ? 0 : -1;
      panes[i].classList.toggle('x-tabs-body__active', on);
      if (hide) panes[i].setAttribute('aria-hidden', !on);
    });
    tabs.forEach((t, i) => { t.id = 'x-tabs__tab' + i; });
    panes.forEach(p => { p.tabIndex = 0; p.setAttribute('role', 'tabpanel'); });
    show(+wrap.dataset.tabActive || 0);
    links.forEach((a, i) => {
      a.addEventListener('click', e => { e.preventDefault(); show(i, true); });
      a.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); const n = (i + d + links.length) % links.length; show(n, true); links[n].focus(); }
      });
    });
    const m = location.hash.match(/^#x-tabs__tab(\d)$/);
    if (m && tabs[m[1]]) { show(+m[1], true); tabs[m[1]].scrollIntoView({ behavior: 'smooth' }); }
  });

  /* FAQ accordion */
  $$('.x-faq-layout-accordion').forEach(faq => {
    const items = $$('.x-faq-item', faq), one = faq.dataset.faqtoggle !== 'false';
    const slide = (el, open) => {
      if ((getComputedStyle(el).display !== 'none') === open) return;
      el.style.boxSizing = 'border-box';
      el.style.display = 'block';
      const s = getComputedStyle(el), full = { height: el.offsetHeight + 'px', paddingTop: s.paddingTop, paddingBottom: s.paddingBottom, overflow: 'hidden' };
      const none = { height: 0, paddingTop: 0, paddingBottom: 0, overflow: 'hidden' };
      const an = el.animate(open ? [none, full] : [full, none], { duration: 500, easing: 'ease' });
      if (!open) an.onfinish = () => { el.style.display = 'none'; };
    };
    const toggle = (it, open, now) => {
      const body = it.querySelector('.x-faq-content');
      it.classList.toggle('x-faq-item-active', open);
      it.setAttribute('aria-expanded', open);
      if (now) body.style.display = 'block'; else slide(body, open);
    };
    if (faq.classList.contains('x-faq-inactive-other-false')) items.forEach(i => toggle(i, true, true));
    else if (faq.classList.contains('x-faq-expand-first-true') && items[0]) toggle(items[0], true, true);
    items.forEach(it => {
      const flip = () => {
        const open = !it.classList.contains('x-faq-item-active');
        if (open && one) items.forEach(o => { if (o !== it) toggle(o, false); });
        toggle(it, open);
      };
      it.querySelector('.x-faq-questions-button').addEventListener('click', flip);
      it.addEventListener('keyup', e => { if (e.target === it && (e.key === 'Enter' || e.key === ' ')) flip(); });
    });
  });

  /* Carousels. Settings are in data-carousel: show, show1024, show767, delay, speed, arrows, dots, equal */
  const svg = {
    prev: 'M31.7 239l136-136c9.4-9.4 24.6-9.4 33.9 0l22.6 22.6c9.4 9.4 9.4 24.6 0 33.9L127.9 256l96.4 96.4c9.4 9.4 9.4 24.6 0 33.9L201.7 409c-9.4 9.4-24.6 9.4-33.9 0l-136-136c-9.5-9.4-9.5-24.6-.1-34z',
    next: 'M224.3 273l-136 136c-9.4 9.4-24.6 9.4-33.9 0l-22.6-22.6c-9.4-9.4-9.4-24.6 0-33.9l96.4-96.4-96.4-96.4c-9.4-9.4-9.4-24.6 0-33.9L54.3 103c9.4-9.4 24.6-9.4 33.9 0l136 136c9.5 9.4 9.5 24.6.1 34z'
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Drag with mouse or finger: follow(px) moves the row, done(-1, 0 or 1) ends it. Returns a test for "is dragging". */
  const drag = (el, share, follow, done) => {
    let x = null, y, d = 0, on = false, start;
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('pointerdown', e => { if (!e.button && e.isPrimary) { x = e.clientX; y = e.clientY; d = 0; start = e.timeStamp; } });
    el.addEventListener('pointermove', e => {
      if (x === null) return;
      if (e.pointerType === 'mouse' && !e.buttons) { x = null; return; }
      d = e.clientX - x;
      if (!on && Math.abs(d) > 5 && Math.abs(d) > Math.abs(e.clientY - y)) { on = true; el.setPointerCapture(e.pointerId); getSelection().removeAllRanges(); }
      if (on) follow(d);
    });
    const end = e => {
      x = null;
      if (!on) return;
      on = false;
      const far = Math.abs(d) > el.clientWidth * share || (share === .5 && e.timeStamp - start < 300);
      done(e.type === 'pointerup' && far ? (d < 0 ? 1 : -1) : 0);
      const stop = c => { c.preventDefault(); c.stopPropagation(); };
      window.addEventListener('click', stop, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', stop, true), 0);
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    return () => on;
  };
  /* Autoplay: first move after delay, then every delay + speed. Pauses on hover over area() and on focus. Returns a restart function. */
  const autoplay = (box, area, delay, speed, next, video) => {
    if (calm) return () => {};
    let timer, end, left = delay, over = false, focus = false;
    const run = ms => {
      clearInterval(timer);
      end = performance.now() + ms;
      timer = setInterval(() => { if (!over && !focus && !document.hidden) next(); run(delay + speed); }, ms);
    };
    const hover = is => {
      if (is === over) return;
      over = is;
      if (is) left = Math.max(0, end - performance.now()); else run(video ? left : delay);
    };
    box.addEventListener('mouseover', e => hover(area().contains(e.target)));
    box.addEventListener('mouseleave', () => hover(false));
    box.addEventListener('focusin', e => { focus = !video || e.target.matches(':focus-visible'); });
    box.addEventListener('focusout', () => { if (focus) { focus = false; run(delay); } });
    run(delay);
    return () => run(delay + speed);
  };
  $$('[data-carousel]').forEach(box => {
    const o = JSON.parse(box.dataset.carousel), slides = [...box.children], n = slides.length;
    let show, width, at = 0, busy = false, list, track, dots, cells, restart = () => {}, held = () => false;
    const arrow = dir => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = (o.arrows === 'gallery' ? 'g-image-gallery__control-arrows g-image-gallery__control-arrows--carousel ' : '') + 'slick-' + dir + ' slick-arrow';
      b.setAttribute('aria-label', dir === 'prev' ? 'Previous' : 'Next');
      if (o.arrows === 'testimonial') b.style.cssText = 'border-color:#333;border-radius:0;border-width:0';
      const size = o.size || (o.arrows === 'post' ? 20 : 24);
      b.innerHTML = '<svg viewBox="0 0 256 512" width="' + size + '" height="' + size + '"' + (o.arrows === 'testimonial' ? ' fill="#333"' : '') + '><path d="' + svg[dir] + '"></path></svg>';
      b.addEventListener('click', () => go(at + (dir === 'prev' ? -1 : 1)));
      return b;
    };
    const cell = (src, i, clone) => {
      const c = document.createElement('div'), inner = document.createElement('div');
      c.className = 'slick-slide' + (clone ? ' slick-cloned' : '');
      c.dataset.i = i;
      const s = clone ? src.cloneNode(true) : src;
      s.style.width = '100%';
      s.style.display = 'inline-block';
      inner.append(s);
      c.append(inner);
      return c;
    };
    const place = (speed, px) => {
      track.style.transition = speed ? 'transform ' + speed + 'ms ease' : '';
      track.style.transform = 'translate3d(' + ((px || 0) - (n > show ? show + at : 0) * width) + 'px, 0px, 0px)';
    };
    const mark = () => {
      const cur = (at + n) % n;
      cells.forEach(c => {
        const on = +c.dataset.i >= cur && +c.dataset.i < cur + show;
        c.classList.toggle('slick-active', on);
        c.classList.toggle('slick-current', +c.dataset.i === cur);
        c.inert = !on;
      });
      if (dots) [...dots.children].forEach((d, i) => d.classList.toggle('slick-active', i === cur));
    };
    const fit = fresh => { // equal height: the visible slides share the tallest height
      if (!o.equal) return;
      if (fresh === true) cells.forEach(c => { c.querySelector('.x-testimonial__wrap').style.height = ''; });
      const wraps = on => cells.filter(c => c.classList.contains('slick-active') === on).map(c => c.querySelector('.x-testimonial__wrap'));
      const h = Math.max(...wraps(true).map(x => x.offsetHeight));
      wraps(true).forEach(x => { x.style.height = h + 'px'; });
      list.style.height = h + 15 + 'px';
      wraps(false).forEach(x => { x.style.height = x.offsetHeight + 'px'; });
    };
    const go = to => {
      if (busy || n <= show) return;
      busy = true;
      at = to;
      place(o.speed);
      const wrapAt = (at + n) % n;
      mark();
      setTimeout(() => { busy = false; if (at !== wrapAt) { at = wrapAt; place(0); } mark(); fit(); }, o.speed);
      restart();
    };
    const build = () => {
      const w = window.innerWidth;
      show = w < 767 ? o.show767 : w < 1024 ? o.show1024 : o.show;
      box.replaceChildren();
      box.classList.add('slick-initialized', 'slick-slider');
      list = document.createElement('div');
      list.className = 'slick-list draggable';
      track = document.createElement('div');
      track.className = 'slick-track';
      list.append(track);
      const loop = n > show;
      cells = slides.map((s, i) => cell(s, i));
      if (loop) {
        const before = slides.slice(-show).map((s, i) => cell(s, i - show, true));
        const after = slides.map((s, i) => cell(s, n + i, true));
        cells = [...before, ...cells, ...after];
      }
      track.append(...cells);
      box.append(list);
      dots = null;
      box.classList.toggle('slick-dotted', !!(loop && o.dots));
      if (loop && o.arrows) { list.before(arrow('prev')); list.after(arrow('next')); }
      if (loop && o.dots) {
        dots = document.createElement('ul');
        dots.className = 'slick-dots';
        slides.forEach((s, i) => {
          const li = document.createElement('li'), b = document.createElement('button');
          b.type = 'button';
          b.textContent = i + 1;
          b.setAttribute('aria-label', 'Slide ' + (i + 1) + ' of ' + n);
          b.addEventListener('click', () => go(i));
          li.append(b);
          dots.append(li);
        });
        box.append(dots);
      }
      if (loop) {
        const dragging = drag(list, .2, px => { if (!busy) place(0, px); }, d => { if (busy) return; if (d) go(at + d); else place(o.speed); });
        held = dragging;
      }
      size();
    };
    const size = () => {
      width = Math.ceil(list.clientWidth / show);
      track.style.width = width * cells.length + 'px';
      track.style.opacity = 1;
      cells.forEach(c => { c.style.width = width + 'px'; });
      place(0);
      mark();
    };
    build();
    const holder = box.closest('.blk-image-gallery') || box;
    holder.style.visibility = 'visible';
    let last = window.innerWidth;
    window.addEventListener('resize', () => {
      const w = window.innerWidth, s = w < 767 ? o.show767 : w < 1024 ? o.show1024 : o.show;
      if (w === last) return;
      last = w;
      if (s !== show) build(); else size();
      fit(true);
    });
    window.addEventListener('load', fit);
    restart = autoplay(box, () => list, o.delay, o.speed, () => { if (!held()) go(at + 1); });
    box.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (d && !e.target.closest('input, textarea, select')) go(at + d);
    });
  });

  /* Video and content sliders */
  $$('.x-slider-container').forEach(box => {
    const view = box.querySelector('.x-swiper'), row = view.querySelector('.swiper-wrapper'), slides = [...row.children];
    const dots = box.querySelector('.swiper-pagination'), prev = box.querySelector('.swiper-button-prev'), next = box.querySelector('.swiper-button-next');
    let at = 0, restart = () => {};
    view.classList.add('swiper-initialized', 'swiper-horizontal', 'swiper-backface-hidden');
    const go = (to, ms, px) => {
      at = (to + slides.length) % slides.length;
      row.style.transitionDuration = (ms || 0) + 'ms';
      row.style.transform = 'translate3d(' + ((px || 0) - at * view.clientWidth) + 'px, 0px, 0px)';
      slides.forEach((s, i) => { s.style.width = view.clientWidth + 'px'; s.classList.toggle('swiper-slide-active', i === at); s.inert = i !== at; });
      if (dots) [...dots.children].forEach((d, i) => d.classList.toggle('swiper-pagination-bullet-active', i === at));
      if (ms) restart();
    };
    const button = (el, label, fn) => {
      if (!el) return;
      el.tabIndex = 0;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', label);
      el.addEventListener('click', fn);
      el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
    };
    if (dots) {
      dots.classList.add('swiper-pagination-clickable', 'swiper-pagination-bullets', 'swiper-pagination-horizontal');
      slides.forEach((s, i) => {
        const d = document.createElement('span');
        d.className = 'swiper-pagination-bullet';
        dots.append(d);
        button(d, 'Go to slide ' + (i + 1), () => go(i, 800));
      });
    }
    button(prev, 'Previous slide', () => go(at - 1, 800));
    button(next, 'Next slide', () => go(at + 1, 800));
    const dragging = drag(view, .5, px => go(at, 0, px), d => go(at + d, 800));
    go(0);
    window.addEventListener('resize', () => go(at));
    restart = autoplay(box, () => view, 3000, 800, () => { if (!dragging()) go(at + 1, 800); }, true);
  });

  /* Masonry galleries */
  $$('.g-image-gallery__layout--masonry').forEach(box => {
    const items = [...box.children].filter(e => e.classList.contains('g-image-gallery__media-wrapper--isotope'));
    if (!items.length) return;
    const lay = () => {
      box.style.position = 'relative';
      items.forEach(i => { i.style.position = 'absolute'; });
      const full = box.clientWidth, w = items[0].getBoundingClientRect().width || full, cols = Math.max(1, Math.floor((full + 1) / w)), h = Array(cols).fill(0);
      items.forEach(i => {
        const c = h.indexOf(Math.min(...h));
        i.style.left = c * w / full * 100 + '%';
        i.style.top = h[c] + 'px';
        h[c] += i.getBoundingClientRect().height;
      });
      box.style.height = Math.max(...h) + 'px';
    };
    lay();
    box.parentElement.style.visibility = 'visible';
    $$('img', box).forEach(i => { if (!i.complete) i.addEventListener('load', lay); });
    window.addEventListener('load', lay);
    window.addEventListener('resize', lay);
  });

  /* Fade-in on scroll */
  const fade = $$('[data-aos]');
  if (fade.length) {
    const top = e => { let y = 0; for (; e; e = e.offsetParent) y += e.offsetTop; return y; }; // ignores the fade offset
    const look = () => fade.forEach(e => { if (window.scrollY + window.innerHeight > top(e) + 120) e.classList.add('aos-animate'); });
    fade.forEach(e => e.classList.add('aos-init'));
    look();
    ['scroll', 'resize', 'load'].forEach(n => window.addEventListener(n, look, { passive: true }));
  }
})();
