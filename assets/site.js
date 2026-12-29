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

  var form = document.getElementById("contact");
  if (form) {
    var status = form.querySelector(".status");
    var send = form.querySelector("button");
    var fields = form.querySelectorAll("input[required], textarea[required]");
    // "required" alone accepts spaces, so blank-looking answers are rejected too.
    function check(field) {
      field.setCustomValidity(field.value && !field.value.trim() ? "Please fill in this field." : "");
    }
    fields.forEach(function (field) {
      field.addEventListener("input", function () { check(field); });
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      send.disabled = true;
      send.textContent = "Sending";
      status.textContent = "";
      fetch(form.action, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) })
        .then(function (response) { return response.json(); })
        .then(function (result) {
          if (!result.success) throw new Error(result.message);
          form.reset();
          status.textContent = "Thank you. Your message has been sent.";
        })
        .catch(function () {
          status.textContent = "Your message was not sent. Please try again, or use the email address below.";
        })
        .then(function () {
          send.disabled = false;
          send.textContent = "Send message";
        });
    });
  }
})();
