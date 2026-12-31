(function () {
  var drops = document.querySelectorAll(".nav-drop, .nav-sub");

  function closeOthers(except) {
    drops.forEach(function (drop) {
      if (drop === except) return;
      drop.classList.remove("is-open");
      var toggle = drop.querySelector(":scope > .nav-drop-toggle, :scope > .nav-sub-toggle");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    });
  }

  drops.forEach(function (drop) {
    var toggle = drop.querySelector(":scope > .nav-drop-toggle, :scope > .nav-sub-toggle");
    if (!toggle) return;
    toggle.addEventListener("click", function (event) {
      event.preventDefault();
      var open = toggle.getAttribute("aria-expanded") === "true";
      closeOthers(drop);
      drop.classList.toggle("is-open", !open);
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
    });
    toggle.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowDown") return;
      event.preventDefault();
      closeOthers(drop);
      drop.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      var first = drop.querySelector(".nav-drop-menu a");
      if (first) first.focus();
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeOthers(null);
  });

  document.querySelectorAll(".plant-card[data-gallery]").forEach(function (card) {
    var main = card.querySelector("[data-gallery-main]");
    var buttons = card.querySelectorAll(".gallery-thumbs button");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var src = button.getAttribute("data-src");
        var alt = button.getAttribute("data-alt") || "";
        if (main && src) {
          main.src = src;
          main.alt = alt;
        }
        buttons.forEach(function (other) {
          other.setAttribute("aria-current", other === button ? "true" : "false");
        });
      });
    });
  });

  var search = document.getElementById("pesquisa-lista");
  if (search) {
    var rows = document.querySelectorAll("[data-planta]");
    var families = document.querySelectorAll("[data-familia]");
    search.addEventListener("input", function () {
      var q = search.value.trim().toLowerCase();
      rows.forEach(function (row) {
        var hay = (row.getAttribute("data-planta") || "").toLowerCase();
        row.hidden = q !== "" && hay.indexOf(q) === -1;
      });
      families.forEach(function (section) {
        var visible = section.querySelectorAll("[data-planta]:not([hidden])").length;
        section.hidden = visible === 0;
      });
    });
  }
})();
