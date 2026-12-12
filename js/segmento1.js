/* ==========================================================================
   Mercado Cerca - Lógica Segmento 1: Compradores Cotidianos (index.html)
   ========================================================================== */

(function () {
  "use strict";

  const { formatCurrency, normalizeText, getFormattedNow } = window.MercadoCercaUtils;

  const MARKET_PRODUCTS = [
    { id: "prod-palta", name: "Palta Fuerte", aliases: ["aguacate", "palta", "oro verde", "palta madura"], category: "Frutas", inSeason: true, price: 6.50, regularPrice: 8.00, unit: "kg", stall: "Puesto 14 · Frutas Doña Carmen" },
    { id: "prod-choclo", name: "Choclo Serrano Tierno", aliases: ["maíz", "maiz", "elote", "mazorca", "choclo"], category: "Verduras y Hortalizas", inSeason: true, price: 3.80, regularPrice: 4.80, unit: "pack 2 unid.", stall: "Puesto 28 · Verduras El Valle" },
    { id: "prod-aji", name: "Ají Amarillo Fresco", aliases: ["mirasol", "ají verde", "aji verde", "ají escabeche", "aji amarillo"], category: "Abarrotes y Condimentos", inSeason: true, price: 4.20, regularPrice: 5.50, unit: "500 g", stall: "Puesto 09 · Especias Don Lucho" },
    { id: "prod-papa-amarilla", name: "Papa Amarilla Tumbay", aliases: ["papa criolla", "papa chaucha", "papa amarilla", "papa harinosa"], category: "Tubérculos y Granos", inSeason: true, price: 4.50, regularPrice: 5.80, unit: "kg", stall: "Puesto 52 · Papas de la Sierra" },
    { id: "prod-tomate", name: "Tomate Italiano", aliases: ["jitomate", "tomate rojo", "tomate", "tomate para ensalada"], category: "Verduras y Hortalizas", inSeason: true, price: 3.20, regularPrice: 4.00, unit: "kg", stall: "Puesto 31 · Huerta Fresca" },
    { id: "prod-limon", name: "Limón Sutil Jugoso", aliases: ["lima", "limón verde", "limon verde", "limón ácido", "limon"], category: "Frutas", inSeason: true, price: 3.50, regularPrice: 4.60, unit: "kg", stall: "Puesto 19 · Cítricos del Norte" },
    { id: "prod-camote", name: "Camote Morado", aliases: ["batata", "boniato", "papa dulce", "camote"], category: "Tubérculos y Granos", inSeason: true, price: 2.80, regularPrice: 3.50, unit: "kg", stall: "Puesto 55 · Raíces y Tubérculos" },
    { id: "prod-bonito", name: "Filete de Bonito Fresco", aliases: ["pescado azul", "bonito", "pescado fresco", "pescado"], category: "Carnes y Pescados", inSeason: true, price: 11.00, regularPrice: 13.50, unit: "kg", stall: "Puesto 112 · Pescadería Puerto Azul" },
    { id: "prod-pollo", name: "Pechuga de Pollo de Granja", aliases: ["ave", "pollo", "filete de pollo", "pechuga"], category: "Carnes y Pescados", inSeason: false, price: 14.50, regularPrice: 14.50, unit: "kg", stall: "Puesto 98 · Avícola San Martín" },
    { id: "prod-cebolla", name: "Cebolla Roja Arequipeña", aliases: ["cebolla morada", "cebolla colorada", "cebolla"], category: "Verduras y Hortalizas", inSeason: false, price: 3.00, regularPrice: 3.00, unit: "kg", stall: "Puesto 28 · Verduras El Valle" },
    { id: "prod-queso", name: "Queso Fresco Pasteurizado", aliases: ["queso blanco", "queso de vaca", "quesillo", "queso"], category: "Abarrotes y Condimentos", inSeason: false, price: 9.50, regularPrice: 9.50, unit: "500 g", stall: "Puesto 74 · Lácteos La Campiña" },
    { id: "prod-mandarina", name: "Mandarina sin Pepa", aliases: ["clementina", "mandarina dulce", "mandarina"], category: "Frutas", inSeason: true, price: 4.00, regularPrice: 5.00, unit: "kg", stall: "Puesto 14 · Frutas Doña Carmen" }
  ];

  const AI_DISH_TEMPLATES = [
    {
      id: "dish-causa-bonito",
      title: "Causa Limeña con Bonito y Palta",
      preferences: ["criollo", "saludable"],
      items: [{ productId: "prod-papa-amarilla", baseQty: 1 }, { productId: "prod-palta", baseQty: 1 }, { productId: "prod-aji", baseQty: 1 }, { productId: "prod-limon", baseQty: 1 }, { productId: "prod-bonito", baseQty: 1 }],
      prepNote: "Combina 4 productos en temporada alta logrando proteína completa a bajo costo."
    },
    {
      id: "dish-saltado-criollo",
      title: "Saltado de Pollo con Papas Amarillas y Tomate",
      preferences: ["criollo"],
      items: [{ productId: "prod-pollo", baseQty: 1 }, { productId: "prod-papa-amarilla", baseQty: 1 }, { productId: "prod-tomate", baseQty: 1 }, { productId: "prod-cebolla", baseQty: 1 }, { productId: "prod-aji", baseQty: 1 }],
      prepNote: "Plato tradicional rendidor que aprovecha tomate, papa amarilla y ají amarillo frescos del día."
    },
    {
      id: "dish-ceviche-camote",
      title: "Ceviche Fresco de Bonito con Choclo y Camote",
      preferences: ["saludable", "criollo"],
      items: [{ productId: "prod-bonito", baseQty: 1 }, { productId: "prod-limon", baseQty: 1 }, { productId: "prod-choclo", baseQty: 1 }, { productId: "prod-camote", baseQty: 1 }, { productId: "prod-cebolla", baseQty: 1 }],
      prepNote: "Todos sus acompañamientos están en temporada con precio reducido."
    },
    {
      id: "dish-ensalada-palta-queso",
      title: "Ensalada Tibia de Choclo, Palta, Tomate y Queso Fresco",
      preferences: ["vegetariano", "saludable", "economico"],
      items: [{ productId: "prod-palta", baseQty: 1 }, { productId: "prod-choclo", baseQty: 1 }, { productId: "prod-tomate", baseQty: 1 }, { productId: "prod-queso", baseQty: 1 }, { productId: "prod-limon", baseQty: 1 }],
      prepNote: "Opción sin carnes rica en fibra y grasas saludables usando vegetales de cosecha reciente."
    },
    {
      id: "dish-guiso-andino",
      title: "Guiso Andino de Papa Amarilla, Choclo y Queso",
      preferences: ["economico", "vegetariano", "criollo"],
      items: [{ productId: "prod-papa-amarilla", baseQty: 1 }, { productId: "prod-choclo", baseQty: 1 }, { productId: "prod-queso", baseQty: 1 }, { productId: "prod-aji", baseQty: 1 }],
      prepNote: "Selección diseñada para maximizar rendimiento por porción cuidando el presupuesto familiar."
    },
    {
      id: "dish-camote-horno-pollo",
      title: "Pollo al Jugo con Camote Morado y Ensalada Fresca",
      preferences: ["economico", "saludable"],
      items: [{ productId: "prod-pollo", baseQty: 1 }, { productId: "prod-camote", baseQty: 1 }, { productId: "prod-tomate", baseQty: 1 }, { productId: "prod-mandarina", baseQty: 1 }],
      prepNote: "Incluye fruta de temporada (mandarina) y camote morado económico para un menú completo."
    }
  ];

  function getProductById(id) {
    return MARKET_PRODUCTS.find(function (p) { return p.id === id; });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const catalogGrid = document.getElementById("catalog-grid");
    if (!catalogGrid) return;

    const state = {
      cart: {},
      searchQuery: "",
      seasonFilter: "all",
      categoryFilter: "all",
      orderStep: 0,
      aiBudget: 30,
      aiPeople: 4,
      aiPreference: "criollo",
      dismissedDishIds: new Set(),
      lastAiAddedSnapshot: null,
      lastReceiptData: null
    };

    const searchInput = document.getElementById("search-input");
    const clearSearchBtn = document.getElementById("clear-search-btn");
    const seasonFilter = document.getElementById("season-filter");
    const categoryFilter = document.getElementById("category-filter");
    const searchFeedback = document.getElementById("search-feedback");
    const chipButtons = document.querySelectorAll(".chip-btn[data-query]");

    const cartCountBadge = document.getElementById("cart-count-badge");
    const cartEmptyState = document.getElementById("cart-empty-state");
    const cartItemsList = document.getElementById("cart-items-list");
    const seasonalItemsCount = document.getElementById("seasonal-items-count");
    const seasonalSavings = document.getElementById("seasonal-savings");
    const cartTotalEl = document.getElementById("cart-total");
    const checkoutTotalDisplay = document.getElementById("checkout-total-display");
    const clearCartBtn = document.getElementById("clear-cart-btn");

    const aiPlannerForm = document.getElementById("ai-planner-form");
    const aiBudgetInput = document.getElementById("ai-budget");
    const aiPeopleInput = document.getElementById("ai-people");
    const aiPreferenceSelect = document.getElementById("ai-preference");
    const aiContextSummary = document.getElementById("ai-context-summary");
    const aiSuggestionsList = document.getElementById("ai-suggestions-list");
    const aiActionFeedback = document.getElementById("ai-action-feedback");
    const aiUndoBtn = document.getElementById("ai-undo-btn");
    const aiRestoreBtn = document.getElementById("ai-restore-btn");
    const aiChatLog = document.getElementById("ai-chat-log");
    const aiChatForm = document.getElementById("ai-chat-form");
    const aiChatInput = document.getElementById("ai-chat-input");
    const aiHelpButtons = document.querySelectorAll(".ai-help-btn");

    const orderStepperItems = document.querySelectorAll("#order-stepper .step-item");
    const orderStatusLive = document.getElementById("order-status-live");
    const advanceStatusBtn = document.getElementById("advance-status-btn");

    const checkoutForm = document.getElementById("checkout-form");
    const customerNameInput = document.getElementById("customer-name");
    const deliveryModeSelect = document.getElementById("delivery-mode");
    const paymentMethodSelect = document.getElementById("payment-method");
    const checkoutError = document.getElementById("checkout-error");
    const receiptContainer = document.getElementById("receipt-container");
    const printReceiptBtn = document.getElementById("print-receipt-btn");
    const downloadReceiptBtn = document.getElementById("download-receipt-btn");
    const newOrderBtn = document.getElementById("new-order-btn");

    function getFilteredProducts() {
      const q = normalizeText(state.searchQuery);
      const matchedSynonyms = [];

      const results = MARKET_PRODUCTS.filter(function (product) {
        if (state.seasonFilter === "season" && !product.inSeason) return false;
        if (state.categoryFilter !== "all" && product.category !== state.categoryFilter) return false;
        if (!q) return true;

        const normName = normalizeText(product.name);
        const normCategory = normalizeText(product.category);
        const normStall = normalizeText(product.stall);
        const aliasMatch = product.aliases.find(function (alias) {
          return normalizeText(alias).includes(q);
        });

        if (normName.includes(q) || normCategory.includes(q) || normStall.includes(q)) return true;
        if (aliasMatch) {
          matchedSynonyms.push({ productName: product.name, alias: aliasMatch });
          return true;
        }
        return false;
      });

      return { results: results, matchedSynonyms: matchedSynonyms };
    }

    function renderCatalog() {
      const { results, matchedSynonyms } = getFilteredProducts();
      catalogGrid.innerHTML = "";

      if (results.length === 0) {
        catalogGrid.innerHTML =
          '<div class="empty-cart-box"><p><strong>No encontramos productos con ese filtro.</strong></p>' +
          '<p class="muted-text">Prueba con otro nombre local (ej. palta, choclo, camote) o selecciona "Todos los productos".</p></div>';
        searchFeedback.textContent = "0 productos encontrados. Ajusta tu búsqueda o filtros.";
        return;
      }

      if (matchedSynonyms.length > 0) {
        const examples = matchedSynonyms.slice(0, 2).map(function (m) {
          return '"' + m.alias + '" → ' + m.productName;
        }).join(" | ");
        searchFeedback.textContent = "Coincidencia por nombre local (" + examples + "). Mostrando " + results.length + " producto(s).";
      } else {
        searchFeedback.textContent = "Mostrando " + results.length + " producto(s) disponibles en puestos verificados.";
      }

      results.forEach(function (product) {
        const qty = state.cart[product.id] || 0;
        const card = document.createElement("article");
        card.className = "product-card" + (qty > 0 ? " is-selected" : "");
        const seasonBadge = product.inSeason
          ? '<span class="badge-season">De temporada</span>'
          : '<span class="badge-regular">Todo el año</span>';

        card.innerHTML =
          "<div>" +
            '<div class="product-tags">' + seasonBadge + '<span class="badge-category">' + product.category + "</span></div>" +
            '<h3 class="product-title">' + product.name + "</h3>" +
            '<p class="product-aliases">También pedido como: <em>' + product.aliases.slice(0, 3).join(", ") + "</em></p>" +
            '<p class="product-stall">' + product.stall + "</p>" +
          "</div>" +
          "<div>" +
            '<div class="product-price-row">' +
              '<span class="product-price">' + formatCurrency(product.price) + "</span>" +
              '<span class="product-unit">por ' + product.unit + "</span>" +
            "</div>" +
            '<div class="qty-controls" role="group" aria-label="Cantidad de ' + product.name + '">' +
              '<button type="button" class="qty-btn" data-action="decrease" data-id="' + product.id + '" aria-label="Quitar una unidad de ' + product.name + '"' + (qty === 0 ? " disabled" : "") + ">−</button>" +
              '<span class="qty-value" aria-live="polite">' + qty + "</span>" +
              '<button type="button" class="qty-btn qty-add" data-action="increase" data-id="' + product.id + '" aria-label="Agregar una unidad de ' + product.name + '">+</button>' +
            "</div>" +
          "</div>";
        catalogGrid.appendChild(card);
      });
    }

    function updateCartQuantity(productId, delta) {
      const next = Math.max(0, (state.cart[productId] || 0) + delta);
      if (next === 0) delete state.cart[productId];
      else state.cart[productId] = next;
      renderCatalog();
      renderCart();
    }

    function calculateCartTotals() {
      let totalItems = 0, totalAmount = 0, seasonalCount = 0, savings = 0;
      Object.keys(state.cart).forEach(function (id) {
        const qty = state.cart[id];
        const product = getProductById(id);
        if (!product || qty <= 0) return;
        totalItems += qty;
        totalAmount += product.price * qty;
        if (product.inSeason) {
          seasonalCount += qty;
          savings += Math.max(0, (product.regularPrice - product.price) * qty);
        }
      });
      return { totalItems: totalItems, totalAmount: totalAmount, seasonalCount: seasonalCount, savings: savings };
    }

    function renderCart() {
      const totals = calculateCartTotals();
      const productIds = Object.keys(state.cart);
      cartCountBadge.textContent = totals.totalItems === 1 ? "1 unidad" : totals.totalItems + " unidades";
      seasonalItemsCount.textContent = String(totals.seasonalCount);
      seasonalSavings.textContent = formatCurrency(totals.savings);
      cartTotalEl.textContent = formatCurrency(totals.totalAmount);
      checkoutTotalDisplay.textContent = formatCurrency(totals.totalAmount);
      cartItemsList.innerHTML = "";

      if (productIds.length === 0) {
        cartEmptyState.hidden = false;
        clearCartBtn.disabled = true;
        return;
      }

      cartEmptyState.hidden = true;
      clearCartBtn.disabled = false;

      productIds.forEach(function (id) {
        const qty = state.cart[id];
        const product = getProductById(id);
        if (!product) return;
        const li = document.createElement("li");
        li.className = "cart-item";
        li.innerHTML =
          '<div class="cart-item-info"><strong>' + product.name + "</strong><small>" + qty + " × " + formatCurrency(product.price) + " = " + formatCurrency(qty * product.price) + "</small></div>" +
          '<div class="cart-item-actions">' +
            '<button type="button" class="cart-mini-btn" data-cart-action="decrease" data-id="' + id + '" aria-label="Disminuir ' + product.name + '">−</button>' +
            '<button type="button" class="cart-mini-btn" data-cart-action="increase" data-id="' + id + '" aria-label="Aumentar ' + product.name + '">+</button>' +
          "</div>";
        cartItemsList.appendChild(li);
      });
    }

    function generateAiDishSuggestions() {
      const scaleFactor = Math.max(1, Math.ceil(state.aiPeople / 4));
      let candidates = AI_DISH_TEMPLATES.filter(function (d) { return !state.dismissedDishIds.has(d.id); });
      const preferred = candidates.filter(function (d) { return d.preferences.includes(state.aiPreference); });
      if (preferred.length >= 2) candidates = preferred;

      const computed = candidates.map(function (dish) {
        const scaledItems = dish.items.map(function (item) {
          const product = getProductById(item.productId);
          const qty = item.baseQty * scaleFactor;
          return { product: product, qty: qty, subtotal: product ? product.price * qty : 0 };
        });
        const estimatedTotal = scaledItems.reduce(function (sum, it) { return sum + it.subtotal; }, 0);
        return { dish: dish, scaledItems: scaledItems, estimatedTotal: estimatedTotal, withinBudget: estimatedTotal <= state.aiBudget };
      });

      computed.sort(function (a, b) {
        if (a.withinBudget !== b.withinBudget) return a.withinBudget ? -1 : 1;
        return a.estimatedTotal - b.estimatedTotal;
      });

      return computed.slice(0, 3);
    }

    function renderAiSuggestions() {
      const suggestions = generateAiDishSuggestions();
      aiContextSummary.textContent = "Para " + state.aiPeople + " persona(s) · Presupuesto máx. " + formatCurrency(state.aiBudget);
      aiRestoreBtn.hidden = state.dismissedDishIds.size === 0;
      aiSuggestionsList.innerHTML = "";

      if (suggestions.length === 0) {
        aiSuggestionsList.innerHTML = '<div class="empty-cart-box"><p><strong>Has descartado todas las sugerencias actuales.</strong></p><p class="muted-text">Puedes restaurarlas cuando quieras o ajustar tu presupuesto y preferencias.</p></div>';
        return;
      }

      suggestions.forEach(function (entry) {
        const { dish, scaledItems, estimatedTotal, withinBudget } = entry;
        const card = document.createElement("article");
        card.className = "ai-dish-card";
        const budgetBadge = withinBudget
          ? '<span class="badge-season">Dentro del presupuesto</span>'
          : '<span class="badge-regular">Supera por ' + formatCurrency(estimatedTotal - state.aiBudget) + "</span>";
        const ingredientsHtml = scaledItems.map(function (it) {
          return "<li>" + it.qty + " " + it.product.unit + " de <strong>" + it.product.name + "</strong> (" + formatCurrency(it.subtotal) + ")</li>";
        }).join("");
        const whyId = "why-" + dish.id;
        const costPerPerson = estimatedTotal / Math.max(1, state.aiPeople);

        card.innerHTML =
          '<div class="ai-dish-top">' +
            '<div class="product-tags"><span class="ai-tag">Sugerido por IA (Simulación)</span>' + budgetBadge + "</div>" +
            '<h3 class="ai-dish-title">' + dish.title + "</h3>" +
            '<div class="ai-dish-meta"><span>Costo estimado: ' + formatCurrency(estimatedTotal) + "</span><span>(" + formatCurrency(costPerPerson) + " / persona)</span></div>" +
            '<ul class="ai-ingredients-list">' + ingredientsHtml + "</ul>" +
            '<div id="' + whyId + '" class="ai-why-box" hidden><strong>¿Por qué se sugiere?</strong> ' + dish.prepNote + " Cálculo ajustado para " + state.aiPeople + " persona(s) frente a tu tope de " + formatCurrency(state.aiBudget) + ".</div>" +
          "</div>" +
          '<div class="ai-card-actions">' +
            '<button type="button" class="btn btn-accent btn-sm btn-block" data-ai-action="add" data-dish-id="' + dish.id + '">Agregar ingredientes al pedido</button>' +
            '<div class="ai-secondary-actions">' +
              '<button type="button" class="btn btn-outline btn-sm" data-ai-action="why" data-target="' + whyId + '" aria-expanded="false">Ver por qué se sugiere</button>' +
              '<button type="button" class="btn btn-outline btn-sm" data-ai-action="dismiss" data-dish-id="' + dish.id + '">Descartar sugerencia</button>' +
            "</div>" +
            '<button type="button" class="btn btn-outline btn-sm btn-block" data-ai-action="edit">Editar presupuesto/preferencias</button>' +
          "</div>";
        aiSuggestionsList.appendChild(card);
      });
    }

    function appendChatMessage(sender, text) {
      const div = document.createElement("div");
      div.className = sender === "user" ? "chat-msg chat-msg-user" : "chat-msg chat-msg-ai";
      div.innerHTML = sender === "ai" ? '<span class="ai-tag">Sugerido por IA (Simulación)</span><p>' + text + "</p>" : "<p>" + text + "</p>";
      aiChatLog.appendChild(div);
      aiChatLog.scrollTop = aiChatLog.scrollHeight;
    }

    function handleAiQuestion(rawText) {
      const text = normalizeText(rawText);
      if (!text) return;
      appendChatMessage("user", rawText);

      const budgetMatch = text.match(/(?:s\/|soles|presupuesto|con)\s*(\d+)/);
      const peopleMatch = text.match(/(\d+)\s*(?:personas|comensales|adultos|familiar)/);

      if (budgetMatch || peopleMatch) {
        if (budgetMatch) {
          state.aiBudget = Math.max(8, Number(budgetMatch[1]));
          aiBudgetInput.value = String(state.aiBudget);
        }
        if (peopleMatch) {
          state.aiPeople = Math.max(1, Math.min(15, Number(peopleMatch[1])));
          aiPeopleInput.value = String(state.aiPeople);
        }
        renderAiSuggestions();
        appendChatMessage("ai", "Actualicé el planificador a " + state.aiPeople + " persona(s) y presupuesto de " + formatCurrency(state.aiBudget) + ". Revisa las opciones a la derecha.");
        return;
      }

      if (text.includes("nombre") || text.includes("buscar") || text.includes("aguacate") || text.includes("choclo")) {
        appendChatMessage("ai", "En la Sección 1 puedes escribir cualquier nombre local (ej. aguacate, maíz, mirasol, papa criolla). El buscador lo relaciona automáticamente con el puesto.");
      } else if (text.includes("temporada") || text.includes("precio")) {
        appendChatMessage("ai", "Los productos 'De temporada' tienen mayor abastecimiento en los 180 puestos y cuestan entre 15% y 25% menos que su precio regular.");
      } else if (text.includes("pago") || text.includes("boleta") || text.includes("recojo")) {
        appendChatMessage("ai", "Cuando termines tu lista en la Sección 2, ve a la Sección 5, ingresa tu nombre y pulsa 'Confirmar pago y emitir boleta electrónica'.");
      } else {
        appendChatMessage("ai", "Puedo ajustar platos según tu presupuesto (" + formatCurrency(state.aiBudget) + ") o guiarte en búsqueda por sinónimos, estado del pedido y boleta.");
      }
    }

    const STEP_DESCRIPTIONS = [
      "Estado actual: Armando pedido. Agrega tus productos y confirma el pago para enviarlo a los puestos.",
      "Estado actual: Pedido recibido. Los comerciantes asignados ya visualizaron tu lista de compra.",
      "Estado actual: En preparación en puestos. Los comerciantes están pesando y empacando tus productos frescos.",
      "Estado actual: Listo para recojo / entrega. Tu pedido está completo y verificado con tu boleta."
    ];

    function renderOrderStatus() {
      orderStepperItems.forEach(function (item, index) {
        item.classList.remove("is-active", "is-completed");
        item.removeAttribute("aria-current");
        if (index < state.orderStep) item.classList.add("is-completed");
        else if (index === state.orderStep) {
          item.classList.add("is-active");
          item.setAttribute("aria-current", "step");
        }
      });
      orderStatusLive.innerHTML = "<strong>" + STEP_DESCRIPTIONS[state.orderStep] + "</strong>";
      advanceStatusBtn.disabled = state.orderStep === 0 || state.orderStep >= 3;
    }

    function generateReceipt(customerName, deliveryMode, paymentMethod) {
      const totals = calculateCartTotals();
      const orderCode = "MC-" + String(Math.floor(1000 + Math.random() * 9000));
      const formattedDate = getFormattedNow();
      const items = Object.keys(state.cart).map(function (id) {
        const product = getProductById(id);
        const qty = state.cart[id];
        return { name: product.name, stall: product.stall, qty: qty, unit: product.unit, price: product.price, subtotal: product.price * qty };
      });

      state.lastReceiptData = { orderCode: orderCode, formattedDate: formattedDate, customerName: customerName, deliveryMode: deliveryMode, paymentMethod: paymentMethod, items: items, totalAmount: totals.totalAmount };

      document.getElementById("receipt-order-id").textContent = orderCode;
      document.getElementById("receipt-date").textContent = formattedDate;
      document.getElementById("receipt-customer").textContent = customerName;
      document.getElementById("receipt-delivery").textContent = deliveryMode;
      document.getElementById("receipt-payment").textContent = paymentMethod;
      document.getElementById("receipt-total").textContent = formatCurrency(totals.totalAmount);

      const tbody = document.getElementById("receipt-items-body");
      tbody.innerHTML = "";
      items.forEach(function (it) {
        const tr = document.createElement("tr");
        tr.innerHTML = "<td>" + it.name + "</td><td>" + it.stall + "</td><td>" + it.qty + " (" + it.unit + ")</td><td>" + formatCurrency(it.price) + "</td><td><strong>" + formatCurrency(it.subtotal) + "</strong></td>";
        tbody.appendChild(tr);
      });

      receiptContainer.hidden = false;
      state.orderStep = 1;
      renderOrderStatus();
      receiptContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    searchInput.addEventListener("input", function (e) { state.searchQuery = e.target.value; renderCatalog(); });
    clearSearchBtn.addEventListener("click", function () {
      state.searchQuery = ""; state.seasonFilter = "all"; state.categoryFilter = "all";
      searchInput.value = ""; seasonFilter.value = "all"; categoryFilter.value = "all";
      renderCatalog(); searchInput.focus();
    });
    seasonFilter.addEventListener("change", function (e) { state.seasonFilter = e.target.value; renderCatalog(); });
    categoryFilter.addEventListener("change", function (e) { state.categoryFilter = e.target.value; renderCatalog(); });

    chipButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const q = btn.getAttribute("data-query") || "";
        state.searchQuery = q; searchInput.value = q; renderCatalog(); searchInput.focus();
      });
    });

    catalogGrid.addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      updateCartQuantity(btn.getAttribute("data-id"), btn.getAttribute("data-action") === "increase" ? 1 : -1);
    });

    cartItemsList.addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-cart-action]");
      if (!btn) return;
      updateCartQuantity(btn.getAttribute("data-id"), btn.getAttribute("data-cart-action") === "increase" ? 1 : -1);
    });

    clearCartBtn.addEventListener("click", function () { state.cart = {}; renderCatalog(); renderCart(); });

    aiPlannerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      state.aiBudget = Math.max(8, Number(aiBudgetInput.value) || 30);
      state.aiPeople = Math.max(1, Math.min(15, Number(aiPeopleInput.value) || 4));
      state.aiPreference = aiPreferenceSelect.value;
      renderAiSuggestions();
      aiActionFeedback.hidden = false;
      aiActionFeedback.textContent = "Sugerencias actualizadas según tu presupuesto y preferencias.";
    });

    aiSuggestionsList.addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-ai-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-ai-action");
      const dishId = btn.getAttribute("data-dish-id");

      if (action === "add") {
        const target = generateAiDishSuggestions().find(function (s) { return s.dish.id === dishId; });
        if (!target) return;
        state.lastAiAddedSnapshot = Object.assign({}, state.cart);
        target.scaledItems.forEach(function (it) {
          state.cart[it.product.id] = (state.cart[it.product.id] || 0) + it.qty;
        });
        aiUndoBtn.disabled = false;
        aiActionFeedback.hidden = false;
        aiActionFeedback.textContent = 'Se agregaron los ingredientes de "' + target.dish.title + '" a tu pedido.';
        renderCatalog();
        renderCart();
      } else if (action === "dismiss") {
        state.dismissedDishIds.add(dishId);
        renderAiSuggestions();
        aiActionFeedback.hidden = false;
        aiActionFeedback.textContent = "Sugerencia descartada.";
      } else if (action === "why") {
        const box = document.getElementById(btn.getAttribute("data-target"));
        if (box) {
          const isHidden = box.hidden;
          box.hidden = !isHidden;
          btn.setAttribute("aria-expanded", String(isHidden));
        }
      } else if (action === "edit") {
        aiBudgetInput.focus();
        aiBudgetInput.select();
      }
    });

    aiUndoBtn.addEventListener("click", function () {
      if (!state.lastAiAddedSnapshot) return;
      state.cart = Object.assign({}, state.lastAiAddedSnapshot);
      state.lastAiAddedSnapshot = null;
      aiUndoBtn.disabled = true;
      aiActionFeedback.hidden = false;
      aiActionFeedback.textContent = "Se deshizo el último agregado de ingredientes sugeridos por IA.";
      renderCatalog();
      renderCart();
    });

    aiRestoreBtn.addEventListener("click", function () {
      state.dismissedDishIds.clear();
      renderAiSuggestions();
      aiActionFeedback.hidden = false;
      aiActionFeedback.textContent = "Se restauraron todas las sugerencias descartadas.";
    });

    aiHelpButtons.forEach(function (btn) {
      btn.addEventListener("click", function () { handleAiQuestion(btn.textContent); });
    });

    aiChatForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const query = aiChatInput.value.trim();
      if (!query) return;
      aiChatInput.value = "";
      handleAiQuestion(query);
    });

    advanceStatusBtn.addEventListener("click", function () {
      if (state.orderStep > 0 && state.orderStep < 3) {
        state.orderStep += 1;
        renderOrderStatus();
      }
    });

    checkoutForm.addEventListener("submit", function (e) {
      e.preventDefault();
      checkoutError.hidden = true;
      const totals = calculateCartTotals();
      const customerName = customerNameInput.value.trim();

      if (totals.totalItems === 0) {
        checkoutError.textContent = "Tu pedido está vacío. Agrega al menos un producto antes de confirmar el pago.";
        checkoutError.hidden = false;
        return;
      }
      if (customerName.length < 3) {
        checkoutError.textContent = "Por favor, ingresa tu nombre completo para emitir la boleta electrónica.";
        checkoutError.hidden = false;
        customerNameInput.focus();
        return;
      }
      generateReceipt(customerName, deliveryModeSelect.value, paymentMethodSelect.value);
    });

    printReceiptBtn.addEventListener("click", function () { window.print(); });

    downloadReceiptBtn.addEventListener("click", function () {
      if (!state.lastReceiptData) return;
      const r = state.lastReceiptData;
      const lines = [
        "MERCADO CERCA - BOLETA ELECTRÓNICA",
        "Orden: " + r.orderCode + " | Fecha: " + r.formattedDate,
        "Cliente: " + r.customerName,
        "Entrega: " + r.deliveryMode + " | Pago: " + r.paymentMethod,
        "------------------------------------------"
      ].concat(r.items.map(function (it) {
        return "- " + it.name + " [" + it.stall + "] x" + it.qty + " " + it.unit + " = " + formatCurrency(it.subtotal);
      })).concat(["------------------------------------------", "TOTAL PAGADO: " + formatCurrency(r.totalAmount)]);

      const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Boleta_" + r.orderCode + ".txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    newOrderBtn.addEventListener("click", function () {
      state.cart = {};
      state.orderStep = 0;
      state.lastReceiptData = null;
      receiptContainer.hidden = true;
      checkoutForm.reset();
      renderCatalog();
      renderCart();
      renderOrderStatus();
      searchInput.focus();
    });

    renderCatalog();
    renderCart();
    renderAiSuggestions();
    renderOrderStatus();
  });
})();
