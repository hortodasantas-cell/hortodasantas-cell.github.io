(function () {
  var form = document.getElementById("pedido-catalogo");
  if (!form) return;

  var status = document.getElementById("form-status");
  var downloads = document.getElementById("download-box");
  var submit = form.querySelector('button[type="submit"]');
  var files = {
    "Stock Campo 6": { href: "/m/hds-k9p2/stock-campo-6.pdf", name: "Horto-da-Santas-Stock-Campo-6.pdf" },
    "Oliveiras": { href: "/m/hds-k9p2/oliveiras.pdf", name: "Oliveiras-Horto-da-Santas.pdf" },
    "Lista de Disponível 2027": { href: "/m/hds-k9p2/lista-disponivel-2027.pdf", name: "Horto-da-Santas-Lista-Disponivel-2027.pdf" }
  };

  var params = new URLSearchParams(window.location.search);
  var preset = params.get("lista");
  if (preset) {
    var box = form.querySelector('input[name="catalogos"][value="' + preset.replace(/"/g, "") + '"]');
    if (box) box.checked = true;
  }

  function selectedCatalogs() {
    return Array.prototype.map.call(form.querySelectorAll('input[name="catalogos"]:checked'), function (input) {
      return input.value;
    });
  }

  function showError(message) {
    status.hidden = false;
    status.className = "form-status is-error";
    status.textContent = message;
    downloads.hidden = true;
    downloads.innerHTML = "";
  }

  function triggerDownload(file) {
    var link = document.createElement("a");
    link.href = file.href;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    downloads.hidden = true;
    downloads.innerHTML = "";

    if (!form.reportValidity()) return;

    var catalogs = selectedCatalogs();
    if (!catalogs.length) {
      showError("Escolha pelo menos um catálogo.");
      return;
    }

    var honey = form.querySelector('[name="_honey"]');
    if (honey && honey.value) {
      showError("Não foi possível enviar o pedido. Tente novamente.");
      return;
    }

    var payload = {
      nome: form.nome.value.trim(),
      morada: form.morada.value.trim(),
      email: form.email.value.trim(),
      telefone: form.telefone.value.trim(),
      tipo_cliente: form.tipo_cliente.value,
      empresa: form.empresa.value.trim(),
      localidade: form.localidade.value.trim(),
      catalogos: catalogs.join(", "),
      especies: form.especies.value.trim(),
      mensagem: form.mensagem.value.trim(),
      consentimento: form.consentimento.checked ? "Autorizo o Horto da Santas a usar estes dados para responder ao meu pedido" : "",
      _subject: "Pedido de catálogo - site",
      _template: "table",
      _captcha: "false",
      _honey: ""
    };

    submit.disabled = true;
    status.hidden = false;
    status.className = "form-status";
    status.textContent = "A enviar o pedido…";

    fetch("https://formsubmit.co/ajax/hortodasantas@gmail.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        return response.json().then(function (data) {
          return { ok: response.ok, data: data };
        });
      })
      .then(function (result) {
        var success = result.ok && (result.data.success === true || result.data.success === "true");
        if (!success) {
          throw new Error("envio");
        }
        status.className = "form-status";
        status.textContent = "Obrigado. Enviaremos o catálogo para o seu email brevemente.";
        var list = document.createElement("ul");
        catalogs.forEach(function (name, index) {
          var file = files[name];
          if (!file) return;
          var item = document.createElement("li");
          var link = document.createElement("a");
          link.href = file.href;
          link.download = file.name;
          link.textContent = "Descarregar " + name + " (PDF)";
          item.appendChild(link);
          list.appendChild(item);
          if (index === 0) triggerDownload(file);
        });
        downloads.innerHTML = "<p>O download começa automaticamente. Se não começar, use estes links:</p>";
        downloads.appendChild(list);
        downloads.hidden = false;
        form.reset();
        if (preset) {
          var again = form.querySelector('input[name="catalogos"][value="' + preset.replace(/"/g, "") + '"]');
          if (again) again.checked = true;
        }
      })
      .catch(function () {
        showError("Não foi possível enviar o pedido. O download não foi iniciado. Tente novamente dentro de momentos.");
      })
      .finally(function () {
        submit.disabled = false;
      });
  });
})();
