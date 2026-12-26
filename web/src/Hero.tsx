import { useMemo, useRef, useState, type CSSProperties } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { SORTS, type Template } from "./catalog";
import { configured, messengerUrl, MSG, S } from "./config";
import { OriginButton, useToast } from "./ui";

// The hero: a live invitation in a phone, centred, with the copy on both sides and up to three designs to switch between.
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

  // The phone starts tilted back and straightens (rising a little) as the hero scrolls out of view.
  // Straightens while the hero scrolls past, finishing early so the phone is flat while still on screen.
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const settle = [0, 0.35];
  const rotateX = useTransform(scrollYProgress, settle, [22, 0]);
  const scale = useTransform(scrollYProgress, settle, [0.94, 1]);
  const y = useTransform(scrollYProgress, settle, [0, -40]);

  return (
    <section className="hero" ref={heroRef}>
      <div className="hero-side">
        <p className="hero-bn" lang="bn">
          এক লিংকেই পুরো পরিবারের দাওয়াত
        </p>
        <h1>
          One link, and the <em>whole family</em> is invited.
        </h1>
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
        {/* <p className="hero-note">The phone on this page holds a real invitation. Tap it to open it the way your guests will.</p> */}
      </div>
      <div className="hero-stage">
        <motion.div
          className="hero-phone"
          style={{ rotateX, scale, y }}
        >
          <div className="phone" aria-label="Live invitation preview">
            <div className="phone-screen">
              <iframe id="hero-frame" title="Live invitation demo" src={src} loading="eager" />
            </div>
          </div>
        </motion.div>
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
