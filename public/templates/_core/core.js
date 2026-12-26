/* Invite Core — shared runtime for every invitation template.
 * Templates call IC.boot({ intro, render }) and use the helpers below.
 * All guest-facing text from the admin is inserted with textContent (never innerHTML).
 */
(function () {
  "use strict";

  const IC = (window.IC = {});
  const $ = (sel, root = document) => root.querySelector(sel);
  IC.$ = $;
  IC.$$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ---------------------------------------------------------------- labels
  const LABELS = {
    en: {
      together: "Together with their families",
      sonOf: "Son of {p}",
      daughterOf: "Daughter of {p}",
      invite: "request the honour of your presence at their wedding",
      saveDate: "Save the Date",
      units: ["days", "hrs", "min", "sec"],
      addCal: "Add to calendar",
      google: "Google Calendar",
      ics: "Apple / Outlook",
      festivities: "Wedding Festivities",
      story: "Our Story",
      reception: "Grand Reception",
      location: "Location",
      directions: "Get directions",
      copyAddr: "Copy address",
      copied: "Address copied",
      closing: "We can't wait to celebrate with you",
      dress: "Dress code",
      ourSong: "Our song",
      loading: "Preparing your invitation",
      started: "The celebration has begun!",
      tapBook: "Tap the book to open",
      tapSeal: "Tap the seal to open",
      tapDoors: "Tap the doors to enter",
      pullHint: "Pull the tassel",
      scratchHint: "Scratch to reveal the date",
      lanternHint: "Tap the lantern",
      swipe: "Swipe",
      at: "at",
      tapMap: "Tap the map to open in Google Maps",
      music: "Music",
      rsvp: "RSVP",
      rsvpTitle: "Will you join us?",
      replyBy: "Kindly reply by {p}",
      yourName: "Your name",
      phone: "Phone (optional)",
      yes: "Yes, we'll be there",
      no: "Sorry, we can't come",
      howMany: "How many of you are coming?",
      whichEvents: "Which events will you attend?",
      note: "A message for the family (optional)",
      send: "Send reply",
      sending: "Sending…",
      thanksYes: "Thank you! We can't wait to see you.",
      thanksNo: "Thank you for letting us know. You'll be missed.",
      people: "{p} attending",
      change: "Change my reply",
      closed: "Replies have closed. Please contact the family directly.",
      needName: "Please add your name.",
      needChoice: "Please choose whether you can come.",
      failed: "Couldn't send your reply. Please try again.",
      demoNote: "This is a preview, so the reply wasn't saved.",
    },
    bn: {
      together: "পরিবারের সকলের দোয়ায়",
      sonOf: "{p}-এর পুত্র",
      daughterOf: "{p}-এর কন্যা",
      invite: "বিবাহ অনুষ্ঠানে আপনার সপরিবারে উপস্থিতি একান্ত কাম্য",
      saveDate: "তারিখটি মনে রাখবেন",
      units: ["দিন", "ঘণ্টা", "মিনিট", "সেকেন্ড"],
      addCal: "ক্যালেন্ডারে যোগ করুন",
      google: "Google Calendar",
      ics: "Apple / Outlook",
      festivities: "বিয়ের অনুষ্ঠানমালা",
      story: "আমাদের গল্প",
      reception: "সংবর্ধনা",
      location: "স্থান",
      directions: "পথনির্দেশ",
      copyAddr: "ঠিকানা কপি করুন",
      copied: "ঠিকানা কপি হয়েছে",
      closing: "আপনাদের সাথে আনন্দ ভাগ করে নেওয়ার অপেক্ষায়",
      dress: "পোশাক",
      ourSong: "আমাদের গান",
      loading: "আমন্ত্রণপত্র প্রস্তুত হচ্ছে",
      started: "উৎসব শুরু হয়ে গেছে!",
      tapBook: "খুলতে বইটিতে ট্যাপ করুন",
      tapSeal: "খুলতে সিলে ট্যাপ করুন",
      tapDoors: "প্রবেশ করতে দরজায় ট্যাপ করুন",
      pullHint: "ঝালরটি টানুন",
      scratchHint: "তারিখ দেখতে ঘষুন",
      lanternHint: "লণ্ঠনে ট্যাপ করুন",
      swipe: "সোয়াইপ করুন",
      at: "",
      tapMap: "Google Maps-এ খুলতে ম্যাপে ট্যাপ করুন",
      music: "সংগীত",
      rsvp: "উত্তর দিন",
      rsvpTitle: "আপনি কি আসছেন?",
      replyBy: "অনুগ্রহ করে {p}-এর মধ্যে জানাবেন",
      yourName: "আপনার নাম",
      phone: "ফোন (ঐচ্ছিক)",
      yes: "হ্যাঁ, আমরা আসছি",
      no: "দুঃখিত, আসতে পারছি না",
      howMany: "কতজন আসছেন?",
      whichEvents: "কোন কোন অনুষ্ঠানে আসবেন?",
      note: "পরিবারের জন্য বার্তা (ঐচ্ছিক)",
      send: "উত্তর পাঠান",
      sending: "পাঠানো হচ্ছে…",
      thanksYes: "ধন্যবাদ! আপনার অপেক্ষায় রইলাম।",
      thanksNo: "জানানোর জন্য ধন্যবাদ। আপনাকে মিস করব।",
      people: "{p} জন আসছেন",
      change: "উত্তর বদলান",
      closed: "উত্তর দেওয়ার সময় শেষ। অনুগ্রহ করে পরিবারের সাথে সরাসরি যোগাযোগ করুন।",
      needName: "অনুগ্রহ করে আপনার নাম লিখুন।",
      needChoice: "আপনি আসছেন কি না বেছে নিন।",
      failed: "উত্তর পাঠানো যায়নি। আবার চেষ্টা করুন।",
      demoNote: "এটি প্রিভিউ, তাই উত্তর সংরক্ষণ হয়নি।",
    },
    hi: {
      together: "अपने परिवारों के आशीर्वाद से",
      sonOf: "{p} के सुपुत्र",
      daughterOf: "{p} की सुपुत्री",
      invite: "के शुभ विवाह में आपकी गरिमामयी उपस्थिति प्रार्थनीय है",
      saveDate: "शुभ तिथि",
      units: ["दिन", "घंटे", "मिनट", "सेकंड"],
      addCal: "कैलेंडर में जोड़ें",
      google: "Google Calendar",
      ics: "Apple / Outlook",
      festivities: "विवाह समारोह",
      story: "हमारी कहानी",
      reception: "प्रीतिभोज",
      location: "स्थान",
      directions: "रास्ता देखें",
      copyAddr: "पता कॉपी करें",
      copied: "पता कॉपी हो गया",
      closing: "आपके आगमन की प्रतीक्षा रहेगी",
      dress: "पोशाक",
      ourSong: "हमारा गीत",
      loading: "निमंत्रण तैयार हो रहा है",
      started: "उत्सव शुरू हो गया है!",
      tapBook: "खोलने के लिए पुस्तक पर टैप करें",
      tapSeal: "खोलने के लिए मुहर पर टैप करें",
      tapDoors: "प्रवेश के लिए द्वार पर टैप करें",
      pullHint: "झालर को खींचें",
      scratchHint: "तिथि देखने के लिए घिसें",
      lanternHint: "लालटेन पर टैप करें",
      swipe: "स्वाइप करें",
      at: "",
      tapMap: "Google Maps में खोलने के लिए नक्शे पर टैप करें",
      music: "संगीत",
      rsvp: "आरएसवीपी",
      rsvpTitle: "क्या आप आएँगे?",
      replyBy: "कृपया {p} तक उत्तर दें",
      yourName: "आपका नाम",
      phone: "फ़ोन (वैकल्पिक)",
      yes: "हाँ, हम आएँगे",
      no: "क्षमा करें, नहीं आ पाएँगे",
      howMany: "आप कितने लोग आ रहे हैं?",
      whichEvents: "आप किन समारोहों में आएँगे?",
      note: "परिवार के लिए संदेश (वैकल्पिक)",
      send: "उत्तर भेजें",
      sending: "भेजा जा रहा है…",
      thanksYes: "धन्यवाद! आपकी प्रतीक्षा रहेगी।",
      thanksNo: "बताने के लिए धन्यवाद। आपकी कमी खलेगी।",
      people: "{p} लोग आ रहे हैं",
      change: "उत्तर बदलें",
      closed: "उत्तर देने का समय समाप्त हो गया है। कृपया परिवार से सीधे संपर्क करें।",
      needName: "कृपया अपना नाम लिखें।",
      needChoice: "कृपया चुनें कि आप आ रहे हैं या नहीं।",
      failed: "उत्तर नहीं भेजा जा सका। कृपया फिर से प्रयास करें।",
      demoNote: "यह पूर्वावलोकन है, इसलिए उत्तर सहेजा नहीं गया।",
    },
  };
  const LOCALES = { en: "en-GB", bn: "bn-BD", hi: "hi-IN" };
  IC.L = (data) => LABELS[data.lang] || LABELS.en;
  IC.fill = (tpl, p) => tpl.replace("{p}", p);

  // ---------------------------------------------------------------- colour palettes
  /* Every design can come in several colourways (templates.json -> "palettes").
   * A colourway is a list of hue shifts, e.g. { from: 348, to: 285, range: 40 }:
   * every colour whose hue is within `range` degrees of `from` moves towards `to`
   * (fading out near the edge of the range), so one design's wine becomes plum
   * while its gold, cream and the couple's photos stay as they are.
   * It is applied to the design's stylesheets, to built-in SVG artwork, to inline
   * styles and to the petals/confetti, so templates need no changes. */
  const PAL = { shift: null, keep: 0 };
  const COLOR_RE = /(?<!url\(|href=")#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|rgba?\(\s*[\d.]+[\s,]+[\d.]+[\s,]+[\d.]+(?:\s*[,/]\s*[\d.]+%?)?\s*\)/g;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  function shiftRgb(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), c = max - min;
    let l = (max + min) / 2;
    if (c < 0.03) return null; // greys, black and white stay
    let s = c / (1 - Math.abs(2 * l - 1));
    let hue = max === r ? ((g - b) / c) % 6 : max === g ? (b - r) / c + 2 : (r - g) / c + 4;
    hue = (hue * 60 + 360) % 360;
    let changed = false;
    for (const rule of PAL.shift) {
      const range = rule.range || 40;
      const dist = Math.abs(((hue - rule.from + 540) % 360) - 180);
      if (dist > range || (rule.maxLight != null && l > rule.maxLight)) continue;
      const w = dist <= range * 0.6 ? 1 : (range - dist) / (range * 0.4);
      const delta = ((rule.to - rule.from + 540) % 360) - 180;
      hue = (hue + delta * w + 360) % 360;
      if (rule.sat != null) s = clamp01(s * (1 + (rule.sat - 1) * w));
      if (rule.light != null) l = clamp01(l + rule.light * w);
      changed = true;
      break;
    }
    if (!changed) return null;
    const k = (n) => (n + hue / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => Math.round((l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))) * 255);
    return [f(0), f(8), f(4)];
  }
  const hex2 = (n) => n.toString(16).padStart(2, "0");
  function recolorToken(tok) {
    if (tok[0] === "#") {
      let x = tok.slice(1);
      if (x.length <= 4) x = x.split("").map((ch) => ch + ch).join("");
      const out = shiftRgb(parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16));
      return out ? "#" + out.map(hex2).join("") + x.slice(6) : tok;
    }
    const n = tok.match(/[\d.]+%?/g);
    const out = shiftRgb(+n[0], +n[1], +n[2]);
    if (!out) return tok;
    return n[3] != null ? `rgba(${out.join(", ")}, ${n[3]})` : `rgb(${out.join(", ")})`;
  }
  /** Recolour every colour in a CSS value or SVG string for the active palette. */
  const recolor = (IC.recolor = (str) =>
    PAL.shift && !PAL.keep && typeof str === "string" ? str.replace(COLOR_RE, recolorToken) : str);
  /** Run fn without recolouring (for colours the couple chose, e.g. dress codes). */
  IC.keepColors = (fn) => { PAL.keep++; try { return fn(); } finally { PAL.keep--; } };

  function recolorSheets() {
    const walk = (rules) => {
      for (const r of rules) {
        // Whole declaration text, so shorthands that mix var() and colours are covered too.
        if (r.style) {
          if (r._pal === undefined) { const t = r.style.cssText; r._pal = COLOR_RE.test(t) ? t : null; COLOR_RE.lastIndex = 0; }
          if (r._pal) r.style.cssText = recolor(r._pal);
        }
        if (r.cssRules) walk(r.cssRules);
      }
    };
    for (const sheet of document.styleSheets) {
      let rules;
      try { rules = sheet.cssRules; } catch (e) { continue; } // cross-origin (fonts)
      if (rules) walk(rules);
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) { meta._pal = meta._pal || meta.content; meta.content = recolor(meta._pal); }
  }

  let paletteFile = null;
  /** Switch to a palette by id ("" = the design's own colours). Resolves when applied. */
  IC.usePalette = async function (templateId, paletteId) {
    let shift = null;
    if (paletteId) {
      paletteFile = paletteFile || fetch("/templates/templates.json").then((r) => r.json()).catch(() => ({ templates: [] }));
      const t = ((await paletteFile).templates || []).find((x) => x.id === templateId);
      const p = t && (t.palettes || []).find((x) => x.id === paletteId);
      shift = p && Array.isArray(p.shift) && p.shift.length ? p.shift : null;
    }
    if (shift === PAL.shift) return;
    PAL.shift = shift;
    document.body.dataset.palette = shift ? paletteId : "";
    recolorSheets();
  };

  // ---------------------------------------------------------------- DOM helper
  /** h('div', {class:'a', onclick:fn}, 'text', childNode) — strings become text nodes. */
  IC.h = function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (v == null || v === false) continue;
        if (k === "class") el.className = v;
        else if (k === "style" && typeof v === "object") {
          for (const [sk, sv] of Object.entries(v)) {
            if (sv == null) continue;
            if (sk.startsWith("--")) el.style.setProperty(sk, recolor(String(sv)));
            else el.style[sk] = recolor(sv);
          }
        }
        else if (k === "style") el.setAttribute("style", recolor(v));
        else if (k === "svg") el.innerHTML = recolor(v); // trusted, built-in artwork only
        else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
        else if (k === "text") el.textContent = v;
        else el.setAttribute(k, v === true ? "" : v);
      }
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false || kid === "") continue;
      el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    }
    return el;
  };
  const h = IC.h;

  // ---------------------------------------------------------------- data
  IC.normalize = function (d) {
    d = JSON.parse(JSON.stringify(d || {}));
    d.lang = LABELS[d.lang] ? d.lang : "en";
    d.couple = d.couple || {};
    d.couple.groom = Object.assign({ name: "", parents: "" }, d.couple.groom);
    d.couple.bride = Object.assign({ name: "", parents: "" }, d.couple.bride);
    d.wedding = Object.assign({ date: "", time: "", tz: "+06:00", venue: "", address: "", mapsUrl: "", title: "" }, d.wedding);
    d.events = Array.isArray(d.events) ? d.events.filter((e) => e && e.name) : [];
    d.reception = Object.assign({ enabled: false }, d.reception);
    d.photos = Array.isArray(d.photos) ? d.photos.filter((p) => p && p.src) : [];
    d.music = Object.assign({ type: "none" }, d.music);
    d.emblem = d.emblem || "none";
    d.rsvp = Object.assign({ enabled: false, deadline: "", maxGuests: 6, askEvents: false }, d.rsvp);
    d.palette = typeof d.palette === "string" ? d.palette : "";
    // Birthday fields (one person instead of a couple).
    d.celebrant = Object.assign({ name: "", age: null, line: "" }, d.celebrant);
    d.letter = typeof d.letter === "string" ? d.letter : "";
    // Wishes arrive as a list from the server, or as "Name: message" lines from the builder's live preview.
    const w = typeof d.wishes === "string" ? d.wishes.split(/\r?\n/) : Array.isArray(d.wishes) ? d.wishes : [];
    d.wishes = w.map((x) => {
      if (x && typeof x === "object") return { from: x.from || "", text: x.text || "" };
      const m = String(x).match(/^\s*([^:]{1,60}):\s*(.+)$/);
      return m ? { from: m[1].trim(), text: m[2].trim() } : { from: "", text: String(x).trim() };
    }).filter((x) => x.text);
    const ci = Number(d.coverIndex) || 0;
    d.cover = d.photos[ci] || d.photos[0] || null;
    return d;
  };

  /** [first, second] persons with their relation label, respecting order. */
  IC.people = function (d) {
    const L = IC.L(d);
    const g = { ...d.couple.groom, rel: L.sonOf, role: "groom" };
    const b = { ...d.couple.bride, rel: L.daughterOf, role: "bride" };
    return d.couple.brideFirst ? [b, g] : [g, b];
  };
  IC.initials = (d) => IC.people(d).map((p) => (p.name || "?").trim().charAt(0).toUpperCase());

  // ---------------------------------------------------------------- dates
  IC.instant = function (date, time, tz) {
    if (!date) return null;
    const t = Date.parse(`${date}T${time || "00:00"}:00${tz || "+06:00"}`);
    return Number.isNaN(t) ? null : t;
  };
  IC.fmtDate = function (iso, d, opts) {
    if (!iso) return "";
    const [y, m, day] = iso.split("-").map(Number);
    try {
      return new Intl.DateTimeFormat(LOCALES[d.lang] || "en-GB", Object.assign({ weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }, opts)).format(Date.UTC(y, m - 1, day));
    } catch (e) {
      return iso;
    }
  };
  IC.dateParts = function (iso, d) {
    if (!iso) return null;
    const [y, m, day] = iso.split("-").map(Number);
    const dt = Date.UTC(y, m - 1, day);
    const loc = LOCALES[d.lang] || "en-GB";
    const f = (o) => new Intl.DateTimeFormat(loc, Object.assign({ timeZone: "UTC" }, o)).format(dt);
    return { day: f({ day: "2-digit" }), month: f({ month: "long" }), monthShort: f({ month: "short" }), year: f({ year: "numeric" }), weekday: f({ weekday: "long" }) };
  };
  IC.fmtTime = function (hm, d) {
    if (!hm) return "";
    const [hh, mm] = hm.split(":").map(Number);
    try {
      return new Intl.DateTimeFormat(d.lang === "en" ? "en-US" : LOCALES[d.lang], { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(Date.UTC(2000, 0, 1, hh, mm));
    } catch (e) {
      return hm;
    }
  };
  IC.when = (date, time, d) => [IC.fmtDate(date, d), IC.fmtTime(time, d)].filter(Boolean).join(" · ");

  // ---------------------------------------------------------------- countdown
  IC.countdown = function (d) {
    const L = IC.L(d);
    const target = IC.instant(d.wedding.date, d.wedding.time, d.wedding.tz);
    const cells = L.units.map((u) => h("div", { class: "cd-cell" }, h("b", null, "0"), h("span", null, u)));
    const el = h("div", { class: "countdown", role: "timer", "aria-live": "off" }, cells);
    if (!target) return h("div");
    const nf = new Intl.NumberFormat(LOCALES[d.lang] || "en-GB");
    const tick = () => {
      let s = Math.floor((target - Date.now()) / 1000);
      if (s <= 0) {
        el.replaceChildren(h("div", { class: "cd-done" }, L.started));
        clearInterval(timer);
        return;
      }
      const vals = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60];
      vals.forEach((v, i) => (cells[i].firstChild.textContent = nf.format(v).padStart(i ? 2 : 1, nf.format(0))));
    };
    const timer = setInterval(tick, 1000);
    tick();
    return el;
  };

  // ---------------------------------------------------------------- calendar
  const icsDate = (t) => new Date(t).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const icsEsc = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  IC.calendar = function (d) {
    const L = IC.L(d);
    const start = IC.instant(d.wedding.date, d.wedding.time, d.wedding.tz);
    if (!start) return h("div");
    const end = start + 4 * 3600 * 1000;
    const names = IC.people(d).map((p) => p.name).join(" & ");
    const title = `${names} — ${d.wedding.title || "Wedding"}`;
    const where = [d.wedding.venue, d.wedding.address].filter(Boolean).join(", ");
    const details = location.href.split("#")[0];
    const gcal =
      "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      `&text=${encodeURIComponent(title)}&dates=${icsDate(start)}/${icsDate(end)}` +
      `&details=${encodeURIComponent(details)}&location=${encodeURIComponent(where)}`;
    const downloadIcs = () => {
      const ics = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Invite//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
        `UID:${Date.now()}@invite`, `DTSTAMP:${icsDate(Date.now())}`, `DTSTART:${icsDate(start)}`, `DTEND:${icsDate(end)}`,
        `SUMMARY:${icsEsc(title)}`, `LOCATION:${icsEsc(where)}`, `DESCRIPTION:${icsEsc(details)}`,
        "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(title)}`, "END:VALARM",
        "END:VEVENT", "END:VCALENDAR",
      ].join("\r\n");
      const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
      const a = h("a", { href: url, download: "wedding.ics" });
      document.body.append(a);
      a.click();
      setTimeout(() => (URL.revokeObjectURL(url), a.remove()), 1000);
    };
    const menu = h("div", { class: "cal-menu", hidden: true },
      h("a", { class: "btn btn-ghost", href: gcal, target: "_blank", rel: "noopener" }, L.google),
      h("button", { class: "btn btn-ghost", type: "button", onclick: downloadIcs }, L.ics)
    );
    const toggle = h("button", { class: "btn", type: "button", "aria-expanded": "false", onclick: () => {
      menu.hidden = !menu.hidden;
      toggle.setAttribute("aria-expanded", String(!menu.hidden));
    } }, h("span", { class: "ico", svg: ICONS.calendar, "aria-hidden": "true" }), L.addCal);
    return h("div", { class: "cal" }, toggle, menu);
  };

  // ---------------------------------------------------------------- toast & copy
  IC.toast = function (msg) {
    let t = $(".ic-toast");
    if (!t) document.body.append((t = h("div", { class: "ic-toast", role: "status" })));
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._t);
    t._t = setTimeout(() => t.classList.remove("show"), 2200);
  };
  // Hover motion for a button (same as the website's origin buttons): the fill grows from the pointer.
  IC.origin = function (el) {
    el.classList.add("origin-btn");
    const fill = document.createElement("span");
    fill.className = "ob-fill";
    fill.setAttribute("aria-hidden", "true");
    el.prepend(fill);
    const place = (x, y) => {
      const r = el.getBoundingClientRect();
      const size = Math.ceil(2 * Math.max(Math.hypot(x, y), Math.hypot(r.width - x, y), Math.hypot(x, r.height - y), Math.hypot(r.width - x, r.height - y)));
      el.style.setProperty("--ob-x", x + "px");
      el.style.setProperty("--ob-y", y + "px");
      el.style.setProperty("--ob-size", size + "px");
    };
    const fromPointer = (e) => {
      const r = el.getBoundingClientRect();
      place(e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener("pointerenter", fromPointer);
    el.addEventListener("pointerleave", fromPointer);
    return el;
  };

  IC.copy = async function (text, msg) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      const ta = h("textarea", { style: "position:fixed;opacity:0" });
      ta.value = text;
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    IC.toast(msg);
  };

  // ---------------------------------------------------------------- location
  IC.mapsLink = (d) =>
    d.wedding.mapsUrl || (d.wedding.address || d.wedding.venue ? "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent([d.wedding.venue, d.wedding.address].filter(Boolean).join(", ")) : "");

  IC.mapCard = function (d, opts = {}) {
    const L = IC.L(d);
    const link = IC.mapsLink(d);
    const addr = [d.wedding.venue, d.wedding.address].filter(Boolean).join(", ");
    const map = h(link ? "a" : "div", { class: "map-card anim", href: link || null, target: "_blank", rel: "noopener", "aria-label": L.tapMap, svg: ART.map(opts.palette) });
    return h("div", { class: "location" },
      map,
      d.wedding.venue ? h("h3", { class: "venue" }, d.wedding.venue) : null,
      d.wedding.address ? h("p", { class: "address" }, d.wedding.address) : null,
      h("div", { class: "btn-row" },
        link ? IC.origin(h("a", { class: "btn", href: link, target: "_blank", rel: "noopener" }, h("span", { class: "ico", svg: ICONS.pin, "aria-hidden": "true" }), L.directions)) : null,
        addr ? h("button", { class: "btn btn-ghost", type: "button", onclick: () => IC.copy(addr, L.copied) }, h("span", { class: "ico", svg: ICONS.copy, "aria-hidden": "true" }), L.copyAddr) : null
      )
    );
  };

  // ---------------------------------------------------------------- music
  IC.music = function (d) {
    const L = IC.L(d);
    const m = d.music || {};
    if (m.type === "youtube" && m.youtube) {
      const a = h("a", { class: "music-btn yt", href: m.youtube, target: "_blank", rel: "noopener" }, h("span", { class: "ico", svg: ICONS.note, "aria-hidden": "true" }), L.ourSong);
      return { el: a, start() {}, ready: Promise.resolve() };
    }
    // "mp3" is the customer's own upload; "library" is one of our songs (/music/*.m4a).
    if ((m.type !== "mp3" && m.type !== "library") || !m.src) return { el: null, start() {}, ready: Promise.resolve() };

    const audio = new Audio();
    audio.src = m.src;
    audio.loop = true;
    audio.preload = "auto";
    let wanted = false;
    const btn = h("button", { class: "music-btn", type: "button", "aria-label": L.music, "aria-pressed": "false" }, h("span", { class: "eq", "aria-hidden": "true" }, h("i"), h("i"), h("i"), h("i")));
    const sync = () => {
      btn.classList.toggle("playing", !audio.paused);
      btn.setAttribute("aria-pressed", String(!audio.paused));
    };
    audio.addEventListener("play", sync);
    audio.addEventListener("pause", sync);
    const fadeIn = () => {
      audio.volume = 0;
      let v = 0;
      const id = setInterval(() => {
        v = Math.min(0.7, v + 0.035);
        try { audio.volume = v; } catch (e) {}
        if (v >= 0.7) clearInterval(id);
      }, 100);
    };
    const play = () => audio.play().then(fadeIn).catch(() => {});
    btn.addEventListener("click", () => {
      wanted = audio.paused;
      wanted ? play() : audio.pause();
    });
    // Pause when the guest switches apps; resume when they come back.
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) audio.pause();
      else if (wanted) audio.play().catch(() => {});
    });
    const ready = new Promise((res) => {
      audio.addEventListener("canplaythrough", res, { once: true });
      audio.addEventListener("error", res, { once: true });
      setTimeout(res, 3500);
    });
    return { el: btn, audio, ready, start() { wanted = true; play(); } };
  };

  // ---------------------------------------------------------------- preload
  IC.preload = function (urls, onProgress, extra = []) {
    const jobs = urls.filter(Boolean).map(
      (u) =>
        new Promise((res) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = img.onerror = () => res();
          img.src = u;
        })
    );
    if (document.fonts && document.fonts.ready) jobs.push(document.fonts.ready.catch(() => {}));
    jobs.push(...extra);
    let done = 0;
    const total = jobs.length || 1;
    jobs.forEach((j) => j.then(() => onProgress && onProgress(++done / total)));
    return Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, 8000))]);
  };

  // ---------------------------------------------------------------- reveal + pause offscreen
  let io;
  IC.observe = function (root) {
    if (!("IntersectionObserver" in window)) {
      IC.$$(".rv", root).forEach((e) => e.classList.add("in"));
      return;
    }
    io = io || new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const t = e.target;
          if (t.classList.contains("rv") && e.isIntersecting) t.classList.add("in");
          if (t.classList.contains("anim")) t.classList.toggle("off", !e.isIntersecting);
          if (e.isIntersecting && t._onShow) { t._onShow(); t._onShow = null; }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    IC.$$(".rv, .anim, .on-show", root).forEach((e) => io.observe(e));
  };
  /** Run fn once when el first scrolls into view. */
  IC.onShow = (el, fn) => { el._onShow = fn; el.classList.add("on-show"); if (io) io.observe(el); };

  // ---------------------------------------------------------------- scroll (rAF throttled)
  const scrollSubs = [];
  let lastY = window.scrollY, ticking = false, vel = 0;
  IC.onScroll = (fn) => scrollSubs.push(fn);
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      vel = y - lastY;
      lastY = y;
      scrollSubs.forEach((f) => f(y, vel));
      ticking = false;
    });
  }, { passive: true });

  // ---------------------------------------------------------------- typewriter
  const IS_PREVIEW = new URLSearchParams(location.search).has("preview");
  let typedOnce = false;
  IC.type = function (el, text, { delay = 0, speed = 70 } = {}) {
    // In the admin preview, only animate the first render so typing in the form isn't distracting.
    if (IS_PREVIEW && typedOnce) { el.textContent = text; return 0; }
    setTimeout(() => (typedOnce = true), 0);
    el.textContent = "";
    el.setAttribute("aria-label", text);
    // Scripts whose letters join or combine (Bangla, Arabic, Devanagari...) must not be split into
    // single characters: that breaks vowel signs and conjuncts. They appear word by word instead.
    const joined = /[\u0590-\u08FF\u0900-\u0DFF\uFB1D-\uFDFF\uFE70-\uFEFF]/.test(text);
    const parts = joined ? text.split(/(\s+)/).filter(Boolean) : Array.from(text);
    const step = joined ? speed * 4 : speed;
    parts.forEach((c, i) => {
      el.append(h("span", { class: "tw", "aria-hidden": "true", style: { animationDelay: `${delay + i * step}ms` } }, /^\s+$/.test(c) ? "\u00a0" : c));
    });
    return delay + parts.length * step;
  };

  // ---------------------------------------------------------------- 3D carousel
  /** IC.carousel(slides[], { variant, dots, loop }) -> element */
  IC.carousel = function (slides, opts = {}) {
    const n = slides.length;
    const stage = h("div", { class: "c3d-stage" });
    const dots = h("div", { class: "c3d-dots", role: "tablist" });
    const root = h("div", { class: `c3d ${opts.variant || ""}`, tabindex: "0", "aria-roledescription": "carousel" }, stage);
    slides.forEach((s, i) => {
      stage.append(h("div", { class: "c3d-item", role: "group", "aria-label": `${i + 1} / ${n}` }, s));
      if (n > 1) dots.append(h("button", { class: "c3d-dot", type: "button", "aria-label": `${i + 1}`, onclick: () => go(i) }));
    });
    if (n > 1) {
      root.append(
        h("button", { class: "c3d-nav prev", type: "button", "aria-label": "Previous", onclick: () => go(idx - 1), svg: ICONS.chev }),
        h("button", { class: "c3d-nav next", type: "button", "aria-label": "Next", onclick: () => go(idx + 1), svg: ICONS.chev }),
        dots
      );
    }
    const items = Array.from(stage.children);
    let idx = 0, drag = 0;
    const spread = opts.spread || 0.62, depth = opts.depth || 140, tilt = opts.tilt ?? 30;

    function layout() {
      const pos = idx - drag;
      items.forEach((it, i) => {
        let dlt = i - pos;
        if (n > 2) { dlt = ((dlt % n) + n) % n; if (dlt > n / 2) dlt -= n; }
        const a = Math.abs(dlt);
        it.style.transform = `translateX(${dlt * spread * 100}%) translateZ(${-a * depth}px) rotateY(${-Math.max(-1, Math.min(1, dlt)) * tilt}deg)`;
        it.style.opacity = a > 1.6 ? 0 : 1 - a * 0.25;
        it.style.zIndex = String(100 - Math.round(a * 10));
        it.classList.toggle("side", a > 0.5);
        it.setAttribute("aria-hidden", a > 0.5 ? "true" : "false");
      });
      const cur = ((Math.round(pos) % n) + n) % n;
      Array.from(dots.children).forEach((d, i) => d.setAttribute("aria-current", i === cur ? "true" : "false"));
    }
    function go(i) {
      idx = opts.loop === false ? Math.max(0, Math.min(n - 1, i)) : i;
      drag = 0;
      root.classList.remove("dragging");
      layout();
    }
    // Swipe — one card per swipe, vertical scrolling still works (touch-action: pan-y).
    let sx = 0, sy = 0, st = 0, active = false, horiz = null;
    root.addEventListener("pointerdown", (e) => {
      if (n < 2 || e.button > 0) return;
      active = true; horiz = null; sx = e.clientX; sy = e.clientY; st = performance.now();
    });
    root.addEventListener("pointermove", (e) => {
      if (!active) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (horiz === null && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) horiz = Math.abs(dx) > Math.abs(dy);
      if (!horiz) return;
      root.classList.add("dragging");
      drag = Math.max(-1, Math.min(1, dx / (root.clientWidth * 0.6)));
      layout();
    });
    const end = (e) => {
      if (!active) return;
      active = false;
      if (!horiz) return;
      const dx = e.clientX - sx, fast = Math.abs(dx) / (performance.now() - st) > 0.4;
      const step = Math.abs(dx) > 40 || fast ? (dx < 0 ? 1 : -1) : 0;
      go(idx + step);
    };
    root.addEventListener("pointerup", end);
    root.addEventListener("pointercancel", end);
    root.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") go(idx + 1);
      if (e.key === "ArrowLeft") go(idx - 1);
    });
    layout();
    return root;
  };

  // ---------------------------------------------------------------- particles (petals & confetti)
  IC.fx = (function () {
    let canvas, ctx, W, H, dpr, parts = [], raf = 0;
    const sprites = {};
    function sprite(kind, color) {
      const key = kind + color;
      if (sprites[key]) return sprites[key];
      const c = document.createElement("canvas");
      c.width = c.height = 48;
      const g = c.getContext("2d");
      g.translate(24, 24);
      if (kind === "petal") {
        const grd = g.createRadialGradient(-4, -6, 2, 0, 0, 22);
        grd.addColorStop(0, "#fff");
        grd.addColorStop(0.25, color);
        grd.addColorStop(1, shade(color, -0.35));
        g.fillStyle = grd;
        g.beginPath();
        g.moveTo(0, -20);
        g.bezierCurveTo(16, -14, 14, 12, 0, 20);
        g.bezierCurveTo(-14, 12, -16, -14, 0, -20);
        g.fill();
      } else if (kind === "marigold") {
        g.fillStyle = color;
        g.beginPath();
        g.ellipse(0, 0, 9, 15, 0, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = shade(color, -0.25);
        g.fillRect(-1, -12, 2, 24);
      } else {
        g.fillStyle = color;
        g.fillRect(-7, -11, 14, 22);
      }
      return (sprites[key] = c);
    }
    function shade(hex, p) {
      const n = parseInt(hex.slice(1), 16);
      const f = (v) => Math.max(0, Math.min(255, Math.round(v + (p < 0 ? v * p : (255 - v) * p))));
      return "#" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("");
    }
    function setup() {
      if (canvas) return;
      canvas = h("canvas", { class: "fx-canvas", "aria-hidden": "true" });
      document.body.append(canvas);
      ctx = canvas.getContext("2d");
      resize();
      window.addEventListener("resize", resize);
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    let last = 0;
    function loop(now) {
      // Time-based motion: the same speed on 60 Hz and 120 Hz screens, and no lurch after a dropped frame.
      const k = last ? Math.min(3, (now - last) / 16.667) : 1;
      last = now;
      ctx.clearRect(0, 0, W, H);
      parts = parts.filter((p) => p.y < H + 40 && now - p.born < p.life);
      for (const p of parts) {
        const age = now - p.born;
        p.vy = Math.min(p.vy + p.g * k, p.max); p.vx *= Math.pow(0.99, k);
        p.x += (p.vx + Math.sin(age / p.wob) * p.sway) * k;
        p.y += p.vy * k; p.r += p.vr * k;
        ctx.save();
        // Fade in over the first 400 ms and out over the last 900 ms: nothing pops in or vanishes.
        ctx.globalAlpha = Math.max(0, Math.min(1, age / 400, (p.life - age) / 900));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.scale(p.s * Math.cos(p.r * 1.7), p.s);
        ctx.drawImage(p.img, -24, -24);
        ctx.restore();
      }
      raf = parts.length ? requestAnimationFrame(loop) : 0;
      if (!raf) { ctx.clearRect(0, 0, W, H); last = 0; }
    }
    function add(p) {
      p.born = performance.now();
      parts.push(p);
      if (!raf) raf = requestAnimationFrame(loop);
    }
    const pickOne = (a) => a[(Math.random() * a.length) | 0];
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const off = new URLSearchParams(location.search).has("nofx");
    return {
      burst(x, y, o = {}) {
        if (off) return;
        setup();
        const colors = (o.colors || ["#e8a0a8", "#c9a34e", "#f7d6d0", "#8e2a3b"]).map(recolor);
        const count = Math.round((o.count || 60) * (reduce ? 0.4 : 1));
        for (let i = 0; i < count; i++) {
          const kind = pickOne(o.kinds || ["petal", "confetti"]);
          const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 7;
          add({ img: sprite(kind, pickOne(colors)), x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 4, g: 0.16, max: 3.2, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.14, s: 0.35 + Math.random() * 0.4, sway: 0.6, wob: 400 + Math.random() * 400, life: 6000 });
        }
      },
      rain(o = {}) {
        if (off) return;
        setup();
        const colors = (o.colors || ["#e8a0a8", "#f2c4c4", "#c0485a"]).map(recolor);
        const count = Math.round((o.count || 50) * (reduce ? 0.4 : 1));
        const span = o.duration || 3500;
        for (let i = 0; i < count; i++) {
          setTimeout(() => add({ img: sprite(pickOne(o.kinds || ["petal"]), pickOne(colors)), x: Math.random() * W, y: -30, vx: (Math.random() - 0.5) * 0.5, vy: 0.8 + Math.random() * 0.6, g: 0.008, max: 1.3 + Math.random() * 0.8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.04, s: 0.4 + Math.random() * 0.45, sway: 0.8, wob: 700 + Math.random() * 700, life: 11000 }), Math.random() * span);
        }
      },
    };
  })();

  // ---------------------------------------------------------------- images from SVG (render once)
  const svgUrl = (svg) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(recolor(svg));
  IC.img = (svg, props = {}) => h("img", Object.assign({ src: svgUrl(svg), alt: "", "aria-hidden": "true", decoding: "async", draggable: "false" }, props));
  IC.svgUrl = svgUrl;

  // ---------------------------------------------------------------- photo element
  IC.photo = (p, cls = "") =>
    h("figure", { class: `photo ${cls}` },
      h("img", { src: p.src, alt: p.caption || "", loading: "lazy", decoding: "async", draggable: "false" }),
      p.caption ? h("figcaption", null, p.caption) : null
    );

  // ---------------------------------------------------------------- emblem
  IC.emblem = function (d, cls = "") {
    const kind = d.emblem;
    if (kind === "none") return null;
    if (kind === "custom" && d.emblemSrc) return h("div", { class: `emblem ${cls}` }, h("img", { src: d.emblemSrc, alt: "" }));
    if (kind === "ganesh") {
      return h("div", { class: `emblem emblem-ganesh ${cls}`, role: "img", "aria-label": "Shri Ganeshaya Namah" },
        h("div", { class: "medallion", svg: ART.medallion() }, h("span", { class: "om" }, "ॐ")),
        h("div", { class: "mantra" }, "॥ श्री गणेशाय नमः ॥")
      );
    }
    if (kind === "bismillah") {
      return h("div", { class: `emblem emblem-bismillah ${cls}` },
        h("div", { class: "arabic", lang: "ar", dir: "rtl" }, "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ")
      );
    }
    const [a, b] = IC.initials(d);
    return h("div", { class: `emblem emblem-monogram ${cls}` },
      h("div", { class: "medallion", svg: ART.medallion() }, h("span", { class: "mono" }, a, h("i", null, "&"), b))
    );
  };

  // ---------------------------------------------------------------- icons
  const ICONS = (IC.icons = {
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 17.5V6l11-2.5V15a3 3 0 1 1-2-2.8V7.1L11 8.7v8.8a3 3 0 1 1-2-2.8z"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></svg>',
    shirt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M8 3l4 2 4-2 5 4-3 3-2-1v12H8V9l-2 1-3-3z"/></svg>',
  });

  // ---------------------------------------------------------------- artwork
  const ART = (IC.art = {});

  /** Layered 3D-looking rose. */
  ART.rose = function (c = {}) {
    const light = c.light || "#f6c9cf", mid = c.mid || "#e48a98", dark = c.dark || "#9c2f45", leaf = c.leaf || "#5f7d4e";
    const id = "r" + Math.random().toString(36).slice(2, 7);
    const petal = (r, rot, sx, sy, fill) =>
      `<path transform="rotate(${rot} 100 100) translate(100 ${100 - r}) scale(${sx} ${sy})" d="M0 -38 C 30 -36 44 -6 30 18 C 18 36 -18 36 -30 18 C -44 -6 -30 -36 0 -38Z" fill="${fill}"/>`;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs>
      <radialGradient id="${id}a" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="${light}"/><stop offset=".6" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></radialGradient>
      <radialGradient id="${id}b" cx="50%" cy="60%" r="65%"><stop offset="0" stop-color="${dark}"/><stop offset=".7" stop-color="${mid}"/><stop offset="1" stop-color="${light}"/></radialGradient>
      <linearGradient id="${id}l" x1="0" x2="1"><stop offset="0" stop-color="${leaf}"/><stop offset="1" stop-color="#2f4a2a"/></linearGradient>
      <filter id="${id}s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity=".22"/></filter></defs>`;
    s += `<g fill="url(#${id}l)"><path d="M100 120 C 60 150 20 150 4 128 C 40 116 70 112 100 120Z"/><path d="M110 118 C 150 140 186 136 198 110 C 160 104 132 106 110 118Z"/><path d="M98 112 C 70 150 70 188 92 198 C 104 168 106 140 98 112Z"/></g>`;
    s += `<g filter="url(#${id}s)">`;
    for (let i = 0; i < 6; i++) s += petal(36, i * 60 + 10, 1.25, 1.1, `url(#${id}a)`);
    for (let i = 0; i < 5; i++) s += petal(24, i * 72 + 40, 0.95, 0.9, `url(#${id}b)`);
    for (let i = 0; i < 4; i++) s += petal(13, i * 90 + 20, 0.7, 0.65, `url(#${id}a)`);
    s += `<path d="M86 96 C 90 80 112 78 116 92 C 120 106 104 116 94 110 C 88 106 92 96 100 96 C 106 96 108 102 104 104" fill="none" stroke="${dark}" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>`;
    s += `</g></svg>`;
    return s;
  };

  /** A single marigold flower (for strings and garlands). */
  ART.marigold = function (c1 = "#f59e0b", c2 = "#ea580c") {
    const id = "m" + Math.random().toString(36).slice(2, 7);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="${id}" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#fde68a"/><stop offset=".5" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>`;
    for (let ring = 0; ring < 3; ring++) {
      const r = 40 - ring * 12, n = 16 - ring * 4;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + ring * 0.3;
        s += `<ellipse cx="${50 + Math.cos(a) * r * 0.7}" cy="${50 + Math.sin(a) * r * 0.7}" rx="${11 - ring * 2}" ry="${8 - ring}" transform="rotate(${(a * 180) / Math.PI} ${50 + Math.cos(a) * r * 0.7} ${50 + Math.sin(a) * r * 0.7})" fill="url(#${id})" stroke="${c2}" stroke-opacity=".35" stroke-width="1"/>`;
      }
    }
    s += `<circle cx="50" cy="50" r="8" fill="${c2}"/></svg>`;
    return s;
  };

  /** Hanging string of marigolds ending in a gold bead. Height grows with n. */
  ART.marigoldString = function (n = 7, alt = false) {
    const step = 26, w = 40, hgt = n * step + 50;
    const flowers = [ART.marigold("#f59e0b", "#ea580c"), ART.marigold("#fbbf24", "#d97706"), ART.marigold("#fb7185", "#be123c")];
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${hgt}"><line x1="20" y1="0" x2="20" y2="${hgt - 30}" stroke="#7c5a1e" stroke-width="1.2"/>`;
    for (let i = 0; i < n; i++) {
      const f = flowers[alt ? (i % 3 === 1 ? 2 : i % 2) : i % 2];
      s += `<image href="${svgUrl(f)}" x="2" y="${i * step}" width="36" height="36"/>`;
      if (i % 2 === 0) s += `<path d="M20 ${i * step + 34} q 10 2 14 -6 q -10 -2 -14 6z" fill="#4d7c0f"/>`;
    }
    const by = n * step + 4;
    s += `<path d="M20 ${by} C 27 ${by + 10} 27 ${by + 18} 20 ${by + 26} C 13 ${by + 18} 13 ${by + 10} 20 ${by}Z" fill="#d4a62a" stroke="#8a6a12"/><circle cx="20" cy="${by + 29}" r="2.5" fill="#8a6a12"/></svg>`;
    return s;
  };

  /** Hanging string of gold beads and eight-point stars ending in a crescent moon. Height grows with n. */
  ART.starString = function (n = 7, alt = false) {
    const step = 26, w = 40, hgt = n * step + 54;
    const star = (cx, cy, r) => {
      let d = "";
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.62 : r;
        d += (i ? "L" : "M") + (cx + Math.cos(a) * rr).toFixed(2) + " " + (cy + Math.sin(a) * rr).toFixed(2);
      }
      return `<path d="${d}Z" fill="url(#sg)" stroke="#8a6a12" stroke-width=".8"/>`;
    };
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${hgt}"><defs><radialGradient id="sg" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#d4a62a"/><stop offset="1" stop-color="#8a6a12"/></radialGradient></defs>`;
    s += `<line x1="20" y1="0" x2="20" y2="${hgt - 30}" stroke="#a8842e" stroke-width="1.1"/>`;
    for (let i = 0; i < n; i++) {
      const y = i * step + 14;
      if ((i + (alt ? 1 : 0)) % 2 === 0) s += star(20, y, 11);
      else s += `<circle cx="20" cy="${y}" r="5" fill="url(#sg)" stroke="#8a6a12" stroke-width=".8"/><circle cx="20" cy="${y + 9}" r="2.2" fill="#f2dfa4"/><circle cx="20" cy="${y - 9}" r="2.2" fill="#f2dfa4"/>`;
    }
    const cy = n * step + 26;
    s += `<path d="M27 ${cy - 14} A 15 15 0 1 0 27 ${cy + 14} A 11.5 11.5 0 1 1 27 ${cy - 14}Z" fill="url(#sg)" stroke="#8a6a12" stroke-width=".8"/></svg>`;
    return s;
  };

  /** Gold ornamental ring used behind emblems. */
  ART.medallion = function () {
    const id = "gm" + Math.random().toString(36).slice(2, 8);
    let s = `<svg class="med-svg" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4e2a8"/><stop offset=".5" stop-color="#c9a34e"/><stop offset="1" stop-color="#8f6b22"/></linearGradient></defs>`;
    for (let i = 0; i < 16; i++) s += `<path transform="rotate(${i * 22.5} 60 60)" d="M60 4 C 66 14 66 20 60 26 C 54 20 54 14 60 4Z" fill="url(#${id})" opacity=".9"/>`;
    s += `<circle cx="60" cy="60" r="36" fill="none" stroke="url(#${id})" stroke-width="2.5"/><circle cx="60" cy="60" r="31" fill="none" stroke="url(#${id})" stroke-width="1" stroke-dasharray="1.5 3"/></svg>`;
    return s;
  };

  /** Illustrated map with an animated route and pin. Palette optional. */
  ART.map = function (p = {}) {
    const bg = p.bg || "#f3e9dc", road = p.road || "#ffffff", block = p.block || "#e6d6c3", water = p.water || "#bcd7dc", park = p.park || "#cfe0bf", route = p.route || "#6e1f2f", pin = p.pin || "#6e1f2f";
    // Seeded random so every render of a palette draws the same streets.
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const parts = [];
    // City blocks on a loose grid, with some parks and tree shading.
    const cell = 40;
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 9; c++) {
        const x = c * cell + 4 + rnd() * 6, y = r * cell - 6 + rnd() * 6;
        const w = 26 + rnd() * 8, h = 26 + rnd() * 8;
        const isPark = rnd() < 0.14;
        parts.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="${(2 + rnd() * 3).toFixed(1)}" fill="${isPark ? park : block}"/>`);
        if (isPark) {
          for (let t = 0; t < 4; t++) {
            parts.push(`<circle cx="${(x + 4 + rnd() * (w - 8)).toFixed(1)}" cy="${(y + 4 + rnd() * (h - 8)).toFixed(1)}" r="${(2 + rnd() * 1.5).toFixed(1)}" fill="#000" opacity=".1"/>`);
          }
        }
      }
    }
    const blocks = parts.join("\n      ");
    return `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="320" height="200" fill="${bg}"/>
      ${blocks}
      <path d="M-10 150 C 60 130 110 175 180 160 S 290 120 340 140 L340 210 L-10 210Z" fill="${water}"/>
      <path d="M200 -10 C 190 30 230 60 215 96 S 250 130 262 150" stroke="${water}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".85"/>
      <g stroke="${road}" stroke-width="2.5" fill="none" opacity=".9">
        <path d="M0 40 H320 M0 100 H320 M0 170 H320 M40 0 V200 M120 0 V200 M280 0 V200"/>
        <path d="M0 15 L80 60 M250 0 L320 40 M0 190 L110 120 M180 200 L320 110"/>
      </g>
      <path d="M0 74 H320 M160 0 V200 M0 134 C 80 128 120 140 320 120 M190 0 L300 200" stroke="${road}" stroke-width="9" fill="none"/>
      <path d="M160 0 V200 M0 74 H320" stroke="${road}" stroke-width="2" fill="none" opacity=".5" stroke-dasharray="3 5"/>
      <path class="route" d="M30 180 C 60 140 110 150 160 120 S 230 120 248 94" stroke="${route}" stroke-width="4" fill="none" stroke-linecap="round" stroke-dasharray="8 8"/>
      <circle cx="30" cy="180" r="6" fill="#fff" stroke="${route}" stroke-width="3"/>
      <g class="pin"><path d="M248 94 c -12 -14 -16 -20 -16 -28 a16 16 0 0 1 32 0 c 0 8 -4 14 -16 28z" fill="${pin}"/><circle cx="248" cy="66" r="6" fill="#fff"/></g>
      <ellipse class="pin-shadow" cx="248" cy="96" rx="9" ry="3" fill="#000" opacity=".2"/>
    </svg>`;
  };

  /** Small event icons. */
  ART.icon = function (kind) {
    const g = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
    const m = {
      haldi: `<svg viewBox="0 0 48 48" ${g}><circle cx="24" cy="24" r="6"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<ellipse cx="24" cy="11" rx="5" ry="7" transform="rotate(${a} 24 24)"/>`).join("")}</svg>`,
      mehendi: `<svg viewBox="0 0 48 48" ${g}><path d="M16 44V26l-4-8c-1-3 2-4 3-2l4 7V8c0-3 4-3 4 0v12-14c0-3 4-3 4 0v14-12c0-3 4-3 4 0v14-9c0-3 4-3 4 0v17c0 8-4 14-11 14z"/><circle cx="26" cy="32" r="3"/><path d="M26 26v-2M26 40v-2M20 32h2M30 32h2"/></svg>`,
      sangeet: `<svg viewBox="0 0 48 48" ${g}><path d="M18 36V10l20-4v26"/><circle cx="13" cy="36" r="5"/><circle cx="33" cy="32" r="5"/><path d="M18 16l20-4"/></svg>`,
      pheras: `<svg viewBox="0 0 48 48" ${g}><path d="M24 6c6 8 10 12 10 19a10 10 0 0 1-20 0c0-5 3-8 5-11 1 4 3 5 5 6 0-5-2-9 0-14z"/><path d="M8 44h32M12 38h24"/></svg>`,
      nikah: `<svg viewBox="0 0 48 48" ${g}><path d="M30 8a16 16 0 1 0 10 28A13 13 0 1 1 30 8z"/><path d="M36 14l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5z"/></svg>`,
      puja: `<svg viewBox="0 0 48 48" ${g}><path d="M24 8c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z"/><path d="M8 28c4 8 28 8 32 0z"/><path d="M14 36h20M20 40h8"/></svg>`,
      reception: `<svg viewBox="0 0 48 48" ${g}><path d="M9 34a15 15 0 0 1 30 0z"/><path d="M5 38h38M24 19v-4M21 15h6M17 26a8 8 0 0 1 5-4"/><path d="M38 8l1.5 3 3 .5-2.2 2.1.5 3-2.8-1.4-2.8 1.4.5-3-2.2-2.1 3-.5z"/></svg>`,
      rings: `<svg viewBox="0 0 48 48" ${g}><circle cx="18" cy="28" r="11"/><circle cx="30" cy="28" r="11"/><path d="M14 12l4-6 4 6z"/></svg>`,
    };
    return m[kind] || m.rings;
  };

  /** Soft illustrated background scene for each event card. */
  ART.scene = function (kind, color = "#c9a34e", color2) {
    const c2 = color2 || color;
    const base = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c2}" stop-opacity=".55"/><stop offset="1" stop-color="${color}" stop-opacity=".95"/></linearGradient></defs><rect width="300" height="400" fill="url(#sg)"/>`;
    const fl = (x, y, s, c1, c3) => `<image href="${svgUrl(ART.marigold(c1, c3))}" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
    let art = "";
    switch (kind) {
      case "haldi":
        for (let i = 0; i < 14; i++) art += fl((i * 53) % 300 - 20, (i * 97) % 400 - 20, 60 + (i % 3) * 20, "#fbbf24", "#ea580c");
        art += `<ellipse cx="150" cy="330" rx="90" ry="26" fill="#a16207"/><ellipse cx="150" cy="318" rx="80" ry="20" fill="#facc15"/>`;
        break;
      case "mehendi":
        art += `<g fill="none" stroke="#3f2a14" stroke-width="3" opacity=".55">`;
        for (let r = 20; r < 220; r += 22) art += `<circle cx="150" cy="200" r="${r}" stroke-dasharray="${r / 4} 6"/>`;
        art += `</g><path d="M110 400 V260 l-18-36 c-6-12 8-18 14-8 l18 30 V160 c0-14 18-14 18 0 v60-76 c0-14 18-14 18 0 v76-64 c0-14 18-14 18 0 v70-44 c0-14 18-14 18 0 v90 c0 40-20 78-62 78z" fill="#8a4b1f" opacity=".7"/>`;
        break;
      case "sangeet":
        for (let i = 0; i < 4; i++) {
          const x = 30 + i * 70, y = 210 + (i % 2) * 20;
          art += `<g fill="#3b1032" opacity=".7" transform="translate(${x} ${y}) rotate(${i % 2 ? 8 : -8})"><circle cx="20" cy="0" r="14"/><path d="M8 18 h24 l20 120 h-64z"/><path d="M8 26 L-20 -10 M32 26 L60 -6" stroke="#3b1032" stroke-width="8" stroke-linecap="round"/></g>`;
        }
        for (let i = 0; i < 8; i++) art += `<text x="${(i * 41) % 300}" y="${40 + ((i * 67) % 150)}" font-size="${26 + (i % 3) * 8}" fill="#fff" opacity=".6">${i % 2 ? "♪" : "♫"}</text>`;
        break;
      case "pheras":
        art += `<g fill="#7c1d1d" opacity=".7"><rect x="40" y="90" width="12" height="260"/><rect x="248" y="90" width="12" height="260"/><path d="M20 90 Q150 10 280 90 z"/></g>`;
        for (let i = 0; i < 9; i++) art += fl(30 + i * 28, 84 + Math.sin(i / 1.3) * 10, 26, "#f97316", "#b91c1c");
        art += `<path d="M150 230 c 30 40 40 60 40 80 a40 40 0 0 1 -80 0 c 0 -20 14 -34 22 -48 4 16 10 20 18 24 0 -20 -8 -36 0 -56z" fill="#f59e0b"/><path d="M150 280 c 12 16 16 24 16 32 a16 16 0 0 1 -32 0 c0-8 8-16 16-32z" fill="#fde047"/><rect x="100" y="350" width="100" height="16" fill="#7c2d12"/>`;
        break;
      case "nikah":
        art += `<circle cx="210" cy="90" r="46" fill="#fff7d6" opacity=".9"/><circle cx="230" cy="78" r="42" fill="${color}"/>`;
        art += `<g fill="#0b3b2e" opacity=".75"><path d="M60 400 V250 q 40-70 80 0 V400z"/><path d="M150 400 V220 q 50-90 100 0 V400z"/><rect x="40" y="170" width="10" height="230"/><path d="M45 140 l8 30 h-16z"/><rect x="262" y="180" width="10" height="220"/><path d="M267 150 l8 30 h-16z"/></g>`;
        for (let i = 0; i < 18; i++) art += `<circle cx="${(i * 71) % 300}" cy="${(i * 37) % 160}" r="${1 + (i % 3)}" fill="#fff" opacity=".8"/>`;
        break;
      case "puja":
        art += `<g opacity=".8"><path d="M150 150 q-60 0-60 60 q0 50 60 50 q60 0 60-50 q0-60-60-60z" fill="#b45309"/><rect x="120" y="120" width="60" height="30" rx="8" fill="#d97706"/><path d="M110 110 q40-40 80 0" fill="#4d7c0f"/></g>`;
        for (let i = 0; i < 5; i++) art += `<g transform="translate(${30 + i * 60} 330)"><path d="M0 0 q20 16 40 0 z" fill="#92400e"/><path d="M20 -24 c6 8 8 12 8 16 a8 8 0 0 1 -16 0 c0-4 2-8 8-16z" fill="#fbbf24"/></g>`;
        break;
      case "reception":
        for (let i = 0; i < 30; i++) art += `<circle cx="${(i * 47) % 300}" cy="${(i * 83) % 400}" r="${6 + (i % 5) * 5}" fill="#fff" opacity="${0.12 + (i % 4) * 0.08}"/>`;
        art += `<g fill="none" stroke="#fff" stroke-width="3" opacity=".7"><path d="M150 40 v40 M100 80 h100 M100 80 q0 50 50 50 q50 0 50-50"/><path d="M80 120 q70 60 140 0"/></g>`;
        break;
      default:
        for (let i = 0; i < 24; i++) art += `<circle cx="${(i * 53) % 300}" cy="${(i * 89) % 400}" r="${8 + (i % 4) * 8}" fill="#fff" opacity=".15"/>`;
        art += `<g fill="none" stroke="#fff" stroke-width="6" opacity=".7"><circle cx="125" cy="220" r="50"/><circle cx="175" cy="220" r="50"/></g>`;
    }
    return base + art + `</svg>`;
  };

  /** Standard event card used inside the festivities carousel. */
  IC.eventCard = (e, d) => IC.keepColors(() => eventCard(e, d));
  function eventCard(e, d) {
    const L = IC.L(d);
    return h("article", { class: "event-card", style: { "--ev": e.color, "--ev2": e.color2 || e.color } },
      IC.img(ART.scene(e.icon, e.color, e.color2), { class: "event-bg" }),
      h("div", { class: "event-body" },
        h("div", { class: "event-icon", svg: ART.icon(e.icon), "aria-hidden": "true" }),
        h("h3", null, e.name),
        e.date ? h("p", { class: "event-date" }, IC.fmtDate(e.date, d)) : null,
        e.time ? h("p", { class: "event-meta" }, h("span", { class: "ico", svg: ICONS.clock, "aria-hidden": "true" }), IC.fmtTime(e.time, d)) : null,
        e.place ? h("p", { class: "event-meta" }, h("span", { class: "ico", svg: ICONS.pin, "aria-hidden": "true" }), e.place) : null,
        e.dress ? h("div", { class: "dress" },
          h("span", { class: "swatch", style: { background: e.color2 ? `linear-gradient(135deg, ${e.color} 50%, ${e.color2} 50%)` : e.color } }),
          h("span", null, h("small", null, L.dress), e.dress)
        ) : null
      )
    );
  }

  // ---------------------------------------------------------------- RSVP (optional per invitation)
  /** Event names guests can tick: the invitation's events plus the reception. */
  const rsvpEvents = (d) => [...d.events.map((e) => e.name), d.reception.enabled ? d.reception.note || "Reception" : null].filter(Boolean);
  const rsvpClosed = (d) => {
    if (!d.rsvp.deadline) return false;
    const end = Date.parse(`${d.rsvp.deadline}T23:59:59${d.wedding.tz || "+06:00"}`);
    return Number.isFinite(end) && Date.now() > end;
  };
  /**
   * The reply form. Live invitations post to /api/rsvp/<slug>; the guest's browser keeps
   * the reply (and its private id) so they can change it later. Demos and the builder's
   * preview never save anything.
   */
  IC.rsvp = function (d) {
    if (!d.rsvp.enabled) return null;
    const L = IC.L(d);
    const live = Boolean(d.slug) && !new URLSearchParams(location.search).has("preview");
    const memoKey = `rsvp:${d.slug || "demo"}`;
    const memo = () => { try { return JSON.parse(localStorage.getItem(memoKey) || "null"); } catch (e) { return null; } };
    const nf = new Intl.NumberFormat(LOCALES[d.lang] || "en-GB");
    const box = h("div", { class: "rsvp-card rv" });
    const section = h("section", { class: "sec rsvp", id: "rsvp" },
      h("p", { class: "sec-kicker rv" }, L.rsvp),
      h("h2", { class: "sec-title rv" }, L.rsvpTitle),
      d.rsvp.deadline ? h("p", { class: "rsvp-by rv" }, IC.fill(L.replyBy, IC.fmtDate(d.rsvp.deadline, d, { weekday: undefined }))) : null,
      box);

    function thanks(r, demo) {
      box.replaceChildren(
        h("div", { class: "rsvp-done", role: "status" },
          h("p", { class: "rsvp-thanks" }, r.attending === "yes" ? L.thanksYes : L.thanksNo),
          h("p", { class: "rsvp-sum" }, r.name, r.attending === "yes" ? ` · ${IC.fill(L.people, nf.format(r.guests))}` : ""),
          r.events && r.events.length ? h("p", { class: "rsvp-sum" }, r.events.join(" · ")) : null,
          demo ? h("p", { class: "rsvp-demo" }, L.demoNote) : null,
          rsvpClosed(d) ? null : h("button", { class: "btn btn-ghost", type: "button", onclick: () => form(r) }, L.change)));
    }

    function form(prev = {}) {
      let attending = prev.attending || "", guests = prev.guests || 1;
      const name = h("input", { class: "rsvp-in", name: "name", maxlength: "80", autocomplete: "name", required: true });
      name.value = prev.name || "";
      const phone = h("input", { class: "rsvp-in", name: "phone", type: "tel", maxlength: "30", autocomplete: "tel", inputmode: "tel" });
      phone.value = prev.phone || "";
      const msg = h("textarea", { class: "rsvp-in", name: "message", rows: "3", maxlength: "500" });
      msg.value = prev.message || "";
      const trap = h("input", { name: "website", tabindex: "-1", autocomplete: "off", "aria-hidden": "true", class: "rsvp-trap" });
      const err = h("p", { class: "rsvp-err", role: "alert" });

      const count = h("output", { class: "rsvp-count" }, nf.format(guests));
      const step = (n) => { guests = Math.max(1, Math.min(d.rsvp.maxGuests, guests + n)); count.textContent = nf.format(guests); };
      const yesOnly = h("div", { class: "rsvp-yes" },
        h("p", { class: "rsvp-label" }, L.howMany),
        h("div", { class: "rsvp-stepper" },
          h("button", { type: "button", class: "rsvp-step", "aria-label": "−", onclick: () => step(-1) }, "−"), count,
          h("button", { type: "button", class: "rsvp-step", "aria-label": "+", onclick: () => step(1) }, "+")));
      const events = d.rsvp.askEvents ? rsvpEvents(d) : [];
      const ticks = events.map((ev) => {
        const cb = h("input", { type: "checkbox", value: ev });
        cb.checked = prev.events ? prev.events.includes(ev) : true;
        return cb;
      });
      if (events.length > 1) {
        yesOnly.append(h("p", { class: "rsvp-label" }, L.whichEvents),
          h("div", { class: "rsvp-events" }, events.map((ev, i) => h("label", { class: "rsvp-ev" }, ticks[i], h("span", null, ev)))));
      }

      const choice = (val, label) => h("button", { type: "button", class: "rsvp-choice", "aria-pressed": String(attending === val), onclick: (e) => {
        attending = val;
        e.currentTarget.parentNode.querySelectorAll(".rsvp-choice").forEach((b) => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
        yesOnly.hidden = val !== "yes";
      } }, label);
      yesOnly.hidden = attending !== "yes";
      const submit = h("button", { class: "btn rsvp-send", type: "submit" }, L.send);

      const f = h("form", { class: "rsvp-form", novalidate: true },
        h("label", { class: "rsvp-field" }, h("span", { class: "rsvp-label" }, L.yourName), name),
        h("div", { class: "rsvp-choices", role: "group" }, choice("yes", L.yes), choice("no", L.no)),
        yesOnly,
        h("label", { class: "rsvp-field" }, h("span", { class: "rsvp-label" }, L.phone), phone),
        h("label", { class: "rsvp-field" }, h("span", { class: "rsvp-label" }, L.note), msg),
        trap, err, submit);

      f.addEventListener("submit", async (e) => {
        e.preventDefault();
        err.textContent = "";
        if (!name.value.trim()) { err.textContent = L.needName; name.focus(); return; }
        if (!attending) { err.textContent = L.needChoice; return; }
        const reply = {
          id: prev.id || undefined, name: name.value.trim(), phone: phone.value.trim(), message: msg.value.trim(), website: trap.value,
          attending, guests: attending === "yes" ? guests : 0,
          events: attending === "yes" && events.length > 1 ? events.filter((_, i) => ticks[i].checked) : [],
        };
        if (!live) { thanks(reply, true); return; }
        submit.disabled = true; submit.textContent = L.sending;
        try {
          const res = await fetch(`/api/rsvp/${encodeURIComponent(d.slug)}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(reply) });
          const out = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(out.error || L.failed);
          try { localStorage.setItem(memoKey, JSON.stringify(out)); } catch (x) {}
          thanks(out);
          if (out.attending === "yes") { const r = box.getBoundingClientRect(); IC.fx.burst(r.left + r.width / 2, r.top + 40, { count: 50 }); }
        } catch (x) {
          err.textContent = x.message || L.failed;
          submit.disabled = false; submit.textContent = L.send;
        }
      });
      box.replaceChildren(f);
    }

    const saved = live ? memo() : null;
    if (saved && saved.id) thanks(saved);
    else if (rsvpClosed(d)) box.replaceChildren(h("p", { class: "rsvp-closed" }, L.closed));
    else form();
    return section;
  };

  // ---------------------------------------------------------------- boot
  /**
   * IC.boot({ intro(data, open) -> Element, render(data, root), photos(data) -> urls })
   * - Live invite: window.__INVITE__ (injected by the server)
   * - Demo: falls back to window.IC_SAMPLE[template]
   * - Admin preview (?preview=1): waits for postMessage({type:'invite-data', data})
   */
  IC.boot = function (tpl) {
    const params = new URLSearchParams(location.search);
    const preview = params.has("preview");
    const app = $("#app");
    const loader = $("#loader");
    let opened = false, music = null, current = null;

    function setLoaderText(d) {
      const t = $(".loader-text", loader);
      if (t) t.textContent = IC.L(d).loading;
    }

    function renderAll(d) {
      current = d;
      document.documentElement.lang = d.lang;
      document.body.dataset.lang = d.lang;
      app.replaceChildren();
      tpl.render(d, app);
      // RSVP goes just before the closing section of any design (or at the end).
      const reply = IC.rsvp(d);
      if (reply) {
        let at = app.querySelector(".closing");
        while (at && at.parentNode !== app) at = at.parentNode;
        app.insertBefore(reply, at || null);
      }
      const old = $(".music-btn");
      if (old) old.remove();
      if (music && music.audio) music.audio.pause();
      music = IC.music(d);
      if (music.el) document.body.append(music.el);
      if (opened && music.el) music.el.classList.add("show");
      IC.observe(app);
    }

    function open() {
      if (opened) return;
      opened = true;
      document.body.classList.add("opened");
      app.removeAttribute("aria-hidden");
      if (music) {
        music.start();
        music.el && music.el.classList.add("show");
      }
      tpl.onOpen && tpl.onOpen(current);
    }

    // Demos and the website take ?palette=<id>; saved invitations carry data.palette.
    const paletteOf = (d) => (params.has("palette") ? params.get("palette") : d.palette) || "";

    async function start(raw) {
      const d = IC.normalize(raw);
      setLoaderText(d);
      await IC.usePalette(tpl.id, paletteOf(d));
      renderAll(d);
      const introRoot = $("#intro");
      if (introRoot && tpl.intro) introRoot.replaceChildren(tpl.intro(d, open));
      const bar = $(".loader-bar i", loader);
      const urls = d.photos.slice(0, 3).map((p) => p.src).concat(tpl.preloadUrls ? tpl.preloadUrls(d) : []);
      await IC.preload(urls, (p) => bar && (bar.style.transform = `scaleX(${p})`), [music.ready]);
      loader && loader.classList.add("done");
      document.body.classList.add("ready");
      if (params.has("open") || !tpl.intro) {
        if (introRoot) introRoot.hidden = true;
        open();
      }
    }

    if (preview) {
      let started = false;
      let queue = Promise.resolve();
      window.addEventListener("message", (e) => {
        if (e.origin !== location.origin || !e.data || e.data.type !== "invite-data") return;
        if (!started) { started = true; queue = start(e.data.data); }
        else queue = queue.then(async () => {
          const d = IC.normalize(e.data.data);
          await IC.usePalette(tpl.id, paletteOf(d));
          renderAll(d);
          const introRoot = $("#intro");
          if (!opened && introRoot && tpl.intro) introRoot.replaceChildren(tpl.intro(d, open));
        });
      });
      parent.postMessage({ type: "preview-ready" }, location.origin);
      return;
    }
    if (window.__INVITE__) return start(window.__INVITE__);
    // Live demos play the song chosen for the design (templates.json "song").
    const sample = JSON.parse(JSON.stringify((window.IC_SAMPLE && window.IC_SAMPLE[tpl.id]) || {}));
    // Demo pages carry a "preview" label so they are never mistaken for a real invite.
    document.body.append(h("div", { class: "demo-badge", "aria-hidden": "true" }, "Ashben Kintu Preview"));
    const songOf = fetch("/templates/templates.json")
      .then((r) => r.json())
      .then((j) => {
        const id = ((j.templates || []).find((t) => t.id === tpl.id) || {}).song;
        return (j.songs || []).find((x) => x.id === id);
      })
      .catch(() => null);
    songOf.then((song) => {
      if (song && !params.has("nomusic") && (!sample.music || sample.music.type === "none")) sample.music = { type: "library", src: song.src };
      start(sample);
    });
  };

  // Keep the music button and toasts above anything a host injects later (e.g. Netlify's toolbar).
  new MutationObserver((list) => {
    if (!list.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && !n.matches(".music-btn, .ic-toast")))) return;
    document.querySelectorAll("body > .music-btn, body > .ic-toast").forEach((el) => document.body.appendChild(el));
  }).observe(document.body, { childList: true });
})();
