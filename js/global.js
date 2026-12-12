/* ==========================================================================
   Mercado Cerca - Utilidades Compartidas y Menú Responsive
   ========================================================================== */

(function () {
  "use strict";

  window.MercadoCercaUtils = {
    formatCurrency: function (amount) {
      return "S/ " + Number(amount || 0).toFixed(2);
    },
    normalizeText: function (str) {
      return String(str || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
    },
    getFormattedNow: function () {
      const now = new Date();
      return (
        now.toLocaleDateString("es-PE") +
        " " +
        now.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })
      );
    }
  };

  function initResponsiveNav() {
    const toggleBtn = document.getElementById("nav-toggle-btn");
    const mainNav = document.getElementById("main-nav");
    if (!toggleBtn || !mainNav) return;

    function syncNavByViewport() {
      if (window.innerWidth > 720) {
        mainNav.classList.remove("is-collapsed");
        toggleBtn.setAttribute("aria-expanded", "true");
      } else {
        mainNav.classList.add("is-collapsed");
        toggleBtn.setAttribute("aria-expanded", "false");
      }
    }

    toggleBtn.addEventListener("click", function () {
      const isCollapsed = mainNav.classList.toggle("is-collapsed");
      toggleBtn.setAttribute("aria-expanded", String(!isCollapsed));
    });

    window.addEventListener("resize", syncNavByViewport);
    syncNavByViewport();
  }

  document.addEventListener("DOMContentLoaded", initResponsiveNav);
})();
