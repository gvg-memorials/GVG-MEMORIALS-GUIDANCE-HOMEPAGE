(function () {
  const viewer = document.querySelector(".memorial-viewer");
  if (!viewer) return;
  const spanish = document.documentElement.lang.startsWith("es");

  const image = viewer.querySelector(".memorial-viewer-image");
  const imageWrap = viewer.querySelector(".memorial-viewer-image-wrap");
  const label = viewer.querySelector(".memorial-viewer-label");
  const title = viewer.querySelector("#memorial-viewer-title");
  const count = viewer.querySelector(".memorial-viewer-count");
  const closeButton = viewer.querySelector(".memorial-viewer-close");
  const previousButton = viewer.querySelector(".memorial-viewer-prev");
  const nextButton = viewer.querySelector(".memorial-viewer-next");
  const inquiryLink = viewer.querySelector(".memorial-viewer-inquiry");
  const useReference=document.createElement('button');
  useReference.type='button';
  useReference.className='take-reference';
  useReference.textContent=spanish?'Usar como referencia':'Use as reference';
  inquiryLink.textContent=spanish?'Consultar sobre esta pieza':'Ask about this memorial';
  inquiryLink.before(useReference);
  useReference.onclick=()=>{
    const frame=triggers[activeIndex]?.querySelector('.stone-aperture');
    if (!frame) return;
    restoreFocusOnClose=false;
    viewer.addEventListener('close',()=>{
      window.dispatchEvent(new CustomEvent('gvg:reference',{detail:{id:Number(frame.dataset.frame)}}));
      document.querySelector('#cover a[href="#stone"]').click();
    },{once:true});
    viewer.close();
  };
  const keepPhoto = document.createElement("button");
  keepPhoto.type = "button";
  keepPhoto.className = "viewer-save";
  const savedText = document.createElement("span");
  keepPhoto.append(document.querySelector(".completed-card .keep svg").cloneNode(true), savedText);
  closeButton.before(keepPhoto);
  let savedOnly = false;
  function updateSaved(card) {
    const saved = card.querySelector(".keep").getAttribute("aria-pressed") === "true";
    keepPhoto.setAttribute("aria-pressed", String(saved));
    savedText.textContent = spanish ? (saved ? "Guardada" : "Guardar") : (saved ? "Saved" : "Save");
    keepPhoto.setAttribute("aria-label", spanish ? "Guardar foto" : "Save photo");
  }
  // Keep direct links as the fallback. A working dialog opens from buttons
  // so hovering a thumbnail doesn't advertise the image file as a destination.
  const allTriggers = Array.from(document.querySelectorAll("a.completed-card-trigger"), (link) => {
    if (typeof viewer.showModal !== "function") return link;

    const button = document.createElement("button");
    button.type = "button";
    button.className = link.className;
    button.dataset.imageSrc = link.href;
    button.setAttribute("aria-label", link.getAttribute("aria-label"));
    button.setAttribute("aria-haspopup", "dialog");
    button.append(...link.childNodes);
    link.replaceWith(button);
    return button;
  });
  let triggers = allTriggers;
  const captions = allTriggers.map((trigger) => trigger.closest(".completed-card")?.querySelector("figcaption"));
  const viewerImageSizes = "(max-width: 1300px) 94vw, 1240px";
  const saveData = navigator.connection?.saveData === true;
  let activeIndex = -1;
  let previouslyFocused = null;
  let restoreFocusOnClose = true;
  let pendingInquiryHandoff = false;
  let swipeStart = null;
  const preloadedImages = new Map();

  const closeViewer = () => viewer.close();

  const updateGuidancePrefill = (field, value) => {
    if (!field) return;
    const previousPrefill = field.dataset.guidancePrefill || "";
    const currentValue = field.value.trim();
    const canReplace = !currentValue || (previousPrefill && field.value === previousPrefill);
    if (!canReplace) return;

    field.value = value;
    field.dataset.guidancePrefill = value;
  };

  const preloadImage = (index) => {
    if (saveData) return;

    const trigger = triggers[index];
    const source = trigger?.dataset.imageSrc;
    if (!trigger || !source || preloadedImages.has(source)) return;

    const preload = new Image();
    const sourceSet = trigger.querySelector("source[srcset]")?.srcset;
    preload.decoding = "async";
    if (sourceSet) {
      preload.srcset = sourceSet;
      preload.sizes = viewerImageSizes;
    }
    preload.src = source;
    preloadedImages.set(source, preload);
  };

  const showImage = (index, navigation) => {
    const trigger = triggers[index];
    if (!trigger) return;

    const card = trigger.closest(".completed-card");
    const thumbnail = trigger.querySelector("img");
    const sourceSet = trigger.querySelector("source[srcset]")?.srcset;
    const cardLabel = card.querySelector("figcaption span");
    const cardTitle = card.querySelector("figcaption strong");

    activeIndex = index;
    updateSaved(card);
    if (sourceSet) {
      image.srcset = sourceSet;
      image.sizes = viewerImageSizes;
    } else {
      image.removeAttribute("srcset");
      image.removeAttribute("sizes");
    }
    frameStone(image,null,thumbnail);
    image.src = trigger.dataset.imageSrc;
    image.alt = thumbnail.alt;
    label.textContent = cardLabel.textContent;
    title.textContent = cardTitle.textContent;
    count.textContent = `${index + 1} ${spanish ? "de" : "of"} ${triggers.length}`;
    previousButton.disabled = index === 0;
    nextButton.disabled = index === triggers.length - 1;
    preloadImage(index - 1);
    preloadImage(index + 1);

    if (navigation) {
      window.dispatchEvent(new CustomEvent("gvg:gallery-navigate", {
        detail: {
          category: cardLabel.textContent,
          item: cardTitle.textContent,
          navigation,
        },
      }));
    }
  };

  function openSet(selected, list, returnTo, onlySaved) {
    if (!list.includes(selected)) return;
    previouslyFocused = returnTo;
    restoreFocusOnClose = true;
    savedOnly = onlySaved;
    triggers = list;
    showImage(triggers.indexOf(selected));
    viewer.showModal();
    document.body.classList.add("memorial-viewer-open");
    closeButton.focus({ preventScroll: true });
  }
  document.addEventListener("gvg:view-saved", ({detail}) => {
    openSet(detail.selected, detail.chosen, detail.returnTo, true);
  });
  keepPhoto.addEventListener("click", () => {
    const card = triggers[activeIndex].closest(".completed-card");
    card.querySelector(".keep").click();
    if (!savedOnly) {
      updateSaved(card);
      return;
    }
    triggers = triggers.filter(t => t.closest(".completed-card").querySelector(".keep[aria-pressed=true]"));
    if (!triggers.length) return closeViewer();
    showImage(Math.min(activeIndex, triggers.length - 1), "next");
    keepPhoto.focus({preventScroll:true});
  });
  allTriggers.forEach((trigger) => {
    if (trigger.tagName !== "BUTTON") return;
    trigger.addEventListener("click", () => {
      const group = allTriggers.filter(t => !t.closest(".completed-card").classList.contains("excluded"));
      const useFilter = group.includes(trigger);
      const isSaved = document.querySelector("#gallery .filters button:last-child[aria-pressed=true]");
      openSet(trigger, useFilter ? group : allTriggers, trigger, useFilter && !!isSaved);
    });
  });

  captions.forEach((caption, index) => {
    caption?.addEventListener("click", () => {
      allTriggers[index]?.click();
    });
  });

  previousButton.addEventListener("click", () => showImage(activeIndex - 1, "previous"));
  nextButton.addEventListener("click", () => showImage(activeIndex + 1, "next"));
  imageWrap.addEventListener("touchstart", (event) => {
    if (viewer.classList.contains("magnified") || event.touches.length !== 1) {
      swipeStart = null;
      return;
    }

    const touch = event.touches[0];
    swipeStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });
  imageWrap.addEventListener("touchend", (event) => {
    if (!swipeStart || event.changedTouches.length !== 1) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - swipeStart.x;
    const deltaY = touch.clientY - swipeStart.y;
    swipeStart = null;

    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.25) return;
    if (deltaX > 0 && !previousButton.disabled) {
      showImage(activeIndex - 1, "swipe-previous");
    } else if (deltaX < 0 && !nextButton.disabled) {
      showImage(activeIndex + 1, "swipe-next");
    }
  }, { passive: true });
  imageWrap.addEventListener("touchcancel", () => {
    swipeStart = null;
  }, { passive: true });
  inquiryLink.addEventListener("click", (event) => {
    event.preventDefault();

    const trigger = triggers[activeIndex];
    const card = trigger?.closest(".completed-card");
    const cardLabel = card?.querySelector("figcaption span")?.textContent.trim() || "Completed memorial";
    const cardTitle = card?.querySelector("figcaption strong")?.textContent.trim() || "Similar memorial";
    const contactForm = document.getElementById("contact-form");
    const startingPoint = contactForm?.querySelector('select[name="starting_point"]');
    const message = contactForm?.querySelector('textarea[name="message"]');

    updateGuidancePrefill(startingPoint, "Choosing a memorial style");
    updateGuidancePrefill(
      message,
      spanish ? `Me gustaría una lápida como esta: ${cardTitle}.` : `I'd like a memorial like this one: ${cardTitle}.`,
    );
    window.dispatchEvent(new CustomEvent("gvg:guidance-selected", {
      detail: { item: cardTitle },
    }));

    window.dispatchEvent(new CustomEvent("gvg:gallery-inquiry", {
      detail: { category: cardLabel, item: cardTitle },
    }));

    restoreFocusOnClose = false;
    pendingInquiryHandoff = true;
    closeViewer();
  });
  closeButton.addEventListener("click", closeViewer);
  viewer.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeViewer();
    } else if (event.key === "ArrowLeft" && !previousButton.disabled) {
      event.preventDefault();
      showImage(activeIndex - 1, "previous");
    } else if (event.key === "ArrowRight" && !nextButton.disabled) {
      event.preventDefault();
      showImage(activeIndex + 1, "next");
    }
  });
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) closeViewer();
  });
  viewer.addEventListener("close", () => {
    document.body.classList.remove("memorial-viewer-open");
    image.removeAttribute("src");
    image.removeAttribute("srcset");
    image.removeAttribute("sizes");
    activeIndex = -1;
    swipeStart = null;
    if (pendingInquiryHandoff) {
      const contactForm = document.getElementById("contact-form");
      const contactFormTitle = document.getElementById("contact-form-title");

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          const root = document.documentElement;
          const previousScrollBehavior = root.style.scrollBehavior;
          root.style.scrollBehavior = "auto";
          contactForm?.scrollIntoView({ block: "start" });
          window.history.pushState(null, "", "#contact-form");
          window.dispatchEvent(new CustomEvent("gvg:anchor-navigate", {
            detail: { hash: "#contact-form" },
          }));
          contactFormTitle?.focus({ preventScroll: true });
          window.requestAnimationFrame(() => {
            if (previousScrollBehavior) {
              root.style.scrollBehavior = previousScrollBehavior;
            } else {
              root.style.removeProperty("scroll-behavior");
            }
          });
        });
      });
    } else if (restoreFocusOnClose) {
      const destination = previouslyFocused?.getClientRects().length
        ? previouslyFocused : document.querySelector("#gallery .filters [aria-pressed=true]");
      if (!destination?.getClientRects().length) document.querySelector(".kind-picker select")?.focus({ preventScroll:true });
      destination?.focus({ preventScroll: true });
    }
    previouslyFocused = null;
    restoreFocusOnClose = true;
    pendingInquiryHandoff = false;
  });
})();
