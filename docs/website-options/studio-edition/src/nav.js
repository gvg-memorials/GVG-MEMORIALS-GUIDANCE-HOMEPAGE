(function () {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("mobile-nav");
  if (!header || !toggle || !nav) return;

  const body = document.body;
  const spanish = document.documentElement.lang.startsWith("es");
  const focusableSelector = 'a[href], button:not([disabled])';
  const navTransitionDuration = 240;
  const backgroundRegions = [
    document.getElementById("main-content"),
    document.querySelector(".site-footer"),
    document.querySelector(".analytics-consent"),
  ].filter(Boolean);
  const backgroundRegionStates = new Map();
  let previouslyFocused = null;
  let headerUpdatePending = false;

  const mobileContactBar = document.querySelector(".mobile-contact-bar");
  const contactBarBlockers = [
    document.querySelector(".hero"),
    document.getElementById("stone"),
    document.getElementById("steps"),
    document.querySelector(".contact"),
    document.querySelector(".site-footer"),
  ].filter(Boolean);

  if (mobileContactBar && contactBarBlockers.length && "IntersectionObserver" in window) {
    body.classList.add("mobile-contact-bar-enhanced");
    const visibleBlockers = new Set();
    const contactBarLinks = Array.from(mobileContactBar.querySelectorAll("a[href]"));
    const originalTabIndexes = new Map(
      contactBarLinks.map((link) => [link, link.getAttribute("tabindex")]),
    );

    const setContactBarVisibility = (isVisible) => {
      mobileContactBar.classList.toggle("is-visible", isVisible);

      if (isVisible) {
        mobileContactBar.removeAttribute("aria-hidden");
        mobileContactBar.removeAttribute("inert");
        contactBarLinks.forEach((link) => {
          const originalTabIndex = originalTabIndexes.get(link);
          if (originalTabIndex === null) {
            link.removeAttribute("tabindex");
          } else {
            link.setAttribute("tabindex", originalTabIndex);
          }
        });
        return;
      }

      mobileContactBar.setAttribute("aria-hidden", "true");
      mobileContactBar.setAttribute("inert", "");
      contactBarLinks.forEach((link) => link.setAttribute("tabindex", "-1"));
    };

    setContactBarVisibility(false);

    const contactBarObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visibleBlockers.add(entry.target);
          } else {
            visibleBlockers.delete(entry.target);
          }
        });

        setContactBarVisibility(visibleBlockers.size === 0);
      },
      { threshold: 0.01 },
    );

    contactBarBlockers.forEach((element) => contactBarObserver.observe(element));
  }

  const navigationLinks = Array.from(
    document.querySelectorAll('.desktop-nav a[href^="#"], .mobile-nav a[href^="#"]'),
  );
  const navigationSections = Array.from(
    new Map(
      navigationLinks
        .map((link) => [link.hash, document.getElementById(link.hash.slice(1))])
        .filter(([, target]) => target),
    ),
    ([hash, target]) => ({ hash, target }),
  ).sort((first, second) => first.target.offsetTop - second.target.offsetTop);

  function updateActiveNavigation() {
    const readingLine =
      window.scrollY + Math.max(header.offsetHeight + 24, window.innerHeight * 0.32);
    let currentHash = null;

    navigationSections.forEach((section) => {
      if (section.target.offsetTop <= readingLine) {
        currentHash = section.hash;
      }
    });

    navigationLinks.forEach((link) => {
      if (currentHash && link.hash === currentHash) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function updateHeaderSurface() {
    header.classList.toggle("site-header--solid", window.scrollY > 80);
    updateActiveNavigation();
    headerUpdatePending = false;
  }

  function requestHeaderUpdate() {
    if (headerUpdatePending) return;
    headerUpdatePending = true;
    window.requestAnimationFrame(updateHeaderSurface);
  }

  updateHeaderSurface();
  window.addEventListener("scroll", requestHeaderUpdate, { passive: true });
  window.addEventListener("resize", requestHeaderUpdate);

  function setNavigationBackgroundHidden(isHidden) {
    backgroundRegions.forEach((region) => {
      if (isHidden) {
        if (!backgroundRegionStates.has(region)) {
          backgroundRegionStates.set(region, {
            ariaHidden: region.getAttribute("aria-hidden"),
            inert: region.hasAttribute("inert"),
          });
        }
        region.setAttribute("aria-hidden", "true");
        region.setAttribute("inert", "");
        return;
      }

      const originalState = backgroundRegionStates.get(region);
      if (!originalState) return;

      if (originalState.ariaHidden === null) {
        region.removeAttribute("aria-hidden");
      } else {
        region.setAttribute("aria-hidden", originalState.ariaHidden);
      }

      if (!originalState.inert) {
        region.removeAttribute("inert");
      }
      backgroundRegionStates.delete(region);
    });
  }

  function getHashTarget(hash) {
    if (!hash || hash === "#") return;

    let targetId;
    try {
      targetId = decodeURIComponent(hash.slice(1));
    } catch {
      return;
    }

    return document.getElementById(targetId);
  }

  function focusHashTarget(hash, delay = 80) {
    const target = getHashTarget(hash);
    if (!target) return;

    const focusTarget = target.matches("h1, h2, h3, [tabindex]")
      ? target
      : target.querySelector("h1, h2, h3") || target;
    const originalTabIndex = focusTarget.getAttribute("tabindex");
    const focusAtSchedule = document.activeElement;

    if (originalTabIndex === null) {
      focusTarget.setAttribute("tabindex", "-1");
    }

    setTimeout(() => {
      const currentFocus = document.activeElement;
      const focusMovedByVisitor =
        currentFocus !== focusAtSchedule &&
        currentFocus !== document.body &&
        currentFocus !== document.documentElement;
      const visitorIsEditing = currentFocus?.matches?.(
        'input, select, textarea, [contenteditable="true"]',
      );

      if (focusMovedByVisitor || visitorIsEditing) {
        if (originalTabIndex === null) {
          focusTarget.removeAttribute("tabindex");
        }
        return;
      }

      focusTarget.focus({ preventScroll: true });
      if (originalTabIndex === null) {
        focusTarget.addEventListener(
          "blur",
          () => focusTarget.removeAttribute("tabindex"),
          { once: true },
        );
      }
    }, delay);
  }

  function scrollToDistantTarget(hash) {
    const target = getHashTarget(hash);
    if (!target) return false;

    const distance = Math.abs(target.getBoundingClientRect().top);
    const instantScrollThreshold = Math.max(window.innerHeight * 1.5, 1200);
    if (distance <= instantScrollThreshold) return false;

    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    target.scrollIntoView({ block: "start" });
    window.history.pushState(null, "", hash);
    window.dispatchEvent(new CustomEvent("gvg:anchor-navigate", { detail: { hash } }));
    window.requestAnimationFrame(() => {
      if (previousScrollBehavior) {
        root.style.scrollBehavior = previousScrollBehavior;
      } else {
        root.style.removeProperty("scroll-behavior");
      }
    });
    return true;
  }

  function openNav() {
    previouslyFocused = document.activeElement;
    nav.hidden = false;
    setNavigationBackgroundHidden(true);
    requestAnimationFrame(() => {
      nav.setAttribute("data-open", "true");
      const currentLink = nav.querySelector('[aria-current="location"]');
      (currentLink || nav.querySelector(focusableSelector))?.focus();
    });
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", spanish ? "Cerrar menú" : "Close menu");
    body.classList.add("nav-open");
  }

  function closeNav(options = {}) {
    const { restoreFocus = true } = options;
    nav.removeAttribute("data-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", spanish ? "Abrir menú" : "Open menu");
    body.classList.remove("nav-open");
    setTimeout(() => {
      if (toggle.getAttribute("aria-expanded") === "false") {
        nav.hidden = true;
        setNavigationBackgroundHidden(false);
      }
    }, navTransitionDuration);
    if (restoreFocus && previouslyFocused instanceof HTMLElement) {
      previouslyFocused.focus();
    }
    previouslyFocused = null;
  }

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    if (isOpen) closeNav();
    else openNav();
  });

  nav.addEventListener("click", (event) => {
    const target = event.target;
    if (target instanceof HTMLAnchorElement) {
      if (scrollToDistantTarget(target.hash)) {
        event.preventDefault();
      }
      closeNav({ restoreFocus: false });
      focusHashTarget(target.hash, navTransitionDuration + 20);
    }
  });

  document.addEventListener("click", (event) => {
    const origin = event.target instanceof Element ? event.target : null;
    const link = origin?.closest('a[href^="#"]');
    if (
      !link ||
      link.closest("#mobile-nav") ||
      link.classList.contains("memorial-viewer-inquiry")
    ) {
      return;
    }

    if (scrollToDistantTarget(link.hash)) {
      event.preventDefault();
    }
    focusHashTarget(link.hash);
  });

  if (window.location.hash) {
    const alignInitialHashTarget = () => {
      getHashTarget(window.location.hash)?.scrollIntoView({ block: "start" });
    };

    // Correct the browser's native anchor position before slower assets finish.
    alignInitialHashTarget();
    window.requestAnimationFrame(alignInitialHashTarget);

    window.addEventListener(
      "load",
      () => {
        alignInitialHashTarget();
        focusHashTarget(window.location.hash, 600);
        window.requestAnimationFrame(() => {
          document.documentElement.classList.remove("initial-anchor-navigation");
        });
      },
      { once: true },
    );
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      closeNav();
      toggle.focus();
    }

    if (event.key !== "Tab" || toggle.getAttribute("aria-expanded") !== "true") {
      return;
    }

    const focusable = Array.from(nav.querySelectorAll(focusableSelector)).filter(
      (element) => element instanceof HTMLElement && element.offsetParent !== null,
    );
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const desktopBreakpoint = window.matchMedia("(min-width: 960px)");
  desktopBreakpoint.addEventListener("change", (event) => {
    if (event.matches && toggle.getAttribute("aria-expanded") === "true") {
      closeNav({ restoreFocus: false });
    }
  });
})();
