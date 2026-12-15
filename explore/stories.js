var likedMap = {};
var STORIES_API = 'https://jisscrol-opinions.onrender.com';
var cur = 0, x0 = null, open = false, cards = [];
var autoAdvance = null;
var AUTO_ADVANCE_DELAY = 5000;

var stack = document.getElementById('stack');
var count = document.getElementById('count');

function avgColor(img) {
  var c = document.createElement('canvas');
  c.width = c.height = 8;
  var ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0, 8, 8);
  var d = ctx.getImageData(0, 0, 8, 8).data, r = 0, g = 0, b = 0, n = d.length / 4;
  for (var i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
}

function paint(card, img) {
  try {
    var c = avgColor(img);
    card.style.setProperty('--c1', 'rgb(' + c.join(',') + ')');
    card.style.setProperty('--c2', 'rgb(' + c.map(function(v) { return Math.round(v * 0.4); }).join(',') + ')');
  } catch (e) {}
}

function place() {
  var n = cards.length;
  cards.forEach(function(c, i) {
    var p = (i - cur + n) % n;
    c.dataset.pos = p > 3 ? 'h' : p;
    c.setAttribute('aria-hidden', p > 3 ? 'true' : 'false');
    c.querySelector('.more').textContent = open ? 'Close' : 'Read more';
  });
  if (count) count.textContent = n ? (cur + 1) + ' / ' + n : '';
}

function go(d) {
  cur = (cur + d + cards.length) % cards.length;
  place();
}

function stopAutoAdvance() {
  if (autoAdvance !== null) {
    clearTimeout(autoAdvance);
    autoAdvance = null;
  }
}

function scheduleAutoAdvance() {
  stopAutoAdvance();
  if (
    open ||
    cards.length < 2 ||
    document.hidden ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  ) return;

  autoAdvance = setTimeout(function() {
    autoAdvance = null;
    if (open || cards.length < 2) return;
    fly(1);
    scheduleAutoAdvance();
  }, AUTO_ADVANCE_DELAY);
}

document.addEventListener('visibilitychange', function() {
  if (document.hidden) stopAutoAdvance();
  else scheduleAutoAdvance();
});

function fly(dx) {
  var f = cards[cur];
  f.style.transform = 'translateX(' + (dx > 0 ? 420 : -420) + 'px) rotate(' + (dx > 0 ? 14 : -14) + 'deg)';
  f.style.opacity = '0';
  setTimeout(function() {
    f.style.transition = 'none';
    f.style.transform = '';
    f.style.opacity = '';
    go(1);
    f.offsetHeight;
    f.style.transition = '';
  }, 260);
}

function escapeText(value) {
  var el = document.createElement('span');
  el.textContent = value == null ? '' : String(value);
  return el.innerHTML;
}

function render(DATA) {
  stack.innerHTML = '';
  cards = [];

  if (!DATA.length) {
    stack.innerHTML = '<p class="r-empty">No memories yet.</p>';
    place();
    return;
  }

  DATA.forEach(function(s) {
    var card = document.createElement('div');
    card.className = 'rcard';
    card.tabIndex = 0;

    var paras = (Array.isArray(s.body) ? s.body : (s.body || '').split('\n')).filter(Boolean);
    var bodyHtml = paras.map(function(p) { return '<p>' + escapeText(p) + '</p>'; }).join('');

    card.innerHTML =
      '<div class="r-img"><img alt=""></div>' +
      '<div class="r-meta">' +
        '<div class="r-date">' + escapeText(s.badge || '') + '</div>' +
        '<h3 class="r-title">' + escapeText(s.title || 'Untitled story') + '</h3>' +
        '<div class="r-body">' + bodyHtml + '</div>' +
        '<div class="r-row">' +
          '<button class="more">Read more</button>' +
          '<button class="like-btn" data-id="' + escapeText(s.id) + '" aria-label="Like story">' +
            '<img src="/pics/iconsthumbsup.png" alt="Like">' +
            '<span class="lcount">0</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    var img = card.querySelector('.r-img img');
    img.alt = s.title || 'Story image';
    img.crossOrigin = 'anonymous';
    img.onload = function() { paint(card, img); };
    img.src = s.img || '';

    stack.appendChild(card);
    cards.push(card);
  });

  cards.forEach(function(card) {
    var btn = card.querySelector('.like-btn');
    var storyId = btn.dataset.id;

    fetch(STORIES_API + '/ratings/' + storyId)
      .then(function(r) { return r.json(); })
      .then(function(data) { btn.querySelector('.lcount').textContent = data.good || 0; })
      .catch(function() {});

    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      if (likedMap[storyId]) return;
      likedMap[storyId] = true;
      btn.classList.add('liked');
      fetch(STORIES_API + '/ratings', {
        method : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body   : JSON.stringify({ post_id: storyId, vote: 'good' })
      })
      .then(function(r) { return r.json(); })
      .then(function(data) { btn.querySelector('.lcount').textContent = data.good || 0; })
      .catch(function() { likedMap[storyId] = false; btn.classList.remove('liked'); });
    });

    card.querySelector('.more').addEventListener('click', function(e) {
      e.stopPropagation();
      if (card !== cards[cur]) return;
      open = !open;
      stack.classList.toggle('open', open);
      place();
      if (open) stopAutoAdvance();
      else scheduleAutoAdvance();
    });
  });

  place();
  scheduleAutoAdvance();
}

// ── SWIPE ──

var t0 = 0;

stack.addEventListener('touchstart', function(e) {
  stopAutoAdvance();
  if (open || !cards.length || e.target.closest('button') || e.touches.length !== 1) return;
  x0 = e.touches[0].clientX;
  t0 = Date.now();
}, { passive: true });

stack.addEventListener('touchmove', function(e) {
  if (x0 === null) return;
  var dx = e.touches[0].clientX - x0, f = cards[cur];
  f.style.transition = 'none';
  f.style.transform = 'translateX(' + dx + 'px) rotate(' + Math.round(dx / 25) + 'deg)';
}, { passive: true });

function endSwipe(clientX) {
  if (x0 === null) return;
  var dx = clientX - x0, f = cards[cur];
  var speed = Math.abs(dx) / Math.max(Date.now() - t0, 1);
  x0 = null;
  f.style.transition = '';
  if (Math.abs(dx) > 70 || (Math.abs(dx) > 30 && speed > 0.5)) {
    fly(dx);
  } else {
    f.style.transform = '';
  }
}

stack.addEventListener('touchend', function(e) {
  if (x0 !== null && e.changedTouches.length) endSwipe(e.changedTouches[0].clientX);
  scheduleAutoAdvance();
}, { passive: true });

stack.addEventListener('touchcancel', function() {
  if (x0 !== null) {
    x0 = null;
    cards[cur].style.transition = '';
    cards[cur].style.transform = '';
  }
  scheduleAutoAdvance();
}, { passive: true });

stack.addEventListener('keydown', function(e) {
  if (!cards.length || e.target.closest('button')) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); scheduleAutoAdvance(); }
  if (e.key === 'ArrowRight') { e.preventDefault(); fly(1); scheduleAutoAdvance(); }
  if (e.key === 'Enter') {
    e.preventDefault();
    open = !open;
    stack.classList.toggle('open', open);
    place();
    if (open) stopAutoAdvance();
    else scheduleAutoAdvance();
  }
  if (e.key === 'Escape' && open) {
    e.preventDefault();
    open = false;
    stack.classList.remove('open');
    place();
    scheduleAutoAdvance();
  }
});

// ── FETCH AND RENDER ──

fetch(STORIES_API + '/stories')
  .then(function(r) { return r.json(); })
  .then(function(data) { render(data); })
  .catch(function() { render([]); });