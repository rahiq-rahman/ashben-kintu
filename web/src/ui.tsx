import {
  createContext,
  useContext,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { configured, messengerUrl, money } from "./config";
import type { Offer } from "./catalog";

// ---------------------------------------------------------------- toast
export const ToastContext = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.append(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

// ---------------------------------------------------------------- links
/** A Messenger link. Without a Facebook Page set in site.config.js, a click explains how to set one. */
export function MessengerLink({
  text,
  children,
  origin,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { text?: string; children: ReactNode; origin?: "ink" | "line" }) {
  const toast = useToast();
  if (origin) {
    // Same hover motion as the hero buttons; the variant class keeps this button's own colours.
    return (
      <OriginButton
        href={messengerUrl(text)}
        {...(configured ? { target: "_blank", rel: "noopener" } : {})}
        onClick={
          configured
            ? undefined
            : (e) => {
                e.preventDefault();
                toast("Set your Facebook Page in site.config.js");
              }
        }
        {...rest}
        className={`${rest.className ?? ""} btn-origin-${origin}`.trim()}
      >
        {children}
      </OriginButton>
    );
  }
  return (
    <a
      href={messengerUrl(text)}
      {...(configured ? { target: "_blank", rel: "noopener" } : {})}
      onClick={
        configured
          ? undefined
          : (e) => {
              e.preventDefault();
              toast("Set your Facebook Page in site.config.js");
            }
      }
      {...rest}
    >
      {children}
    </a>
  );
}

// ---------------------------------------------------------------- prices
interface Priceable {
  price?: number | null;
  listPrice?: number | null;
  offer?: Offer | null;
}

/** The price, with the old one struck through while an offer runs. */
export function priceNodes(x: Priceable, ask: string): ReactNode {
  if (typeof x.price !== "number") return ask;
  if (x.offer) {
    return (
      <>
        <s className="was">
          <span className="sr-only">Was </span>
          {money(x.listPrice as number)}
        </s>{" "}
        <span className="sr-only">now </span>
        {money(x.price)}
      </>
    );
  }
  return money(x.price);
}

// ---------------------------------------------------------------- origin button
/** Port of the React OriginButton: an ink fill grows from where the pointer or keyboard focus touches it. */
export function OriginButton({ children, className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { children: ReactNode }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [pressed, setPressed] = useState(false);

  // Circle that covers the whole button when it grows from (x, y): twice the farthest corner distance.
  const place = (x: number, y: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const size = Math.ceil(
      2 * Math.max(Math.hypot(x, y), Math.hypot(r.width - x, y), Math.hypot(x, r.height - y), Math.hypot(r.width - x, r.height - y)),
    );
    el.style.setProperty("--ob-x", `${x}px`);
    el.style.setProperty("--ob-y", `${y}px`);
    el.style.setProperty("--ob-size", `${size}px`);
  };
  const fromPointer = (e: PointerEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    place(e.clientX - r.left, e.clientY - r.top);
  };
  const fromCenter = () => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    place(r.width / 2, r.height / 2);
  };

  return (
    <a
      {...rest}
      ref={ref}
      className={`btn btn-origin${pressed ? " is-pressed" : ""}${className ? ` ${className}` : ""}`}
      onPointerEnter={fromPointer}
      onPointerLeave={fromPointer}
      onPointerDown={(e) => {
        if (e.button === 0) fromPointer(e);
      }}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) fromCenter();
      }}
      onKeyDown={(e: KeyboardEvent<HTMLAnchorElement>) => {
        if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
          if (e.key === " ") e.preventDefault();
          fromCenter();
          setPressed(true);
        }
      }}
      onKeyUp={(e) => {
        if (e.key === "Enter" || e.key === " ") setPressed(false);
      }}
      onBlur={() => setPressed(false)}
    >
      <span className="btn-origin-fill" aria-hidden="true" />
      <span className="btn-origin-label">{children}</span>
    </a>
  );
}

// ---------------------------------------------------------------- brand mark
const DOTS: [number, number, number][] = [
  [1200.0, 372.8, 7.2],
  [1247.8, 382.3, 6.2],
  [1288.4, 409.4, 7.2],
  [1315.5, 450.0, 6.2],
  [1325.0, 497.8, 7.2],
  [1315.5, 545.6, 6.2],
  [1288.4, 586.2, 7.2],
  [1247.8, 613.3, 6.2],
  [1200.0, 622.8, 7.2],
  [1152.2, 613.3, 6.2],
  [1111.6, 586.2, 7.2],
  [1084.5, 545.6, 6.2],
  [1075.0, 497.8, 7.2],
  [1084.5, 450.0, 6.2],
  [1111.6, 409.4, 7.2],
  [1152.2, 382.3, 6.2],
];

export function BrandMark({ className }: { className: string }) {
  return (
    <svg className={className} aria-hidden="true" focusable="false" viewBox="960.4 144.6 480.2 611.4">
      <circle cx="1200.0" cy="168.3" r="12.9" fill="#e8a33d" />
      <path d="M1011.0 740.4 V390.4 A189.0 189.0 0 0 1 1389.0 390.4 V740.4" fill="none" stroke="currentColor" strokeWidth="21.7" />
      <line x1="979.0" y1="740.4" x2="1421.0" y2="740.4" stroke="currentColor" strokeWidth="20.7" strokeLinecap="round" />
      <path d="M1054.4 730.1 V399.7 A145.6 145.6 0 0 1 1345.6 399.7 V730.1" fill="none" stroke="#e8a33d" strokeWidth="5.2" />
      <g fill="#e8a33d">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <ellipse key={a} cx="1200.0" cy="427.6" rx="26.9" ry="70.2" transform={`rotate(${a} 1200.0 497.8)`} />
        ))}
      </g>
      <g fill="currentColor">
        {DOTS.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />
        ))}
      </g>
      <circle cx="1200.0" cy="497.8" r="35.1" fill="currentColor" />
      <circle cx="1200.0" cy="497.8" r="11.4" style={{ fill: "var(--mark-dot,#fbf3e4)" }} />
      <path d="M1107.1 657.8 L1200.0 703.3 L1292.9 657.8" fill="none" stroke="#e8a33d" strokeWidth="5.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
