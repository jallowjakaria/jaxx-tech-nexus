// Category filtering and accessible project quick-view dialog.
window.addEventListener("DOMContentLoaded", () => {
  const filterButtons = [...document.querySelectorAll(".filter-btn")];
  const projectCards = [...document.querySelectorAll(".project-card")];
  const modal = document.querySelector("#projectModal");
  const modalPanel = modal.querySelector(".modal-panel");
  const modalTitle = modal.querySelector("#modalTitle");
  const modalCategory = modal.querySelector("#modalCategory");
  const modalDescription = modal.querySelector("#modalDescription");
  const modalTools = modal.querySelector("#modalTools");
  const modalAction = modal.querySelector("#modalAction");
  const modalImage = modal.querySelector("#modalImage");
  const menuToggle = document.querySelector(".menu-toggle");
  const primaryNav = document.querySelector("#primaryNav");
  let lastFocusedElement = null;

  // Avoid navigating to a relative URL before the owner replaces a placeholder.
  document.querySelectorAll('a[href^="YOUR_"]').forEach((link) => {
    link.setAttribute("aria-disabled", "true");
    link.addEventListener("click", (event) => event.preventDefault());
  });

  // Image files are optional; hide a missing image to reveal the card's gradient.
  document.querySelectorAll(".project-img").forEach((image) => {
    image.addEventListener(
      "error",
      () => image.classList.add("image-missing"),
      { once: true },
    );
    if (image.complete && image.naturalWidth === 0)
      image.classList.add("image-missing");
  });

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.category;
      filterButtons.forEach((filter) => {
        const selected = filter === button;
        filter.classList.toggle("active", selected);
        filter.setAttribute("aria-pressed", String(selected));
      });
      projectCards.forEach((card) => {
        card.hidden = category !== "all" && card.dataset.category !== category;
      });
    });
  });

  function openProject(card, trigger) {
    lastFocusedElement = trigger;
    modalTitle.textContent = card.querySelector(".project-title").textContent;
    modalCategory.textContent = card.querySelector(".badge").textContent;
    modalDescription.textContent =
      card.dataset.fullDescription ||
      card.querySelector(".project-desc").textContent;
    modalTools.textContent = card.dataset.tools || "Details coming soon";
    const cardImage = card.querySelector(".project-img");
    modalImage.alt = cardImage.alt;
    modalImage.classList.remove("image-missing");
    modalImage.onerror = () => modalImage.classList.add("image-missing");
    modalImage.src = cardImage.getAttribute("src");
    if (modalImage.complete && modalImage.naturalWidth === 0) {
      modalImage.classList.add("image-missing");
    }

    const projectUrl = card.dataset.link || "#";
    const hasDestination =
      projectUrl !== "#" && !projectUrl.startsWith("YOUR_");
    modalAction.href = projectUrl;
    modalAction.classList.toggle("is-disabled", !hasDestination);
    modalAction.setAttribute("aria-disabled", String(!hasDestination));
    modalAction.innerHTML = hasDestination
      ? 'View project <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>'
      : "Project link coming soon";
    modalAction.tabIndex = hasDestination ? 0 : -1;

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modal.querySelector(".modal-close").focus();
  }

  function closeProject() {
    if (!modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    lastFocusedElement?.focus();
  }

  projectCards.forEach((card) => {
    const trigger = card.querySelector(".project-link");
    trigger.addEventListener("click", () => openProject(card, trigger));
  });

  modal.querySelectorAll("[data-modal-close]").forEach((element) => {
    element.addEventListener("click", closeProject);
  });

  menuToggle.addEventListener("click", () => {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute(
      "aria-label",
      isExpanded ? "Open navigation menu" : "Close navigation menu",
    );
    primaryNav.classList.toggle("is-open", !isExpanded);
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      primaryNav.classList.remove("is-open");
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
      primaryNav.classList.remove("is-open");
      menuToggle.focus();
    }
    if (!modal.classList.contains("is-open")) return;
    if (event.key === "Escape") closeProject();
    if (event.key === "Tab") {
      const focusable = [
        ...modalPanel.querySelectorAll(
          'button:not([disabled]), a[href]:not([tabindex="-1"])',
        ),
      ];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
});
