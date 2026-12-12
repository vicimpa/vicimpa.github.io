(() => {
  "use strict";

  const links = [...document.querySelectorAll(".languages a[hreflang]")];
  const initial = document.documentElement.lang;
  const bindings = [];
  // Bind once, before the scene, filters and map start changing the document.
  for (const element of document.querySelectorAll("[data-i18n]")) {
    const { text, ...attrs } = JSON.parse(element.dataset.i18n);
    if (text) {
      const nodes = [...element.childNodes].filter(n => n.nodeType === 3 && n.data.trim());
      if (nodes.length !== text.length) return; // Modified markup: keep normal links.
      nodes.forEach((node, i) => {
        const original = node.data;
        bindings.push(other => { node.data = other ? text[i] : original; });
      });
    }
    for (const [name, value] of Object.entries(attrs)) {
      const original = element.getAttribute(name);
      bindings.push(other => element.setAttribute(name, other ? value : original));
    }
  }
  if (!bindings.length) return;

  function translate(link) {
    const lang = link.hreflang;
    if (document.documentElement.lang === lang) return;
    document.documentElement.lang = lang;
    for (const apply of bindings) apply(lang !== initial);
    for (const item of links) {
      if (item === link) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    }
    document.dispatchEvent(new Event("portfolio:language"));
  }

  for (const link of links) {
    link.addEventListener("click", event => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
          event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (link.hreflang === document.documentElement.lang) return;
      const url = new URL(link.href);
      url.search = location.search;
      url.hash = location.hash;
      history.pushState(null, "", url);
      translate(link);
    });
  }
  window.addEventListener("popstate", () => {
    const path = location.pathname.replace(/index\.html$/, "");
    const link = links.find(item => item.pathname === path);
    if (link) translate(link);
  });
})();
