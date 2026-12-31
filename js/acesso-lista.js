(function () {
  var key = document.documentElement.getAttribute("data-lista-acesso");
  var destino = document.documentElement.getAttribute("data-lista-form");
  if (!key || !destino) return;
  var ok = false;
  try {
    ok = sessionStorage.getItem(key) === "1";
  } catch (e) {
    ok = false;
  }
  if (!ok) location.replace(destino);
})();
