import { useMemo, useState, type CSSProperties } from "react";
import { SORTS, type Template } from "./catalog";
import { configured, messengerUrl, MSG, S } from "./config";
import { OriginButton, useToast } from "./ui";

// The hero: a live invitation in a phone, with up to three featured designs to switch between.
export function Hero({ all }: { all: Template[] }) {
  const [pick, setPick] = useState<string | null>(null);
  const toast = useToast();

  const items = useMemo(() => {
    const picks = all
      .filter((t) => t.featured)
      .sort(SORTS.featured)
      .slice(0, 3);
    let list = picks.length ? picks : all.slice(0, 3);
    // site.config.js "heroDesign" opens first in the phone (and gets the first button).
    const first = all.find((t) => t.id === S.heroDesign);
    if (first) list = [first, ...list.filter((t) => t !== first)].slice(0, 3);
    return list;
  }, [all]);

  const current = pick ?? items[0]?.id ?? null;
  const src = current ? `/templates/${current}/` : "/templates/royal-velvet/";

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>
          One link, and the <em>whole family</em> is invited.
        </h1>
        <p className="hero-bn" lang="bn">
          এক লিংকেই পুরো পরিবারের দাওয়াত
        </p>
        <p className="lede">
          An invitation your guests open on their phone, for a wedding from Holud to Walima, or an occasion of your own: your names, every event, the venue on the map and a countdown to the day. Send it on WhatsApp in a minute, to Dhanmondi or to Doha.
        </p>
        <div className="hero-actions">
          <OriginButton href="#templates" className="btn-see">See the designs</OriginButton>
          <OriginButton
            href={messengerUrl(MSG.ask)}
            {...(configured ? { target: "_blank", rel: "noopener" } : {})}
            onClick={
              configured
                ? undefined
                : (e) => {
                    e.preventDefault();
                    toast("Set your Facebook Page in site.config.js");
                  }
            }
          >
            Ask us a question
          </OriginButton>
        </div>
        <p className="hero-note">The phone on this page holds a real invitation. Tap it to open it the way your guests will.</p>
      </div>

      <div className="hero-stage">
        <div className="phone" aria-label="Live invitation preview">
          <div className="phone-screen">
            <iframe id="hero-frame" title="Live invitation demo" src={src} loading="eager" />
          </div>
        </div>
        <div className="switch" role="tablist" aria-label="Choose a design to preview" id="hero-switch">
          {items.map((t) => (
            <button
              key={t.id}
              className="chip"
              type="button"
              role="tab"
              aria-selected={current === t.id}
              onClick={() => setPick(t.id)}
              style={{ "--c1": t.colors[0], "--c2": t.colors[1] } as CSSProperties}
            >
              <span className="chip-dot" aria-hidden="true" />
              {t.name}
            </button>
          ))}
          {all.length > items.length ? (
            <a className="chip chip-all" href="#templates">
              {`See all ${all.length} designs`}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
