(function () {
  "use strict";

  const DEFAULT_TAB = "about";
  const VALID_TABS = new Set(["about", "disclosure", "privacy", "contact"]);

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // 年号フッタ
  const y = new Date().getFullYear();
  const yearEl = qs("#year");
  if (yearEl) yearEl.textContent = String(y);

  /* ========== SPAタブ制御 ========== */
  function getTabFromURL(url) {
    const u = new URL(url || window.location.href);
    const t = u.searchParams.get("tab");
    return VALID_TABS.has(t) ? t : DEFAULT_TAB;
  }

  function showTab(tab) {
    qsa(".tab-panel").forEach(sec => { sec.hidden = sec.id !== `tab-${tab}`; });
    qsa('[data-tab-link]').forEach(a => {
      const isCurrent = a.getAttribute("data-tab-link") === tab;
      if (isCurrent) { a.setAttribute("aria-current", "page"); a.tabIndex = -1; }
      else { a.removeAttribute("aria-current"); a.tabIndex = 0; }
    });
    // disable auto focus
    // const app = qs("#app"); if (app) app.focus();
  }

  function navigateTo(tab, replace = false) {
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    if (replace) history.replaceState({ tab }, "", url);
    else history.pushState({ tab }, "", url);
    showTab(tab);
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[data-tab-link]');
    if (!a) return;
    const tab = a.getAttribute("data-tab-link");
    const current = getTabFromURL();
    if (!VALID_TABS.has(tab)) return;

    e.preventDefault();
    if (tab !== current) navigateTo(tab, /*replace*/ false);
    closeMobileMenu(); // モバイルでの選択後に閉じる
  });

  window.addEventListener("popstate", (e) => {
    const tab = (e.state && e.state.tab) || getTabFromURL();
    if (!VALID_TABS.has(tab)) return;
    showTab(tab);
  });

  navigateTo(getTabFromURL(), /*replace*/ true);

  /* ========== Google Form フォールバック ========== */
  (function checkGForm() {
    const iframe = qs(".gform-iframe");
    const fallback = qs("#contact-fallback");
    if (!iframe || !fallback) return;
    let loaded = false;
    iframe.addEventListener("load", () => { loaded = true; });
    setTimeout(() => { if (!loaded) fallback.hidden = false; }, 2500);
  })();

  // noopener 付与
  qsa('a[target="_blank"]').forEach(a => {
    if (!/noopener/i.test(a.rel)) a.rel = (a.rel ? a.rel + " " : "") + "noopener";
  });

  /* ========== モバイルハンバーガー ========== */
  const header = qs(".site-header");
  const menuToggle = qs("#menu-toggle");
  const mainNav = qs("#main-nav");
  let outsideClickHandler = null;
  let escHandler = null;

  function openMobileMenu() {
    if (!header || !menuToggle || !mainNav) return;
    header.setAttribute("data-menu-state", "open");
    menuToggle.setAttribute("aria-expanded", "true");

    outsideClickHandler = (ev) => {
      // ヘッダ外をクリックしたら閉じる
      const withinHeader = header.contains(ev.target);
      if (!withinHeader) closeMobileMenu();
    };
    document.addEventListener("click", outsideClickHandler, { capture: true });

    escHandler = (ev) => { if (ev.key === "Escape") { closeMobileMenu(); menuToggle.focus(); } };
    document.addEventListener("keydown", escHandler);
  }

  function closeMobileMenu() {
    if (!header || !menuToggle) return;
    header.setAttribute("data-menu-state", "closed");
    menuToggle.setAttribute("aria-expanded", "false");
    if (outsideClickHandler) { document.removeEventListener("click", outsideClickHandler, { capture: true }); outsideClickHandler = null; }
    if (escHandler) { document.removeEventListener("keydown", escHandler); escHandler = null; }
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      const isOpen = header.getAttribute("data-menu-state") === "open";
      if (isOpen) closeMobileMenu(); else openMobileMenu();
    });
  }

  // 画面幅が広がったら（デスクトップ復帰）強制的に閉じる
  let lastW = window.innerWidth;
  window.addEventListener("resize", () => {
    const w = window.innerWidth;
    if (lastW <= 900 && w > 900) closeMobileMenu();
    lastW = w;
  });

})();
