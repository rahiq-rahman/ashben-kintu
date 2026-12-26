import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  ceremoniesOf,
  counts,
  isNew,
  metaLine,
  offerShort,
  ordersLine,
  palettesOf,
  palId,
  chooseText,
  type Pack,
  type Palette,
  type Template,
  type SortKey,
} from "./catalog";
import { PAGE, type GalleryState } from "./filters";
import { copyText, MessengerLink, priceNodes, useToast } from "./ui";

export type Status = "loading" | "ready" | "error";

interface DesignsProps {
  status: Status;
  all: Template[];
  packages: Pack[];
  popularDesign: string;
  gallery: GalleryState;
  onOpen: (id: string, palette?: string) => void;
}

// ---------------------------------------------------------------- one card
function Thumb({ t, mode }: { t: Template; mode: "intro" | "hero" }) {
  return (
    <picture>
      <source srcSet={`/assets/thumbs/${t.id}-${mode}.webp`} type="image/webp" />
      <img src={`/assets/thumbs/${t.id}-${mode}.jpg`} alt="" loading="lazy" decoding="async" width={540} height={1169} />
    </picture>
  );
}

function DesignCard({ t, popularId, onOpen }: { t: Template; popularId: string; onOpen: DesignsProps["onOpen"] }) {
  const toast = useToast();
  const pals = palettesOf(t);
  const open = () => onOpen(t.id);
  const screen = (mode: "intro" | "hero") => (
    <span className="cphone">
      <span className="cphone-screen">
        <Thumb t={t} mode={mode} />
      </span>
    </span>
  );
  const badge = t.offer ? (
    <span className="dbadge offer">{offerShort(t.offer)}</span>
  ) : t.id === popularId ? (
    <span className="dbadge popular">Most popular</span>
  ) : isNew(t) ? (
    <span className="dbadge">New</span>
  ) : null;
  const tag = t.category || t.pack?.tag || "";

  return (
    <article className="dcard" aria-label={t.name} style={{ "--c1": t.colors[0], "--c2": t.colors[1], "--c3": t.colors[2] } as CSSProperties}>
      <button className="cpanel" type="button" aria-label={`Preview ${t.name}`} onClick={open}>
        {screen("intro")}
        {screen("hero")}
        {badge}
      </button>
      <div className="dbody">
        <div className="dhead">
          <h3>
            <button type="button" className="dname" onClick={open}>
              {t.name}
            </button>
          </h3>
          {tag ? <span className="ctag">{tag}</span> : null}
        </div>
        <p className="cdesc">{t.description || t.tagline || metaLine(t)}</p>
        <div className="cmeta">
          <b className="dprice">{priceNodes(t, "Ask for price")}</b>
          <button
            className="code"
            type="button"
            aria-label={`Copy design code ${t.code}`}
            onClick={async () => {
              await copyText(t.code);
              toast(`Copied ${t.code}`);
            }}
          >
            {t.code}
          </button>
          {pals.length > 1 ? (
            <span className="palettes" role="group" aria-label={`${t.name} colours`}>
              {pals.map((p: Palette, i) => (
                <button
                  key={i}
                  type="button"
                  className="pbtn"
                  title={p.name}
                  aria-label={`See ${t.name} in ${p.name}`}
                  onClick={() => onOpen(t.id, palId(p))}
                >
                  <i className="pdot" style={{ "--a": p.colors[0], "--b": p.colors[1] } as CSSProperties} />
                </button>
              ))}
            </span>
          ) : null}
        </div>
        {t.orders > 0 ? <p className="dstat">{ordersLine(t.orders)}</p> : null}
        <div className="clinks">
          <button type="button" className="clink-main" onClick={open}>
            Watch it open
          </button>
          <MessengerLink className="clink" text={chooseText(t)}>
            Choose this design
          </MessengerLink>
        </div>
      </div>
    </article>
  );
}

// ---------------------------------------------------------------- the collection
export function Designs({ status, all, packages, popularDesign, gallery, onOpen }: DesignsProps) {
  const { F, patch, qText, setQText, view, shownCount, showMore, clearFilters, filterKey } = gallery;
  const ready = status === "ready";
  const listRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const focusIdx = useRef<number | null>(null);
  const [arrows, setArrows] = useState({ prev: false, next: false });

  const visible = view.slice(0, shownCount);
  const filtered = !!(F.occasion || F.q || F.ceremony || F.style);
  const occ = packages
    .map((p) => [p.id, p.tag, all.filter((t) => t.package === p.id).length] as [string, string, number])
    .filter((x) => x[2] > 0);
  const ceremonyOpts = counts(all, ceremoniesOf);
  const styleOpts = counts(all, (t) => t.category);

  // Arrow buttons beside the heading slide the row by roughly one screen of cards.
  const updateArrows = () => {
    const row = rowRef.current;
    if (!row) return;
    setArrows({ prev: row.scrollLeft < 4, next: row.scrollLeft + row.clientWidth > row.scrollWidth - 4 });
  };
  // Smooth glide to the nearest card. The browser's own smooth scroll fights the row's snap points,
  // so snapping is switched off for the glide and restored at the end, landing on a card.
  const glideRef = useRef<number>(0);
  const slide = (dir: number) => {
    const row = rowRef.current;
    if (!row) return;
    const gallery = row.querySelector(".gallery");
    const cards = Array.from(gallery?.children ?? []) as HTMLElement[];
    const rowLeft = row.getBoundingClientRect().left;
    const pad = parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
    const from = row.scrollLeft;
    const want = from + dir * Math.max(320, (row.clientWidth || 0) * 0.8);
    let to = want;
    let best = Infinity;
    for (const c of cards) {
      const at = c.getBoundingClientRect().left - rowLeft + from - pad;
      if (Math.abs(at - want) < best) { best = Math.abs(at - want); to = at; }
    }
    to = Math.max(0, Math.min(to, row.scrollWidth - row.clientWidth));
    cancelAnimationFrame(glideRef.current);
    const dur = 600;
    const t0 = performance.now();
    row.style.scrollSnapType = "none";
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      row.scrollLeft = from + (to - from) * e;
      if (k < 1) glideRef.current = requestAnimationFrame(step);
      else row.style.scrollSnapType = "";
    };
    glideRef.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    window.addEventListener("resize", updateArrows);
    row.addEventListener("scroll", updateArrows, { passive: true });
    return () => {
      window.removeEventListener("resize", updateArrows);
      row.removeEventListener("scroll", updateArrows);
    };
  }, []);

  useLayoutEffect(() => {
    updateArrows();
  }, [visible.length, ready]);

  // A new filter starts the row from the left.
  useEffect(() => {
    if (rowRef.current) rowRef.current.scrollLeft = 0;
  }, [filterKey]);

  // "Show more" moves focus to the first new card.
  useEffect(() => {
    const idx = focusIdx.current;
    if (idx == null) return;
    focusIdx.current = null;
    const el = listRef.current?.children[idx] as HTMLElement | undefined;
    if (el) {
      el.querySelector("button")?.focus({ preventScroll: true });
      el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
    }
  });

  const onShowMore = () => {
    focusIdx.current = visible.length;
    showMore();
  };

  let body;
  if (status === "loading") body = <p className="muted">Loading designs…</p>;
  else if (status === "error") body = "Designs couldn't load. Refresh the page to try again.";
  else if (!view.length)
    body = (
      <div className="no-results">
        <p>No designs match these filters.</p>
        <button type="button" className="btn btn-line btn-small" onClick={clearFilters}>
          Clear filters
        </button>
      </div>
    );
  else body = visible.map((t) => <DesignCard key={t.id} t={t} popularId={popularDesign} onOpen={onOpen} />);

  const more = Math.min(PAGE, view.length - visible.length);

  return (
    <section className="designs" id="templates" aria-labelledby="designs-title">
      <div className="browse-head">
        <div className="browse-copy">
          <h2 id="designs-title">
            Choose your design
          </h2>
          {/* <p className="browse-sub">Closed, opened, and made yours by hand</p> */}
          <p>
            Every design begins as a cover your guests tap to open, then unfolds onto your own page. Slide through the collection, try any one of them, then send us its code.
          </p>
        </div>
        <div className="browse-arrows" aria-hidden="true">
          <button type="button" className="icon-round" id="browse-prev" tabIndex={-1} disabled={arrows.prev} onClick={() => slide(-1)}>
            ‹
          </button>
          <button type="button" className="icon-round" id="browse-next" tabIndex={-1} disabled={arrows.next} onClick={() => slide(1)}>
            ›
          </button>
        </div>
      </div>

      <div className="gallery-tools" id="gallery-tools">
        <div className="occasions" role="group" aria-label="Occasion" id="f-occasion" hidden={occ.length < 2}>
          <button type="button" className="occ" data-id="" aria-pressed={F.occasion === ""} onClick={() => patch({ occasion: "" })}>
            All designs
            <span className="occ-n">{all.length}</span>
          </button>
          {occ.map(([id, label, n]) => (
            <button key={id} type="button" className="occ" data-id={id} aria-pressed={F.occasion === id} onClick={() => patch({ occasion: id })}>
              {label}
              <span className="occ-n">{n}</span>
            </button>
          ))}
        </div>
        <div className="tool-row">
          <label className="search">
            <span className="sr">Search designs</span>
            <input
              id="f-q"
              type="search"
              placeholder="Search by name, code or colour…"
              autoComplete="off"
              enterKeyHint="search"
              value={qText}
              onChange={(e) => setQText(e.target.value)}
            />
          </label>
          <select id="f-ceremony" aria-label="Ceremony" value={F.ceremony} hidden={ceremonyOpts.length < 2} onChange={(e) => patch({ ceremony: e.target.value })}>
            <option value="">All ceremonies</option>
            {ceremonyOpts.map(([v, n]) => (
              <option key={v} value={v}>{`${v} (${n})`}</option>
            ))}
          </select>
          <select id="f-style" aria-label="Style" value={F.style} hidden={styleOpts.length < 2} onChange={(e) => patch({ style: e.target.value })}>
            <option value="">All styles</option>
            {styleOpts.map(([v, n]) => (
              <option key={v} value={v}>{`${v} (${n})`}</option>
            ))}
          </select>
          <select id="f-sort" aria-label="Sort designs" value={F.sort} onChange={(e) => patch({ sort: e.target.value as SortKey })}>
            <option value="featured">Featured first</option>
            <option value="new">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="name">Name A–Z</option>
          </select>
        </div>
      </div>

      <p className="result-line" id="result-line" aria-live="polite">
        {ready && view.length ? (
          <>
            {`Showing ${visible.length} of ${view.length} design${view.length === 1 ? "" : "s"}${filtered ? ` (filtered from ${all.length})` : ""}`}
            {filtered ? (
              <button type="button" className="link-btn" onClick={clearFilters}>
                Clear filters
              </button>
            ) : null}
          </>
        ) : null}
      </p>
      <div className="gallery-scroll" id="gallery-scroll" role="region" aria-label="Designs" tabIndex={0} ref={rowRef}>
        <div id="template-list" className="gallery" ref={listRef}>
          {body}
        </div>
      </div>
      <div className="more-row">
        <button type="button" className="btn btn-line" id="show-more" hidden={!ready || visible.length >= view.length} onClick={onShowMore}>
          {`Show ${more} more`}
        </button>
      </div>
    </section>
  );
}
