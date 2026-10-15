class ProjectGallery extends HTMLElement {
  private cleanup?: AbortController;
  private observer?: ResizeObserver;
  private settleTimer?: number;

  connectedCallback() {
    const track = this.querySelector<HTMLElement>(".project-gallery");
    const images = Array.from(this.querySelectorAll<HTMLImageElement>(".project-gallery img"));
    const previous = this.querySelector<HTMLButtonElement>("[data-gallery-previous]");
    const next = this.querySelector<HTMLButtonElement>("[data-gallery-next]");
    const controls = this.querySelector<HTMLElement>("[data-gallery-controls]");
    const count = this.querySelector<HTMLElement>("[data-gallery-count]");
    if (!track || !images.length || !previous || !next || !controls || !count) return;

    this.cleanup?.abort();
    this.observer?.disconnect();
    this.cleanup = new AbortController();
    const { signal } = this.cleanup;
    let index = 0;
    let target: number | null = null;
    const maxScroll = () => Math.max(0, track.scrollWidth - track.clientWidth);
    const position = (item: number) => {
      if (item === 0) return 0;
      if (item === images.length - 1) return maxScroll();
      const image = images[item].getBoundingClientRect();
      const viewport = track.getBoundingClientRect();
      return Math.max(
        0,
        Math.min(
          maxScroll(),
          track.scrollLeft + image.left - viewport.left + image.width / 2 - track.clientWidth / 2,
        ),
      );
    };
    const updateControls = () => {
      const canScroll = maxScroll() > 1;
      controls.hidden = !canScroll || images.length < 2;
      previous.disabled = !canScroll || index === 0;
      next.disabled = !canScroll || index === images.length - 1;
      const announcement = `${index + 1} / ${images.length}`;
      if (count.textContent !== announcement) count.textContent = announcement;
      if (
        (previous.disabled && document.activeElement === previous) ||
        (next.disabled && document.activeElement === next)
      ) {
        track.focus({ preventScroll: true });
      }
    };
    const nearestImage = () => {
      if (track.scrollLeft <= 1) return 0;
      if (track.scrollLeft >= maxScroll() - 1) return images.length - 1;
      const viewportCenter = track.getBoundingClientRect().left + track.clientWidth / 2;
      let nearest = 0;
      let distance = Infinity;
      images.forEach((image, item) => {
        const box = image.getBoundingClientRect();
        const difference = Math.abs(box.left + box.width / 2 - viewportCenter);
        if (difference < distance) {
          nearest = item;
          distance = difference;
        }
      });
      return nearest;
    };
    const settle = () => {
      window.clearTimeout(this.settleTimer);
      index =
        target !== null && Math.abs(track.scrollLeft - position(target)) <= 2
          ? target
          : nearestImage();
      target = null;
      updateControls();
    };
    const goTo = (item: number, animate = true) => {
      window.clearTimeout(this.settleTimer);
      index = Math.max(0, Math.min(images.length - 1, item));
      target = index;
      updateControls();
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      track.scrollTo({
        left: position(index),
        behavior: animate && !reducedMotion ? "smooth" : "instant",
      });
      this.settleTimer = window.setTimeout(settle, 150);
    };
    const step = (direction: number) => {
      if (maxScroll() <= 1) return;
      if (target === null && Math.abs(track.scrollLeft - position(index)) > 2)
        index = nearestImage();
      goTo(index + direction);
    };
    previous.addEventListener("click", () => step(-1), { signal });
    next.addEventListener("click", () => step(1), { signal });
    this.addEventListener(
      "keydown",
      (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          step(event.key === "ArrowRight" ? 1 : -1);
        } else if (event.key === "Home" || event.key === "End") {
          event.preventDefault();
          goTo(event.key === "Home" ? 0 : images.length - 1);
        }
      },
      { signal },
    );
    const interrupt = () => {
      target = null;
    };
    track.addEventListener("pointerdown", interrupt, { signal, passive: true });
    track.addEventListener("wheel", interrupt, { signal, passive: true });
    track.addEventListener(
      "scroll",
      () => {
        window.clearTimeout(this.settleTimer);
        this.settleTimer = window.setTimeout(settle, 150);
      },
      { signal, passive: true },
    );
    track.addEventListener("scrollend", settle, { signal });
    const observer = new ResizeObserver(() => goTo(index, false));
    observer.observe(track);
    images.forEach((image) => observer.observe(image));
    this.observer = observer;
    this.dataset.enhanced = "";
    updateControls();
  }

  disconnectedCallback() {
    this.cleanup?.abort();
    this.observer?.disconnect();
    window.clearTimeout(this.settleTimer);
  }
}

if (!customElements.get("project-gallery")) {
  customElements.define("project-gallery", ProjectGallery);
}
