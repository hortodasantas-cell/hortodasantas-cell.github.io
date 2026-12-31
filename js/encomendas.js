(function () {
  var form = document.getElementById("pedido-encomenda");
  if (!form) return;

  var linhas = document.getElementById("plantas-linhas");
  var addBtn = document.getElementById("acrescentar-planta");
  var status = document.getElementById("form-status");
  var submit = form.querySelector('button[type="submit"]');
  var count = 0;
  var fallback = "Não foi possível enviar o pedido. Contacte-nos pelo email hortodasantas@gmail.com ou pelo telefone 915 982 897.";

  function addRow() {
    count += 1;
    var row = document.createElement("div");
    row.className = "planta-linha";
    row.innerHTML =
      '<div class="field"><label>Espécie / variedade</label>' +
      '<input type="text" name="especie_' + count + '" list="sugestoes-plantas" required></div>' +
      '<div class="field"><label>Medida / vaso</label>' +
      '<input type="text" name="medida_' + count + '"></div>' +
      '<div class="field"><label>Quantidade</label>' +
      '<input type="number" name="quantidade_' + count + '" min="1" step="1" required></div>' +
      '<button type="button" class="btn btn-ghost remover-planta">Remover</button>';
    linhas.appendChild(row);
    row.querySelector(".remover-planta").addEventListener("click", function () {
      if (linhas.children.length === 1) return;
      row.remove();
    });
  }

  addBtn.addEventListener("click", addRow);
  addRow();

  function plantasTexto() {
    return Array.prototype.map.call(linhas.querySelectorAll(".planta-linha"), function (row, index) {
      var especie = row.querySelector('[name^="especie_"]').value.trim();
      var medida = row.querySelector('[name^="medida_"]').value.trim();
      var quantidade = row.querySelector('[name^="quantidade_"]').value.trim();
      return (index + 1) + ". " + especie + " | " + (medida || "medida sob consulta") + " | qtd " + quantidade;
    }).join("\n");
  }

  function submitClassic(payload) {
    var iframe = document.getElementById("web3forms-sink");
    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.id = "web3forms-sink";
      iframe.name = "web3forms-sink";
      iframe.hidden = true;
      document.body.appendChild(iframe);
    }
    var classic = document.createElement("form");
    classic.method = "POST";
    classic.action = "https://api.web3forms.com/submit";
    classic.target = "web3forms-sink";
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

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    var honey = form.querySelector('[name="botcheck"]');
    if (honey && honey.checked) {
      status.hidden = false;
      status.className = "form-status is-error";
      status.textContent = fallback;
      return;
    }

    var payload = {
      access_key: "2aec4f73-3578-4c52-81b7-d737cb249358",
      from_name: "Site Horto da Santas",
      replyto: form.email.value.trim(),
      subject: "Pedido de cotação - site",
      nome: form.nome.value.trim(),
      empresa: form.empresa.value.trim(),
      morada: form.morada.value.trim(),
      email: form.email.value.trim(),
      telefone: form.telefone.value.trim(),
      tipo_cliente: form.tipo_cliente.value,
      plantas_pretendidas: plantasTexto(),
      local_entrega: form.local_entrega.value.trim(),
      data_pretendida: form.data_pretendida.value,
      mensagem: form.mensagem.value.trim(),
      consentimento: "Autorizo o Horto da Santas a usar estes dados para responder ao meu pedido",
    };

    submit.disabled = true;
    status.hidden = false;
    status.className = "form-status";
    status.textContent = "A enviar o pedido…";

    fetch("https://api.web3forms.com/submit", {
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
          console.error("Web3Forms não confirmou o envio.", result.data);
          submitClassic(payload);
          status.className = "form-status is-error";
          status.textContent = fallback;
          return;
        }
        status.className = "form-status";
        status.textContent = "Obrigado. Enviaremos a cotação para o seu email brevemente.";
        form.reset();
        linhas.innerHTML = "";
        count = 0;
        addRow();
      })
      .catch(function (error) {
        console.error("Web3Forms falhou.", error);
        submitClassic(payload);
        status.className = "form-status is-error";
        status.textContent = fallback;
      })
      .finally(function () {
        submit.disabled = false;
      });
  });
})();
