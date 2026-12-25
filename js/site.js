/* Lily Daniels portfolio: movement. Everything here is optional polish.
   If this file fails to load, every page still reads fine. */
(function () {
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Reading progress bar
  var bar = document.createElement('div');
  bar.className = 'progress';
  document.body.appendChild(bar);
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? h.scrollTop / max : 0) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 2. Headline words arrive one by one
  var h1 = document.querySelector('header h1');
  if (h1 && !still) {
    var words = h1.textContent.trim().split(/\s+/);
    h1.setAttribute('aria-label', h1.textContent.trim());
    h1.innerHTML = words.map(function (w, i) {
      return '<span class="word" aria-hidden="true" style="animation-delay:' + (120 + i * 70) + 'ms">' + w + '</span>';
    }).join(' ');
  }

  // 3. Sections, cards and pictures rise into place
  if (!still && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('section, figure, footer, .case, .tile, header > div + div, [data-album] > img');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
      el.classList.add('rv');
      var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      if (el.matches('.tile, .case, [data-album] > img')) el.style.transitionDelay = (sibs % 6) * 60 + 'ms';
      io.observe(el);
    });
  }

  // 4. Numbers count up
  var counts = document.querySelectorAll('.count');
  if (!still && counts.length && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, end = parseFloat(el.textContent), t0 = null;
        function step(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 900, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        co.unobserve(el);
      });
    }, { threshold: 0.6 });
    counts.forEach(function (el) { co.observe(el); });
  }

  // 5. A theatre spotlight on the dark bands
  document.querySelectorAll('section, div').forEach(function (el) {
    var bg = el.style.background || el.style.backgroundColor;
    if (!/#14171F|rgb\(20, 23, 31\)/i.test(bg)) return;
    if (el.closest('.ticker')) return;
    el.classList.add('spot');
    el.addEventListener('pointermove', function (ev) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--x', ev.clientX - r.left + 'px');
      el.style.setProperty('--y', ev.clientY - r.top + 'px');
    });
  });

  // 6. Cards tilt slightly towards the cursor
  if (!still && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.case').forEach(function (card) {
      card.addEventListener('pointermove', function (ev) {
        var r = card.getBoundingClientRect();
        var x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform = 'translate(-3px,-3px) perspective(900px) rotateY(' + x * 4 + 'deg) rotateX(' + -y * 4 + 'deg)';
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
  }

  // 7. Album lightbox: click a flyer to see it big, use arrow keys to move
  var pics = Array.prototype.slice.call(document.querySelectorAll('[data-album] img, img.zoom'));
  if (pics.length) {
    var lb = document.createElement('div');
    lb.className = 'lb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Picture viewer');
    lb.innerHTML = '<button class="nav prev" aria-label="Previous picture">←</button><img alt=""><button class="nav next" aria-label="Next picture">→</button><button class="x" aria-label="Close">✕</button><p></p>';
    document.body.appendChild(lb);
    var big = lb.querySelector('img'), cap = lb.querySelector('p'), idx = 0, opener = null;
    function show(i) {
      idx = (i + pics.length) % pics.length;
      big.src = pics[idx].src; big.alt = pics[idx].alt; cap.textContent = pics[idx].alt;
    }
    function open(i) { opener = document.activeElement; show(i); lb.classList.add('open'); lb.querySelector('.x').focus(); }
    function close() { lb.classList.remove('open'); if (opener) opener.focus(); }
    pics.forEach(function (p, i) {
      p.tabIndex = 0;
      p.setAttribute('role', 'button');
      p.addEventListener('click', function () { open(i); });
      p.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
    });
    lb.querySelector('.prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.next').addEventListener('click', function () { show(idx + 1); });
    lb.querySelector('.x').addEventListener('click', close);
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
  }
})();
