(function () {
  var root = document.documentElement;

  document.querySelector(".theme").addEventListener("click", function () {
    var system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    var next = (root.dataset.theme || system) === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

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
