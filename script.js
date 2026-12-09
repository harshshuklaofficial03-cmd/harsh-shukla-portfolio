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

  /* ------------------------------------------------------------------------
     Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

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
    document.body.classList.toggle("menu-open", isOpen);
  };

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isOpen);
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
      if (window.innerWidth > 900) {
        setMenuState(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Sticky Header Scroll State & Deterministic Active Section Indicator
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

  const trackedSections = navLinks
    .map((link) => link.getAttribute("href")?.slice(1))
    .filter(Boolean)
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("href")?.slice(1);
      if (targetId) {
        setActiveNav(targetId);
      }
      setMenuState(false);
    });
  });

  const updateScrollState = () => {
    if (header) {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    }

    if (trackedSections.length === 0) return;

    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 24;

    if (atBottom) {
      setActiveNav(trackedSections[trackedSections.length - 1].id);
      return;
    }

    const headerOffset = (header ? header.offsetHeight : 68) + 88;
    let currentId = trackedSections[0].id;

    for (const section of trackedSections) {
      if (section.getBoundingClientRect().top <= headerOffset) {
        currentId = section.id;
      } else {
        break;
      }
    }

    setActiveNav(currentId);
  };

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(() => {
          if (window.scrollY > 10) {
    window.requestAnimationFrame(updateScrollState);
  }
          scrollTicking = false;
        });
      }
    },
    { passive: true }
  );

  if (window.scrollY > 10) {
    window.requestAnimationFrame(updateScrollState);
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
        threshold: 0.06,
        rootMargin: "0px 0px -24px 0px"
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
      const email =
        copyEmailBtn.dataset.email || "harshshuklaofficial03@gmail.com";
      const originalLabel = "Copy";
      let copied = false;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        try {
          const tempInput = document.createElement("input");
          tempInput.value = email;
          tempInput.setAttribute("readonly", "");
          tempInput.style.position = "fixed";
          tempInput.style.opacity = "0";
          document.body.appendChild(tempInput);
          tempInput.select();
          copied = document.execCommand("copy");
          document.body.removeChild(tempInput);
        } catch {
          copied = false;
        }
      }

      if (copied) {
        copyEmailBtn.textContent = "Copied";
        if (copyStatus) {
          copyStatus.textContent = "Email address copied to clipboard.";
        }

        window.setTimeout(() => {
          copyEmailBtn.textContent = originalLabel;
        }, 2200);
      } else if (copyStatus) {
        copyStatus.textContent =
          "Unable to copy automatically. Email: " + email;
      }
    });
  }
})();
