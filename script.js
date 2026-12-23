// 計測の置き場所。押されたことを dataLayer に積むだけで、外へは送らない
function track(event, place) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: event, place: place || '' });
}
document.querySelectorAll('[data-track]').forEach(function (el) {
  el.addEventListener('click', function () { track(el.dataset.track, el.dataset.place); });
});
document.querySelectorAll('.faq details').forEach(function (d) {
  d.querySelector('summary').addEventListener('click', function () {
    if (!d.open) track('faq_open', d.querySelector('summary').textContent.trim());
  });
});

// 窓（案内・拡大）。開いたボタンへ焦点を戻す
function setDialog(dlg, openers, onOpen) {
  if (!dlg || !dlg.showModal) return; // 使えない環境では、リンク先へそのまま移動する
  var from = null;
  openers.forEach(function (a) {
    a.setAttribute('role', 'button');
    a.setAttribute('aria-haspopup', 'dialog');
    a.addEventListener('click', function (e) {
      e.preventDefault(); from = a; dlg.showModal(); if (onOpen) onOpen();
    });
    a.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); a.click(); } });
  });
  // 押し始めも離した所も外側のときだけ閉じる
  var down = false;
  dlg.addEventListener('pointerdown', function (e) { down = e.target === dlg; });
  dlg.addEventListener('click', function (e) { if (down && e.target === dlg) dlg.close(); });
  dlg.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', function () { dlg.close(); }); });
  dlg.addEventListener('close', function () { if (from) from.focus({ preventScroll: true }); });
}
setDialog(document.getElementById('guide'), document.querySelectorAll('[data-guide]'));

var zoom = document.getElementById('zoom');
var view = zoom.querySelector('.zoom-view');
var img = view.querySelector('img');
var levels = [1, 1.5, 2, 3], at = 0;
var btns = zoom.querySelectorAll('[data-z]');
function draw() {
  var before = img.offsetWidth || 1;
  var cx = (view.scrollLeft + view.clientWidth / 2) / before, cy = (view.scrollTop + 120) / before;
  img.style.setProperty('--z', levels[at]);
  var now = img.offsetWidth;
  view.scrollLeft = before <= view.clientWidth ? 0 : cx * now - view.clientWidth / 2; // 最初の拡大は行の頭から読めるように左へ
  view.scrollTop = view.scrollTop ? cy * now - 120 : 0;
  zoom.querySelector('output').textContent = Math.round(levels[at] * 100) + '%';
  btns[0].disabled = at === 0; btns[1].disabled = at === levels.length - 1;
}
function step(n) { at = Math.min(levels.length - 1, Math.max(0, at + n)); draw(); }
btns.forEach(function (b) { b.addEventListener('click', function () { step(+b.dataset.z); }); });
setDialog(zoom, document.querySelectorAll('[data-zoom]'), function () {
  img.style.setProperty('--fit', Math.min(view.clientWidth - (view.clientWidth < 760 ? 24 : 48), 860) + 'px');
  var small = view.clientWidth < 760; at = small ? 1 : 0; // スマホは項目名と数字が並んで読める大きさから始める
  view.scrollTop = 0; view.scrollLeft = 0; draw(); view.scrollLeft = small ? 34 : 0; view.focus({ preventScroll: true });
});
// 教材の外側（濃い地）を押したら閉じる・マウスはつかんで動かす
var drag = null, moved = false;
view.addEventListener('pointerdown', function (e) {
  moved = false;
  if (e.pointerType === 'mouse' && e.button === 0) drag = { x: e.clientX, y: e.clientY, l: view.scrollLeft, t: view.scrollTop };
});
window.addEventListener('pointermove', function (e) {
  if (!drag) return;
  if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 4) moved = true;
  view.scrollLeft = drag.l - (e.clientX - drag.x); view.scrollTop = drag.t - (e.clientY - drag.y);
});
window.addEventListener('pointerup', function () { drag = null; });
view.addEventListener('click', function (e) { if (e.target === view && !moved) zoom.close(); });

// 棒グラフ: 見えたときに一度だけ伸びる
var chart = document.querySelector('.chart');
if (chart && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  chart.classList.add('wait');
  var io = new IntersectionObserver(function (es) {
    if (es[0].isIntersecting) { chart.classList.add('go'); chart.classList.remove('wait'); io.disconnect(); }
  }, { threshold: 0, rootMargin: '0px 0px -25% 0px' });
  io.observe(chart.parentElement.querySelector('h2'));
}

// 試し読み: 「答えを確かめる」で③の行に印がつき、解説が開く
var kotae = document.querySelector('.kotae');
if (kotae) kotae.addEventListener('click', function () {
  var sheet = kotae.closest('.sheet');
  kotae.setAttribute('aria-expanded', 'true');
  sheet.classList.add('akita');
  sheet.querySelector('.read').focus({ preventScroll: true }); // 読み上げと Tab が解説から続くように
});
