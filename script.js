// ============================================
// DRAMA BAR — interactions
// ============================================

document.addEventListener("DOMContentLoaded", () => {
  /* Preloader */
  const preloader = document.getElementById("preloader");
  window.addEventListener("load", () => {
    setTimeout(() => preloader && preloader.classList.add("hidden"), 600);
  });
  setTimeout(() => preloader && preloader.classList.add("hidden"), 2400);

  /* Custom cursor */
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  if (dot && ring && window.matchMedia("(hover: hover)").matches) {
    let mx = 0, my = 0, rx = 0, ry = 0;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.left = mx + "px";
      dot.style.top = my + "px";
    });
    const animateRing = () => {
      rx += (mx - rx) * 0.15;
      ry += (my - ry) * 0.15;
      ring.style.left = rx + "px";
      ring.style.top = ry + "px";
      requestAnimationFrame(animateRing);
    };
    animateRing();
    document.querySelectorAll("a, button, .menu-preview, .sig-card").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("grow"));
      el.addEventListener("mouseleave", () => ring.classList.remove("grow"));
    });
  }

  /* Navbar scroll state */
  const navbar = document.getElementById("navbar");
  const backTop = document.getElementById("backTop");
  const onScroll = () => {
    const scrolled = window.scrollY > 60;
    navbar && navbar.classList.toggle("scrolled", scrolled);
    backTop && backTop.classList.toggle("show", window.scrollY > 700);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  backTop && backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* Mobile menu */
  const burger = document.getElementById("burger");
  const mobileMenu = document.getElementById("mobileMenu");
  if (burger && mobileMenu) {
    burger.addEventListener("click", () => mobileMenu.classList.toggle("open"));
    mobileMenu.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => mobileMenu.classList.remove("open"))
    );
  }

  /* Hero parallax */
  const heroBg = document.getElementById("heroBg");
  if (heroBg) {
    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        heroBg.style.transform = `scale(1.12) translateY(${y * 0.25}px)`;
      },
      { passive: true }
    );
  }

  /* Week glance: highlight today + reveal-in */
  const weekGlance = document.getElementById("weekGlance");
  if (weekGlance) {
    const today = new Date().getDay();
    weekGlance.querySelectorAll(".day-chip").forEach((chip) => {
      if (Number(chip.dataset.day) === today) chip.classList.add("day-chip-today");
    });
    const weekObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            weekObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    weekObserver.observe(weekGlance);
  }

  /* Reveal on scroll */
  const revealEls = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealEls.forEach((el) => io.observe(el));

  /* Lightbox (open menu page fullscreen) */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxClose = document.getElementById("lightboxClose");
  const openLightbox = (src) => {
    if (!lightbox) return;
    if (src && lightboxImg) lightboxImg.src = src;
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
  };
  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
  };
  if (lightbox) {
    lightboxClose && lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }

  /* Menu carousel — single page at a time, arrows / swipe / click to open fullscreen */
  const menuStage = document.getElementById("menuStage");
  if (menuStage) {
    const pages = Array.from(menuStage.querySelectorAll(".menu-page"));
    const prevBtn = document.getElementById("menuPrev");
    const nextBtn = document.getElementById("menuNext");
    let active = 0;

    const show = (i, dir = 1) => {
      const next = (i + pages.length) % pages.length;
      if (next === active) return;
      pages[active].classList.remove("active");
      pages[active].classList.add(dir > 0 ? "leave-left" : "leave-right");
      pages[next].classList.remove("leave-left", "leave-right");
      pages[next].classList.add("active");
      setTimeout(() => pages[active] && pages[active].classList.remove("leave-left", "leave-right"), 700);
      active = next;
    };

    prevBtn && prevBtn.addEventListener("click", () => show(active - 1, -1));
    nextBtn && nextBtn.addEventListener("click", () => show(active + 1, 1));

    /* Swipe support */
    let touchX = null;
    menuStage.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    menuStage.addEventListener("touchend", (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) dx < 0 ? show(active + 1, 1) : show(active - 1, -1);
      touchX = null;
    }, { passive: true });

    pages.forEach((p) => {
      const img = p.querySelector("img");
      p.addEventListener("click", () => img && openLightbox(img.src));
    });
  }

  /* Generic slideshow builder */
  function initSlideshow({ slideSelector, progressId, prevId, nextId, currentId, totalId, controlsId, interval = 5000, lazyContainer }) {
    const slides = document.querySelectorAll(slideSelector);
    const progressWrap = progressId && document.getElementById(progressId);
    if (!slides.length) return;

    const controls = controlsId && document.getElementById(controlsId);
    if (slides.length <= 1) {
      controls && (controls.style.display = "none");
      return;
    }

    const currentEl = currentId && document.getElementById(currentId);
    const totalEl = totalId && document.getElementById(totalId);
    let active = 0;
    let timer;
    const dots = [];

    if (progressWrap) {
      slides.forEach((_, i) => {
        const d = document.createElement("div");
        d.className = "slide-dot";
        d.addEventListener("click", () => goTo(i));
        progressWrap.appendChild(d);
        dots.push(d);
      });
    }
    totalEl && (totalEl.textContent = String(slides.length).padStart(2, "0"));

    const playActiveMedia = () => {
      slides.forEach((s, i) => {
        s.querySelectorAll("video").forEach((v) => {
          if (i === active) {
            v.play().catch(() => {});
          } else {
            v.pause();
          }
        });
      });
    };

    const update = () => {
      slides.forEach((s, i) => s.classList.toggle("active", i === active));
      dots.forEach((d, i) => d.classList.toggle("active", i === active));
      currentEl && (currentEl.textContent = String(active + 1).padStart(2, "0"));
      playActiveMedia();
    };

    const goTo = (i) => {
      active = (i + slides.length) % slides.length;
      update();
      restart();
    };

    const next = () => goTo(active + 1);
    const prev = () => goTo(active - 1);

    const restart = () => {
      clearInterval(timer);
      timer = setInterval(next, interval);
    };

    prevId && document.getElementById(prevId)?.addEventListener("click", prev);
    nextId && document.getElementById(nextId)?.addEventListener("click", next);

    if (lazyContainer) {
      let started = false;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !started) {
              started = true;
              update();
              restart();
              observer.disconnect();
            }
          });
        },
        { threshold: 0.25 }
      );
      observer.observe(lazyContainer);
    } else {
      update();
      restart();
    }
  }

  initSlideshow({
    slideSelector: ".slide",
    lazyContainer: document.getElementById("slideshow"),
  });

  initSlideshow({
    slideSelector: ".news-slide",
    progressId: "newsProgress",
    prevId: "newsPrev",
    nextId: "newsNext",
    controlsId: "newsControls",
    interval: 6000,
  });
});
