(function () {
  // URL da aplicação Google Apps Script que envia a lista por email.
  // Substituir APPS_SCRIPT_URL pelo URL terminado em /exec depois de publicar o script.
  var APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbx_b9cfZgxAyoG_9CwxfLZ8ebD-fYetByoa7LEUKEmVzmxtL-6eS8HMcGD5sWJielxi/exec";

  var form = document.getElementById("pedido-catalogo");
  if (!form) return;

  var en = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0;
  var t = en ? {
    title: "Request ",
    sending: "Sending your request…",
    success: "We have received your request. The list will be sent to your email after validation by Horto da Santas.",
    choose: "Please choose the list you would like to receive.",
    invalid: "Please check the details you entered.",
    failed: "We could not send the list. Please try again or email us at hortodasantas@gmail.com."
  } : {
    title: "Pedir ",
    sending: "A enviar o pedido…",
    success: "Recebemos o seu pedido. A lista será enviada para o seu email após validação pelo Horto da Santas.",
    choose: "Escolha a lista que pretende receber.",
    invalid: "Verifique os dados preenchidos.",
    failed: "Não foi possível enviar a lista. Tente novamente ou escreva para hortodasantas@gmail.com."
  };

  var status = document.getElementById("form-status");
  var submit = form.querySelector('button[type="submit"]');
  var title = document.getElementById("form-lista-titulo");
  var listas = {
    "stock-disponivel-2027": { pt: "Stock Disponível 2027", en: "Available Stock 2027" },
    "oliveiras": { pt: "Oliveiras", en: "Olive Trees" },
    "gramineas-vivazes-v9cm": { pt: "Gramíneas & Vivazes V9CM", en: "Grasses & Perennials V9CM" },
    "acers-arvores-ornamentais": { pt: "Acers & Árvores Ornamentais", en: "Acers & Ornamental Trees" }
  };

  function label(key) {
    return listas[key] ? listas[key][en ? "en" : "pt"] : key;
  }

  function choose(key) {
    var input = form.querySelector('input[name="lista"][value="' + key + '"]');
    if (input) input.checked = true;
    if (title) title.textContent = t.title + label(key);
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function normalize(value) {
    var preset = String(value || "").normalize("NFC").trim();
    if (listas[preset]) return preset;
    if (preset === "Lista de Disponível 2027" || /^stock/i.test(preset) || /^available/i.test(preset)) return "stock-disponivel-2027";
    if (/oliveira|olive/i.test(preset)) return "oliveiras";
    if (preset === "Plantas V9CM" || /^gram[ií]neas/i.test(preset) || /^grasses/i.test(preset)) return "gramineas-vivazes-v9cm";
    if (/^acers/i.test(preset)) return "acers-arvores-ornamentais";
    return "";
  }

  document.querySelectorAll("[data-lista]").forEach(function (button) {
    button.addEventListener("click", function () {
      var key = normalize(button.getAttribute("data-lista"));
      if (key) choose(key);
    });
  });

  var preset = normalize(new URLSearchParams(window.location.search).get("lista") || "");
  if (preset) choose(preset);

  function setStatus(message, isError) {
    status.hidden = false;
    status.className = isError ? "form-status is-error" : "form-status";
    status.textContent = message;
  }

  function value(name) {
    var field = form.elements[name];
    if (!field) return "";
    if (field.length && !field.tagName) {
      for (var i = 0; i < field.length; i++) if (field[i].checked) return field[i].value;
      return "";
    }
    return String(field.value || "").trim();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;

    var key = normalize(value("lista"));
    if (!key) {
      setStatus(t.choose, true);
      return;
    }

    var honey = form.elements["website"];
    var payload = {
      lista: key,
      idioma: en ? "en" : "pt",
      nome: value("nome"),
      email: value("email"),
      telefone: value("telefone"),
      morada: value("morada"),
      tipo_cliente: value("tipo_cliente"),
      website: honey ? String(honey.value || "") : ""
    };

    if (!/^https:\/\/script\.google\.com\//.test(APPS_SCRIPT_URL)) {
      console.error("APPS_SCRIPT_URL não está configurado.");
      setStatus(t.failed, true);
      return;
    }

    submit.disabled = true;
    setStatus(t.sending, false);

    // text/plain evita o pedido prévio (preflight) de CORS ao Apps Script.
    fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow"
    })
      .then(function (response) { return response.json(); })
      .then(function (data) {
        if (data && data.ok === true) {
          setStatus(t.success, false);
          form.reset();
          var next = document.getElementById("apos-envio");
          if (next) {
            next.hidden = false;
            next.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        } else {
          console.error("O envio da lista não foi confirmado.", data);
          setStatus(data && data.error === "email" ? t.invalid : t.failed, true);
        }
      })
      .catch(function (error) {
        console.error("Falha no envio da lista.", error);
        setStatus(t.failed, true);
      })
      .then(function () {
        submit.disabled = false;
      });
  });
})();
