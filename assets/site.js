(function () {
  var root = document.documentElement;

  document.querySelector(".theme").addEventListener("click", function () {
    var system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    var next = (root.dataset.theme || system) === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  // Home page: switch between the two standard test waveforms.
  // v(t) = k (e^(-t/t1) - e^(-t/t2)), times in microseconds.
  var trace = document.getElementById("trace");
  if (trace) {
    var waves = {
      lightning: { k: 1.037, t1: 68.2, t2: 0.405, span: 100,
        text: "Standard lightning impulse, 1.2/50 µs. The voltage peaks within a few microseconds and falls to half its peak at 50 µs." },
      switching: { k: 1.104, t1: 3155, t2: 62.5, span: 5000,
        text: "Standard switching impulse, 250/2500 µs. The voltage peaks at 250 µs and falls to half its peak at 2500 µs." }
    };
    var buttons = document.querySelectorAll("[data-wave]");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var w = waves[button.dataset.wave], d = "";
        for (var i = 0; i <= 400; i++) {
          var f = Math.pow(i / 400, 2), t = f * w.span;
          var v = w.k * (Math.exp(-t / w.t1) - Math.exp(-t / w.t2));
          d += (i ? "L" : "M") + (f * 1000).toFixed(1) + " " + (240 - 220 * v).toFixed(1);
        }
        trace.setAttribute("d", d);
        document.getElementById("wave-text").textContent = w.text;
        document.querySelectorAll(".ticks span").forEach(function (s, n) {
          s.textContent = (w.span * n / 4) + (n === 4 ? " µs" : "");
        });
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b === button)); });
      });
    });
  }

  document.querySelectorAll(".copy").forEach(function (button) {
    button.addEventListener("click", function () {
      var pre = button.parentElement.querySelector("pre");
      function select() { getSelection().selectAllChildren(pre); button.textContent = "Selected, press copy"; }
      if (!navigator.clipboard) return select();
      navigator.clipboard.writeText(pre.textContent).then(function () {
        button.textContent = "Copied";
        setTimeout(function () { button.textContent = "Copy BibTeX"; }, 2000);
      }, select);
    });
  });

  var print = document.getElementById("print");
  if (print) print.addEventListener("click", function () { window.print(); });
})();
