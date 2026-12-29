(function () {
  const contactForm = document.querySelector('form[name="contact"]');
  const submitButton = contactForm?.querySelector('button[type="submit"]');
  if (!contactForm || !submitButton) return;

  const spanish = document.documentElement.lang.startsWith("es");
  const text = spanish
    ? {
        name: "Por favor, escriba su nombre.",
        nameAndContact: "Por favor, escriba su nombre y un teléfono o correo electrónico.",
        reviewOne: "Por favor, revise el campo marcado.",
        reviewMany: "Por favor, revise los campos marcados.",
        contact: "Por favor, escriba un teléfono o correo electrónico.",
        phoneDigits: "Por favor, escriba un teléfono de al menos 7 dígitos.",
        fileSize: "Por favor, elija un archivo de menos de 8 MB.",
        sending: "Enviando...",
      }
    : {
        name: "Please enter your name.",
        nameAndContact: "Please enter your name and a phone number or email address.",
        reviewOne: "Please check the marked field.",
        reviewMany: "Please check the marked fields.",
        contact: "Please enter a phone number or email address.",
        phoneDigits: "Please enter a phone number with at least 7 digits.",
        fileSize: "Please choose a file smaller than 8 MB.",
        sending: "Sending...",
      };

  const formStatus = contactForm.querySelector("[data-form-status]");
  const referenceFile = contactForm.querySelector('input[name="reference_file"]');
  const fileHelp = contactForm.querySelector("[data-file-help]");
  const optionalDetails = contactForm.querySelector(".contact-form-details");
  const guidanceContext = contactForm.querySelector("[data-guidance-context]");
  const guidanceContextText = contactForm.querySelector("[data-guidance-context-text]");
  const guidanceContextReview = contactForm.querySelector("[data-guidance-context-review]");
  const removeDesign = contactForm.querySelector("[data-remove-design]");
  const guidanceLinks = Array.from(document.querySelectorAll("[data-guidance-starting-point]"));
  // The same photo has different captions in English and Spanish.
  const designs = new Map();
  document.querySelectorAll(".completed-card-trigger").forEach((link) => {
    const caption = link.closest(".completed-card")?.querySelector("figcaption strong")?.textContent.trim();
    if (caption) designs.set(new URL(link.href).pathname, caption);
  });
  const guidanceItem = contactForm.querySelector('input[name="guidance_item"]');
  const startingPoint = contactForm.querySelector('select[name="starting_point"]');
  const name = contactForm.querySelector('input[name="name"]');
  const phone = contactForm.querySelector('input[name="phone"]');
  const email = contactForm.querySelector('input[name="email"]');
  const message = contactForm.querySelector('textarea[name="message"]');
  const defaultFileHelp = fileHelp?.textContent.trim() || "";
  const defaultSubmitLabel = submitButton.textContent.trim();
  const attributionStorageKey = "gvg_contact_attribution_v1";
  const attributionFieldNames = [
    "traffic_source",
    "landing_path",
    "referrer_host",
    "utm_source",
    "utm_medium",
    "utm_campaign",
  ];
  const draftStorageKey = "gvg_contact_draft_v1";
  const draftFieldNames = ["name", "phone", "email", "starting_point", "cemetery", "message"];
  let designPath = "";
  let draftSaveTimer;
  contactForm.noValidate = true;

  const getDraftField = (name) => contactForm.elements.namedItem(name);

  const hasVisitorOptionalDetails = () => {
    const hasEditedGuidance = [startingPoint, message].some(
      (field) => field?.value.trim() && field.value !== field.dataset.guidancePrefill,
    );
    return hasEditedGuidance || Boolean(referenceFile?.files?.length);
  };

  const renderGuidance = () => {
    const topic = startingPoint.value ? startingPoint.selectedOptions[0].textContent.trim() : "";
    const summary = [topic, designs.get(designPath)].filter(Boolean).join(" · ");
    guidanceItem.value = summary;
    guidanceContextText.textContent = summary;
    guidanceContext.hidden = !summary;
    removeDesign.hidden = !designPath;
  };

  const suggestedMessage = () => {
    const link = guidanceLinks.find((item) => item.dataset.guidanceStartingPoint === startingPoint.value);
    const suggestion = link?.dataset.guidanceMessage || "";
    const design = designs.get(designPath);
    if (!design) return suggestion;
    if (["Choosing a memorial style", "A free written quote"].includes(startingPoint.value)) {
      return spanish
        ? `Me gustaría una lápida como esta: ${design}.`
        : `I'd like a memorial like this one: ${design}.`;
    }
    const reference = spanish ? `Ejemplo de diseño: ${design}.` : `Design reference: ${design}.`;
    return [suggestion, reference].filter(Boolean).join("\n");
  };

  // Never replace a visitor's own wording with a suggestion.
  const prefillMessage = (value = suggestedMessage()) => {
    if (message.value && message.value !== message.dataset.guidancePrefill) return;
    message.value = value;
    if (message.value) message.dataset.guidancePrefill = message.value;
    else delete message.dataset.guidancePrefill;
  };

  const syncGuidanceReviewControl = () => {
    if (!guidanceContextReview || !optionalDetails) return;
    const detailsOpen = optionalDetails.open;
    guidanceContextReview.hidden = detailsOpen;
    guidanceContextReview.setAttribute("aria-expanded", String(detailsOpen));
  };

  optionalDetails?.addEventListener("toggle", syncGuidanceReviewControl);

  const setAttributionFields = () => {
    const searchParams = new URLSearchParams(window.location.search);
    let referrerHost = "";
    try {
      const referrerUrl = new URL(document.referrer);
      if (referrerUrl.origin !== window.location.origin) referrerHost = referrerUrl.hostname;
    } catch (_) {
      // Direct visits and privacy-restricted referrers have no usable host.
    }

    const currentAttribution = {
      traffic_source: searchParams.get("utm_source") || referrerHost || "direct",
      landing_path: window.location.pathname,
      referrer_host: referrerHost,
      utm_source: searchParams.get("utm_source") || "",
      utm_medium: searchParams.get("utm_medium") || "",
      utm_campaign: searchParams.get("utm_campaign") || "",
    };
    let attribution = currentAttribution;

    try {
      const storedAttribution = JSON.parse(window.sessionStorage.getItem(attributionStorageKey) || "null");
      if (storedAttribution && typeof storedAttribution === "object") {
        attribution = storedAttribution;
      } else {
        window.sessionStorage.setItem(attributionStorageKey, JSON.stringify(currentAttribution));
      }
    } catch (_) {
      // Attribution still applies to this submission when session storage is unavailable.
    }

    attributionFieldNames.forEach((fieldName) => {
      const field = contactForm.elements.namedItem(fieldName);
      const value = attribution[fieldName];
      if (field instanceof HTMLInputElement && typeof value === "string") {
        field.value = value.slice(0, 120);
      }
    });
  };

  setAttributionFields();

  const saveDraft = () => {
    const values = {};
    const guidancePrefills = {};

    draftFieldNames.forEach((name) => {
      const field = getDraftField(name);
      if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) {
        return;
      }

      if (field.value) values[name] = field.value;
      if (field.value && field.value === field.dataset.guidancePrefill) guidancePrefills[name] = field.value;
    });

    try {
      if (designPath || Object.keys(values).length) {
        window.sessionStorage.setItem(
          draftStorageKey,
          JSON.stringify({ values, guidancePrefills, designPath }),
        );
      } else {
        window.sessionStorage.removeItem(draftStorageKey);
      }
    } catch (_) {
      // The form remains fully usable when session storage is unavailable.
    }
  };

  const scheduleDraftSave = () => {
    window.clearTimeout(draftSaveTimer);
    draftSaveTimer = window.setTimeout(saveDraft, 180);
  };

  const restoreDraft = () => {
    let draft;
    try {
      draft = JSON.parse(window.sessionStorage.getItem(draftStorageKey) || "null");
    } catch (_) {
      return;
    }
    if (!draft?.values || typeof draft.values !== "object") return;

    draftFieldNames.forEach((name) => {
      const field = getDraftField(name);
      const value = draft.values[name];
      if (
        !(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) ||
        typeof value !== "string" ||
        field.value
      ) {
        return;
      }

      if (field instanceof HTMLSelectElement && !Array.from(field.options).some((option) => option.value === value)) {
        return;
      }

      field.value = field.maxLength > 0 ? value.slice(0, field.maxLength) : value;
      if (draft.guidancePrefills?.[name] === value) {
        field.dataset.guidancePrefill = value;
      }
    });

    if (designs.has(draft.designPath)) {
      designPath = draft.designPath;
    } else if (draft.guidanceContext) {
      // Older drafts stored only the caption.
      designPath = Array.from(designs).find(([, title]) => title === draft.guidanceContext)?.[0] || "";
    }
    if (message.dataset.guidancePrefill) {
      const localized = suggestedMessage();
      if (localized) prefillMessage(localized);
      else delete message.dataset.guidancePrefill;
    }
    renderGuidance();
    if (hasVisitorOptionalDetails()) optionalDetails.open = true;
  };

  restoreDraft();
  syncGuidanceReviewControl();
  contactForm.addEventListener("input", scheduleDraftSave);
  contactForm.addEventListener("change", scheduleDraftSave);
  window.addEventListener("pagehide", saveDraft);

  const applySuggestion = (topic, openDetails = false) => {
    if (topic) {
      startingPoint.value = topic;
      startingPoint.dataset.guidancePrefill = topic;
    }
    prefillMessage();
    renderGuidance();
    optionalDetails.open = openDetails || hasVisitorOptionalDetails();
    saveDraft();
  };

  guidanceLinks.forEach((link) => {
    link.addEventListener("click", () => {
      applySuggestion(link.dataset.guidanceStartingPoint, link.dataset.guidanceOpenDetails === "true");
    });
  });

  window.addEventListener("gvg:gallery-inquiry", (event) => {
    if (!designs.has(event.detail?.designPath)) return;
    designPath = event.detail.designPath;
    applySuggestion(startingPoint.value ? null : "Choosing a memorial style");
  });

  const updateTopic = () => {
    delete startingPoint.dataset.guidancePrefill;
    if (message.dataset.guidancePrefill) prefillMessage();
    renderGuidance();
  };
  startingPoint.addEventListener("input", updateTopic);
  startingPoint.addEventListener("change", updateTopic);
  message.addEventListener("input", () => {
    delete message.dataset.guidancePrefill;
  });

  removeDesign.addEventListener("click", () => {
    designPath = "";
    if (message.dataset.guidancePrefill) prefillMessage();
    renderGuidance();
    saveDraft();
    if (optionalDetails.open) startingPoint.focus();
    else if (guidanceContext.hidden) name.focus();
    else guidanceContextReview.focus();
  });

  guidanceContextReview?.addEventListener("click", () => {
    if (!optionalDetails) return;
    optionalDetails.open = true;
    optionalDetails.querySelector("summary")?.focus();
  });

  const getErrorElement = (field) => {
    const errorTarget = field.dataset.errorTarget;
    return errorTarget ? document.getElementById(errorTarget) : null;
  };

  const getFieldValidationMessage = (field) => {
    if (field.validity.valueMissing) {
      if (field.getAttribute("name") === "name") return text.name;
    }

    if (field.getAttribute("name") === "phone" && field.validity.customError) {
      return field.validationMessage;
    }

    return (
      field.dataset.validationMessage ||
      field.validationMessage ||
      text.reviewOne
    );
  };

  const showFormStatus = () => {
    if (!formStatus) return;
    const invalidFields = Array.from(
      contactForm.querySelectorAll("input:invalid, select:invalid, textarea:invalid"),
    );
    const invalidNames = new Set(invalidFields.map((field) => field.getAttribute("name")));

    if (
      invalidNames.has("name") &&
      invalidNames.has("phone") &&
      !phone?.value.trim() &&
      !email?.value.trim()
    ) {
      formStatus.textContent = text.nameAndContact;
    } else if (invalidFields.length === 1) {
      formStatus.textContent = getFieldValidationMessage(invalidFields[0]);
    } else {
      formStatus.textContent = text.reviewMany;
    }
    formStatus.hidden = false;
  };

  const updateFormStatus = () => {
    if (!formStatus) return;
    const hasVisibleError =
      contactForm.querySelector('.field-error:not([hidden])') ||
      contactForm.querySelector("[data-file-help].is-error");
    if (hasVisibleError) return;
    formStatus.hidden = true;
    formStatus.textContent = "";
  };

  const showFieldError = (field) => {
    field.setAttribute("aria-invalid", "true");
    const error = getErrorElement(field);
    if (!error) return;
    error.textContent = getFieldValidationMessage(field);
    error.hidden = false;
  };

  const clearFieldError = (field) => {
    field.removeAttribute("aria-invalid");
    const error = getErrorElement(field);
    if (!error) return;
    error.hidden = true;
    error.textContent = "";
  };

  const updateContactMethodValidity = () => {
    if (!phone) return;
    const digitCount = phone.value.replace(/\D/g, "").length;
    let message = "";
    if (!phone.value.trim() && !email?.value.trim()) {
      message = text.contact;
    } else if (phone.value.trim() && digitCount < 7) {
      message = text.phoneDigits;
    }
    phone.setCustomValidity(message);
    if (!message) {
      clearFieldError(phone);
      updateFormStatus();
    }
  };

  phone?.addEventListener("input", updateContactMethodValidity);
  email?.addEventListener("input", updateContactMethodValidity);
  name?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.isComposing || !phone) return;
    event.preventDefault();
    phone.focus();
  });

  contactForm.addEventListener(
    "invalid",
    (event) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) {
        return;
      }
      showFieldError(field);
      showFormStatus();
    },
    true,
  );

  const clearValidField = (event) => {
    const field = event.target;
    if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement)) {
      return;
    }
    if (!field.validity.valid) return;
    clearFieldError(field);
    updateFormStatus();
  };

  contactForm.addEventListener("input", clearValidField);
  contactForm.addEventListener("change", clearValidField);

  if (referenceFile && fileHelp) {
    const maxFileSize = 8 * 1024 * 1024;

    referenceFile.addEventListener("change", () => {
      const file = referenceFile.files?.[0];
      referenceFile.setCustomValidity("");
      referenceFile.removeAttribute("aria-invalid");
      fileHelp.classList.remove("is-error");
      fileHelp.textContent = defaultFileHelp;

      if (!file || file.size <= maxFileSize) {
        updateFormStatus();
        return;
      }

      const message = text.fileSize;
      referenceFile.setCustomValidity(message);
      referenceFile.setAttribute("aria-invalid", "true");
      fileHelp.classList.add("is-error");
      fileHelp.textContent = message;
      showFormStatus();
      referenceFile.reportValidity();
    });
  }

  const resetSubmitButton = () => {
    submitButton.disabled = false;
    submitButton.removeAttribute("aria-busy");
    submitButton.textContent = defaultSubmitLabel;
  };

  contactForm.addEventListener("submit", (event) => {
    if (submitButton.disabled) {
      event.preventDefault();
      return;
    }

    updateContactMethodValidity();
    if (!contactForm.checkValidity()) {
      event.preventDefault();
      const firstInvalidField = contactForm.querySelector(
        "input:invalid, select:invalid, textarea:invalid",
      );
      firstInvalidField?.focus({ preventScroll: true });
      const invalidScrollTarget =
        firstInvalidField === name || firstInvalidField === phone
          ? contactForm
          : firstInvalidField?.closest(".field") || firstInvalidField || contactForm;
      invalidScrollTarget.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start",
      });
      return;
    }

    if (formStatus) {
      formStatus.hidden = true;
      formStatus.textContent = "";
    }
    try {
      window.sessionStorage.setItem("gvg_contact_draft_submitted", "true");
      // The thank-you page reads this to send Spanish senders to /es/gracias/.
      const language = contactForm.querySelector('input[name="language"]')?.value || "English";
      window.sessionStorage.setItem("gvg_contact_language", language);
    } catch (_) {
      // Successful submission does not depend on session storage.
    }
    submitButton.disabled = true;
    submitButton.setAttribute("aria-busy", "true");
    submitButton.textContent = text.sending;
  });

  window.addEventListener("pageshow", resetSubmitButton);
})();
