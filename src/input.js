const keys = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "jump",
  KeyW: "jump",
  Space: "jump",
  ArrowDown: "slide",
  KeyS: "slide",
  Escape: "pause",
  KeyP: "pause",
};
export class Controls {
  constructor(element, action, active) {
    this.stop = new AbortController();
    const opts = { signal: this.stop.signal };
    let start = null;
    window.addEventListener(
      "keydown",
      (e) => {
        const a = keys[e.code];
        if (
          !a ||
          !active() ||
          (document.querySelector("dialog[open]") && e.code !== "KeyP")
        )
          return;
        e.preventDefault();
        if (!e.repeat) action(a);
      },
      opts,
    );
    element.addEventListener(
      "pointerdown",
      (e) => {
        if (!active() || e.target.closest("button") || !e.isPrimary) return;
        start = {
          x: e.clientX,
          y: e.clientY,
          id: e.pointerId,
          time: performance.now(),
        };
        element.setPointerCapture(e.pointerId);
      },
      opts,
    );
    element.addEventListener(
      "pointerup",
      (e) => {
        if (!start || e.pointerId !== start.id) return;
        const dx = e.clientX - start.x,
          dy = e.clientY - start.y,
          elapsed = performance.now() - start.time;
        start = null;
        if (
          !active() ||
          elapsed > 850 ||
          Math.max(Math.abs(dx), Math.abs(dy)) <
            Math.max(18, element.clientWidth * 0.045)
        )
          return;
        action(
          Math.abs(dx) > Math.abs(dy)
            ? dx > 0
              ? "right"
              : "left"
            : dy > 0
              ? "slide"
              : "jump",
        );
      },
      opts,
    );
    element.addEventListener(
      "pointercancel",
      () => {
        start = null;
      },
      opts,
    );
  }
  destroy() {
    this.stop.abort();
  }
}
