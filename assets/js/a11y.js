// Accessibility helpers for the theme markup, which comes from the al-folio gems:
// - a "Skip to main content" link as the first focusable element (WCAG 2.4.1)
// - the page header inside the main region is not exposed as a second banner landmark
// - the search button's accessible name matches its visible content (2.5.3)
// - closing the search dialog returns focus to where it was opened (2.4.3)
// - the search dialog is announced as a labelled dialog (4.1.2)
(function () {
  function init() {
    var main = document.querySelector('[role="main"]') || document.querySelector("main");
    if (main) {
      if (!main.id) main.id = "main-content";
      if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
      if (!document.querySelector(".skip-link")) {
        var skip = document.createElement("a");
        skip.className = "skip-link";
        skip.href = "#" + main.id;
        skip.textContent = "Skip to main content";
        document.body.insertBefore(skip, document.body.firstChild);
      }
      main.querySelectorAll("header").forEach(function (h) {
        h.setAttribute("role", "none");
      });
    }
  }

  // The search button shows "ctrl k" beside its icon but is named "Open search". The text is
  // hidden on larger screens and means nothing on touch screens, so drop it and keep the icon.
  function fixSearchButton() {
    var label = document.querySelector("#search-toggle .nav-link");
    if (!label) return;
    Array.prototype.slice.call(label.childNodes).forEach(function (node) {
      if (node.nodeType === 3) node.textContent = "";
    });
    var icon = label.querySelector("i");
    if (icon) icon.setAttribute("aria-hidden", "true");
  }

  // The search dialog (ninja-keys) has no dialog role, and its field is named only by placeholder text.
  function labelSearchDialog(dialog) {
    var box = dialog.shadowRoot.querySelector(".modal-content") || dialog.shadowRoot.querySelector(".modal");
    if (box && !box.hasAttribute("role")) {
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      box.setAttribute("aria-label", "Search this site");
    }
    var header = dialog.shadowRoot.querySelector("ninja-header");
    var input = header && header.shadowRoot && header.shadowRoot.querySelector("input");
    if (input && !input.hasAttribute("aria-label")) input.setAttribute("aria-label", "Search pages and publications");
  }

  // The search dialog (ninja-keys) leaves focus on the page body when it closes.
  function returnFocusFromSearch() {
    var dialog = document.querySelector("ninja-keys");
    if (!dialog || !dialog.shadowRoot || !window.MutationObserver) return;
    var last = null;
    document.addEventListener("focusin", function (e) {
      if (e.target !== dialog) last = e.target;
    });
    var wasOpen = false;
    new MutationObserver(function () {
      var open = !!dialog.visible;
      if (open) labelSearchDialog(dialog);
      if (wasOpen && !open && last && document.contains(last)) {
        var active = document.activeElement;
        if (!active || active === document.body || active === dialog) last.focus();
      }
      wasOpen = open;
    }).observe(dialog.shadowRoot, { attributes: true, attributeFilter: ["class"], subtree: true });
  }

  function initLate() {
    fixSearchButton();
    returnFocusFromSearch();
  }
  if (document.readyState === "complete") initLate();
  else window.addEventListener("load", initLate);

  // Safari with VoiceOver stops announcing lists that have no markers; role="list" keeps them announced.
  function keepListSemantics() {
    document.querySelectorAll(".post ul, .post ol").forEach(function (list) {
      list.setAttribute("role", "list");
    });
  }
  document.addEventListener("DOMContentLoaded", keepListSemantics);
  if (document.readyState !== "loading") keepListSemantics();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
