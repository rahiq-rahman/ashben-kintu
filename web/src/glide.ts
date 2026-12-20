// In-page links glide to their section with a slow ease-in-out, landing just below the sticky header.
// The glide runs even when the device asks for reduced motion (the owner's choice); any wheel,
// touch or key press stops it at once. Port of the old site.js.

let frame = 0;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function stopGlide() {
  cancelAnimationFrame(frame);
  frame = 0;
}

export function glideTo(targetY: number, done?: () => void) {
  stopGlide();
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const to = Math.max(0, Math.min(max, Math.round(targetY)));
  const from = window.scrollY;
  const dist = to - from;
  if (Math.abs(dist) < 2) {
    window.scrollTo(0, to);
    done?.();
    return;
  }
  // Longer trips take a little longer, but never drag: 0.75s to 1.6s.
  const duration = Math.min(1600, Math.max(750, 450 + Math.abs(dist) * 0.32));
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    window.scrollTo(0, from + dist * ease(t));
    if (t < 1) frame = requestAnimationFrame(step);
    else {
      frame = 0;
      done?.();
    }
  };
  frame = requestAnimationFrame(step);
}

/** Installs the link handling for the page. Returns a cleanup function. */
export function installGlide(): () => void {
  const onUserInput = () => {
    if (frame) stopGlide();
  };
  const inputEvents = ["wheel", "touchstart", "keydown"] as const;
  inputEvents.forEach((ev) => window.addEventListener(ev, onUserInput, { passive: true }));

  const offset = () => (document.querySelector<HTMLElement>(".top")?.getBoundingClientRect().height ?? 0) + 8;
  const yOf = (el: HTMLElement) => el.getBoundingClientRect().top + window.scrollY - offset();

  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null | undefined;
    if (!a || a.classList.contains("skip")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    // The brand link ("/") on the home page glides back to the top instead of reloading.
    if (!url.hash) {
      if (a.classList.contains("brand") && !url.search) {
        e.preventDefault();
        glideTo(0);
        history.pushState(null, "", url.pathname);
      }
      return;
    }
    if (url.hash === "#") return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    glideTo(yOf(target), () => {
      // Move keyboard focus to the section without jumping, so Tab continues from there.
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
    if (location.hash !== url.hash) history.pushState(null, "", url.hash);
  };
  document.addEventListener("click", onClick);

  return () => {
    inputEvents.forEach((ev) => window.removeEventListener(ev, onUserInput));
    document.removeEventListener("click", onClick);
    stopGlide();
  };
}
