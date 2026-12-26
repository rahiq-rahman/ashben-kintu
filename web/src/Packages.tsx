import type { CSSProperties, ReactNode } from "react";
import { offerLine, ordersLine, type CompareRow, type Pack } from "./catalog";
import { money } from "./config";
import { MessengerLink, priceNodes } from "./ui";

function PackageCard({ p, popularId }: { p: Pack; popularId: string }) {
  const popular = p.id === popularId;
  return (
    <article className={`pk${popular ? " pk-popular" : ""}`} style={{ "--pk": p.accent, "--pk-soft": p.soft } as CSSProperties}>
      {popular ? <span className="pk-ribbon">Most popular</span> : null}
      {/* Five groups, always in this order: the CSS lines each one up across all the cards. */}
      <div className="pk-head">
        <span className="pk-tag">{p.tag}</span>
        <h3>{p.name}</h3>
        <p className="pk-tagline">{p.tagline}</p>
      </div>
      <div className="pk-pricing">
        <p className={`pk-price${typeof p.price === "number" ? "" : " ask"}`}>{priceNodes(p, "Price on request")}</p>
        {p.offer ? <p className="pk-offer">{offerLine(p.offer)}</p> : null}
        {p.orders > 0 ? <p className="pk-stat">{ordersLine(p.orders)}</p> : null}
      </div>
      <div className="pk-lang">
        <p className="lang-badge">
          <span lang="bn">বাংলা</span>
          <i aria-hidden="true">·</i>English
        </p>
      </div>
      <ul className="pk-features">
        {p.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <div className="pk-foot">
        <p className="pk-advance">
          {typeof p.advance === "number" && p.advance > 0
            ? `Book with a ${money(p.advance)} advance by bKash.`
            : p.price == null
              ? "Advance on request."
              : "No advance needed to book."}
        </p>
        <MessengerLink className="pk-btn" origin="ink" text={`Assalamu alaikum! We'd like to book the ${p.name} package.`}>
          Book this pack
        </MessengerLink>
      </div>
    </article>
  );
}

export function Packages({ packages, compareRows, popularPack }: { packages: Pack[]; compareRows: CompareRow[]; popularPack: string }) {
  // Compare plans: rows come from packages.json ("compareRows" + each package's "compare").
  const list = packages.filter((p) => p.compare);
  const showCompare = list.length > 0 && compareRows.length > 0;

  const cell = (v: unknown, key: string) => {
    if (v === true)
      return (
        <td key={key} className="cmp-yes">
          <span className="tick" aria-hidden="true" />
          <span className="sr">Included</span>
        </td>
      );
    if (v === false || v == null || v === "")
      return (
        <td key={key} className="cmp-no">
          <span aria-hidden="true">—</span>
          <span className="sr">Not included</span>
        </td>
      );
    return <td key={key}>{String(v)}</td>;
  };
  const row = (key: string, label: ReactNode, cells: ReactNode[], cls?: string) => (
    <tr key={key} className={cls}>
      <th scope="row">{label}</th>
      {cells}
    </tr>
  );

  return (
    <section className="packages" id="packages" aria-labelledby="packages-title">
      <div className="section-head">
        <p className="eyebrow">Plans &amp; pricing</p>
        <h2 id="packages-title">Packages and prices</h2>
        <p>Weddings, and custom designs for your own occasions. One price covers every event, from Holud to Walima. A small advance by bKash books your date.</p>
      </div>
      <div id="package-list" className="package-list">
        {packages.map((p) => (
          <PackageCard key={p.id} p={p} popularId={popularPack} />
        ))}
      </div>

      <div className="compare" id="compare" hidden={!showCompare}>
        <div className="compare-head">
          <h3 id="compare-title">Compare plans</h3>
          <p>
            Everything side by side. Every plan comes in <span lang="bn">বাংলা</span> or English, with a private preview and changes to the same link.
          </p>
        </div>
        <div className="compare-scroll" role="region" aria-labelledby="compare-title" tabIndex={0}>
          {showCompare ? (
            <table className="compare-table" id="compare-table">
              <thead>
                <tr>
                  <th scope="col">
                    <span className="sr">Feature</span>
                  </th>
                  {list.map((p) => (
                    <th key={p.id} scope="col">
                      <span className="cmp-tag">{p.tag}</span>
                      <span className="cmp-name">{p.name}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {row(
                  "price",
                  "Price",
                  list.map((p) => <td key={p.id} className="cmp-price">{priceNodes(p, "On request")}</td>),
                  "cmp-price-row",
                )}
                {row(
                  "advance",
                  "Advance to book (bKash)",
                  list.map((p) => <td key={p.id}>{typeof p.advance === "number" && p.advance > 0 ? money(p.advance) : "None"}</td>),
                )}
                {compareRows.map((r) => row(r.key, r.label, list.map((p) => cell(p.compare?.[r.key], p.id))))}
                {list.some((p) => p.orders > 0)
                  ? row("orders", "Orders to date", list.map((p) => <td key={p.id}>{p.orders > 0 ? p.orders.toLocaleString("en-IN") : "—"}</td>))
                  : null}
                {row(
                  "book",
                  <span className="sr">Book</span>,
                  list.map((p) => (
                    <td key={p.id}>
                      <MessengerLink className="btn-small" origin="line" text={`Assalamu alaikum! We'd like to book the ${p.name} package.`}>
                        Book
                      </MessengerLink>
                    </td>
                  )),
                  "cmp-book-row",
                )}
              </tbody>
            </table>
          ) : null}
        </div>
      </div>
    </section>
  );
}
