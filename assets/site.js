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
    // Messages also need some substance and at most three links, since spam is often short or full of links.
    function check(field) {
      var text = field.value.trim(), problem = "";
      if (field.value && !text) problem = "Please fill in this field.";
      else if (text && field.name === "message") {
        if (text.length < 20) problem = "Please write at least 20 characters.";
        else if ((text.match(/https?:\/\/(www\.)?|www\./gi) || []).length > 3) problem = "Please include no more than three links.";
      } else if (field.name === "name" && /https?:|www\./i.test(text)) problem = "Please enter your name without a link.";
      field.setCustomValidity(problem);
    }

    // hCaptcha: Web3Forms verifies the answer on its server.
    var box = form.querySelector(".h-captcha");
    var system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    box.dataset.theme = root.dataset.theme || system;
    if (box.clientWidth < 303) box.dataset.size = "compact";
    var captcha = document.createElement("script");
    captcha.src = "https://js.hcaptcha.com/1/api.js?recaptchacompat=off";
    captcha.async = true;
    captcha.onerror = function () {
      status.textContent = "The spam check could not load. Please use the email address below.";
    };
    document.head.appendChild(captcha);

    fields.forEach(function (field) {
      field.addEventListener("input", function () { check(field); });
    });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!window.hcaptcha) {
        status.textContent = "The spam check has not loaded. Please wait a moment, or use the email address below.";
        return;
      }
      if (!hcaptcha.getResponse()) {
        status.textContent = "Please complete the check above the button.";
        return;
      }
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
          hcaptcha.reset(); // each answer works only once
          send.disabled = false;
          send.textContent = "Send message";
        });
    });
  }
})();
