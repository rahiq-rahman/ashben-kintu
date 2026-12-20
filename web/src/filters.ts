import { useEffect, useMemo, useState } from "react";
import { isSort, SORTS, viewOf, type Filters, type SortKey, type Template } from "./catalog";

export const PAGE = 24;

// Filters live in the address bar, so a filtered view can be shared.
function readFilters(): Filters {
  const p = new URLSearchParams(location.search);
  const sort = p.get("sort");
  return {
    occasion: p.get("occasion") || "",
    q: p.get("q") || "",
    ceremony: p.get("ceremony") || "",
    style: p.get("style") || "",
    sort: isSort(sort) ? sort : "featured",
  };
}

/** Gallery state: filters, the search box, pagination and the URL sync. */
export function useDesignFilters(all: Template[]) {
  const [init] = useState(readFilters);
  const [F, setF] = useState<Filters>(init);
  const [qText, setQText] = useState(init.q);

  // The search waits 120 ms after the last key, as the old page did.
  useEffect(() => {
    const t = window.setTimeout(() => {
      const q = qText.trim();
      setF((f) => (f.q === q ? f : { ...f, q }));
    }, 120);
    return () => window.clearTimeout(t);
  }, [qText]);

  const filterKey = JSON.stringify(F);
  const view = useMemo(() => viewOf(all, F), [all, F]);

  // "Show more" count, which resets to one page whenever the filters change.
  const [pager, setPager] = useState({ key: "", n: PAGE });
  const shownCount = Math.min(view.length, pager.key === filterKey ? pager.n : PAGE);

  useEffect(() => {
    const u = new URL(location.href);
    const pairs: [string, string][] = [
      ["occasion", F.occasion],
      ["q", F.q],
      ["ceremony", F.ceremony],
      ["style", F.style],
      ["sort", F.sort === "featured" ? "" : F.sort],
    ];
    pairs.forEach(([k, v]) => (v ? u.searchParams.set(k, v) : u.searchParams.delete(k)));
    if (u.href !== location.href) history.replaceState(null, "", u);
  }, [F]);

  const patch = (p: Partial<Filters>) => setF((f) => ({ ...f, ...p }));
  const clearFilters = () => {
    setF((f) => ({ occasion: "", q: "", ceremony: "", style: "", sort: f.sort }));
    setQText("");
  };
  const showMore = () => setPager({ key: filterKey, n: Math.min(view.length, shownCount + PAGE) });

  return { F, patch, qText, setQText, view, shownCount, showMore, clearFilters, filterKey };
}

export type GalleryState = ReturnType<typeof useDesignFilters>;
export type { SortKey };
export { SORTS };
