(function () {
  var root = document.getElementById("heroSlider");
  if (!root) return;
  var slides = [].slice.call(root.querySelectorAll(".hs-slide"));
  if (!slides.length) return;
  var dotsWrap = root.querySelector(".hs-dots");
  var count = root.querySelector(".hs-count");
  var bar = root.querySelector(".hs-progress i");
  var DELAY = 6500, i = 0, timer = null, paused = false;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  slides.forEach(function (s, n) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", "Show slide " + (n + 1));
    b.addEventListener("click", function () { go(n); });
    dotsWrap.appendChild(b);
  });
  var dots = [].slice.call(dotsWrap.children);

  function restartBar() {
    if (!bar) return;
    bar.classList.remove("run");
    void bar.offsetWidth;
    if (!reduce && !paused) bar.classList.add("run");
  }
  function schedule() {
    clearTimeout(timer);
    if (reduce || paused || document.hidden) return;
    timer = setTimeout(function () { go(i + 1); }, DELAY);
  }
  function go(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) {
      var on = k === i;
      s.classList.toggle("is-active", on);
      s.setAttribute("aria-hidden", on ? "false" : "true");
      s.tabIndex = on ? 0 : -1;
      dots[k].classList.toggle("is-active", on);
    });
    if (count) count.textContent = pad(i + 1) + " / " + pad(slides.length);
    restartBar();
    schedule();
  }
  function pause() { paused = true; clearTimeout(timer); if (bar) bar.classList.remove("run"); }
  function resume() { paused = false; restartBar(); schedule(); }

  var prev = root.querySelector(".hs-prev"), next = root.querySelector(".hs-next");
  if (prev) prev.addEventListener("click", function () { go(i - 1); });
  if (next) next.addEventListener("click", function () { go(i + 1); });
  root.addEventListener("mouseenter", pause);
  root.addEventListener("mouseleave", resume);
  root.addEventListener("focusin", pause);
  root.addEventListener("focusout", resume);
  root.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") go(i - 1);
    if (e.key === "ArrowRight") go(i + 1);
  });
  var x0 = null;
  root.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; pause(); }, { passive: true });
  root.addEventListener("touchend", function (e) {
    var dx = e.changedTouches[0].clientX - x0;
    paused = false;
    if (Math.abs(dx) > 40) go(dx < 0 ? i + 1 : i - 1); else { restartBar(); schedule(); }
  }, { passive: true });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { clearTimeout(timer); } else { restartBar(); schedule(); }
  });
  go(0);
})();
