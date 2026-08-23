(function () {
  "use strict";

  document.getElementById("year") && (document.getElementById("year").textContent = new Date().getFullYear());

  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute("content");

  /* ---------- Theme toggle ---------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const iconMoon = document.getElementById("themeIconMoon");
  const iconSun = document.getElementById("themeIconSun");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (iconMoon && iconSun) {
      iconMoon.style.display = theme === "dark" ? "block" : "none";
      iconSun.style.display = theme === "light" ? "block" : "none";
    }
  }

  const storedTheme = localStorage.getItem("theme");
  const systemPrefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  applyTheme(storedTheme || (systemPrefersLight ? "light" : "dark"));

  themeToggle && themeToggle.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("theme", next);
  });

  /* ---------- Mobile nav ---------- */
  const hamburger = document.getElementById("hamburgerBtn");
  const navLinks = document.getElementById("navLinks");
  hamburger && hamburger.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    hamburger.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });
  navLinks && navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      hamburger && hamburger.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  /* ---------- Project filter + search ---------- */
  const filterGroup = document.getElementById("filterGroup");
  const searchInput = document.getElementById("projectSearch");
  const grid = document.getElementById("projectGrid");
  const noResults = document.getElementById("noResults");

  let activeFilter = "all";
  let searchTerm = "";
  let debounceTimer;

  function applyFilters() {
    if (!grid) return;
    const cards = grid.querySelectorAll(".project-card");
    let visibleCount = 0;
    cards.forEach((card) => {
      const matchesFilter = activeFilter === "all" || card.dataset.category === activeFilter;
      const matchesSearch = !searchTerm || card.dataset.name.includes(searchTerm);
      const visible = matchesFilter && matchesSearch;
      card.style.display = visible ? "" : "none";
      if (visible) visibleCount++;
    });
    if (noResults) noResults.hidden = visibleCount !== 0;
  }

  filterGroup && filterGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    filterGroup.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    applyFilters();
  });

  searchInput && searchInput.addEventListener("input", (e) => {
    clearTimeout(debounceTimer);
    const value = e.target.value;
    debounceTimer = setTimeout(() => {
      searchTerm = value.trim().toLowerCase();
      applyFilters();
    }, 220);
  });

  /* ---------- Toasts ---------- */
  function showToast(message, type) {
    const container = document.getElementById("toastContainer");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type || ""}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
  }

  /* ---------- Contact form ---------- */
  const contactForm = document.getElementById("contactForm");
  const contactMsg = document.getElementById("contactFormMsg");
  const contactSubmit = document.getElementById("contactSubmit");

  contactForm && contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const formData = new FormData(contactForm);
    contactSubmit.disabled = true;
    contactSubmit.textContent = "Sending…";
    contactMsg.textContent = "";
    contactMsg.className = "form-message";

    try {
      const res = await fetch(contactForm.action || "/contact", {
        method: "POST",
        body: formData,
        headers: csrfToken ? { "X-CSRFToken": csrfToken } : {},
      });
      const data = await res.json();
      if (data.success) {
        contactMsg.textContent = data.message || "Thanks — your message has been sent.";
        contactMsg.classList.add("success");
        contactForm.reset();
        showToast("Message sent successfully.", "success");
      } else {
        contactMsg.textContent = (data.errors || ["Something went wrong."]).join(" ");
        contactMsg.classList.add("error");
      }
    } catch (err) {
      contactMsg.textContent = "Network error — please try again.";
      contactMsg.classList.add("error");
    } finally {
      contactSubmit.disabled = false;
      contactSubmit.textContent = "Send Message";
    }
  });
})();
