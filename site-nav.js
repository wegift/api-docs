// Mirrors the runa.io header menus inside the Developer Hub navbar so the hub feels
// like part of the main site. Mintlify loads every .js file in the repo on each page.
// Keep MENUS in step with the runa.io header.
(() => {
  const SITE = "https://runa.io";
  const HUB_ORIGIN = "https://developer.runa.io";

  const MENUS = [
    {
      label: "Network",
      links: [
        ["Network overview", "/network"],
        ["Payout catalog", "/payout-catalogue"],
        ["Gift cards", "/network/gift-cards"],
        ["Prepaid cards", "/network/prepaid-cards"],
        ["Push to Card", "/network/push-to-card"],
        ["PayPal", "/network/paypal"],
        ["Venmo", "/network/venmo"],
      ],
    },
    {
      label: "Platform",
      links: [
        ["Platform overview", "/platform"],
        ["Payout API", "/products/payout-api"],
        ["Gift card API", "/gift-card-api"],
        ["Branded payout link", "/products/branded-payout-link"],
        ["Embedded experience", "/products/embedded-experience"],
        ["Choice Link", "/products/choice-link"],
        ["Gift card shop", "/platform/gift-card-shop"],
        ["Bulk buy", "/bulk-gift-cards"],
        ["FX", "/products/runa-fx"],
        ["Payout protection", "/products/payout-protection"],
        ["Gift card offers", "/products/gift-card-offers"],
      ],
    },
    {
      label: "Use cases",
      links: [
        ["Use cases overview", "/use-cases"],
        ["Member discounts", "/use-cases/member-discounts"],
        ["Cashback", "/use-cases/cashback"],
        ["Points cashout", "/use-cases/points-cashout"],
        ["Incentives and offers", "/use-cases/incentives"],
        ["Rewards and recognition", "/use-cases/rewards-recognition"],
        ["Rebates", "/use-cases/rebates"],
        ["Disbursements", "/use-cases/disbursements"],
      ],
    },
    {
      label: "Developers",
      current: true,
      links: [
        ["Developer overview", "/developers"],
        ["Documentation", `${HUB_ORIGIN}/welcome`],
        ["API reference", `${HUB_ORIGIN}/reference/2024-02-05/introduction`],
        ["Sandbox", `${HUB_ORIGIN}/reference/2024-02-05/playground`],
        ["Changelog", `${HUB_ORIGIN}/changelog/api`],
        ["API status", "https://status.runa.io/uptime"],
      ],
    },
    {
      label: "Resources",
      links: [
        ["Resources overview", "/research"],
        ["Blog", "/blog"],
        ["Case studies", "/case-studies"],
        ["Reports", "/reports"],
        ["Product guides", "/resources/product-guides"],
      ],
    },
    {
      label: "Company",
      links: [
        ["Why Runa", "/why-runa"],
        ["Pricing", "/pricing"],
        ["About us", "/about"],
        ["Careers", "/careers"],
        ["Press", "/press"],
        ["Contact us", "/contact"],
      ],
    },
  ];

  const NAV_ID = "rh-sitenav";
  const chevron =
    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  const absolute = (href) => (href.startsWith("/") ? SITE + href : href);

  // Links back into the hub stay client-side relative so previews and localhost work.
  const hubRelative = (href) =>
    href.startsWith(HUB_ORIGIN) ? href.slice(HUB_ORIGIN.length) : href;

  function buildNav() {
    const nav = document.createElement("nav");
    nav.id = NAV_ID;
    nav.setAttribute("aria-label", "Runa");
    const list = document.createElement("ul");

    MENUS.forEach((menu, index) => {
      const panelId = `${NAV_ID}-panel-${index}`;
      const item = document.createElement("li");
      item.className = "rh-sitenav-item";

      const button = document.createElement("button");
      button.type = "button";
      button.className = "rh-sitenav-trigger";
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", panelId);
      if (menu.current) button.setAttribute("data-current", "true");
      button.innerHTML = `<span>${menu.label}</span>${chevron}`;

      const panel = document.createElement("div");
      panel.id = panelId;
      panel.className = "rh-sitenav-panel";
      panel.hidden = true;
      panel.innerHTML =
        `<p class="rh-sitenav-eyebrow">${menu.label}</p><ul>` +
        menu.links
          .map(([label, href]) => {
            const url = hubRelative(absolute(href));
            return `<li><a href="${url}">${label}</a></li>`;
          })
          .join("") +
        "</ul>";

      item.append(button, panel);
      list.append(item);
    });

    nav.append(list);
    return nav;
  }

  function setOpen(item, open) {
    const button = item.querySelector(".rh-sitenav-trigger");
    const panel = item.querySelector(".rh-sitenav-panel");
    button.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    item.classList.toggle("is-open", open);
  }

  function closeAll(except) {
    document
      .querySelectorAll(`#${NAV_ID} .rh-sitenav-item.is-open`)
      .forEach((item) => item !== except && setOpen(item, false));
  }

  function wire(nav) {
    nav.querySelectorAll(".rh-sitenav-item").forEach((item) => {
      let closeTimer;
      const trigger = item.querySelector(".rh-sitenav-trigger");
      let openedByHoverAt = 0;
      trigger.addEventListener("click", () => {
        // A mouse click straight after hover-open should keep the menu open, not toggle it shut
        if (Date.now() - openedByHoverAt < 600) return;
        const open = !item.classList.contains("is-open");
        closeAll(item);
        setOpen(item, open);
      });
      item.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "mouse") return;
        clearTimeout(closeTimer);
        if (!item.classList.contains("is-open")) openedByHoverAt = Date.now();
        closeAll(item);
        setOpen(item, true);
      });
      item.addEventListener("pointerleave", (event) => {
        if (event.pointerType !== "mouse") return;
        closeTimer = setTimeout(() => setOpen(item, false), 150);
      });
      item.addEventListener("focusout", (event) => {
        if (!item.contains(event.relatedTarget)) setOpen(item, false);
      });
    });
  }

  // Mintlify hides the footer on custom-mode pages (Welcome) with a layered !important
  // rule that stylesheet CSS can't override; an inline style can.
  function showFooterOnCustomPages() {
    const footer = document.getElementById("footer");
    if (!footer) return;
    const isCustom = !!document.querySelector("#navbar.is-custom");
    if (isCustom) footer.style.setProperty("display", "flex", "important");
    else footer.style.removeProperty("display");
  }

  function mount() {
    if (document.getElementById(NAV_ID)) return;
    const logoLink = document.querySelector("#navbar a:has(> .nav-logo)");
    const host = logoLink && logoLink.parentElement;
    if (!host) return;
    const nav = buildNav();
    wire(nav);
    host.append(nav);
    fit();
  }

  // Show the menus only when they fit beside the logo, version picker and actions;
  // otherwise Mintlify's own compact navbar (with its runa.io link) remains.
  function fit() {
    const root = document.documentElement;
    const nav = document.getElementById(NAV_ID);
    const actions = document.querySelector("#navbar nav.text-sm");
    if (!nav || !actions) return;
    root.classList.add("rh-sitenav-ready");
    if (!nav.offsetWidth) return;
    const navBox = nav.getBoundingClientRect();
    const leftNeighbours = [...nav.parentElement.children].filter(
      (element) =>
        element !== nav &&
        element.offsetWidth &&
        getComputedStyle(element).position !== "absolute",
    );
    const leftEdge = Math.max(
      ...leftNeighbours.map((element) => element.getBoundingClientRect().right),
    );
    const fits =
      navBox.left - 16 >= leftEdge &&
      navBox.right + 16 <= actions.getBoundingClientRect().left;
    root.classList.toggle("rh-sitenav-ready", fits);
  }

  window.addEventListener("resize", fit);
  document.fonts?.ready.then(fit);

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const open = document.querySelector(`#${NAV_ID} .rh-sitenav-item.is-open`);
    if (!open) return;
    setOpen(open, false);
    open.querySelector(".rh-sitenav-trigger").focus();
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(`#${NAV_ID}`)) closeAll();
  });

  // Mintlify re-renders the navbar on client-side navigation, so re-mount when it does.
  let lastPath = location.pathname;
  new MutationObserver(() => {
    mount();
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      fit();
    }
    showFooterOnCustomPages();
  }).observe(document.documentElement, { childList: true, subtree: true });
  mount();
  showFooterOnCustomPages();
})();
