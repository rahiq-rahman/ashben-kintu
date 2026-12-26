import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { enrich, findPal, palId, type Catalog } from "./catalog";
import { DesignDialog, type DialogState } from "./DesignDialog";
import { Designs, type Status } from "./Designs";
import { Footer, Faq, How, Reviews, type Review, Versus } from "./Sections";
import { Hero } from "./Hero";
import { Packages } from "./Packages";
import { glideTo, installGlide } from "./glide";
import { MSG, S } from "./config";
import { useDesignFilters } from "./filters";
import { BrandMark, MessengerLink, ToastContext } from "./ui";

// ---------------------------------------------------------------- data
function useCatalog(): { status: Status; data: Catalog | null } {
  const [state, setState] = useState<{ status: Status; data: Catalog | null }>({ status: "loading", data: null });
  useEffect(() => {
    let alive = true;
    // Prices and packages come from the server (admins edit them in the builder);
    // the JSON files are the fallback if the server can't be reached.
    const pricing = fetch("/api/prices")
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
    const packagesFile = fetch("/templates/packages.json")
      .then((r) => r.json())
      .catch(() => ({ packages: [] }));
    Promise.all([fetch("/templates/templates.json").then((r) => r.json()), pricing, packagesFile])
      .then(([tj, live, file]) => {
        if (alive) setState({ status: "ready", data: enrich(tj.templates.filter((t: { hidden?: boolean }) => !t.hidden), live, file) });
      })
      .catch(() => {
        if (alive) setState({ status: "error", data: null });
      });
    return () => {
      alive = false;
    };
  }, []);
  return state;
}

function useToastState() {
  const [toast, setToast] = useState({ msg: "", on: false });
  const timer = useRef(0);
  const show = useCallback((msg: string) => {
    setToast({ msg, on: true });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast((t) => ({ ...t, on: false })), 2400);
  }, []);
  return { toast, show };
}

// ---------------------------------------------------------------- header
function Header({ brand, hasReviews }: { brand: string; hasReviews: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={`top${scrolled ? " scrolled" : ""}`}>
      <a className="brand" href="/" aria-label="Ashben Kintu, home">
        <BrandMark className="brand-mark" />
        <span className="brand-words">
          <span className="brand-bn" lang="bn" aria-hidden="true">আসবেন কিন্তু</span>
          <span className="brand-en">{brand}</span>
        </span>
      </a>
      <nav className="nav" aria-label="Main">
        <a href="#templates">Designs</a>
        <a href="#packages">Prices</a>
        <a href="#how">How it works</a>
        {hasReviews ? <a href="#reviews">Reviews</a> : null}
        <a href="#faq">Questions</a>
      </nav>
      <MessengerLink className="btn-small" origin="ink" text={MSG.ask}>
        Message us
      </MessengerLink>
    </header>
  );
}

// ---------------------------------------------------------------- floating actions
function FloatActions({ show }: { show: boolean }) {
  return createPortal(
    <div className={`float-actions${show ? " show" : ""}`} id="float-actions" inert={!show}>
      <MessengerLink className="float-order" origin="ink" text={MSG.order}>
        Order now
      </MessengerLink>
      <button
        type="button"
        className="float-top"
        aria-label="Back to top"
        onClick={() =>
          glideTo(0, () => {
            document.querySelector<HTMLElement>(".top .brand")?.focus({ preventScroll: true });
          })
        }
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>,
    document.body,
  );
}

// ---------------------------------------------------------------- app
export default function App() {
  const [reviews, setReviews] = useState<Review[]>([]);
  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => (r.ok ? r.json() : []))
      .then((list: unknown) => setReviews(Array.isArray(list) ? (list as Review[]) : []))
      .catch(() => setReviews([]));
  }, []);
  const { status, data } = useCatalog();
  const { toast, show } = useToastState();
  const [dlg, setDlg] = useState<DialogState | null>(null);
  const [more, setMore] = useState(false);
  const [past, setPast] = useState(false);

  const all = useMemo(() => data?.templates ?? [], [data]);
  const gallery = useDesignFilters(all);

  // Open a design: in the current view if it is there, otherwise in the whole collection.
  const openDesign = useCallback(
    (id: string, palette = "") => {
      if (!data) return;
      let list = gallery.view;
      let index = list.findIndex((t) => t.id === id);
      if (index < 0) {
        list = data.templates;
        index = list.findIndex((t) => t.id === id);
      }
      if (index < 0) return;
      setDlg({ list, index, palette });
    },
    [data, gallery.view],
  );

  // A link like ?design=emerald-nikah opens that design once the catalogue has loaded.
  const openedFromUrl = useRef(false);
  useEffect(() => {
    if (!data || openedFromUrl.current) return;
    openedFromUrl.current = true;
    const p = new URLSearchParams(location.search);
    const id = p.get("design");
    if (id) openDesign(id, p.get("palette") || "");
  }, [data, openDesign]);

  // The open design and its colour live in the address bar; closing removes them.
  const wasOpen = useRef(false);
  useEffect(() => {
    const u = new URL(location.href);
    if (dlg) {
      const t = dlg.list[dlg.index];
      const pal = palId(findPal(t, dlg.palette));
      u.searchParams.set("design", t.id);
      if (pal) u.searchParams.set("palette", pal);
      else u.searchParams.delete("palette");
      history.replaceState(null, "", u);
      wasOpen.current = true;
    } else if (wasOpen.current) {
      wasOpen.current = false;
      u.searchParams.delete("design");
      u.searchParams.delete("palette");
      history.replaceState(null, "", u);
    }
  }, [dlg]);

  const closeDialog = useCallback(() => setDlg(null), []);
  const step = useCallback((delta: number) => {
    setDlg((d) => (d ? { ...d, index: (d.index + delta + d.list.length) % d.list.length, palette: "" } : d));
  }, []);
  const pickPalette = useCallback((id: string) => setDlg((d) => (d ? { ...d, palette: id } : d)), []);

  // Document title, from the brand in site.config.js.
  useEffect(() => {
    if (S.brand) document.title = `${S.brand} · Digital invitations for every occasion`;
  }, []);

  // In-page links glide; see glide.ts.
  useEffect(() => installGlide(), []);

  // Floating "Order now" and "Back to top" appear once you're past the hero.
  useEffect(() => {
    const update = () => {
      const hero = document.querySelector<HTMLElement>(".hero");
      setPast(window.scrollY > (hero ? hero.offsetHeight * 0.8 : 600));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  // Keep our floating buttons and toast last in <body>, above anything a host injects later
  // (e.g. Netlify's toolbar).
  useEffect(() => {
    const ours = () => document.querySelectorAll<HTMLElement>("#float-actions, .toast");
    const raise = () =>
      ours().forEach((el) => {
        if (el.parentNode === document.body && document.body.lastElementChild !== el) document.body.appendChild(el);
      });
    raise();
    const mo = new MutationObserver((list) => {
      if (list.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && !(n as Element).matches("#float-actions, .toast")))) raise();
    });
    mo.observe(document.body, { childList: true });
    return () => mo.disconnect();
  }, []);

  const brand = S.brand || "Ashben Kintu";

  return (
    <ToastContext.Provider value={show}>
      <a className="skip" href="#templates">
        Skip to the designs
      </a>
      <Header brand={brand} hasReviews={reviews.length > 0} />
      <main>
        <Hero all={all} />
        <Designs
          status={status}
          all={all}
          packages={data?.packages ?? []}
          popularDesign={data?.popularDesign ?? ""}
          gallery={gallery}
          onOpen={openDesign}
        />
        <DesignDialog
          state={dlg}
          packages={data?.packages ?? []}
          more={more}
          onStep={step}
          onPalette={pickPalette}
          onToggleMore={() => setMore((m) => !m)}
          onClose={closeDialog}
        />
        <Packages packages={data?.packages ?? []} compareRows={data?.compareRows ?? []} popularPack={data?.popularPack ?? ""} />
        <Versus />
        <How />
        <Reviews reviews={reviews} />
        <Faq packages={data?.packages ?? []} />
      </main>
      <Footer brand={brand} />
      <FloatActions show={past} />
      {createPortal(<div className={`toast${toast.on ? " show" : ""}`} role="status" aria-live="polite">{toast.msg}</div>, document.body)}
    </ToastContext.Provider>
  );
}
