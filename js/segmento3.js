/* ==========================================================================
   Mercado Cerca - Lógica Segmento 3: Adultos Mayores (segmento3.html)
   ========================================================================== */

(function () {
  "use strict";

  const { formatCurrency } = window.MercadoCercaUtils;

  const SENIOR_PRODUCTS = [
    { id: "am-zapallo", name: "Zapallo Macre Suave", unit: "1 kg", price: 3.50, stall: "Puesto 24 · Pasillo A (Verduras suaves)", tag: "Fácil de digerir" },
    { id: "am-papa-amarilla", name: "Papa Amarilla Fresca", unit: "1 kg", price: 4.50, stall: "Puesto 52 · Pasillo B (Papas y raíces)", tag: "De temporada" },
    { id: "am-pollo-pechuga", name: "Pechuga de Pollo Sin Hueso", unit: "500 g", price: 7.50, stall: "Puesto 98 · Pasillo C (Avícola)", tag: "Corte limpio" },
    { id: "am-espinaca", name: "Espinaca y Zanahoria Tierna", unit: "atado + 500 g", price: 3.20, stall: "Puesto 24 · Pasillo A (Verduras suaves)", tag: "Verduras suaves" },
    { id: "am-pescado", name: "Filete de Pescado Sin Espinas", unit: "500 g", price: 6.50, stall: "Puesto 112 · Pasillo D (Pescadería)", tag: "Listo para cocinar" },
    { id: "am-mandarina", name: "Mandarina Dulce sin Pepa", unit: "1 kg", price: 4.00, stall: "Puesto 14 · Pasillo A (Frutas)", tag: "Fácil de pelar" }
  ];

  const SENIOR_DISH_SUGGESTIONS = {
    economico: {
      message: "Con ese presupuesto le sugiero 2 platos suaves, nutritivos y rendidores. Si alguno le gusta, pulse el botón naranja 'Agregar ingredientes a mi lista' y luego vaya a la Sección 4 para confirmar.",
      dishes: [
        { id: "am-dish-crema", title: "Crema de Zapallo con Papa Amarilla y Pollo", cost: 15.50, items: ["am-zapallo", "am-papa-amarilla", "am-pollo-pechuga"], desc: "Plato calientito, suave para el estómago y muy fácil de preparar." },
        { id: "am-dish-pescado", title: "Pescado al Vapor con Verduras Suaves y Papa", cost: 14.20, items: ["am-pescado", "am-espinaca", "am-papa-amarilla"], desc: "Filete sin espinas acompañado de verduras tiernas y papa amarilla." }
      ]
    },
    verduras: {
      message: "Aquí tiene 2 opciones con verduras suaves y frutas fáciles de pelar del Pasillo A. Puede agregar los ingredientes con un toque o pulsar 'Siguiente paso' en la Sección 2.",
      dishes: [
        { id: "am-dish-guiso-suave", title: "Guiso Suave de Zapallo con Espinaca y Zanahoria", cost: 11.20, items: ["am-zapallo", "am-espinaca", "am-papa-amarilla"], desc: "Rico en vitaminas, textura blanda y muy económico." },
        { id: "am-dish-pollo-fruta", title: "Caldo Ligero de Pollo con Verduras y Mandarina", cost: 14.70, items: ["am-pollo-pechuga", "am-espinaca", "am-mandarina"], desc: "Incluye pechuga limpia y mandarina dulce de postre." }
      ]
    }
  };

  function getSeniorProduct(id) {
    return SENIOR_PRODUCTS.find(function (p) { return p.id === id; });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const simpleCatalog = document.getElementById("am-simple-catalog");
    if (!simpleCatalog) return;

    const state = {
      textLevel: 0,
      highContrast: false,
      outputMode: "both",
      purchaseMode: "online",
      currentStep: 1,
      cart: {},
      lastCartSnapshot: null,
      lastSpokenText: "Hola. Soy su Asistente Amigo. Dígame cuánto dinero tiene para hoy y le sugiero dos platos sencillos.",
      lastReceiptData: null,
      isListening: false
    };

    const textSizeBtn = document.getElementById("am-text-size-btn");
    const contrastBtn = document.getElementById("am-contrast-btn");
    const outputModeSelect = document.getElementById("am-output-mode");
    const a11yStatus = document.getElementById("am-a11y-status");

    const modeOnlineBtn = document.getElementById("am-mode-online-btn");
    const modeInpersonBtn = document.getElementById("am-mode-inperson-btn");
    const stepBadge = document.getElementById("am-step-badge");
    const stepHeading = document.getElementById("am-step-heading");
    const stepInstruction = document.getElementById("am-step-instruction");
    const stepPanel1 = document.getElementById("am-step-panel-1");
    const stepPanel2 = document.getElementById("am-step-panel-2");
    const stepPanel3 = document.getElementById("am-step-panel-3");
    const step2Online = document.getElementById("am-step2-online");
    const step2Inperson = document.getElementById("am-step2-inperson");
    const stallRouteList = document.getElementById("am-stall-route-list");
    const step3SummaryText = document.getElementById("am-step3-summary-text");
    const stepLive = document.getElementById("am-step-live");
    const prevStepBtn = document.getElementById("am-prev-step-btn");
    const repeatStepBtn = document.getElementById("am-repeat-step-btn");
    const nextStepBtn = document.getElementById("am-next-step-btn");
    const readStepBtn = document.getElementById("am-read-step-btn");

    const buyerNameInput = document.getElementById("am-buyer-name");
    const buyerPhoneInput = document.getElementById("am-buyer-phone");
    const deliveryChoiceSelect = document.getElementById("am-delivery-choice");
    const paymentChoiceSelect = document.getElementById("am-payment-choice");

    const micBtn = document.getElementById("am-mic-btn");
    const speakLastBtn = document.getElementById("am-speak-last-btn");
    const pauseAudioBtn = document.getElementById("am-pause-audio-btn");
    const stopAudioBtn = document.getElementById("am-stop-audio-btn");
    const voiceStatus = document.getElementById("am-voice-status");
    const quickAskBtns = document.querySelectorAll(".am-quick-ask");
    const chatForm = document.getElementById("am-chat-form");
    const chatInput = document.getElementById("am-chat-input");
    const reaskBtn = document.getElementById("am-reask-btn");
    const aiUndoBtn = document.getElementById("am-ai-undo-btn");
    const aiModeBadge = document.getElementById("am-ai-mode-badge");
    const aiMessageText = document.getElementById("am-ai-message-text");
    const aiDishesContainer = document.getElementById("am-ai-dishes-container");

    const emptyListMsg = document.getElementById("am-empty-list-msg");
    const summaryList = document.getElementById("am-summary-list");
    const totalAmountEl = document.getElementById("am-total-amount");
    const confirmError = document.getElementById("am-confirm-error");
    const mainConfirmBtn = document.getElementById("am-main-confirm-btn");
    const printListBtn = document.getElementById("am-print-list-btn");
    const clearListBtn = document.getElementById("am-clear-list-btn");
    const receiptBox = document.getElementById("am-receipt-box");
    const receiptBadge = document.getElementById("am-receipt-badge");
    const receiptTitle = document.getElementById("am-receipt-title");
    const receiptMeta = document.getElementById("am-receipt-meta");
    const receiptItems = document.getElementById("am-receipt-items");
    const receiptTotal = document.getElementById("am-receipt-total");
    const receiptPrintBtn = document.getElementById("am-receipt-print-btn");
    const receiptDownloadBtn = document.getElementById("am-receipt-download-btn");

    const hasSpeechSynthesis = "speechSynthesis" in window;

    function stopSpeech() {
      if (!hasSpeechSynthesis) return;
      window.speechSynthesis.cancel();
      pauseAudioBtn.disabled = true;
      pauseAudioBtn.textContent = "Pausar audio";
      stopAudioBtn.disabled = true;
    }

    function speakText(text, forceSpeak) {
      state.lastSpokenText = text;
      if (!hasSpeechSynthesis) {
        voiceStatus.textContent = "Su navegador no tiene lectura por voz disponible, pero puede leer todo en texto grande.";
        return;
      }
      if (!forceSpeak && state.outputMode === "text") return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "es-PE";
      utterance.rate = 0.92;

      utterance.onstart = function () {
        pauseAudioBtn.disabled = false;
        pauseAudioBtn.textContent = "Pausar audio";
        stopAudioBtn.disabled = false;
        voiceStatus.textContent = "Leyendo en voz alta. Puede pausar o detener el audio cuando desee.";
      };

      utterance.onend = function () {
        pauseAudioBtn.disabled = true;
        pauseAudioBtn.textContent = "Pausar audio";
        stopAudioBtn.disabled = true;
      };

      window.speechSynthesis.speak(utterance);
    }

    const TEXT_LEVEL_LABELS = ["Normal", "Grande", "Muy grande"];

    textSizeBtn.addEventListener("click", function () {
      state.textLevel = (state.textLevel + 1) % 3;
      document.body.classList.remove("am-text-large", "am-text-xlarge");
      if (state.textLevel === 1) document.body.classList.add("am-text-large");
      if (state.textLevel === 2) document.body.classList.add("am-text-xlarge");
      textSizeBtn.textContent = "Aumentar tamaño de texto (" + TEXT_LEVEL_LABELS[state.textLevel] + ")";
      textSizeBtn.setAttribute("aria-pressed", String(state.textLevel > 0));
      a11yStatus.textContent = "Tamaño de texto cambiado a: " + TEXT_LEVEL_LABELS[state.textLevel] + ".";
    });

    contrastBtn.addEventListener("click", function () {
      state.highContrast = !state.highContrast;
      document.body.classList.toggle("am-high-contrast", state.highContrast);
      contrastBtn.setAttribute("aria-pressed", String(state.highContrast));
      contrastBtn.textContent = state.highContrast ? "Desactivar alto contraste" : "Activar alto contraste";
      a11yStatus.textContent = state.highContrast ? "Alto contraste activado." : "Contraste estándar restaurado.";
    });

    outputModeSelect.addEventListener("change", function (e) {
      state.outputMode = e.target.value;
      const modeNames = { both: "Texto y voz", text: "Solo texto grande", voice: "Solo voz" };
      aiModeBadge.textContent = "Modo: " + modeNames[state.outputMode];
      aiMessageText.hidden = state.outputMode === "voice";
      a11yStatus.textContent = "Modo de respuesta cambiado a: " + modeNames[state.outputMode] + ".";
      if (state.outputMode === "text") stopSpeech();
      else speakText("Modo de respuesta cambiado a " + modeNames[state.outputMode], false);
    });

    function updateSeniorCart(productId, delta) {
      const next = Math.max(0, (state.cart[productId] || 0) + delta);
      if (next === 0) delete state.cart[productId];
      else state.cart[productId] = next;
      renderSeniorCatalog();
      renderStallRoute();
      renderSummary();
    }

    function renderSeniorCatalog() {
      simpleCatalog.innerHTML = "";
      SENIOR_PRODUCTS.forEach(function (p) {
        const qty = state.cart[p.id] || 0;
        const card = document.createElement("article");
        card.className = "am-product-card" + (qty > 0 ? " is-selected" : "");
        card.innerHTML =
          "<div>" +
            '<span class="badge-season">' + p.tag + "</span>" +
            '<h4 class="am-product-name">' + p.name + "</h4>" +
            '<p class="am-product-detail">' + p.stall + "</p>" +
            '<p class="am-product-price">' + formatCurrency(p.price) + " <small>(" + p.unit + ")</small></p>" +
          "</div>" +
          '<div class="am-qty-row" role="group" aria-label="Cantidad de ' + p.name + '">' +
            '<button type="button" class="btn btn-outline am-btn-large" data-am-qty="dec" data-id="' + p.id + '" aria-label="Quitar ' + p.name + '"' + (qty === 0 ? " disabled" : "") + ">Quitar (−)</button>" +
            '<span class="am-qty-num" aria-live="polite">' + qty + "</span>" +
            '<button type="button" class="btn btn-accent am-btn-large" data-am-qty="inc" data-id="' + p.id + '" aria-label="Agregar ' + p.name + '">Agregar (+)</button>' +
          "</div>";
        simpleCatalog.appendChild(card);
      });
    }

    function renderStallRoute() {
      const ids = Object.keys(state.cart);
      stallRouteList.innerHTML = "";
      if (ids.length === 0) {
        stallRouteList.innerHTML = '<li class="am-route-item">Todavía no eligió productos. Regrese al Paso 1 para marcar lo que necesita.</li>';
        return;
      }
      ids.forEach(function (id) {
        const p = getSeniorProduct(id);
        const qty = state.cart[id];
        if (!p) return;
        const li = document.createElement("li");
        li.className = "am-route-item";
        li.innerHTML = "<strong>" + p.stall + "</strong><br>Pedir: " + qty + " × " + p.name + " (" + p.unit + ") — " + formatCurrency(p.price * qty);
        stallRouteList.appendChild(li);
      });
    }

    function renderWizardStep(shouldAnnounceVoice) {
      const isOnline = state.purchaseMode === "online";
      const modeLabel = isOnline ? "Comprar por internet" : "Comprar en persona en el mercado";

      stepBadge.textContent = "Paso " + state.currentStep + " de 3";
      stepPanel1.hidden = state.currentStep !== 1;
      stepPanel2.hidden = state.currentStep !== 2;
      stepPanel3.hidden = state.currentStep !== 3;
      step2Online.hidden = !isOnline;
      step2Inperson.hidden = isOnline;

      let title = "", instruction = "";
      if (state.currentStep === 1) {
        title = "Paso 1: Elija los alimentos que necesita";
        instruction = "Toque el botón naranja 'Agregar (+)' en los productos que quiera llevar. Cuando termine, pulse 'Siguiente paso'.";
      } else if (state.currentStep === 2) {
        if (isOnline) {
          title = "Paso 2: Escriba sus datos para la entrega";
          instruction = "Complete su nombre, teléfono y cómo desea recibir y pagar su compra. Luego pulse 'Siguiente paso'.";
        } else {
          title = "Paso 2: Revise en qué puestos recogerá sus productos";
          instruction = "Aquí tiene el número de cada puesto y pasillo ordenados para que su recorrido sea corto y fácil.";
          renderStallRoute();
        }
      } else {
        title = isOnline ? "Paso 3: Confirme su pedido por internet" : "Paso 3: Guarde o imprima su lista para el mercado";
        instruction = isOnline
          ? "Baje a la Sección 4 para verificar el total y tocar el botón grande 'Confirmar mi pedido ahora'."
          : "Baje a la Sección 4 y toque el botón grande 'Preparar mi lista para ir al mercado' para imprimirla o guardarla.";
        step3SummaryText.textContent = instruction;
      }

      stepHeading.textContent = title;
      stepInstruction.textContent = instruction;
      prevStepBtn.disabled = state.currentStep === 1;
      nextStepBtn.disabled = state.currentStep === 3;
      mainConfirmBtn.textContent = isOnline ? "Confirmar mi pedido ahora" : "Preparar mi lista para ir al mercado";
      stepLive.textContent = "Está en " + title + " (" + modeLabel + ").";
      if (shouldAnnounceVoice) speakText(title + ". " + instruction, false);
    }

    function renderAiDishes(dishes) {
      aiDishesContainer.innerHTML = "";
      dishes.forEach(function (dish) {
        const card = document.createElement("article");
        card.className = "am-ai-dish-card";
        const ingNames = dish.items.map(function (id) {
          const p = getSeniorProduct(id);
          return p ? p.name + " (" + formatCurrency(p.price) + ")" : "";
        }).join(", ");

        card.innerHTML =
          "<div>" +
            '<span class="ai-tag">Sugerido por IA (Simulación)</span>' +
            "<h3>" + dish.title + "</h3>" +
            "<p>" + dish.desc + "</p>" +
            "<p><strong>Ingredientes:</strong> " + ingNames + "</p>" +
            "<p><strong>Costo aproximado:</strong> " + formatCurrency(dish.cost) + "</p>" +
          "</div>" +
          '<button type="button" class="btn btn-accent am-btn-large btn-block" data-am-add-dish="' + dish.id + '">Agregar ingredientes a mi lista</button>';
        aiDishesContainer.appendChild(card);
      });
    }

    function respondAsAmigoAi(queryText) {
      const q = String(queryText || "").toLowerCase();
      let responseText = "", dishesToShow = [];

      if (q.includes("paso") || q.includes("ayuda") || q.includes("comprar")) {
        const modeText = state.purchaseMode === "online" ? "por internet" : "en persona en el mercado";
        responseText = "Con gusto le guío. Ahora está en el Paso " + state.currentStep + " de 3 para comprar " + modeText + ". Agregue sus alimentos en la Sección 2, pulse 'Siguiente paso' y confirme en la Sección 4.";
        dishesToShow = SENIOR_DISH_SUGGESTIONS.economico.dishes;
      } else if (q.includes("verdura") || q.includes("suave") || q.includes("blando")) {
        responseText = SENIOR_DISH_SUGGESTIONS.verduras.message;
        dishesToShow = SENIOR_DISH_SUGGESTIONS.verduras.dishes;
      } else {
        const budgetMatch = q.match(/(\d+)/);
        const budgetPrefix = budgetMatch ? "Para su presupuesto de S/ " + budgetMatch[1] + ": " : "";
        responseText = budgetPrefix + SENIOR_DISH_SUGGESTIONS.economico.message;
        dishesToShow = SENIOR_DISH_SUGGESTIONS.economico.dishes;
      }

      aiMessageText.textContent = responseText;
      aiMessageText.hidden = state.outputMode === "voice";
      renderAiDishes(dishesToShow);
      speakText(responseText, false);
    }

    const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

    micBtn.addEventListener("click", function () {
      if (!SpeechRecognitionAPI) {
        voiceStatus.textContent = "Su navegador no permite dictado por micrófono. Toque uno de los botones de preguntas listas o escriba abajo.";
        return;
      }
      if (state.isListening) return;
      stopSpeech();

      const recognition = new SpeechRecognitionAPI();
      recognition.lang = "es-PE";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = function () {
        state.isListening = true;
        micBtn.setAttribute("aria-pressed", "true");
        micBtn.textContent = "Escuchando su voz...";
        voiceStatus.textContent = "Hable ahora con tranquilidad. Ejemplo: ¿Qué puedo cocinar con 20 soles?";
      };
      recognition.onresult = function (event) {
        const transcript = event.results[0][0].transcript;
        chatInput.value = transcript;
        voiceStatus.textContent = 'Escuché: "' + transcript + '". Buscando respuesta...';
        respondAsAmigoAi(transcript);
      };
      recognition.onerror = function () {
        voiceStatus.textContent = "No pude escucharle bien. Puede intentar de nuevo o tocar una pregunta lista.";
      };
      recognition.onend = function () {
        state.isListening = false;
        micBtn.setAttribute("aria-pressed", "false");
        micBtn.textContent = "Hablar por micrófono";
      };
      recognition.start();
    });

    function calculateSeniorTotal() {
      return Object.keys(state.cart).reduce(function (sum, id) {
        const p = getSeniorProduct(id);
        return sum + (p ? p.price * state.cart[id] : 0);
      }, 0);
    }

    function renderSummary() {
      const ids = Object.keys(state.cart);
      totalAmountEl.textContent = formatCurrency(calculateSeniorTotal());
      summaryList.innerHTML = "";

      if (ids.length === 0) {
        emptyListMsg.hidden = false;
        clearListBtn.disabled = true;
        return;
      }
      emptyListMsg.hidden = true;
      clearListBtn.disabled = false;

      ids.forEach(function (id) {
        const p = getSeniorProduct(id);
        const qty = state.cart[id];
        if (!p) return;
        const li = document.createElement("li");
        li.className = "am-summary-item";
        li.innerHTML =
          "<div><strong>" + qty + " × " + p.name + "</strong> (" + p.unit + ")<br><small>" + p.stall + " · Subtotal: " + formatCurrency(p.price * qty) + "</small></div>" +
          '<div class="am-btn-row">' +
            '<button type="button" class="btn btn-outline am-btn-large" data-am-sum="dec" data-id="' + id + '" aria-label="Quitar uno de ' + p.name + '">−</button>' +
            '<button type="button" class="btn btn-secondary am-btn-large" data-am-sum="inc" data-id="' + id + '" aria-label="Sumar uno de ' + p.name + '">+</button>' +
          "</div>";
        summaryList.appendChild(li);
      });
    }

    function confirmSeniorOrder() {
      confirmError.hidden = true;
      const ids = Object.keys(state.cart);
      if (ids.length === 0) {
        confirmError.textContent = "Su lista está vacía. Agregue al menos un alimento en la Sección 2 o desde el Asistente Amigo.";
        confirmError.hidden = false;
        speakText(confirmError.textContent, false);
        return;
      }

      const isOnline = state.purchaseMode === "online";
      const buyerName = buyerNameInput.value.trim() || "Cliente Mercado Cerca";
      const total = calculateSeniorTotal();
      const code = "MC-AM-" + String(Math.floor(1000 + Math.random() * 9000));
      const dateStr = new Date().toLocaleDateString("es-PE");

      if (isOnline && buyerNameInput.value.trim().length < 2) {
        confirmError.textContent = "Para compras por internet, escriba su nombre en el Paso 2 antes de confirmar.";
        confirmError.hidden = false;
        state.currentStep = 2;
        renderWizardStep(false);
        buyerNameInput.focus();
        speakText(confirmError.textContent, false);
        return;
      }

      receiptBadge.textContent = isOnline ? "PEDIDO POR INTERNET CONFIRMADO (SIMULACIÓN)" : "LISTA DE PUESTOS LISTA PARA LLEVAR AL MERCADO";
      receiptTitle.textContent = isOnline ? "¡Listo, " + buyerName + "! Su pedido N.° " + code + " quedó confirmado" : "Su lista ordenada por puestos (" + dateStr + ")";
      receiptMeta.textContent = isOnline
        ? "Entrega: " + deliveryChoiceSelect.value + " | Pago: " + paymentChoiceSelect.value + " | Teléfono: " + (buyerPhoneInput.value.trim() || "No indicado")
        : "Lleve esta lista impresa o en su celular para ubicar rápidamente cada puesto del mercado.";

      receiptItems.innerHTML = "";
      const itemsText = [];
      ids.forEach(function (id) {
        const p = getSeniorProduct(id);
        const qty = state.cart[id];
        if (!p) return;
        const line = p.stall + " — " + qty + " × " + p.name + " (" + formatCurrency(p.price * qty) + ")";
        itemsText.push(line);
        const li = document.createElement("li");
        li.className = "am-route-item";
        li.textContent = line;
        receiptItems.appendChild(li);
      });

      receiptTotal.textContent = formatCurrency(total);
      state.lastReceiptData = { code: code, dateStr: dateStr, title: receiptTitle.textContent, meta: receiptMeta.textContent, itemsText: itemsText, total: total };
      receiptBox.hidden = false;
      receiptBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      speakText(receiptTitle.textContent + ". El monto total estimado es " + formatCurrency(total) + ".", false);
    }

    modeOnlineBtn.addEventListener("click", function () {
      state.purchaseMode = "online"; state.currentStep = 1;
      modeOnlineBtn.classList.add("is-selected"); modeOnlineBtn.setAttribute("aria-pressed", "true");
      modeInpersonBtn.classList.remove("is-selected"); modeInpersonBtn.setAttribute("aria-pressed", "false");
      renderWizardStep(true);
    });

    modeInpersonBtn.addEventListener("click", function () {
      state.purchaseMode = "inperson"; state.currentStep = 1;
      modeInpersonBtn.classList.add("is-selected"); modeInpersonBtn.setAttribute("aria-pressed", "true");
      modeOnlineBtn.classList.remove("is-selected"); modeOnlineBtn.setAttribute("aria-pressed", "false");
      renderWizardStep(true);
    });

    simpleCatalog.addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-am-qty]");
      if (!btn) return;
      updateSeniorCart(btn.getAttribute("data-id"), btn.getAttribute("data-am-qty") === "inc" ? 1 : -1);
    });

    summaryList.addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-am-sum]");
      if (!btn) return;
      updateSeniorCart(btn.getAttribute("data-id"), btn.getAttribute("data-am-sum") === "inc" ? 1 : -1);
    });

    prevStepBtn.addEventListener("click", function () { if (state.currentStep > 1) { state.currentStep -= 1; renderWizardStep(true); } });
    nextStepBtn.addEventListener("click", function () { if (state.currentStep < 3) { state.currentStep += 1; renderWizardStep(true); } });
    repeatStepBtn.addEventListener("click", function () { renderWizardStep(true); speakText(stepHeading.textContent + ". " + stepInstruction.textContent, true); });
    readStepBtn.addEventListener("click", function () { speakText(stepHeading.textContent + ". " + stepInstruction.textContent, true); });
    speakLastBtn.addEventListener("click", function () { speakText(state.lastSpokenText, true); });

    pauseAudioBtn.addEventListener("click", function () {
      if (!hasSpeechSynthesis) return;
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        pauseAudioBtn.textContent = "Pausar audio";
      } else {
        window.speechSynthesis.pause();
        pauseAudioBtn.textContent = "Reanudar audio";
      }
    });

    stopAudioBtn.addEventListener("click", function () { stopSpeech(); voiceStatus.textContent = "Audio detenido."; });

    quickAskBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const question = btn.getAttribute("data-question") || btn.textContent;
        chatInput.value = question;
        respondAsAmigoAi(question);
      });
    });

    chatForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const q = chatInput.value.trim();
      if (!q) {
        voiceStatus.textContent = "Escriba una pregunta o toque uno de los botones de arriba.";
        chatInput.focus();
        return;
      }
      respondAsAmigoAi(q);
    });

    reaskBtn.addEventListener("click", function () {
      stopSpeech();
      chatInput.value = "";
      chatInput.focus();
      voiceStatus.textContent = "Puede escribir un nuevo presupuesto o tocar 'Hablar por micrófono'.";
    });

    aiDishesContainer.addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-am-add-dish]");
      if (!btn) return;
      const allDishes = SENIOR_DISH_SUGGESTIONS.economico.dishes.concat(SENIOR_DISH_SUGGESTIONS.verduras.dishes);
      const found = allDishes.find(function (d) { return d.id === btn.getAttribute("data-am-add-dish"); });
      if (!found) return;

      state.lastCartSnapshot = Object.assign({}, state.cart);
      found.items.forEach(function (prodId) { state.cart[prodId] = (state.cart[prodId] || 0) + 1; });
      aiUndoBtn.disabled = false;
      renderSeniorCatalog();
      renderStallRoute();
      renderSummary();
      const confirmMsg = "Listo. Agregué los ingredientes de " + found.title + " a su lista.";
      voiceStatus.textContent = confirmMsg;
      speakText(confirmMsg, false);
    });

    aiUndoBtn.addEventListener("click", function () {
      if (!state.lastCartSnapshot) return;
      state.cart = Object.assign({}, state.lastCartSnapshot);
      state.lastCartSnapshot = null;
      aiUndoBtn.disabled = true;
      renderSeniorCatalog();
      renderStallRoute();
      renderSummary();
      const msg = "Se deshizo el último cambio en su lista.";
      voiceStatus.textContent = msg;
      speakText(msg, false);
    });

    mainConfirmBtn.addEventListener("click", confirmSeniorOrder);

    printListBtn.addEventListener("click", function () {
      if (receiptBox.hidden) confirmSeniorOrder();
      if (!receiptBox.hidden) window.print();
    });

    clearListBtn.addEventListener("click", function () {
      state.lastCartSnapshot = Object.assign({}, state.cart);
      aiUndoBtn.disabled = false;
      state.cart = {};
      state.lastReceiptData = null;
      receiptBox.hidden = true;
      confirmError.hidden = true;
      renderSeniorCatalog();
      renderStallRoute();
      renderSummary();
      voiceStatus.textContent = "Lista borrada. Si fue un error, pulse 'Deshacer último cambio'.";
    });

    receiptPrintBtn.addEventListener("click", function () { window.print(); });

    receiptDownloadBtn.addEventListener("click", function () {
      if (!state.lastReceiptData) {
        confirmSeniorOrder();
        if (!state.lastReceiptData) return;
      }
      const r = state.lastReceiptData;
      const content = [
        "MERCADO CERCA - LISTA / COMPROBANTE DE COMPRA",
        r.title,
        "Fecha: " + r.dateStr + " | " + r.meta,
        "---------------------------------------------"
      ].concat(r.itemsText).concat(["---------------------------------------------", "TOTAL ESTIMADO: " + formatCurrency(r.total)]);

      const blob = new Blob([content.join("\n")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Lista_MercadoCerca_" + r.code + ".txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    renderSeniorCatalog();
    renderSummary();
    renderWizardStep(false);
    renderAiDishes(SENIOR_DISH_SUGGESTIONS.economico.dishes);
  });
})();
