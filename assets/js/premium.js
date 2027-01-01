/* MIA Microfinance Bank — lightweight premium effects
   React Bits–inspired interactions, implemented with plain CSS, Canvas and
   requestAnimationFrame so the static stack stays dependency-free. */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  root.classList.add('js');

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  function debounce(fn, wait) {
    var timer;
    return function () {
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(null, args); }, wait || 150);
    };
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  /* ------------------------------------------------------------------------
     Navigation: active states + sliding indicator + keyboard-friendly menu
     ------------------------------------------------------------------------ */
  function initNav() {
    var nav = document.getElementById('primary-nav');
    if (!nav) return;
    var list = nav.querySelector('ul');
    if (!list) return;

    var page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

    var direct = {
      'index.html': 'index.html',
      'e-channels.html': 'e-channels.html',
      'mobile-app.html': 'e-channels.html',
      'contact.html': 'contact.html'
    };
    var groups = {
      'about-us.html': 'about-us.html',
      'board-of-directors.html': 'about-us.html',
      'our-team.html': 'about-us.html',
      'careers.html': 'about-us.html',
      'accounts.html': 'accounts',
      'savings-account.html': 'accounts',
      'current-account.html': 'accounts',
      'corporate-account.html': 'accounts',
      'financing.html': 'financing',
      'sme-financing-for-women.html': 'financing',
      'consumer-financing.html': 'financing',
      'agriculture-financing.html': 'financing'
    };

    nav.querySelectorAll('[aria-current]').forEach(function (el) { el.removeAttribute('aria-current'); });
    nav.querySelectorAll('.menu-button').forEach(function (btn) { btn.classList.remove('is-current'); });

    var group = groups[page];
    if (group) {
      var menuItem = null;
      if (group === 'about-us.html') {
        nav.querySelectorAll('li.has-menu').forEach(function (li) {
          var link = li.querySelector('.submenu a[href="about-us.html"]');
          if (link) menuItem = li;
        });
      } else {
        nav.querySelectorAll('li.has-menu').forEach(function (li) {
          var btn = li.querySelector('.menu-button');
          if (btn && btn.textContent.toLowerCase().indexOf(group) !== -1) menuItem = li;
        });
      }
      if (menuItem) {
        var menuBtn = menuItem.querySelector('.menu-button');
        if (menuBtn) {
          menuBtn.classList.add('is-current');
          menuBtn.setAttribute('aria-current', 'true');
        }
      }
    }

    if (direct[page]) {
      var directLink = nav.querySelector(':scope > ul > li > a[href="' + direct[page] + '"]');
      if (directLink) directLink.setAttribute('aria-current', direct[page] === page ? 'page' : 'true');
    }

    nav.querySelectorAll('.submenu a').forEach(function (link) {
      if ((link.getAttribute('href') || '').toLowerCase() === page) link.setAttribute('aria-current', 'page');
    });

    var glider = document.createElement('span');
    glider.className = 'nav-glider';
    glider.setAttribute('aria-hidden', 'true');
    list.appendChild(glider);

    function topItem(li) {
      return li.querySelector(':scope > a, :scope > button');
    }
    var items = Array.prototype.map.call(list.children, function (li) {
      return li.classList && li.classList.contains('has-menu') ? topItem(li) : null;
    }).filter(Boolean).concat(Array.prototype.map.call(list.children, function (li) {
      return li.classList && !li.classList.contains('has-menu') ? topItem(li) : null;
    }).filter(Boolean));

    var activeItem = list.querySelector(':scope > li > a[aria-current], :scope > li > button.is-current');

    function moveTo(el) {
      if (!el || window.innerWidth <= 1080) return;
      var rect = el.getBoundingClientRect();
      var listRect = list.getBoundingClientRect();
      glider.style.width = rect.width + 'px';
      glider.style.transform = 'translate3d(' + (rect.left - listRect.left) + 'px,0,0)';
      glider.classList.add('is-ready');
    }

    function resetGlider() {
      if (activeItem) moveTo(activeItem);
      else glider.classList.remove('is-ready');
    }

    items.forEach(function (el) {
      el.addEventListener('pointerenter', function () { moveTo(el); });
      el.addEventListener('focus', function () { moveTo(el); });
    });
    list.addEventListener('pointerleave', resetGlider);
    list.addEventListener('focusout', function () {
      window.setTimeout(function () {
        if (!list.contains(document.activeElement)) resetGlider();
      }, 0);
    });

    window.requestAnimationFrame(function () { moveTo(activeItem); });
    window.addEventListener('resize', debounce(function () {
      glider.classList.remove('is-ready');
      window.requestAnimationFrame(function () { moveTo(activeItem); });
    }, 120));

    // Ensure mobile menu closes cleanly with Escape and restores scroll.
    var toggle = document.querySelector('.nav-toggle');
    if (toggle) {
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
          toggle.click();
          toggle.focus();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Scroll progress bar
     ------------------------------------------------------------------------ */
  function initProgress() {
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var ticking = false;

    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
      bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener('resize', debounce(update, 150));
    update();
  }

  /* ------------------------------------------------------------------------
     Split-text headline reveal on internal page heroes
     ------------------------------------------------------------------------ */
  function initSplitHeadlines() {
    if (reduceMotion) return;
    document.querySelectorAll('.page-hero h1').forEach(function (heading) {
      if (heading.querySelector('.word')) return;
      var words = heading.textContent.trim().split(/\s+/);
      if (words.length < 2) return;
      heading.textContent = '';
      words.forEach(function (word, index) {
        var span = document.createElement('span');
        span.className = 'word';
        span.style.setProperty('--i', index);
        span.textContent = word;
        heading.appendChild(span);
        if (index < words.length - 1) heading.appendChild(document.createTextNode(' '));
      });
    });
  }

  /* ------------------------------------------------------------------------
     Scroll reveals (IntersectionObserver)
     ------------------------------------------------------------------------ */
  function initReveal() {
    if (reduceMotion) return;
    var selector = [
      '.home-section .section-head',
      '.section-head',
      '.page-hero .breadcrumbs',
      '.page-hero .eyebrow',
      '.page-hero .lead',
      '.service-card',
      '.service-cta',
      '.path-card',
      '.board-card',
      '.about-story__media',
      '.about-story__copy',
      '.digital__copy',
      '.digital__visual',
      '.impact__head',
      '.stat',
      '.stories__copy',
      '.story-panel',
      '.faq-home__intro',
      '.faq-home .acc-item',
      '.cta-banner',
      '.card',
      '.value',
      '.contact-card',
      '.notice',
      '.partner-row',
      '.quote',
      '.photo-frame',
      '.map-frame',
      '.map-address',
      '.timeline .card',
      '.prose > *',
      '.split > *'
    ].join(',');

    var seen = [];
    document.querySelectorAll(selector).forEach(function (el) {
      if (seen.indexOf(el) !== -1) return;
      if (el.closest('.hero--premium') && !el.matches('.service-card,.path-card,.about-story__media,.about-story__copy,.digital__copy,.digital__visual,.impact__head,.stories__copy,.story-panel,.faq-home__intro,.faq-home .acc-item,.cta-banner')) return;
      seen.push(el);
    });

    if (!('IntersectionObserver' in window)) return;

    var siblingCounts = new Map();
    seen.forEach(function (el) {
      el.classList.add('fx-reveal');
      var parent = el.parentElement;
      var count = siblingCounts.get(parent) || 0;
      siblingCounts.set(parent, count + 1);
      if (count > 0) el.style.setProperty('--reveal-delay', Math.min(count, 6) * 70 + 'ms');
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    seen.forEach(function (el) { observer.observe(el); });

    // Safety net for anchor links / print / unusual viewports.
    window.setTimeout(function () {
      seen.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) el.classList.add('is-inview');
      });
    }, 900);
  }

  /* ------------------------------------------------------------------------
     Spotlight cards + pointer-tracked surfaces
     ------------------------------------------------------------------------ */
  function initSpotlight() {
    if (!finePointer) return;
    var selector = [
      '.service-card',
      '.card',
      '.value',
      '.contact-card',
      '.acc-item',
      '.notice',
      '.story-panel',
      '.path-card',
      '.about-story__photo',
      '.digital__photo'
    ].join(',');

    document.querySelectorAll(selector).forEach(function (el) {
      var rect = null;
      el.addEventListener('pointerenter', function () {
        rect = el.getBoundingClientRect();
      });
      el.addEventListener('pointermove', function (event) {
        if (!rect) rect = el.getBoundingClientRect();
        var x = event.clientX - rect.left;
        var y = event.clientY - rect.top;
        el.style.setProperty('--mx', x.toFixed(1) + 'px');
        el.style.setProperty('--my', y.toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--mx', '-999px');
        el.style.setProperty('--my', '-999px');
        rect = null;
      });
    });
  }

  /* ------------------------------------------------------------------------
     3D tilt cards
     ------------------------------------------------------------------------ */
  function initTilt() {
    if (!finePointer || reduceMotion) return;
    var selector = '.service-card, .path-card, .value, .card--photo, [data-tilt]';
    document.querySelectorAll(selector).forEach(function (el) {
      el.classList.add('fx-tilt');
      var rect = null;
      el.addEventListener('pointerenter', function () {
        rect = el.getBoundingClientRect();
        el.classList.add('is-tilting');
      });
      el.addEventListener('pointermove', function (event) {
        if (!rect) rect = el.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width - 0.5;
        var py = (event.clientY - rect.top) / rect.height - 0.5;
        var max = el.classList.contains('path-card') || el.classList.contains('card--photo') ? 2.6 : 4.5;
        el.style.setProperty('--rx', (-py * max).toFixed(2) + 'deg');
        el.style.setProperty('--ry', (px * max).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('is-tilting');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
        rect = null;
      });
    });
  }

  /* ------------------------------------------------------------------------
     Animated counters for verified figures only
     ------------------------------------------------------------------------ */
  function initCounters() {
    var counters = document.querySelectorAll('[data-count]');
    if (!counters.length || reduceMotion || !('IntersectionObserver' in window)) return;

    function animate(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      if (isNaN(target)) return;
      var finalText = el.getAttribute('data-final') || el.textContent;
      var duration = parseInt(el.getAttribute('data-duration'), 10) || 1500;
      var start = null;
      var prefix = el.getAttribute('data-prefix') || '';
      el.textContent = prefix + '0';
      function step(timestamp) {
        if (!start) start = timestamp;
        var progress = clamp((timestamp - start) / duration, 0, 1);
        var eased = 1 - Math.pow(1 - progress, 4);
        var value = Math.round(target * eased);
        el.textContent = prefix + value;
        if (progress < 1) window.requestAnimationFrame(step);
        else el.textContent = finalText;
      }
      window.requestAnimationFrame(step);
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          animate(entry.target);
        }
      });
    }, { threshold: 0.45 });

    counters.forEach(function (el) {
      el.setAttribute('data-final', el.textContent);
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     Magnetic buttons + subtle click sparks
     ------------------------------------------------------------------------ */
  function initMagnetic() {
    if (!finePointer || reduceMotion) return;
    document.querySelectorAll('.btn--magnetic').forEach(function (el) {
      el.addEventListener('pointermove', function (event) {
        var rect = el.getBoundingClientRect();
        var dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        var dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        el.style.setProperty('--mx', (clamp(dx, -1, 1) * 7).toFixed(2) + 'px');
        el.style.setProperty('--my', (clamp(dy, -1, 1) * 5).toFixed(2) + 'px');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
      });
    });
  }

  function initSpark() {
    if (!finePointer || reduceMotion) return;
    document.querySelectorAll('.btn--primary, .btn--peach, .btn--glass').forEach(function (el) {
      el.addEventListener('click', function (event) {
        var rect = el.getBoundingClientRect();
        var x = event.clientX ? event.clientX - rect.left : rect.width / 2;
        var y = event.clientY ? event.clientY - rect.top : rect.height / 2;
        for (var i = 0; i < 8; i++) {
          var spark = document.createElement('span');
          spark.className = 'click-spark';
          var angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
          var distance = 16 + Math.random() * 18;
          spark.style.left = (x - 2.5) + 'px';
          spark.style.top = (y - 2.5) + 'px';
          spark.style.setProperty('--sx', (Math.cos(angle) * distance).toFixed(1) + 'px');
          spark.style.setProperty('--sy', (Math.sin(angle) * distance).toFixed(1) + 'px');
          if (i % 2) spark.style.background = '#9be9dd';
          el.appendChild(spark);
          (function (node) { window.setTimeout(function () { node.remove(); }, 600); })(spark);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Hero particle field (small canvas, paused off-screen / hidden tab)
     ------------------------------------------------------------------------ */
  function initParticles() {
    var canvas = document.querySelector('[data-particles]');
    if (!canvas || reduceMotion) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var width = 0;
    var height = 0;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var particles = [];
    var animationId = null;
    var inView = true;
    var pageVisible = !document.hidden;
    var lastTime = 0;

    function build() {
      var count = width < 640 ? 22 : width < 1100 ? 38 : 54;
      particles = [];
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.7 + Math.random() * 1.9,
          vx: (Math.random() - 0.5) * 0.12,
          vy: -0.08 - Math.random() * 0.24,
          alpha: 0.2 + Math.random() * 0.55,
          warm: Math.random() > 0.42,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }

    function draw(timestamp) {
      animationId = null;
      if (!inView || !pageVisible) return;
      var delta = lastTime ? Math.min((timestamp - lastTime) / 16.67, 3) : 1;
      lastTime = timestamp;
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.phase += 0.008 * delta;
        if (p.y < -8) { p.y = height + 8; p.x = Math.random() * width; }
        if (p.x < -8) p.x = width + 8;
        if (p.x > width + 8) p.x = -8;

        var twinkle = p.alpha * (0.72 + 0.28 * Math.sin(p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? 'rgba(255,229,180,' + twinkle.toFixed(3) + ')'
          : 'rgba(155,233,221,' + twinkle.toFixed(3) + ')';
        ctx.fill();
      }
      animationId = window.requestAnimationFrame(draw);
    }

    function ensureRunning() {
      if (!animationId && inView && pageVisible) {
        lastTime = 0;
        animationId = window.requestAnimationFrame(draw);
      }
    }

    resize();
    window.addEventListener('resize', debounce(function () { resize(); ensureRunning(); }, 180));

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) ensureRunning();
      }, { threshold: 0.02 }).observe(canvas);
    }

    document.addEventListener('visibilitychange', function () {
      pageVisible = !document.hidden;
      if (pageVisible) ensureRunning();
    });

    ensureRunning();
  }

  /* ------------------------------------------------------------------------
     Branded page loader
     ------------------------------------------------------------------------ */
  function initLoader() {
    if (!document.body) return;
    var el = document.createElement('div');
    el.className = 'mia-loader';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="mia-loader__mark"><span class="mia-loader__logo"><img src="assets/img/mia-logo.webp" alt=""></span></div><div class="mia-loader__bar"></div><span class="mia-loader__text">MIA Microfinance Bank</span>';
    document.body.appendChild(el);
    var minShow = reduceMotion ? 350 : 850;
    var start = (window.performance && performance.now) ? performance.now() : Date.now();
    var done = false;
    function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }
    function finish() {
      if (done) return;
      done = true;
      var wait = Math.max(0, minShow - (now() - start));
      setTimeout(function () {
        el.classList.add('is-done');
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 650);
      }, wait);
    }
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish);
    setTimeout(finish, 4500);
  }

  /* ------------------------------------------------------------------------
     iOS App Store "notify me" modal
     ------------------------------------------------------------------------ */
  function initIosNotify() {
    var modal = document.getElementById('ios-modal');
    if (!modal) return;
    var openBtn = document.querySelector('[data-ios-notify]');
    var form = document.getElementById('ios-notify-form');
    var input = document.getElementById('ios-email');
    var msg = document.getElementById('ios-notify-msg');
    var lastFocus = null;

    function open() {
      lastFocus = document.activeElement;
      modal.hidden = false;
      document.body.classList.add('mia-modal-open');
      requestAnimationFrame(function () {
        modal.classList.add('is-open');
        setTimeout(function () { if (input) input.focus(); }, 80);
      });
    }
    function close() {
      modal.classList.remove('is-open');
      document.body.classList.remove('mia-modal-open');
      setTimeout(function () {
        modal.hidden = true;
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      }, 320);
    }

    if (openBtn) openBtn.addEventListener('click', open);
    modal.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-ios-close]')) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) close();
    });
    modal.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab' || modal.hidden) return;
      var f = modal.querySelectorAll('button, input, a[href]');
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = (input.value || '').trim();
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      msg.className = 'ios-modal__msg';
      if (!valid) {
        input.setAttribute('aria-invalid', 'true');
        msg.classList.add('is-error');
        msg.textContent = 'Please enter a valid email address.';
        input.focus();
        return;
      }
      input.removeAttribute('aria-invalid');
      try { localStorage.setItem('mia-ios-notify', email); } catch (err) {}
      msg.classList.add('is-ok');
      msg.textContent = 'Thanks! Opening your email app — send the message to confirm and we’ll let you know when MIA Mobile is on the App Store.';
      var mailto = 'mailto:support@miamicrofinancebank.com?subject=' +
        encodeURIComponent('Notify me when MIA Mobile is on the App Store') +
        '&body=' + encodeURIComponent('Please notify me when the MIA Mobile app is available on the Apple App Store.\n\nEmail: ' + email + '\n');
      window.location.href = mailto;
    });
  }

  ready(function () {
    initNav();
    initProgress();
    initSplitHeadlines();
    initReveal();
    initSpotlight();
    initTilt();
    initCounters();
    initMagnetic();
    initSpark();
    initParticles();
    initIosNotify();
  });

  initLoader();
})();
