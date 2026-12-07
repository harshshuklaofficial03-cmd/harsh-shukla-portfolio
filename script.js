(() => {
  "use strict";

  const root = document.documentElement;
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const primaryNav = document.getElementById("primaryNav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const revealSections = Array.from(document.querySelectorAll(".reveal"));
  const yearEl = document.getElementById("currentYear");
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const copyStatus = document.getElementById("copyStatus");
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  /* ------------------------------------------------------------------------
     Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  const updateHeaderScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  updateHeaderScroll();
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });

  /* ------------------------------------------------------------------------
     Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const setMenuState = (isOpen) => {
    if (!menuToggle || !primaryNav) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
    primaryNav.classList.toggle("is-open", isOpen);
  };

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isOpen);
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        menuToggle.getAttribute("aria-expanded") === "true"
      ) {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        menuToggle.getAttribute("aria-expanded") === "true" &&
        !primaryNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMenuState(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) {
        setMenuState(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Active Section Indicator
     ------------------------------------------------------------------------ */
  const setActiveNav = (sectionId) => {
    navLinks.forEach((link) => {
      const targetId = link.getAttribute("href")?.slice(1);
      const isMatch = targetId === sectionId;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const trackedSectionIds = navLinks
    .map((link) => link.getAttribute("href")?.slice(1))
    .filter(Boolean);

  const trackedSections = trackedSectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ("IntersectionObserver" in window && trackedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          setActiveNav(visible[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0.05, 0.25, 0.5]
      }
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     Reveal-on-Scroll (Respects prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (
    !prefersReducedMotion &&
    "IntersectionObserver" in window &&
    revealSections.length > 0
  ) {
    root.classList.add("js-ready");

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -40px 0px"
      }
    );

    revealSections.forEach((section) => revealObserver.observe(section));
  } else {
    revealSections.forEach((section) => section.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     Copy Email Helper
     ------------------------------------------------------------------------ */
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email || "harshshuklaofficial03@gmail.com";
      const originalLabel = "Copy email";

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const tempInput = document.createElement("input");
          tempInput.value = email;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand("copy");
          document.body.removeChild(tempInput);
        }

        copyEmailBtn.textContent = "Copied";
        if (copyStatus) {
          copyStatus.textContent = "Email address copied to clipboard.";
        }

        window.setTimeout(() => {
          copyEmailBtn.textContent = originalLabel;
        }, 2200);
      } catch {
        if (copyStatus) {
          copyStatus.textContent =
            "Unable to copy automatically. Email: " + email;
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Contact Form Validation & Honest Mailto Composition
     ------------------------------------------------------------------------ */
  if (contactForm) {
    const nameInput = document.getElementById("contactName");
    const emailInput = document.getElementById("contactEmail");
    const messageInput = document.getElementById("contactMessage");

    const validators = {
      contactName: (value) => {
        const trimmed = value.trim();
        if (!trimmed) return "Please enter your name.";
        if (trimmed.length < 2) {
          return "Name should be at least 2 characters long.";
        }
        return "";
      },
      contactEmail: (value) => {
        const trimmed = value.trim();
        if (!trimmed) return "Please enter your email address.";
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailPattern.test(trimmed)) {
          return "Please enter a valid email address.";
        }
        return "";
      },
      contactMessage: (value) => {
        const trimmed = value.trim();
        if (!trimmed) return "Please enter a brief message.";
        if (trimmed.length < 10) {
          return "Message should be at least 10 characters long.";
        }
        return "";
      }
    };

    const validateField = (input) => {
      if (!input) return true;
      const errorEl = document.getElementById(input.id + "Error");
      const errorMsg = validators[input.id]
        ? validators[input.id](input.value)
        : "";

      if (errorMsg) {
        input.setAttribute("aria-invalid", "true");
        if (errorEl) errorEl.textContent = errorMsg;
        return false;
      }

      input.removeAttribute("aria-invalid");
      if (errorEl) errorEl.textContent = "";
      return true;
    };

    const setStatus = (type, message) => {
      if (!formStatus) return;
      formStatus.className = "form-status is-visible is-" + type;
      formStatus.textContent = message;
    };

    [nameInput, emailInput, messageInput].forEach((input) => {
      if (!input) return;

      input.addEventListener("blur", () => {
        if (input.value.trim() !== "" || input.hasAttribute("aria-invalid")) {
          validateField(input);
        }
      });

      input.addEventListener("input", () => {
        if (input.hasAttribute("aria-invalid")) {
          validateField(input);
        }
      });
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const fields = [nameInput, emailInput, messageInput];
      const invalidFields = fields.filter((field) => !validateField(field));

      if (invalidFields.length > 0) {
        setStatus(
          "error",
          "Please fix the highlighted field(s) before composing your email."
        );
        invalidFields[0].focus();
        return;
      }

      const senderName = nameInput.value.trim();
      const senderEmail = emailInput.value.trim();
      const senderMessage = messageInput.value.trim();

      const subject = encodeURIComponent(
        `Portfolio Inquiry from ${senderName}`
      );
      const body = encodeURIComponent(
        `Name: ${senderName}\nEmail: ${senderEmail}\n\n${senderMessage}`
      );

      const mailtoUrl = `mailto:harshshuklaofficial03@gmail.com?subject=${subject}&body=${body}`;
      window.location.href = mailtoUrl;

      setStatus(
        "success",
        "Your default email client should open with a pre-filled draft to harshshuklaofficial03@gmail.com. If you use webmail, you can copy the email address on the left."
      );
    });
  }
})();
