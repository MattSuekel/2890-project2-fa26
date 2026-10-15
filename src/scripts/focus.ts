const header = document.querySelector<HTMLElement>(".site-header");
const main = document.getElementById("main-content");

if (header && main) {
  const updateHeaderHeight = () => {
    document.documentElement.style.setProperty(
      "--sticky-header-height",
      `${header.getBoundingClientRect().height}px`,
    );
  };
  updateHeaderHeight();
  new ResizeObserver(updateHeaderHeight).observe(header);

  document.addEventListener("focusin", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !main.contains(target)) return;
    requestAnimationFrame(() => {
      if (document.activeElement !== target) return;
      const top = target.getBoundingClientRect().top;
      const visibleTop = header.getBoundingClientRect().bottom + 12;
      if (top < visibleTop) window.scrollBy({ top: top - visibleTop, behavior: "instant" });
    });
  });
}
