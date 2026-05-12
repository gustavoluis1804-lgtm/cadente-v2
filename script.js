const slides = [
  {
    src: "img-cadente/aprentaçao 1.jpeg",
    alt: "Prévia de Cadentes: Nove se apresenta",
    caption: "Olá humanos. Eu sou a Nove.",
  },
  {
    src: "img-cadente/aprentaçao 2.jpeg",
    alt: "Prévia de Cadentes: Nove fala sobre Marvin",
    caption: "A história do Marvin, meu criador.",
  },
  {
    src: "img-cadente/aprentaçao 3.jpeg",
    alt: "Prévia de Cadentes: Nove fala sobre vilões",
    caption: "Vilões super poderosos entram em cena.",
  },
  {
    src: "img-cadente/aprentaçao 4.jpeg",
    alt: "Prévia de Cadentes: chamada para acompanhar no app",
    caption: "Acompanhe essa história pelo aplicativo da Karikari.",
  },
];

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const image = document.querySelector("#previewImage");
const caption = document.querySelector("#previewCaption");
const meta = document.querySelector("#previewMeta");
const frame = document.querySelector(".reader-frame");
const reader = document.querySelector(".reader-shell");
const dots = [...document.querySelectorAll(".dot")];
const buttons = document.querySelectorAll("[data-direction]");

let activeSlide = 0;
let autoplayId;

slides.forEach((slide) => {
  const preload = new Image();
  preload.src = slide.src;
});

function showSlide(index, animate = true) {
  if (!image || !caption || !meta || !frame) return;

  activeSlide = (index + slides.length) % slides.length;
  const slide = slides[activeSlide];

  if (animate && !prefersReducedMotion) {
    frame.classList.add("is-switching");
  }

  window.setTimeout(
    () => {
      image.src = slide.src;
      image.alt = slide.alt;
      caption.textContent = slide.caption;
      meta.textContent = `${String(activeSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;

      dots.forEach((dot, dotIndex) => {
        const isActive = dotIndex === activeSlide;
        dot.classList.toggle("active", isActive);
        dot.setAttribute("aria-pressed", String(isActive));
      });

      frame.classList.remove("is-switching");
    },
    animate && !prefersReducedMotion ? 160 : 0,
  );
}

function stopAutoplay() {
  window.clearInterval(autoplayId);
}

function startAutoplay() {
  if (prefersReducedMotion || !image) return;
  stopAutoplay();
  autoplayId = window.setInterval(() => showSlide(activeSlide + 1), 5600);
}

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const direction = button.dataset.direction === "next" ? 1 : -1;
    showSlide(activeSlide + direction);
    startAutoplay();
  });
});

dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    showSlide(Number(dot.dataset.slide));
    startAutoplay();
  });
});

if (reader) {
  reader.addEventListener("mouseenter", stopAutoplay);
  reader.addEventListener("mouseleave", startAutoplay);
  reader.addEventListener("focusin", stopAutoplay);
  reader.addEventListener("focusout", startAutoplay);
}

showSlide(0, false);
startAutoplay();

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -7% 0px" },
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("in-view"));
}

const navLinks = [...document.querySelectorAll(".navlinks a")];
const observedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function updateActiveNav() {
  if (!observedSections.length) return;

  const marker = window.scrollY + window.innerHeight * 0.34;
  let activeSection = observedSections[0];

  observedSections.forEach((section) => {
    if (section.offsetTop <= marker) {
      activeSection = section;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${activeSection.id}`);
  });
}

function updateScrollProgress() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  document.documentElement.style.setProperty("--scroll", progress.toFixed(4));
}

window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("scroll", updateActiveNav, { passive: true });
window.addEventListener("resize", updateScrollProgress);
window.addEventListener("resize", updateActiveNav);
updateScrollProgress();
updateActiveNav();

const parallaxLayers = document.querySelectorAll("[data-parallax-layer]");

if (!prefersReducedMotion && parallaxLayers.length) {
  window.addEventListener(
    "pointermove",
    (event) => {
      if (window.innerWidth < 780) return;

      const x = (event.clientX / window.innerWidth - 0.5) * 18;
      const y = (event.clientY / window.innerHeight - 0.5) * 14;

      parallaxLayers.forEach((layer) => {
        const depth = Number(layer.dataset.parallaxLayer || 0);
        layer.style.setProperty("--mx", `${(x * depth).toFixed(2)}px`);
        layer.style.setProperty("--my", `${(y * depth).toFixed(2)}px`);
      });
    },
    { passive: true },
  );
}

document.querySelectorAll(".magnetic").forEach((element) => {
  if (prefersReducedMotion) return;

  element.addEventListener("pointermove", (event) => {
    const rect = element.getBoundingClientRect();
    const x = (event.clientX - rect.left - rect.width / 2) * 0.08;
    const y = (event.clientY - rect.top - rect.height / 2) * 0.1;
    element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  });

  element.addEventListener("pointerleave", () => {
    element.style.transform = "";
  });
});
