import "./styles.css";

const yearTarget = document.querySelector("[data-year]");
if (yearTarget) {
  yearTarget.textContent = String(new Date().getFullYear());
}

const cartCount = document.querySelector(".cart-count");
const addButtons = document.querySelectorAll("[data-add]");
addButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const current = Number(cartCount?.textContent ?? 0);
    if (cartCount) {
      cartCount.textContent = String(current + 1);
    }
  });
});

const revealItems = document.querySelectorAll("[data-reveal]");
if (revealItems.length > 0) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.15 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
