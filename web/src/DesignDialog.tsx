import { useEffect, useRef, useState, type CSSProperties } from "react";
import { demoUrl, findPal, chooseText, offerLine, palettesOf, palId, type Pack, type Template } from "./catalog";
import { money } from "./config";
import { copyText, MessengerLink, OriginButton, priceNodes, useToast } from "./ui";

export interface DialogState {
  list: Template[];
  index: number;
  palette: string;
}

interface DialogProps {
  state: DialogState | null;
  packages: Pack[];
  more: boolean;
  onStep: (delta: number) => void;
  onPalette: (id: string) => void;
  onToggleMore: () => void;
  onClose: () => void;
}

export function DesignDialog({ state, packages, more, onStep, onPalette, onToggleMore, onClose }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const replayRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [replayKey, setReplayKey] = useState(0);
  const toast = useToast();
  const open = state !== null;

  // Size the preview phone to the room the dialog has, so the dialog itself never scrolls.
  // The demo is 390×844; .phone adds a 10px frame on each side. On phones (max-width 600px)
  // the demo fills the screen at its real size, so there is nothing to fit.
  const fitPhone = () => {
    const d = dialogRef.current, stage = stageRef.current, phone = phoneRef.current, replay = replayRef.current;
    if (!d?.open || !stage || !phone || !replay || matchMedia("(max-width: 600px)").matches) return;
    const cs = getComputedStyle(stage);
    const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const availH = stage.clientHeight - padY - replay.offsetHeight - parseFloat(cs.rowGap || cs.gap || "0") - 20;
    const narrow = matchMedia("(max-width: 820px)").matches;
    const availW = (narrow ? stage.clientWidth - padX : 360) - 20;
    const pw = Math.max(90, Math.floor(Math.min(320, availW, (availH * 390) / 844)));
    phone.style.setProperty("--pw", `${pw}px`);
    phone.style.setProperty("--s", String(pw / 390));
  };
  const fitRef = useRef(fitPhone);
  fitRef.current = fitPhone;

  // Open and close the native dialog to match the state.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      fitRef.current();
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!open || !stage) return;
    const ro = new ResizeObserver(() => fitRef.current());
    ro.observe(stage);
    return () => ro.disconnect();
  }, [open]);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    const handleClose = () => onClose();
    d.addEventListener("close", handleClose);
    return () => d.removeEventListener("close", handleClose);
  }, [onClose]);

  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, [state?.list, state?.index]);

  if (!state) {
    return <dialog className="dlg" id="design-dialog" aria-labelledby="dlg-title" ref={dialogRef} />;
  }

  const { list, index } = state;
  const t = list[index];
  const pal = palId(findPal(t, state.palette));
  const pals = palettesOf(t);
  const len = list.length;
  const p = t.pack ?? packages.find((x) => x.id === t.package);
  const replay = () => setReplayKey((k) => k + 1);
  const copy = async () => {
    await copyText(t.code);
    toast(`Copied ${t.code}`);
  };

  return (
    <dialog
      className="dlg"
      id="design-dialog"
      aria-labelledby="dlg-title"
      ref={dialogRef}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialogRef.current?.close(); // click on the backdrop
      }}
      onKeyDown={(e) => {
        if ((e.target as HTMLElement).closest("input, select, textarea")) return;
        if (e.key === "ArrowRight") onStep(1);
        if (e.key === "ArrowLeft") onStep(-1);
      }}
    >
      <div className="dlg-body">
        <div className="dlg-nav">
          <button type="button" className="icon-round" id="dlg-prev" aria-label="Previous design" hidden={len < 2} onClick={() => onStep(-1)}>
            ‹
          </button>
          <span id="dlg-pos" className="muted">{len > 1 ? `${index + 1} of ${len}` : ""}</span>
          <button type="button" className="icon-round" id="dlg-next" aria-label="Next design" hidden={len < 2} onClick={() => onStep(1)}>
            ›
          </button>
          <button type="button" className="icon-round dlg-replay-mini" id="dlg-replay-mini" aria-label="Replay the opening" onClick={replay}>
            ↻
          </button>
          <button type="button" className="icon-round dlg-close" id="dlg-close" aria-label="Close" onClick={() => dialogRef.current?.close()}>
            ✕
          </button>
        </div>
        <div className="dlg-stage" ref={stageRef}>
          <div className="phone dlg-phone" ref={phoneRef}>
            <div className="phone-screen">
              <iframe key={`${demoUrl(t, pal)}#${replayKey}`} id="dlg-frame" title="Live design demo" loading="lazy" src={demoUrl(t, pal)} />
            </div>
          </div>
          <button type="button" className="btn-text dlg-replay" id="dlg-replay" ref={replayRef} onClick={replay}>
            ↻ Replay the opening
          </button>
        </div>
        <div className={`dlg-info${more ? " more" : ""}`} id="dlg-info">
          <div id="dlg-content" ref={contentRef}>
            <div className="dhead">
              <h2 id="dlg-title">{t.name}</h2>
              <button className="code" type="button" aria-label={`Copy design code ${t.code}`} onClick={copy}>
                {t.code}
              </button>
            </div>
            <button type="button" className="dlg-more" aria-expanded={more} aria-controls="dlg-content" onClick={onToggleMore}>
              {more ? "Fewer details" : "More about this design"}
            </button>
            <p className="dlg-style">{`${t.style ?? ""}. The demo is in ${t.demoLang ?? ""}.`}</p>
            <p>{t.description}</p>
            {pals.length > 1 ? (
              <div className="dlg-colours">
                <p className="dlg-colours-label">
                  Colours: <b>{findPal(t, pal).name}</b>
                </p>
                <div className="dlg-colour-row" role="group" aria-label="Choose a colour">
                  {pals.map((c, i) => (
                    <button key={i} type="button" className="colour-opt" aria-pressed={palId(c) === pal} onClick={() => onPalette(palId(c))}>
                      <span className="colour-sw" aria-hidden="true">
                        {c.colors.slice(0, 3).map((col, j) => (
                          <i key={j} style={{ background: col } as CSSProperties} />
                        ))}
                      </span>
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            <ul className="tpl-features">
              {(t.features || []).map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <div className="dlg-price">
              <b>{priceNodes(t, "Ask for price")}</b>
              {t.offer ? <span className="offer-line">{offerLine(t.offer)}</span> : null}
              {p ? (
                <span className="muted">
                  {`${p.tag} package${typeof p.advance === "number" && p.advance ? `, booked with a ${money(p.advance)} bKash advance` : ""}`}
                </span>
              ) : null}
            </div>
            <div className="dlg-actions">
              <MessengerLink origin="ink" text={chooseText(t, pal)}>
                {pals.length > 1 ? "Choose this design and colour" : "Choose this design"}
              </MessengerLink>
              <OriginButton className="btn-origin-line" href={demoUrl(t, pal)} target="_blank" rel="noopener">
                Open full screen
              </OriginButton>
            </div>
            <p className="dlg-tip muted">It feels best in your hand: open this page on your phone to try it there.</p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
