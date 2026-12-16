(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Print / PDF Export Triggers
     ------------------------------------------------------------------------ */
  const printButtons = [
    document.getElementById("printBtn"),
    document.getElementById("footerPrintBtn"),
  ].filter(Boolean);

  printButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const imgs = Array.from(document.querySelectorAll("img"));
      await Promise.all(
        imgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise((resolve) => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
              })
        )
      );
      window.print();
    });
  });

  /* ------------------------------------------------------------------------
     2. Email Copy to Clipboard
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const copyToast = document.getElementById("copyToast");
  let toastTimer = null;

  if (copyEmailBtn && copyToast) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email || "hbjw123@gmail.com";
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(email);
        } else {
          const temp = document.createElement("textarea");
          temp.value = email;
          temp.style.position = "fixed";
          temp.style.opacity = "0";
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
        }
        copyToast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => copyToast.classList.remove("show"), 2200);
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Project Category Filtering
     ------------------------------------------------------------------------ */
  const filterTabs = Array.from(document.querySelectorAll(".filter-tab"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;

      filterTabs.forEach((t) => {
        const isActive = t === tab;
        t.classList.toggle("active", isActive);
        t.setAttribute("aria-selected", String(isActive));
      });

      projectCards.forEach((card) => {
        const category = card.dataset.category;
        const visible = filter === "all" || category === filter;
        card.classList.toggle("hidden", !visible);
      });
    });
  });

  /* ------------------------------------------------------------------------
     4. Horizontal Gallery Scroll Controls
     ------------------------------------------------------------------------ */
  document.querySelectorAll(".gallery-wrapper").forEach((wrapper) => {
    const strip = wrapper.querySelector(".gallery-strip");
    if (!strip) return;

    wrapper.querySelectorAll(".gallery-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = Number(btn.dataset.dir || 1);
        const amount = Math.max(280, Math.round(strip.clientWidth * 0.72));
        strip.scrollBy({ left: dir * amount, behavior: "smooth" });
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. Fullscreen Screenshot Lightbox (Single & Panoramic Pairs)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("lightbox");
  const lightboxMedia = document.getElementById("lightboxMedia");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  let activeItems = [];
  let activeIndex = 0;

  function renderLightboxItem() {
    const item = activeItems[activeIndex];
    if (!item || !lightboxMedia) return;

    const sources = (item.dataset.src || "").split(",").map((s) => s.trim()).filter(Boolean);
    lightboxMedia.innerHTML = "";
    lightboxMedia.classList.toggle("panoramic", sources.length > 1);

    sources.forEach((src, i) => {
      const img = document.createElement("img");
      img.src = src;
      img.alt = item.dataset.caption ? `${item.dataset.caption}${sources.length > 1 ? ` (${i + 1})` : ""}` : "앱 스크린샷";
      lightboxMedia.appendChild(img);
    });

    if (lightboxCaption) {
      lightboxCaption.textContent = item.dataset.caption || "";
    }
    if (lightboxCounter) {
      lightboxCounter.textContent = `${activeIndex + 1} / ${activeItems.length}`;
    }
  }

  function openLightbox(group, clickedEl) {
    if (!lightbox) return;
    activeItems = Array.from(
      document.querySelectorAll(`.shot-card[data-lightbox-group="${group}"]`)
    );
    activeIndex = Math.max(0, activeItems.indexOf(clickedEl));
    renderLightboxItem();
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }

  function stepLightbox(delta) {
    if (!activeItems.length) return;
    activeIndex = (activeIndex + delta + activeItems.length) % activeItems.length;
    renderLightboxItem();
  }

  document.querySelectorAll(".shot-card[data-lightbox-group]").forEach((card) => {
    card.addEventListener("click", () => {
      openLightbox(card.dataset.lightboxGroup, card);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(card.dataset.lightboxGroup, card);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => stepLightbox(1));

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });

  /* ------------------------------------------------------------------------
     6. Scroll-Spy Active Section Highlighting
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-25% 0px -65% 0px", threshold: 0 }
    );

    sections.forEach((sec) => observer.observe(sec));
  }
})();
