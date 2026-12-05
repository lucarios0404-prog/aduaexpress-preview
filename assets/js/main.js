(() => {
  const FORM_ENDPOINT = "https://formsubmit.co/ajax/info@aduaexpressem.com";
  const WHATSAPP_URL = "https://wa.me/18093103649?text=Hola%20AduaExpress%2C%20deseo%20m%C3%A1s%20informaci%C3%B3n%20sobre%20sus%20servicios.";

  function initMobileMenu() {
    const burger = document.querySelector(".burger.block-header__hamburger-menu");
    const dropdown = document.querySelector(".block-header-layout-mobile__dropdown");
    if (!burger || !dropdown) return;

    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Abrir menú de navegación");

    const setMenuState = (isOpen) => {
      burger.classList.toggle("burger--open", isOpen);
      dropdown.classList.toggle("block-header-layout-mobile__dropdown--open", isOpen);
      burger.setAttribute("aria-expanded", String(isOpen));
    };

    burger.addEventListener("click", (event) => {
      event.stopPropagation();
      const nextState = !burger.classList.contains("burger--open");
      setMenuState(nextState);
    });

    dropdown.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("click", (event) => {
      if (!burger.contains(event.target) && !dropdown.contains(event.target)) {
        setMenuState(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenuState(false);
    });
  }

  function initYouTubePlayers() {
    document.querySelectorAll("[data-youtube-id]").forEach((container) => {
      const videoId = container.getAttribute("data-youtube-id");
      const playButton = container.querySelector(".video__play");
      if (!videoId || !playButton) return;

      const mountIframe = () => {
        const iframe = document.createElement("iframe");
        iframe.className = "video__iframe";
        iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
        iframe.title = "Video AduaExpress";
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        container.innerHTML = "";
        container.appendChild(iframe);
      };

      playButton.addEventListener("click", mountIframe);
      container.addEventListener("click", mountIframe, { once: true });
    });
  }

  function ensureFormStatusBox(form) {
    let box = form.querySelector(".ae-form-status");
    if (!box) {
      box = document.createElement("div");
      box.className = "ae-form-status";
      box.setAttribute("role", "status");
      box.setAttribute("aria-live", "polite");
      form.appendChild(box);
    }
    return box;
  }

  function setStatus(box, type, htmlContent) {
    box.className = `ae-form-status ae-form-status--${type}`;
    box.innerHTML = htmlContent;
  }

  function initContactForms() {
    document.querySelectorAll("form.form__control").forEach((form) => {
      const honeypot = document.createElement("input");
      honeypot.type = "text";
      honeypot.name = "_honey";
      honeypot.className = "ae-honeypot";
      honeypot.tabIndex = -1;
      honeypot.autocomplete = "off";
      form.appendChild(honeypot);

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (honeypot.value.trim() !== "") return;

        const nameInput = form.querySelector("#NOMBRE, [name='nombre']");
        const lastNameInput = form.querySelector("#APELLIDOS, [name='apellidos']");
        const emailInput = form.querySelector("#EMAIL, [name='email']");
        const messageInput = form.querySelector("#CONSULTA, [name='consulta']");
        const submitBtn = form.querySelector("button[type='submit'], .form__button");
        const statusBox = ensureFormStatusBox(form);

        const nombre = nameInput ? nameInput.value.trim() : "";
        const apellidos = lastNameInput ? lastNameInput.value.trim() : "";
        const email = emailInput ? emailInput.value.trim() : "";
        const consulta = messageInput ? messageInput.value.trim() : "";

        if (!nombre || !email || !consulta) {
          setStatus(statusBox, "error", "Por favor completa tu nombre, email y consulta antes de enviar.");
          return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setStatus(statusBox, "error", "Por favor introduce una dirección de correo electrónico válida.");
          return;
        }

        const originalLabel = submitBtn ? submitBtn.textContent : "ENVIAR";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "ENVIANDO...";
        }
        setStatus(statusBox, "loading", "Enviando tu consulta...");

        try {
          const response = await fetch(FORM_ENDPOINT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              Nombre: nombre,
              Apellidos: apellidos,
              Email: email,
              Consulta: consulta,
              Pagina: window.location.href,
              _subject: `Nueva consulta web AduaExpress - ${nombre}`,
              _template: "table",
              _captcha: "false",
            }),
          });

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          form.reset();
          setStatus(
            statusBox,
            "success",
            "¡Gracias! Hemos recibido tu consulta y te responderemos a la mayor brevedad."
          );
        } catch (_err) {
          setStatus(
            statusBox,
            "error",
            `No pudimos enviar el formulario ahora mismo. Escríbenos directo por <a href="${WHATSAPP_URL}" target="_blank" rel="noopener noreferrer">WhatsApp (+1 809-310-3649)</a> o a <a href="mailto:info@aduaexpressem.com">info@aduaexpressem.com</a>.`
          );
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalLabel;
          }
        }
      });
    });
  }

  function initAnimations() {
    document.querySelectorAll("[data-animation-role]").forEach((el) => {
      el.setAttribute("data-animation-state", "active");
      el.classList.add("loaded");
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMobileMenu();
    initYouTubePlayers();
    initContactForms();
    initAnimations();
  });
})();
