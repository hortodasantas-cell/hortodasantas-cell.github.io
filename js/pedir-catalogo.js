(function () {
  var form = document.getElementById("pedido-catalogo");
  if (!form) return;

  var status = document.getElementById("form-status");
  var submit = form.querySelector('button[type="submit"]');
  var title = document.getElementById("form-lista-titulo");
  var listas = {
    "Stock Disponível 2027": {
      pdf: "/m/hds-k9p2/lista-disponivel-2027.pdf",
      file: "Horto-da-Santas-Stock-Disponivel-2027.pdf"
    },
    "Oliveiras": {
      pdf: "/m/hds-k9p2/oliveiras.pdf",
      file: "Oliveiras-Horto-da-Santas.pdf"
    },
    "Plantas V9CM": {
      pdf: "/m/hds-k9p2/plantas-v9cm.pdf",
      file: "Plantas-V9CM-Horto-da-Santas.pdf"
    }
  };

  function choose(name) {
    var input = form.querySelector('input[name="lista"][value="' + name + '"]');
    if (input) input.checked = true;
    if (title) title.textContent = "Pedir " + name;
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.querySelectorAll("[data-lista]").forEach(function (button) {
    button.addEventListener("click", function () {
      choose(button.getAttribute("data-lista"));
    });
  });

  var params = new URLSearchParams(window.location.search);
  var preset = params.get("lista") || "";
  if (preset === "Lista de Disponível 2027") preset = "Stock Disponível 2027";
  if (preset === "Lista das Oliveiras") preset = "Oliveiras";
  if (listas[preset]) choose(preset);

  function showError(message) {
    status.hidden = false;
    status.className = "form-status is-error";
    status.textContent = message;
  }

  function submitClassic(payload) {
    var iframe = document.getElementById("formsubmit-sink");
    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.id = "formsubmit-sink";
      iframe.name = "formsubmit-sink";
      iframe.hidden = true;
      document.body.appendChild(iframe);
    }
    var classic = document.createElement("form");
    classic.method = "POST";
    classic.action = "https://formsubmit.co/hortodasantas@gmail.com";
    classic.target = "formsubmit-sink";
    classic.hidden = true;
    Object.keys(payload).forEach(function (key) {
      var input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = payload[key];
      classic.appendChild(input);
    });
    document.body.appendChild(classic);
    classic.submit();
    classic.remove();
  }

  function finishDownload(lista) {
    status.hidden = false;
    status.className = "form-status";
    status.textContent = "Obrigado. O download da lista vai começar.";
    var download = document.createElement("a");
    download.href = lista.pdf;
    download.download = lista.file;
    document.body.appendChild(download);
    download.click();
    download.remove();
    var next = document.getElementById("apos-download");
    if (next) {
      next.hidden = false;
      next.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    var selected = form.querySelector('input[name="lista"]:checked');
    if (!selected || !listas[selected.value]) {
      showError("Escolha a lista que pretende descarregar.");
      return;
    }

    var honey = form.querySelector('[name="_honey"]');
    if (honey && honey.value) {
      showError("Não foi possível enviar o pedido. Tente novamente.");
      return;
    }

    var lista = listas[selected.value];
    var payload = {
      nome: form.nome.value.trim(),
      morada: form.morada.value.trim(),
      email: form.email.value.trim(),
      telefone: form.telefone.value.trim(),
      lista_pedida: selected.value,
      consentimento: form.consentimento.checked ? "Autorizo o Horto da Santas a usar estes dados para responder ao meu pedido" : "",
      _subject: "Pedido de lista - " + selected.value,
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
          console.error("FormSubmit não confirmou o envio.", result.data);
          submitClassic(payload);
        }
      })
      .catch(function (error) {
        console.error("FormSubmit falhou.", error);
        submitClassic(payload);
      })
      .then(function () {
        finishDownload(lista);
      })
      .finally(function () {
        submit.disabled = false;
      });
  });
})();
