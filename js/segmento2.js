/* ==========================================================================
   Mercado Cerca - Lógica Segmento 2: Emprendedores (segmento2.html)
   ========================================================================== */

(function () {
  "use strict";

  const { formatCurrency, getFormattedNow } = window.MercadoCercaUtils;

  const WHOLESALE_PRODUCTS = [
    { id: "emp-papa-saco", name: "Papa Amarilla Tumbay (Saco)", unit: "saco 25 kg", price: 92.00, stock: 14, stockStatus: "ok", baseQty: 1, stall: "Puesto 52 · Papas de la Sierra" },
    { id: "emp-pollo-caja", name: "Pollo Entero Evicerado (Caja)", unit: "caja 10 kg", price: 118.00, stock: 10, stockStatus: "ok", baseQty: 1, stall: "Puesto 98 · Avícola San Martín" },
    { id: "emp-cebolla-malla", name: "Cebolla Roja Arequipeña (Malla)", unit: "malla 15 kg", price: 38.00, stock: 18, stockStatus: "ok", baseQty: 1, stall: "Puesto 28 · Verduras El Valle" },
    { id: "emp-limon-malla", name: "Limón Sutil Jugoso (Malla)", unit: "malla 10 kg", price: 34.00, stock: 3, stockStatus: "low", baseQty: 1, stall: "Puesto 19 · Cítricos del Norte" },
    { id: "emp-arroz-saco", name: "Arroz Superior Extra (Saco)", unit: "saco 25 kg", price: 96.00, stock: 12, stockStatus: "ok", baseQty: 1, stall: "Puesto 05 · Granos Don Mateo" },
    { id: "emp-aceite-bidon", name: "Aceite Vegetal Gastronómico", unit: "bidón 5 L", price: 42.00, stock: 2, stockStatus: "low", baseQty: 1, stall: "Puesto 05 · Granos Don Mateo" },
    { id: "emp-pescado-caja", name: "Filete de Bonito Fresco (Caja)", unit: "caja 8 kg", price: 84.00, stock: 5, stockStatus: "ok", baseQty: 0, stall: "Puesto 112 · Pescadería Puerto Azul" },
    { id: "emp-lomo-fino", name: "Carne de Res para Saltado", unit: "paquete 5 kg", price: 135.00, stock: 0, stockStatus: "out", baseQty: 0, stall: "Puesto 104 · Carnes El Ganadero" }
  ];

  const BUSINESS_DISHES = [
    { id: "menu-ejecutivo", name: "Menú ejecutivo del día", salePrice: 15.00, description: "Entrada + segundo con pollo, arroz y papa amarilla.", ingredients: [{ productId: "emp-pollo-caja", perPortion: 0.04 }, { productId: "emp-arroz-saco", perPortion: 0.015 }, { productId: "emp-papa-saco", perPortion: 0.02 }, { productId: "emp-aceite-bidon", perPortion: 0.01 }] },
    { id: "ceviche-dia", name: "Ceviche del día", salePrice: 24.00, description: "Bonito fresco del día, limón sutil y cebolla roja.", ingredients: [{ productId: "emp-pescado-caja", perPortion: 0.04 }, { productId: "emp-limon-malla", perPortion: 0.025 }, { productId: "emp-cebolla-malla", perPortion: 0.015 }] },
    { id: "lomo-saltado", name: "Lomo saltado clásico", salePrice: 28.00, description: "Res salteada con cebolla roja, papa amarilla y arroz.", ingredients: [{ productId: "emp-lomo-fino", perPortion: 0.04 }, { productId: "emp-papa-saco", perPortion: 0.02 }, { productId: "emp-cebolla-malla", perPortion: 0.015 }, { productId: "emp-arroz-saco", perPortion: 0.01 }] },
    { id: "arroz-con-pollo", name: "Arroz con pollo criollo", salePrice: 18.00, description: "Pollo entero, arroz superior, cebolla y aceite vegetal.", ingredients: [{ productId: "emp-pollo-caja", perPortion: 0.045 }, { productId: "emp-arroz-saco", perPortion: 0.02 }, { productId: "emp-cebolla-malla", perPortion: 0.015 }, { productId: "emp-aceite-bidon", perPortion: 0.012 }] }
  ];

  const AI_PURCHASE_STRATEGIES = [
    {
      id: "opt-conservadora",
      title: "Compra Conservadora (Anti-merma)",
      items: [{ productId: "emp-papa-saco", qty: 1 }, { productId: "emp-pollo-caja", qty: 1 }, { productId: "emp-arroz-saco", qty: 1 }, { productId: "emp-cebolla-malla", qty: 1 }],
      mermaFactor: { baja: 0.05, normal: 0.02, alta: 0.01 },
      salesFactor: { baja: 0.90, normal: 0.98, alta: 1.00 },
      note: "Prioriza insumos no perecibles o de alta rotación para minimizar pérdidas si bajan los clientes."
    },
    {
      id: "opt-equilibrada",
      title: "Compra Equilibrada de Temporada",
      items: [{ productId: "emp-papa-saco", qty: 1 }, { productId: "emp-pollo-caja", qty: 2 }, { productId: "emp-arroz-saco", qty: 1 }, { productId: "emp-cebolla-malla", qty: 1 }, { productId: "emp-aceite-bidon", qty: 1 }],
      mermaFactor: { baja: 0.14, normal: 0.05, alta: 0.02 },
      salesFactor: { baja: 0.75, normal: 0.94, alta: 1.00 },
      note: "Balancea volumen de pollo y acompañamientos clave para sostener el menú diario y la carta."
    },
    {
      id: "opt-marina-fresca",
      title: "Lote Marino de Alta Rentabilidad",
      items: [{ productId: "emp-pescado-caja", qty: 2 }, { productId: "emp-limon-malla", qty: 2 }, { productId: "emp-cebolla-malla", qty: 1 }, { productId: "emp-papa-saco", qty: 1 }],
      mermaFactor: { baja: 0.22, normal: 0.07, alta: 0.03 },
      salesFactor: { baja: 0.68, normal: 0.92, alta: 1.00 },
      note: "Alto margen en ceviche del día, pero sensible a merma si la demanda es baja por ser pescado fresco."
    }
  ];

  function getWholesaleProduct(id) {
    return WHOLESALE_PRODUCTS.find(function (p) { return p.id === id; });
  }

  document.addEventListener("DOMContentLoaded", function () {
    const preselectedGrid = document.getElementById("emp-preselected-grid");
    if (!preselectedGrid) return;

    const state = {
      cart: {},
      stockFilter: "all",
      dishPortions: { "menu-ejecutivo": 25, "ceviche-dia": 15, "lomo-saltado": 0, "arroz-con-pollo": 0 },
      aiBudget: 450,
      aiMargin: 40,
      aiBusiness: "menu",
      aiScenario: "normal",
      dismissedStrategyIds: new Set(),
      lastAiCartSnapshot: null,
      lastReceipt: null
    };

    const stockFilterSelect = document.getElementById("emp-stock-filter");
    const loadBaseBtn = document.getElementById("emp-load-base-btn");
    const stockAlertBar = document.getElementById("emp-stock-alert");
    const dishesListEl = document.getElementById("emp-dishes-list");
    const totalPortionsEl = document.getElementById("emp-total-portions");
    const unitDishCostEl = document.getElementById("emp-unit-dish-cost");
    const batchCostEl = document.getElementById("emp-batch-cost");
    const dishStockStatusEl = document.getElementById("emp-dish-stock-status");
    const requiredIngredientsBody = document.getElementById("emp-required-ingredients-body");
    const addMissingBtn = document.getElementById("emp-add-missing-btn");
    const resetDishesBtn = document.getElementById("emp-reset-dishes-btn");

    const cartBadgeEl = document.getElementById("emp-cart-badge");
    const cartFeedbackEl = document.getElementById("emp-cart-feedback");
    const cartEmptyEl = document.getElementById("emp-cart-empty");
    const cartTableWrap = document.getElementById("emp-cart-table-wrap");
    const cartTableBody = document.getElementById("emp-cart-table-body");
    const stallBreakdownList = document.getElementById("emp-stall-breakdown");
    const stallsCountEl = document.getElementById("emp-stalls-count");
    const orderTotalEl = document.getElementById("emp-order-total");
    const checkoutTotalEl = document.getElementById("emp-checkout-total");
    const clearCartBtn = document.getElementById("emp-clear-cart-btn");

    const aiForm = document.getElementById("emp-ai-form");
    const aiBudgetInput = document.getElementById("emp-ai-budget");
    const aiMarginInput = document.getElementById("emp-ai-margin");
    const aiBusinessSelect = document.getElementById("emp-ai-business");
    const aiScenarioSelect = document.getElementById("emp-ai-scenario");
    const aiContextEl = document.getElementById("emp-ai-context");
    const aiFeedbackEl = document.getElementById("emp-ai-feedback");
    const aiSuggestionsEl = document.getElementById("emp-ai-suggestions");
    const aiUndoBtn = document.getElementById("emp-ai-undo-btn");
    const aiRestoreBtn = document.getElementById("emp-ai-restore-btn");
    const aiChatLog = document.getElementById("emp-ai-chat-log");
    const aiChatForm = document.getElementById("emp-ai-chat-form");
    const aiChatInput = document.getElementById("emp-ai-chat-input");
    const aiQuickBtns = document.querySelectorAll(".emp-ai-quick-btn");

    const checkoutForm = document.getElementById("emp-checkout-form");
    const businessNameInput = document.getElementById("emp-business-name");
    const rucInput = document.getElementById("emp-ruc");
    const ownerEmailInput = document.getElementById("emp-owner-email");
    const sendCopyCheckbox = document.getElementById("emp-send-copy");
    const deliveryModeSelect = document.getElementById("emp-delivery-mode");
    const paymentMethodSelect = document.getElementById("emp-payment-method");
    const checkoutErrorEl = document.getElementById("emp-checkout-error");
    const receiptContainer = document.getElementById("emp-receipt-container");
    const ownerCopyBanner = document.getElementById("emp-owner-copy-banner");
    const printReceiptBtn = document.getElementById("emp-print-receipt-btn");
    const downloadReceiptBtn = document.getElementById("emp-download-receipt-btn");
    const newOrderBtn = document.getElementById("emp-new-order-btn");

    function getStockBadgeHtml(product) {
      if (product.stock === 0 || product.stockStatus === "out") return '<span class="badge-stock-out">Agotado (0 disp.)</span>';
      if (product.stockStatus === "low") return '<span class="badge-stock-low">Stock limitado (' + product.stock + " disp.)</span>";
      return '<span class="badge-stock-ok">En stock (' + product.stock + " disp.)</span>";
    }

    function setProductQty(productId, nextQty) {
      const product = getWholesaleProduct(productId);
      if (!product) return;
      if (product.stock === 0) {
        cartFeedbackEl.hidden = false;
        cartFeedbackEl.textContent = "No es posible agregar " + product.name + " porque se encuentra agotado.";
        return;
      }

      let clamped = Math.max(0, nextQty);
      if (clamped > product.stock) {
        clamped = product.stock;
        cartFeedbackEl.hidden = false;
        cartFeedbackEl.textContent = "Límite alcanzado: solo hay " + product.stock + " unidad(es) disponibles de " + product.name + ".";
      } else {
        cartFeedbackEl.hidden = true;
      }

      if (clamped === 0) delete state.cart[productId];
      else state.cart[productId] = clamped;

      renderPreselectedCatalog();
      renderDishCostAnalysis();
      renderWholesaleCart();
    }

    function renderPreselectedCatalog() {
      const filtered = WHOLESALE_PRODUCTS.filter(function (p) {
        if (state.stockFilter === "available") return p.stock > 0;
        if (state.stockFilter === "low") return p.stockStatus === "low";
        if (state.stockFilter === "out") return p.stock === 0;
        return true;
      });

      preselectedGrid.innerHTML = "";
      stockAlertBar.textContent = "Mostrando " + filtered.length + " insumo(s). Stock limitado en Limón Sutil y Aceite Vegetal; Carne de Res agotada hoy.";

      filtered.forEach(function (product) {
        const qty = state.cart[product.id] || 0;
        const isOut = product.stock === 0;
        const atMax = qty >= product.stock;
        const card = document.createElement("article");
        card.className = "product-card" + (qty > 0 ? " is-selected" : "") + (isOut ? " is-out-of-stock" : "");

        card.innerHTML =
          "<div>" +
            '<div class="product-tags">' + getStockBadgeHtml(product) + (product.baseQty > 0 ? '<span class="badge-regular">Preseleccionado</span>' : '<span class="badge-category">Opcional carta</span>') + "</div>" +
            '<h3 class="product-title">' + product.name + "</h3>" +
            '<p class="product-stall">' + product.stall + "</p>" +
            '<p class="emp-base-note">' + (product.baseQty > 0 ? "Pedido habitual: " + product.baseQty + " " + product.unit : "Disponible por volumen mayorista") + "</p>" +
          "</div>" +
          "<div>" +
            '<div class="product-price-row"><span class="product-price">' + formatCurrency(product.price) + '</span><span class="product-unit">por ' + product.unit + "</span></div>" +
            '<div class="qty-controls" role="group" aria-label="Cantidad mayorista de ' + product.name + '">' +
              '<button type="button" class="qty-btn" data-emp-action="dec" data-id="' + product.id + '" aria-label="Quitar ' + product.name + '"' + (qty === 0 ? " disabled" : "") + ">−</button>" +
              '<span class="qty-value" aria-live="polite">' + qty + "</span>" +
              '<button type="button" class="qty-btn qty-add" data-emp-action="inc" data-id="' + product.id + '" aria-label="Agregar ' + product.name + '"' + (isOut || atMax ? " disabled" : "") + ">+</button>" +
            "</div>" +
          "</div>";
        preselectedGrid.appendChild(card);
      });
    }

    function renderDishesSelector() {
      dishesListEl.innerHTML = "";
      BUSINESS_DISHES.forEach(function (dish) {
        const portions = state.dishPortions[dish.id] || 0;
        const card = document.createElement("div");
        card.className = "emp-dish-card" + (portions > 0 ? " has-portions" : "");
        const inputId = "portions-" + dish.id;
        card.innerHTML =
          '<div class="emp-dish-info"><h4>' + dish.name + "</h4><p>" + dish.description + " · Venta ref.: <strong>" + formatCurrency(dish.salePrice) + "</strong></p></div>" +
          '<div class="emp-dish-input-wrap"><label for="' + inputId + '">Porciones hoy</label><input type="number" id="' + inputId + '" data-dish-input="' + dish.id + '" min="0" max="300" step="5" value="' + portions + '"></div>';
        dishesListEl.appendChild(card);
      });
    }

    function computeRequiredIngredients() {
      const neededExact = {};
      let totalPortions = 0;
      BUSINESS_DISHES.forEach(function (dish) {
        const count = Number(state.dishPortions[dish.id]) || 0;
        if (count <= 0) return;
        totalPortions += count;
        dish.ingredients.forEach(function (ing) {
          neededExact[ing.productId] = (neededExact[ing.productId] || 0) + ing.perPortion * count;
        });
      });

      const list = Object.keys(neededExact).map(function (productId) {
        const product = getWholesaleProduct(productId);
        const exactUnits = neededExact[productId];
        const neededPacks = Math.ceil(exactUnits);
        const inCart = state.cart[productId] || 0;
        return {
          product: product,
          neededPacks: neededPacks,
          inCart: inCart,
          missing: Math.max(0, neededPacks - inCart),
          hasStock: product.stock >= neededPacks,
          batchCostShare: exactUnits * product.price
        };
      });

      const totalBatchCost = list.reduce(function (acc, r) { return acc + r.batchCostShare; }, 0);
      return { totalPortions: totalPortions, list: list, totalBatchCost: totalBatchCost };
    }

    function renderDishCostAnalysis() {
      const analysis = computeRequiredIngredients();
      totalPortionsEl.textContent = String(analysis.totalPortions);
      batchCostEl.textContent = formatCurrency(analysis.totalBatchCost);
      unitDishCostEl.textContent = formatCurrency(analysis.totalPortions > 0 ? analysis.totalBatchCost / analysis.totalPortions : 0);
      requiredIngredientsBody.innerHTML = "";

      if (analysis.totalPortions === 0) {
        requiredIngredientsBody.innerHTML = '<tr><td colspan="4" class="muted-text">Indica porciones en los platos para calcular insumos y costos.</td></tr>';
        dishStockStatusEl.textContent = "Selecciona al menos un plato para evaluar la disponibilidad de stock.";
        addMissingBtn.disabled = true;
        return;
      }

      let hasShortage = false;
      let totalMissingAddable = 0;

      analysis.list.forEach(function (row) {
        if (!row.hasStock) hasShortage = true;
        if (row.missing > 0 && row.product.stock > row.inCart) totalMissingAddable += 1;
        const stockText = row.product.stock === 0
          ? '<span class="badge-stock-out">Agotado</span>'
          : row.hasStock
            ? '<span class="badge-stock-ok">Suficiente (' + row.product.stock + ")</span>"
            : '<span class="badge-stock-low">Insuficiente (' + row.product.stock + " disp.)</span>";

        const tr = document.createElement("tr");
        tr.innerHTML = "<td><strong>" + row.product.name + "</strong></td><td>" + row.neededPacks + " (" + row.product.unit + ")</td><td>" + row.inCart + "</td><td>" + stockText + "</td>";
        requiredIngredientsBody.appendChild(tr);
      });

      dishStockStatusEl.textContent = hasShortage
        ? "Alerta de stock: uno o más insumos están agotados o no alcanzan para todo el lote."
        : totalMissingAddable > 0
          ? "Stock disponible en el mercado para tu lote. Puedes agregar los insumos faltantes en un clic."
          : "Tu pedido mayorista ya cubre todos los insumos necesarios para esta combinación.";
      addMissingBtn.disabled = totalMissingAddable === 0;
    }

    function calculateWholesaleTotals() {
      let totalUnits = 0, totalAmount = 0;
      const byStall = {};
      Object.keys(state.cart).forEach(function (id) {
        const qty = state.cart[id];
        const product = getWholesaleProduct(id);
        if (!product || qty <= 0) return;
        const subtotal = product.price * qty;
        totalUnits += qty;
        totalAmount += subtotal;
        byStall[product.stall] = (byStall[product.stall] || 0) + subtotal;
      });
      return { totalUnits: totalUnits, totalAmount: totalAmount, byStall: byStall };
    }

    function renderWholesaleCart() {
      const totals = calculateWholesaleTotals();
      const ids = Object.keys(state.cart);
      cartBadgeEl.textContent = totals.totalUnits + " bultos / unid.";
      orderTotalEl.textContent = formatCurrency(totals.totalAmount);
      checkoutTotalEl.textContent = formatCurrency(totals.totalAmount);

      const stallNames = Object.keys(totals.byStall);
      stallsCountEl.textContent = String(stallNames.length);
      stallBreakdownList.innerHTML = "";

      if (ids.length === 0) {
        cartEmptyEl.hidden = false;
        cartTableWrap.hidden = true;
        clearCartBtn.disabled = true;
        stallBreakdownList.innerHTML = '<li class="muted-text">Aún no hay puestos asignados.</li>';
        return;
      }

      cartEmptyEl.hidden = true;
      cartTableWrap.hidden = false;
      clearCartBtn.disabled = false;

      stallNames.forEach(function (stall) {
        const li = document.createElement("li");
        li.className = "emp-stall-item";
        li.innerHTML = "<span>" + stall + "</span><strong>" + formatCurrency(totals.byStall[stall]) + "</strong>";
        stallBreakdownList.appendChild(li);
      });

      cartTableBody.innerHTML = "";
      ids.forEach(function (id) {
        const qty = state.cart[id];
        const p = getWholesaleProduct(id);
        if (!p) return;
        const tr = document.createElement("tr");
        tr.innerHTML =
          "<td><strong>" + p.name + '</strong><br><small class="muted-text">' + p.unit + "</small></td>" +
          "<td>" + p.stall + "</td>" +
          '<td><div class="emp-inline-qty"><button type="button" class="cart-mini-btn" data-emp-cart="dec" data-id="' + id + '" aria-label="Disminuir ' + p.name + '">−</button><strong>' + qty + " / " + p.stock + '</strong><button type="button" class="cart-mini-btn" data-emp-cart="inc" data-id="' + id + '" aria-label="Aumentar ' + p.name + '"' + (qty >= p.stock ? " disabled" : "") + ">+</button></div></td>" +
          "<td>" + formatCurrency(p.price) + "</td>" +
          "<td><strong>" + formatCurrency(p.price * qty) + "</strong></td>";
        cartTableBody.appendChild(tr);
      });
    }

    const SCENARIO_LABELS = { baja: "Demanda baja", normal: "Demanda normal", alta: "Demanda alta" };

    function computeStrategies() {
      const candidates = AI_PURCHASE_STRATEGIES.filter(function (s) { return !state.dismissedStrategyIds.has(s.id); });
      const marginMultiplier = 1 + state.aiMargin / 100;

      return candidates.map(function (strategy) {
        const itemsDetail = strategy.items.map(function (it) {
          const product = getWholesaleProduct(it.productId);
          const safeQty = Math.min(it.qty, product ? product.stock : 0);
          return { product: product, qty: safeQty, subtotal: product ? product.price * safeQty : 0 };
        });

        const investment = itemsDetail.reduce(function (sum, it) { return sum + it.subtotal; }, 0);
        const salesRate = strategy.salesFactor[state.aiScenario];
        const mermaRate = strategy.mermaFactor[state.aiScenario];
        const projectedRevenue = investment * marginMultiplier * salesRate;
        const lossRisk = investment * mermaRate;
        const expectedProfit = projectedRevenue - investment - lossRisk;

        return {
          strategy: strategy,
          itemsDetail: itemsDetail,
          investment: investment,
          projectedRevenue: projectedRevenue,
          expectedProfit: expectedProfit,
          lossRisk: lossRisk,
          mermaPercent: Math.round(mermaRate * 100),
          withinBudget: investment <= state.aiBudget
        };
      });
    }

    function renderAiStrategies() {
      const results = computeStrategies();
      aiContextEl.textContent = "Escenario: " + SCENARIO_LABELS[state.aiScenario] + " · Presupuesto " + formatCurrency(state.aiBudget) + " · Margen " + state.aiMargin + "%";
      aiRestoreBtn.hidden = state.dismissedStrategyIds.size === 0;
      aiSuggestionsEl.innerHTML = "";

      if (results.length === 0) {
        aiSuggestionsEl.innerHTML = '<div class="empty-cart-box"><p><strong>Descartaste todas las opciones simuladas.</strong></p><p class="muted-text">Puedes restaurarlas o modificar tu escenario.</p></div>';
        return;
      }

      results.forEach(function (entry) {
        const { strategy, itemsDetail, investment, projectedRevenue, expectedProfit, lossRisk, mermaPercent, withinBudget } = entry;
        const calcId = "calc-" + strategy.id;
        const card = document.createElement("article");
        card.className = "ai-dish-card";
        const budgetBadge = withinBudget ? '<span class="badge-stock-ok">Dentro de presupuesto</span>' : '<span class="badge-stock-low">Excede por ' + formatCurrency(investment - state.aiBudget) + "</span>";
        const itemsHtml = itemsDetail.map(function (it) { return "<li>" + it.qty + " × " + it.product.name + " (" + formatCurrency(it.subtotal) + ")</li>"; }).join("");
        const profitClass = expectedProfit >= 0 ? "emp-profit-text" : "emp-loss-text";

        card.innerHTML =
          '<div class="ai-dish-top">' +
            '<div class="product-tags"><span class="ai-tag">Sugerido por IA (Simulación)</span>' + budgetBadge + "</div>" +
            '<h3 class="ai-dish-title">' + strategy.title + "</h3>" +
            '<div class="emp-fin-metrics">' +
              '<div class="emp-fin-item"><span>Inversión estimada</span><strong>' + formatCurrency(investment) + "</strong></div>" +
              '<div class="emp-fin-item"><span>Ingresos proyectados</span><strong>' + formatCurrency(projectedRevenue) + "</strong></div>" +
              '<div class="emp-fin-item"><span>Ganancia neta esperada</span><strong class="' + profitClass + '">' + formatCurrency(expectedProfit) + "</strong></div>" +
              '<div class="emp-fin-item"><span>Riesgo pérdida / merma</span><strong class="emp-loss-text">−' + formatCurrency(lossRisk) + " (" + mermaPercent + "%)</strong></div>" +
            "</div>" +
            '<ul class="ai-ingredients-list">' + itemsHtml + "</ul>" +
            '<div id="' + calcId + '" class="ai-why-box" hidden><strong>Cálculo estimado:</strong> ' + strategy.note + " Se aplicó margen de " + state.aiMargin + "% sobre la inversión (" + formatCurrency(investment) + "), ajustado a <em>" + SCENARIO_LABELS[state.aiScenario] + "</em> con merma estimada de " + mermaPercent + "%.</div>" +
          "</div>" +
          '<div class="ai-card-actions">' +
            '<button type="button" class="btn btn-accent btn-sm btn-block" data-emp-ai="apply" data-strategy-id="' + strategy.id + '">Aplicar opción al pedido</button>' +
            '<div class="ai-secondary-actions">' +
              '<button type="button" class="btn btn-outline btn-sm" data-emp-ai="calc" data-target="' + calcId + '" aria-expanded="false">Ver cálculo estimado</button>' +
              '<button type="button" class="btn btn-outline btn-sm" data-emp-ai="dismiss" data-strategy-id="' + strategy.id + '">Descartar sugerencia</button>' +
            "</div>" +
            '<button type="button" class="btn btn-outline btn-sm btn-block" data-emp-ai="edit">Cambiar escenario / ajustar margen</button>' +
          "</div>";
        aiSuggestionsEl.appendChild(card);
      });
    }

    function appendEmpChatMessage(sender, text) {
      const div = document.createElement("div");
      div.className = sender === "user" ? "chat-msg chat-msg-user" : "chat-msg chat-msg-ai";
      div.innerHTML = sender === "ai" ? '<span class="ai-tag">Sugerido por IA (Simulación)</span><p>' + text + "</p>" : "<p>" + text + "</p>";
      aiChatLog.appendChild(div);
      aiChatLog.scrollTop = aiChatLog.scrollHeight;
    }

    function handleEmpAiPrompt(rawText) {
      const text = rawText.toLowerCase();
      appendEmpChatMessage("user", rawText);
      const numMatch = text.match(/(\d{3,4})/);
      if (numMatch) {
        state.aiBudget = Math.max(100, Number(numMatch[1]));
        aiBudgetInput.value = String(state.aiBudget);
      }

      if (text.includes("baja")) {
        state.aiScenario = "baja";
        aiScenarioSelect.value = "baja";
        renderAiStrategies();
        appendEmpChatMessage("ai", "Simulé demanda baja. La opción Conservadora reduce el riesgo de merma al 5%, evitando pérdidas en perecibles.");
      } else if (text.includes("alta") || text.includes("fin de semana")) {
        state.aiScenario = "alta";
        aiScenarioSelect.value = "alta";
        renderAiStrategies();
        appendEmpChatMessage("ai", "Simulé demanda alta. Las opciones Equilibrada y Lote Marino elevan tu ganancia neta proyectada.");
      } else {
        renderAiStrategies();
        appendEmpChatMessage("ai", "Con presupuesto de " + formatCurrency(state.aiBudget) + " en " + SCENARIO_LABELS[state.aiScenario] + ", revisa la comparativa de ganancia neta y riesgo de merma a la derecha.");
      }
    }

    stockFilterSelect.addEventListener("change", function (e) { state.stockFilter = e.target.value; renderPreselectedCatalog(); });

    loadBaseBtn.addEventListener("click", function () {
      WHOLESALE_PRODUCTS.forEach(function (p) {
        if (p.baseQty > 0 && p.stock > 0) state.cart[p.id] = Math.min(p.stock, p.baseQty);
      });
      cartFeedbackEl.hidden = false;
      cartFeedbackEl.textContent = "Se cargó tu lista base de insumos frecuentes al pedido mayorista.";
      renderPreselectedCatalog();
      renderDishCostAnalysis();
      renderWholesaleCart();
    });

    preselectedGrid.addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-emp-action]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      setProductQty(id, (state.cart[id] || 0) + (btn.getAttribute("data-emp-action") === "inc" ? 1 : -1));
    });

    dishesListEl.addEventListener("input", function (e) {
      const input = e.target.closest("input[data-dish-input]");
      if (!input) return;
      const dishId = input.getAttribute("data-dish-input");
      state.dishPortions[dishId] = Math.max(0, Number(input.value) || 0);
      renderDishesSelector();
      const refocused = document.getElementById("portions-" + dishId);
      if (refocused) refocused.focus();
      renderDishCostAnalysis();
    });

    addMissingBtn.addEventListener("click", function () {
      const analysis = computeRequiredIngredients();
      analysis.list.forEach(function (row) {
        if (row.missing > 0 && row.product.stock > row.inCart) {
          state.cart[row.product.id] = Math.min(row.product.stock, row.neededPacks);
        }
      });
      cartFeedbackEl.hidden = false;
      cartFeedbackEl.textContent = "Se agregaron los insumos faltantes disponibles al armador mayorista.";
      renderPreselectedCatalog();
      renderDishCostAnalysis();
      renderWholesaleCart();
    });

    resetDishesBtn.addEventListener("click", function () {
      Object.keys(state.dishPortions).forEach(function (k) { state.dishPortions[k] = 0; });
      renderDishesSelector();
      renderDishCostAnalysis();
    });

    cartTableBody.addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-emp-cart]");
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      setProductQty(id, (state.cart[id] || 0) + (btn.getAttribute("data-emp-cart") === "inc" ? 1 : -1));
    });

    clearCartBtn.addEventListener("click", function () {
      state.cart = {};
      cartFeedbackEl.hidden = true;
      renderPreselectedCatalog();
      renderDishCostAnalysis();
      renderWholesaleCart();
    });

    aiForm.addEventListener("submit", function (e) {
      e.preventDefault();
      state.aiBudget = Math.max(100, Number(aiBudgetInput.value) || 450);
      state.aiMargin = Math.max(15, Math.min(80, Number(aiMarginInput.value) || 40));
      state.aiBusiness = aiBusinessSelect.value;
      state.aiScenario = aiScenarioSelect.value;
      renderAiStrategies();
      aiFeedbackEl.hidden = false;
      aiFeedbackEl.textContent = "Simulación actualizada para " + SCENARIO_LABELS[state.aiScenario] + ".";
    });

    aiSuggestionsEl.addEventListener("click", function (e) {
      const btn = e.target.closest("button[data-emp-ai]");
      if (!btn) return;
      const action = btn.getAttribute("data-emp-ai");
      const strategyId = btn.getAttribute("data-strategy-id");

      if (action === "apply") {
        const target = computeStrategies().find(function (r) { return r.strategy.id === strategyId; });
        if (!target) return;
        state.lastAiCartSnapshot = Object.assign({}, state.cart);
        target.itemsDetail.forEach(function (it) {
          if (it.qty > 0 && it.product) state.cart[it.product.id] = Math.min(it.product.stock, it.qty);
        });
        aiUndoBtn.disabled = false;
        aiFeedbackEl.hidden = false;
        aiFeedbackEl.textContent = 'Se aplicó "' + target.strategy.title + '" al pedido mayorista.';
        renderPreselectedCatalog();
        renderDishCostAnalysis();
        renderWholesaleCart();
      } else if (action === "dismiss") {
        state.dismissedStrategyIds.add(strategyId);
        renderAiStrategies();
        aiFeedbackEl.hidden = false;
        aiFeedbackEl.textContent = "Opción descartada.";
      } else if (action === "calc") {
        const box = document.getElementById(btn.getAttribute("data-target"));
        if (box) {
          const isHidden = box.hidden;
          box.hidden = !isHidden;
          btn.setAttribute("aria-expanded", String(isHidden));
        }
      } else if (action === "edit") {
        aiScenarioSelect.focus();
      }
    });

    aiUndoBtn.addEventListener("click", function () {
      if (!state.lastAiCartSnapshot) return;
      state.cart = Object.assign({}, state.lastAiCartSnapshot);
      state.lastAiCartSnapshot = null;
      aiUndoBtn.disabled = true;
      aiFeedbackEl.hidden = false;
      aiFeedbackEl.textContent = "Se deshizo el último cambio aplicado desde el Asistente Negocio IA.";
      renderPreselectedCatalog();
      renderDishCostAnalysis();
      renderWholesaleCart();
    });

    aiRestoreBtn.addEventListener("click", function () {
      state.dismissedStrategyIds.clear();
      renderAiStrategies();
      aiFeedbackEl.hidden = false;
      aiFeedbackEl.textContent = "Se restauraron todas las opciones descartadas.";
    });

    aiQuickBtns.forEach(function (btn) {
      btn.addEventListener("click", function () { handleEmpAiPrompt(btn.getAttribute("data-prompt") || btn.textContent); });
    });

    aiChatForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const q = aiChatInput.value.trim();
      if (!q) return;
      aiChatInput.value = "";
      handleEmpAiPrompt(q);
    });

    checkoutForm.addEventListener("submit", function (e) {
      e.preventDefault();
      checkoutErrorEl.hidden = true;
      const totals = calculateWholesaleTotals();
      const businessName = businessNameInput.value.trim();
      const ruc = rucInput.value.trim();
      const ownerEmail = ownerEmailInput.value.trim();
      const sendCopy = sendCopyCheckbox.checked;

      if (totals.totalUnits === 0) {
        checkoutErrorEl.textContent = "Tu pedido mayorista está vacío. Agrega al menos un insumo antes de confirmar.";
        checkoutErrorEl.hidden = false;
        return;
      }
      if (businessName.length < 3) {
        checkoutErrorEl.textContent = "Ingresa la razón social o nombre del negocio.";
        checkoutErrorEl.hidden = false;
        businessNameInput.focus();
        return;
      }
      if (!/^\d{11}$/.test(ruc)) {
        checkoutErrorEl.textContent = "Ingresa un RUC válido de 11 dígitos numéricos.";
        checkoutErrorEl.hidden = false;
        rucInput.focus();
        return;
      }
      if (sendCopy && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ownerEmail)) {
        checkoutErrorEl.textContent = "Ingresa un correo electrónico válido del dueño del negocio.";
        checkoutErrorEl.hidden = false;
        ownerEmailInput.focus();
        return;
      }

      const orderCode = "MC-EMP-" + String(Math.floor(1000 + Math.random() * 9000));
      const formattedDate = getFormattedNow();
      const items = Object.keys(state.cart).map(function (id) {
        const p = getWholesaleProduct(id);
        const qty = state.cart[id];
        return { name: p.name, stall: p.stall, qty: qty, unit: p.unit, subtotal: p.price * qty };
      });

      state.lastReceipt = {
        orderCode: orderCode, formattedDate: formattedDate, businessName: businessName, ruc: ruc,
        ownerEmail: ownerEmail, sendCopy: sendCopy, deliveryMode: deliveryModeSelect.value,
        paymentMethod: paymentMethodSelect.value, items: items, totalAmount: totals.totalAmount
      };

      document.getElementById("emp-receipt-order-id").textContent = orderCode;
      document.getElementById("emp-receipt-date").textContent = formattedDate;
      document.getElementById("emp-receipt-business").textContent = businessName;
      document.getElementById("emp-receipt-ruc").textContent = ruc;
      document.getElementById("emp-receipt-delivery").textContent = deliveryModeSelect.value;
      document.getElementById("emp-receipt-payment").textContent = paymentMethodSelect.value;
      document.getElementById("emp-receipt-total").textContent = formatCurrency(totals.totalAmount);

      if (sendCopy) {
        document.getElementById("emp-receipt-owner-email").textContent = ownerEmail;
        ownerCopyBanner.hidden = false;
      } else {
        ownerCopyBanner.hidden = true;
      }

      const tbody = document.getElementById("emp-receipt-items-body");
      tbody.innerHTML = "";
      items.forEach(function (it) {
        const tr = document.createElement("tr");
        tr.innerHTML = "<td>" + it.name + "</td><td>" + it.stall + "</td><td>" + it.qty + " (" + it.unit + ")</td><td><strong>" + formatCurrency(it.subtotal) + "</strong></td>";
        tbody.appendChild(tr);
      });

      receiptContainer.hidden = false;
      receiptContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    printReceiptBtn.addEventListener("click", function () { window.print(); });

    downloadReceiptBtn.addEventListener("click", function () {
      if (!state.lastReceipt) return;
      const r = state.lastReceipt;
      const lines = [
        "MERCADO CERCA - BOLETA COMERCIAL MAYORISTA",
        "Orden: " + r.orderCode + " | Fecha: " + r.formattedDate,
        "Negocio: " + r.businessName + " | RUC: " + r.ruc,
        "Copia al dueño: " + (r.sendCopy ? "ENVIADA a " + r.ownerEmail : "No solicitada"),
        "---------------------------------------------"
      ].concat(r.items.map(function (it) {
        return "- " + it.name + " [" + it.stall + "] x" + it.qty + " " + it.unit + " = " + formatCurrency(it.subtotal);
      })).concat(["---------------------------------------------", "TOTAL PAGADO: " + formatCurrency(r.totalAmount)]);

      const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Boleta_Emp_" + r.orderCode + ".txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });

    newOrderBtn.addEventListener("click", function () {
      state.cart = {};
      state.lastReceipt = null;
      receiptContainer.hidden = true;
      checkoutForm.reset();
      sendCopyCheckbox.checked = true;
      renderPreselectedCatalog();
      renderDishCostAnalysis();
      renderWholesaleCart();
      loadBaseBtn.focus();
    });

    renderPreselectedCatalog();
    renderDishesSelector();
    renderDishCostAnalysis();
    renderWholesaleCart();
    renderAiStrategies();
  });
})();
