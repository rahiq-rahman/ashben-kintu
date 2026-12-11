/* Gulnar — ivory cotton paper, 3D garnet garden roses, satin bow & gold wax seal gatefold,
 * translucent frosted vellum reveal, brass chandelier, Mughal arch portrait, editorial feast menu,
 * 60fps physics rose petals & spinning vinyl audio medallion.
 *
 * Real-photo slots (optional). Drop these into  templates/gulnar/assets/
 * and the theme picks them up; any file that is missing falls back cleanly
 * to the built-in procedural textures and 3D SVG artwork:
 *   paper.jpg      warm ivory cotton paper (page background, cards, gatefold)
 *   velvet.jpg     garnet silk or crushed velvet (reception card)
 *   gold-foil.jpg  antique gold leaf foil texture (gold lettering and frames)
 *   florals.png    optional floral spray overlay
 * Colour palettes (Plum, Emerald) automatically recolour garnet artwork and CSS.
 */
(function () {
  "use strict";
  const { h, L: labels } = IC;
  const Q = new URLSearchParams(location.search);
  const REDUCE = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  const QUIET = REDUCE || Q.has("nofx");

  const BASE = ((document.currentScript && document.currentScript.src) || "/templates/gulnar/app.js")
    .replace(/[^/]*$/, "") + "assets/";

  // Optional floral photo probe
  const floralImg = new Image();
  floralImg.onload = () => document.documentElement.classList.add("has-florals");
  floralImg.src = BASE + "florals.png";

  let uid = 0;
  const seeded = (seed) => { let s = seed % 2147483647 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const f1 = (n) => n.toFixed(1);

  // ------------------------------------------------------------ localized copy
  const OWN = {
    en: {
      dressTitle: "Attire Palette",
      dressNote: "Inspired hues for our Nikah & Walima gatherings",
      women: "Women",
      men: "Men",
      portraitCap: "Two hearts, one quiet grace",
      menuTitle: "Nikah Dastarkhwan",
      menuSub: "A celebratory feast served with warmth & gratitude",
      courses: [
        { course: "Welcome Refreshment", dish: "Badam Shorbot & Rose Borhani", note: "Chilled saffron almond elixir & spiced yogurt cooler" },
        { course: "Royal Main", dish: "Old Dhaka Shahi Kacchi Biryani", note: "Saffron basmati layered with tender mutton & aloo bukhara" },
        { course: "Accompaniment", dish: "Beef Rezala & Crispy Lachha Paratha", note: "Slow-braised in cashew-cardamom gravy with pickled shallots" },
        { course: "Sweet Finale", dish: "Shahi Tukra & Saffron Firni", note: "Earthen-pot cardamom custard with pistachio & silver varq" }
      ],
      salamiTitle: "Blessings & Salami",
      salamiNote: "Your prayers and presence are the dearest gift. For loved ones wishing to send a blessing from afar:",
      copyLabel: "Tap to copy",
      copiedLabel: "Copied",
      salamiDemo: "Preview accounts — replaced with the couple's details on live cards",
      addIcs: "Add to Calendar (.ics)",
      icsAdded: "Calendar file downloaded",
      musicLabel: "Music",
      defaultSwatches: [
        { name: "Garnet Velvet", color: "#7a2430" },
        { name: "Ivory Jamdani", color: "#f6efe0" },
        { name: "Sage Organza", color: "#7d8f6c" },
        { name: "Antique Gold", color: "#c9a34e" }
      ]
    },
    bn: {
      dressTitle: "পোশাকের রঙ",
      dressNote: "নিকাহ ও ওয়ালিমার উৎসবের অনুপ্রাণিত রঙ",
      women: "নারী",
      men: "পুরুষ",
      portraitCap: "দোয়া ও ভালোবাসায় নতুন পথচলা",
      menuTitle: "বিয়ের দস্তরখান",
      menuSub: "ভালোবাসা ও আন্তরিকতার সাথে পরিবেশিত আপ্যায়ন",
      courses: [
        { course: "স্বাগত পানীয়", dish: "বাদাম শরবত ও শাহী বোরহানি", note: "জাফরান-পেস্তা বাদামের শরবত ও মসলাদার বোরহানি" },
        { course: "মূল আয়োজন", dish: "পুরান ঢাকার শাহী কাচ্চি বিরিয়ানি", note: "খাসির নরম মাংস, জাফরানি বাসমতী ও আলুবোখারা" },
        { course: "সহযোগী পদ", dish: "বিফ রেজালা ও লাচ্ছা পরোটা", note: "কাজু ও এলাচ বাটায় ধীর আঁচে রান্না শাহী রেজালা" },
        { course: "মিষ্টিমুখ", dish: "মাটির হাঁড়ির ফিরনি ও শাহী টুকরা", note: "জাফরান, পেস্তা ও রূপালি তবকে সাজানো মিষ্টান্ন" }
      ],
      salamiTitle: "দোয়া ও সালামি",
      salamiNote: "আপনাদের দোয়া ও উপস্থিতিই আমাদের সবচেয়ে বড় উপহার। দূর থেকে সালামি পাঠাতে চাইলে:",
      copyLabel: "কপি করুন",
      copiedLabel: "কপি হয়েছে",
      salamiDemo: "এটি প্রিভিউ নম্বর — মূল কার্ডে পরিবারের নম্বর যুক্ত থাকবে",
      addIcs: "ক্যালেন্ডারে যোগ করুন (.ics)",
      icsAdded: "ক্যালেন্ডার ফাইল ডাউনলোড হয়েছে",
      musicLabel: "সংগীত",
      defaultSwatches: [
        { name: "গাড়নেট মখমল · Garnet", color: "#7a2430" },
        { name: "আইভরি জামদানি · Ivory", color: "#f6efe0" },
        { name: "সেইজ অরগ্যাঞ্জা · Sage", color: "#7d8f6c" },
        { name: "সোনালি জরি · Gold", color: "#c9a34e" }
      ]
    },
    hi: {
      dressTitle: "परिधान रंग",
      dressNote: "निकाह और वलीमा के उत्सव के लिए प्रेरित रंग",
      women: "महिला",
      men: "पुरुष",
      portraitCap: "दुआओं और मोहब्बत से सजी नई शुरुआत",
      menuTitle: "दावत-ए-निकाह",
      menuSub: "स्नेह और आभार के साथ परोसी गई शाही दावत",
      courses: [
        { course: "स्वागत पेय", dish: "बादाम शरबत और गुलाब बोरहानी", note: "केसरिया बादाम और इलायची की ठंडी सौगात" },
        { course: "मुख्य व्यंजन", dish: "शाही कच्छी दम बिरयानी", note: "केसर बासमती, मुलायम मटन और सूखे मेवों की परत" },
        { course: "संगत", dish: "शाही कोरमा और वरक़ी पराठा", note: "काजू-इलायची के मसालों में धीमी आंच पर पका" },
        { course: "मिठास", dish: "शाही टुकड़ा और केसरिया फिरनी", note: "पिस्ता और चाँदी के वरक़ से सजा मिष्ठान्न" }
      ],
      salamiTitle: "दुआएँ और सलामी",
      salamiNote: "आपकी दुआएँ और उपस्थिति ही हमारा सबसे बड़ा उपहार है। दूर से सलामी भेजने के लिए:",
      copyLabel: "कॉपी करें",
      copiedLabel: "कॉपी हो गया",
      salamiDemo: "यह पूर्वावलोकन है — लाइव निमंत्रण पर असली नंबर होंगे",
      addIcs: "कैलेंडर में जोड़ें (.ics)",
      icsAdded: "कैलेंडर फ़ाइल डाउनलोड हुई",
      musicLabel: "संगीत",
      defaultSwatches: [
        { name: "गार्नेट मख़मल · Garnet", color: "#7a2430" },
        { name: "आइवरी सिल्क · Ivory", color: "#f6efe0" },
        { name: "सेज ऑर्गेंज़ा · Sage", color: "#7d8f6c" },
        { name: "एंटीक गोल्ड · Gold", color: "#c9a34e" }
      ]
    }
  };
  const own = (d) => OWN[d.lang] || OWN.en;

  // ------------------------------------------------------------ metals & glints
  const foilDef = (id) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#8a6420"/><stop offset=".28" stop-color="#e9d08c"/><stop offset=".45" stop-color="#b38a3a"/>
    <stop offset=".62" stop-color="#f7e8b6"/><stop offset=".8" stop-color="#a47c2e"/><stop offset="1" stop-color="#6e4e16"/></linearGradient>`;

  const turnedDef = (id) => `<linearGradient id="${id}" x1="0" x2="1">
    <stop offset="0" stop-color="#4a340d"/><stop offset=".2" stop-color="#9c7629"/>
    <stop offset=".38" stop-color="#f6e6b0"/><stop offset=".52" stop-color="#c9a34e"/>
    <stop offset=".78" stop-color="#6f5020"/><stop offset="1" stop-color="#3a2a0a"/></linearGradient>`;

  const spark = (x, y, size = 14, delay = 0, cls = "") =>
    h("i", { class: `gl-spark anim ${cls}`, "aria-hidden": "true", style: { left: x, top: y, "--sz": size + "px", animationDelay: delay + "s" } });

  function motes(n, seed, cls = "") {
    const r = seeded(seed);
    return h("div", { class: `gl-motes ${cls} anim`, "aria-hidden": "true" }, Array.from({ length: n }, () => {
      const s = 1.5 + r() * 4.2;
      return h("i", {
        style: {
          left: f1(r() * 100) + "%",
          top: f1(10 + r() * 82) + "%",
          "--s": f1(s) + "px",
          "--b": f1(s > 3.8 ? 1.5 : 0.4) + "px",
          "--o": (0.25 + r() * 0.5).toFixed(2),
          "--dx": f1((r() - 0.5) * 54) + "px",
          "--dy": f1(-36 - r() * 100) + "px",
          animationDuration: f1(9 + r() * 10) + "s",
          animationDelay: f1(-r() * 18) + "s"
        }
      });
    }));
  }

  // ------------------------------------------------------------ 3D layered garden roses (Gulnar botanicals)
  // Garnet hues (~351 deg) automatically shift in Plum & Emerald palettes via IC.svgUrl/IC.recolor.
  const petalD = (r, w) => `M0 0C${f1(-w * .9)} ${f1(-r * .15)} ${f1(-w * 1.08)} ${f1(-r * .74)} ${f1(-w * .52)} ${f1(-r * .97)}C${f1(-w * .26)} ${f1(-r * 1.07)} ${f1(-w * .06)} ${f1(-r * .97)} 0 ${f1(-r * .92)}C${f1(w * .06)} ${f1(-r * .97)} ${f1(w * .26)} ${f1(-r * 1.07)} ${f1(w * .52)} ${f1(-r * .97)}C${f1(w * 1.08)} ${f1(-r * .74)} ${f1(w * .9)} ${f1(-r * .15)} 0 0Z`;
  const rimD = (r, w) => `M${f1(-w * .86)} ${f1(-r * .62)}C${f1(-w * .9)} ${f1(-r * .86)} ${f1(-w * .5)} ${f1(-r * 1.04)} ${f1(-w * .2)} ${f1(-r * .99)}M${f1(w * .2)} ${f1(-r * .99)}C${f1(w * .5)} ${f1(-r * 1.04)} ${f1(w * .9)} ${f1(-r * .86)} ${f1(w * .86)} ${f1(-r * .62)}`;
  const ROSE = {
    garnet: { rim: "#e07e8c", mid: "#8c2233", core: "#3b0711", shade: "#220208" },
    blush: { rim: "#fff5f3", mid: "#f0bec3", core: "#b55a6a", shade: "#661e2b" },
    ivory: { rim: "#fffefb", mid: "#f4ead7", core: "#cab693", shade: "#826e4e" }
  };

  function roseG(c, seed) {
    const id = "grz" + ++uid, r = seeded(seed * 7 + 5);
    let defs = `<linearGradient id="${id}p1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.core}"/><stop offset=".38" stop-color="${c.mid}"/><stop offset=".86" stop-color="${c.rim}"/></linearGradient>
      <linearGradient id="${id}p2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.core}"/><stop offset=".55" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.rim}"/></linearGradient>
      <linearGradient id="${id}p3" x1="0" y1="1" x2="0" y2="0"><stop offset=".1" stop-color="${c.core}"/><stop offset=".7" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.rim}"/></linearGradient>
      <filter id="${id}s1" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2.5" stdDeviation="3" flood-color="${c.shade}" flood-opacity=".46"/></filter>
      <filter id="${id}s2" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="1.6" stdDeviation="1.8" flood-color="${c.shade}" flood-opacity=".55"/></filter>`;
    const ring = (count, rad, w, rot0, fill, sh) => {
      let g = `<g filter="url(#${id}s${sh})">`;
      for (let i = 0; i < count; i++) {
        const rot = rot0 + (360 / count) * i + (r() - 0.5) * 16, rr = rad * (0.9 + r() * 0.18), ww = w * (0.88 + r() * 0.24);
        g += `<g transform="rotate(${f1(rot)})"><path d="${petalD(rr, ww)}" fill="url(#${fill})"/><path d="${rimD(rr, ww)}" fill="none" stroke="${c.rim}" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"/></g>`;
      }
      return g + "</g>";
    };
    let heart = `<g filter="url(#${id}s2)">`;
    for (let k = 0; k < 5; k++) {
      const R = 40 * Math.pow(0.78, k), a = ((k * 128 + seed * 40) * Math.PI) / 180, span = ((205 - k * 12) * Math.PI) / 180;
      const ox = Math.cos(a + 2) * k, oy = Math.sin(a + 2) * k;
      const p1 = `${f1(ox + Math.cos(a) * R)} ${f1(oy + Math.sin(a) * R)}`, p2 = `${f1(ox + Math.cos(a + span) * R)} ${f1(oy + Math.sin(a + span) * R)}`;
      const m = a + span / 2, gx = Math.cos(m), gy = Math.sin(m);
      defs += `<linearGradient id="${id}h${k}" x1="${(0.5 + gx * 0.5).toFixed(2)}" y1="${(0.5 + gy * 0.5).toFixed(2)}" x2="${(0.5 - gx * 0.3).toFixed(2)}" y2="${(0.5 - gy * 0.3).toFixed(2)}"><stop offset="0" stop-color="${c.rim}"/><stop offset=".45" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.core}"/></linearGradient>`;
      heart += `<path d="M${p1}A${f1(R)} ${f1(R)} 0 1 1 ${p2}A${f1(R * 1.5)} ${f1(R * 1.5)} 0 0 0 ${p1}Z" fill="url(#${id}h${k})"/>`;
      heart += `<path d="M${p1}A${f1(R)} ${f1(R)} 0 1 1 ${p2}" fill="none" stroke="${c.rim}" stroke-opacity=".7" stroke-width="1.1"/>`;
    }
    heart += `<path d="M-5 2C-6-4 2-7 5-2C7 2 2 6-2 4" fill="none" stroke="${c.core}" stroke-width="2.2" stroke-linecap="round"/></g>`;
    return `<defs>${defs}</defs><g transform="scale(1 .93)">${ring(5, 94, 58, 18, id + "p1", 1)}${ring(5, 78, 48, 54, id + "p2", 1)}${ring(4, 60, 42, 10, id + "p3", 2)}
      <circle r="38" fill="${c.core}" opacity=".5"/>${heart}</g>`;
  }

  function leafG(len, w) {
    const id = "glf" + ++uid;
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4e6141"/><stop offset=".48" stop-color="#7d8f6c"/><stop offset=".52" stop-color="#4a5c3d"/><stop offset="1" stop-color="#6b7e5c"/></linearGradient></defs>
      <path d="M0 0C${f1(w * .62)} ${f1(-len * .18)} ${f1(w * .66)} ${f1(-len * .66)} 0 ${-len}C${f1(-w * .66)} ${f1(-len * .66)} ${f1(-w * .62)} ${f1(-len * .18)} 0 0Z" fill="url(#${id})"/>
      <path d="M0 -2L0 ${f1(-len * .94)}" stroke="#c2d4b0" stroke-opacity=".55" stroke-width="1.1"/>
      <path d="M0 ${f1(-len * .3)}L${f1(w * .36)} ${f1(-len * .44)}M0 ${f1(-len * .5)}L${f1(w * .3)} ${f1(-len * .64)}M0 ${f1(-len * .3)}L${f1(-w * .36)} ${f1(-len * .44)}M0 ${f1(-len * .5)}L${f1(-w * .3)} ${f1(-len * .64)}" stroke="#c2d4b0" stroke-opacity=".35" stroke-width=".7" fill="none"/>`;
  }

  function budG(c) {
    const id = "gbd" + ++uid;
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.core}"/><stop offset=".45" stop-color="${c.mid}"/><stop offset="1" stop-color="${c.core}"/></linearGradient></defs>
      <path d="M0 0C-14-8-14-30 0-44C14-30 14-8 0 0Z" fill="url(#${id})"/><path d="M-2-40C4-34 6-20 2-8" stroke="${c.rim}" stroke-opacity=".5" fill="none" stroke-width="1.2"/>
      <path d="M0 2C-10-2-16-12-15-22C-10-14-4-10 0-8C4-10 10-14 15-22C16-12 10-2 0 2Z" fill="#5c6e4e"/><path d="M0 2V18" stroke="#5c6e4e" stroke-width="2.4"/>`;
  }

  const gyps = (x, y, n, seed) => {
    const r = seeded(seed);
    let s = "";
    for (let i = 0; i < n; i++) {
      const px = x + (r() - 0.5) * 34, py = y + (r() - 0.5) * 26;
      s += `<path d="M${f1(x)} ${f1(y)}L${f1(px)} ${f1(py)}" stroke="#7d8f6c" stroke-width=".8"/><circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(2 + r() * 1.6)}" fill="#fffaf2" stroke="#e6d8c8" stroke-width=".6"/>`;
    }
    return s;
  };
  const at = (x, y, rot, s, inner) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${inner}</g>`;

  const BOUQUETS = {
    corner: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260">
      ${at(95, 172, -125, 1, leafG(78, 36))}${at(122, 196, -165, 1, leafG(62, 30))}${at(204, 190, 150, 1, leafG(70, 34))}${at(250, 176, 112, 1, leafG(74, 34))}
      ${at(62, 118, -96, 1, leafG(60, 28))}${at(262, 108, 72, 1, leafG(62, 30))}${at(128, 70, -22, 1, leafG(58, 28))}${at(178, 68, 28, 1, leafG(54, 26))}
      ${gyps(52, 92, 6, 3)}${gyps(268, 146, 6, 5)}${gyps(150, 222, 5, 7)}
      ${at(248, 60, 32, 1, budG(ROSE.garnet))}${at(58, 70, -38, 1, budG(ROSE.blush))}
      ${at(228, 148, 0, 0.56, roseG(ROSE.blush, 2))}${at(84, 150, 0, 0.5, roseG(ROSE.ivory, 3))}${at(152, 128, 0, 0.78, roseG(ROSE.garnet, 1))}</svg>`,
    spray: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 150">
      ${at(78, 96, -112, 1, leafG(62, 30))}${at(96, 116, -150, 1, leafG(48, 24))}${at(176, 112, 140, 1, leafG(52, 26))}${at(214, 84, 82, 1, leafG(58, 28))}${at(140, 42, 8, 1, leafG(46, 22))}
      ${gyps(206, 54, 5, 11)}${gyps(58, 70, 4, 13)}
      ${at(66, 70, -62, 0.85, budG(ROSE.garnet))}
      ${at(186, 90, 0, 0.42, roseG(ROSE.blush, 4))}${at(128, 80, 0, 0.56, roseG(ROSE.garnet, 5))}</svg>`,
    ivory: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-104 -104 208 208">${roseG(ROSE.ivory, 6)}</svg>`,
    blush: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-104 -104 208 208">${roseG(ROSE.blush, 7)}</svg>`,
    garnet: () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-104 -104 208 208">${roseG(ROSE.garnet, 8)}</svg>`
  };

  const artCache = new Map();
  const bouquetUrl = (kind) => {
    const key = kind + "|" + IC.recolor("#7a2430");
    if (!artCache.has(key)) artCache.set(key, IC.svgUrl(BOUQUETS[kind]()));
    return artCache.get(key);
  };
  const bouquet = (kind, cls = "") =>
    h("img", { class: `gl-bq ${kind} ${cls}`, src: bouquetUrl(kind), alt: "", "aria-hidden": "true", decoding: "async", draggable: "false" });

  // ------------------------------------------------------------ satin bow, wax seal, vine, ornament, chandelier
  const SATIN_BOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120" aria-hidden="true">
    <defs>
      <linearGradient id="gsb1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffef9"/><stop offset=".45" stop-color="#f5ecd8"/><stop offset=".85" stop-color="#dfd0b2"/><stop offset="1" stop-color="#c3b08e"/></linearGradient>
      <linearGradient id="gsb2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cbb896"/><stop offset=".5" stop-color="#f9f3e6"/><stop offset="1" stop-color="#b8913f" stop-opacity=".45"/></linearGradient>
      <radialGradient id="gsbk" cx=".4" cy=".32" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#f2e7d2"/><stop offset="1" stop-color="#c5b28f"/></radialGradient>
    </defs>
    <path d="M84 62 C 70 86 52 104 34 116 L 52 110 L 58 118 C 72 100 82 82 88 64Z" fill="url(#gsb1)" stroke="#cbb998" stroke-width=".9"/>
    <path d="M96 62 C 110 86 128 104 146 116 L 128 110 L 122 118 C 108 100 98 82 92 64Z" fill="url(#gsb1)" stroke="#cbb998" stroke-width=".9"/>
    <path d="M86 54 C 58 16 14 14 8 42 C 2 68 48 72 86 58Z" fill="url(#gsb1)" stroke="#cbb998" stroke-width="1"/>
    <path d="M94 54 C 122 16 166 14 172 42 C 178 68 132 72 94 58Z" fill="url(#gsb1)" stroke="#cbb998" stroke-width="1"/>
    <path d="M84 55 C 58 34 28 36 22 48 C 34 56 60 56 84 56Z" fill="url(#gsb2)" opacity=".7"/>
    <path d="M96 55 C 122 34 152 36 158 48 C 146 56 120 56 96 56Z" fill="url(#gsb2)" opacity=".7"/>
    <path d="M26 36 C 46 30 66 36 82 48 M154 36 C 134 30 114 36 98 48" fill="none" stroke="#fffdf7" stroke-width="1.3" opacity=".8"/>
    <ellipse cx="90" cy="56" rx="13" ry="11" fill="url(#gsbk)" stroke="#c6b390" stroke-width="1"/>
    <path d="M81 52 Q 90 56 99 52 M81 59 Q 90 62 99 59" fill="none" stroke="#d5c4a3" stroke-width=".9"/>
  </svg>`;

  function waxSealSVG() {
    const g = "gws" + ++uid;
    const offsets = [3, -2, 4, 0, -2, 3, 5, -1, 2, -2, 3, 1, 4, -3, 1, 2, -1, 4, 0, -2, 3, 1, -1, 2];
    const pts = Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2, r = 44 + offsets[i];
      return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r];
    });
    const d = pts.map((p, i) => {
      const n = pts[(i + 1) % pts.length], mx = (p[0] + n[0]) / 2, my = (p[1] + n[1]) / 2;
      return (i ? "" : `M${((pts[pts.length - 1][0] + p[0]) / 2).toFixed(1)} ${((pts[pts.length - 1][1] + p[1]) / 2).toFixed(1)}`) + `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
    }).join("") + "Z";
    return `<svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="${g}" cx=".34" cy=".3" r=".76">
          <stop offset="0" stop-color="#fff4c8"/><stop offset=".32" stop-color="#e3bc62"/>
          <stop offset=".72" stop-color="#a87b22"/><stop offset="1" stop-color="#6b490c"/>
        </radialGradient>
        <radialGradient id="${g}i" cx=".6" cy=".62" r=".7">
          <stop offset="0" stop-color="#f2d382"/><stop offset=".6" stop-color="#c49538"/><stop offset="1" stop-color="#7d5612"/>
        </radialGradient>
      </defs>
      <path d="${d}" fill="url(#${g})"/>
      <path d="${d}" fill="none" stroke="#fff2c4" stroke-opacity=".42" stroke-width="1.2"/>
      <circle cx="50" cy="50" r="33" fill="url(#${g}i)" stroke="#7a520e" stroke-opacity=".6" stroke-width="2"/>
      <circle cx="50" cy="50" r="30.5" fill="none" stroke="#fff4cb" stroke-opacity=".48" stroke-width="1"/>
      <ellipse cx="35" cy="29" rx="12" ry="5.5" fill="#fff" opacity=".26" transform="rotate(-32 35 29)"/>
    </svg>`;
  }

  const waxSealBtn = (d, cls = "") => {
    const [a, b] = IC.initials(d);
    return h("span", { class: `gl-wax-btn ${cls}` },
      h("span", { svg: waxSealSVG(), "aria-hidden": "true" }),
      h("span", { class: "gl-wax-mono" }, a, h("i", null, "&"), b)
    );
  };

  function vineTileSVG() {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140">
      <path d="M10 140 C 30 110 4 90 26 66 C 44 46 24 26 40 0" fill="none" stroke="#b08a3c" stroke-width="1.25"/>
      <path d="M70 140 C 92 112 66 92 88 68 C 106 48 86 28 102 0" fill="none" stroke="#b08a3c" stroke-width="1.25"/>
      <path d="M26 66 C 40 70 50 62 56 54 M88 68 C 76 74 66 70 60 82" fill="none" stroke="#b08a3c" stroke-width=".95"/>
      ${[[18, 118, -50], [30, 96, 20], [14, 78, -40], [36, 40, 30], [28, 18, -60], [80, 120, -50], [92, 98, 20], [76, 80, -40], [98, 42, 30], [90, 20, -60], [52, 58, -10], [64, 86, 160]]
        .map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(0.34)">${leafG(38, 18)}</g>`).join("")}
      ${[[56, 54, 5.2], [26, 66, 4.2], [102, 4, 4.2], [60, 82, 4.6]]
        .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8c2233"/><circle cx="${x - r * .2}" cy="${y - r * .2}" r="${r * .45}" fill="#e07e8c" opacity=".55"/><path d="M${x - r * .5} ${y} a${r * .5} ${r * .5} 0 1 1 ${r * .6} ${r * .4}" fill="none" stroke="#5a121e" stroke-width="1"/>`).join("")}
      ${[[40, 2], [12, 130], [88, 68], [74, 132], [44, 110]]
        .map(([x, y]) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y - 3}" rx="2" ry="3.4" transform="rotate(${a} ${x} ${y})" fill="#f6ebd0" stroke="#b08a3c" stroke-width=".4"/>`).join("") + `<circle cx="${x}" cy="${y}" r="1.4" fill="#b08a3c"/>`).join("")}
    </svg>`;
  }

  function ornament(cls = "") {
    const f = "gor" + ++uid;
    const half = `<path d="M124 18C132 11 144 11 148 17C151 22 146 25 142 22" fill="none" stroke-width="1.2"/>
      <path d="M124 18C132 25 144 25 150 21" fill="none" stroke-width="1"/>
      <path d="M144 14C150 9 158 9 162 12C156 15 150 15 144 14Z"/><path d="M151 22C156 26 162 26 165 24C161 21 156 21 151 22Z"/>
      <path d="M162 18L216 17.4V18.6Z"/><circle cx="220" cy="18" r="1.5"/>`;
    const svg = `<svg viewBox="0 0 228 36" aria-hidden="true"><defs>${foilDef(f)}</defs>
      <g fill="url(#${f})" stroke="url(#${f})" stroke-linecap="round">
        ${half}<g transform="matrix(-1 0 0 1 228 0)">${half}</g>
        <path d="M114 8L121 18L114 28L107 18Z" fill="none" stroke-width="1.1"/><circle cx="114" cy="18" r="2.3"/>
      </g></svg>`;
    return h("div", { class: `gl-ornament ${cls}`, svg, "aria-hidden": "true" });
  }

  function chandelierSVG() {
    const m = "gcm" + ++uid, c = "gcc" + ++uid, f = "gcf" + ++uid;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 232">
      <defs>
        ${turnedDef(m)}
        <radialGradient id="${c}" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#edf4fa"/><stop offset="1" stop-color="#b9c8d6"/></radialGradient>
        <radialGradient id="${f}" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#fffdf0"/><stop offset=".45" stop-color="#ffe18c"/><stop offset="1" stop-color="#ffb83a" stop-opacity="0"/></radialGradient>
      </defs>
      <line x1="100" y1="0" x2="100" y2="40" stroke="url(#${m})" stroke-width="2.6"/>
      <path d="M86 40 h28 l-4 10 h-20z" fill="url(#${m})"/><circle cx="100" cy="58" r="7" fill="url(#${m})"/>
      <path d="M96 64 h8 l3 52 h-14z" fill="url(#${m})"/><ellipse cx="100" cy="92" rx="9" ry="5" fill="url(#${m})"/>`;
    const arm = (y, w, up) => `<path d="M100 ${y} C ${100 + w * 0.3} ${y + 26} ${100 + w * 0.8} ${y + 26} ${100 + w} ${y + (up ? 4 : 10)}" fill="none" stroke="url(#${m})" stroke-width="3" stroke-linecap="round"/>`;
    const candle = (x, y) => `<path d="M${x - 7} ${y} h14 l-2 6 h-10z" fill="url(#${m})"/><rect x="${x - 3}" y="${y - 16}" width="6" height="16" rx="1.5" fill="#fffaf0"/>
      <g class="flame"><ellipse cx="${x}" cy="${y - 24}" rx="9" ry="12" fill="url(#${f})"/><path d="M${x} ${y - 30} c 3.6 5 4.6 8.2 4.6 10.5a4.6 4.6 0 0 1-9.2 0c0-2.3 1-5.5 4.6-10.5z" fill="#ffd97a"/><path d="M${x} ${y - 25} c 1.8 3 2.2 4.8 2.2 6a2.2 2.2 0 0 1-4.4 0c0-1.2.4-3 2.2-6z" fill="#fffbe8"/></g>`;
    for (const sx of [-1, 1]) s += arm(104, sx * 78, false) + arm(96, sx * 48, true);
    for (const [x, y] of [[22, 116], [52, 102], [148, 102], [178, 116], [100, 58]]) s += candle(x, y);
    const drop = (x, y, l) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + l}" stroke="#d9e3ea" stroke-width=".8"/><path d="M${x} ${y + l} c 3 4 3.5 6 3.5 8 a3.5 3.5 0 0 1 -7 0 c0 -2 .5 -4 3.5 -8z" fill="url(#${c})" stroke="#9fb1c0" stroke-width=".45"/>`;
    [[30, 122, 18], [46, 118, 30], [62, 116, 40], [78, 116, 52], [100, 118, 66], [122, 116, 52], [138, 116, 40], [154, 118, 30], [170, 122, 18]].forEach(([x, y, l]) => (s += drop(x, y, l)));
    s += `<path d="M28 122 Q 100 160 172 122" fill="none" stroke="#e6edf2" stroke-width="1.2" stroke-dasharray="1.5 3"/>`;
    s += `<path d="M44 128 Q 100 172 156 128" fill="none" stroke="#e6edf2" stroke-width="1.2" stroke-dasharray="1.5 3"/>`;
    return s + `<ellipse cx="100" cy="118" rx="22" ry="6" fill="url(#${m})"/><circle cx="100" cy="190" r="5" fill="url(#${c})"/></svg>`;
  }

  /** Floral arch with sheer pleated silk drapes & 3D garden roses behind the couple. */
  function floralArch() {
    const id = "gfa" + ++uid;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 270"><defs>
      <linearGradient id="${id}d" x1="0" x2="1"><stop offset="0" stop-color="#fffdf8" stop-opacity=".95"/><stop offset=".5" stop-color="#efe6d6" stop-opacity=".68"/><stop offset="1" stop-color="#fffdf8" stop-opacity=".95"/></linearGradient>
      ${turnedDef(id + "g")}</defs>`;
    s += `<path d="M36 270 V94 C 36 38 144 38 144 94 V270Z" fill="url(#${id}d)"/>`;
    for (let i = 0; i < 10; i++) s += `<path d="M${46 + i * 9.5} 72 C ${44 + i * 9.5} 145 ${50 + i * 9.5} 210 ${46 + i * 9.5} 270" stroke="#e3d5be" stroke-width="1" fill="none"/>`;
    s += `<path d="M32 270 V92 C 32 32 148 32 148 92 V270" fill="none" stroke="url(#${id}g)" stroke-width="3.2"/>`;
    s += `<path d="M38 270 V95 C 38 42 142 42 142 95 V270" fill="none" stroke="#fffaf0" stroke-width="1.1" opacity=".8"/>`;
    const pts = [];
    for (let k = 0; k <= 20; k++) {
      const t = k / 20;
      if (t < 0.3) pts.push([30, 260 - (t / 0.3) * 166]);
      else if (t > 0.7) pts.push([150, 94 + ((t - 0.7) / 0.3) * 166]);
      else { const u = (t - 0.3) / 0.4; pts.push([90 - Math.cos(Math.PI * u) * 60, 94 - Math.sin(Math.PI * u) * 56]); }
    }
    const kinds = [ROSE.garnet, ROSE.ivory, ROSE.garnet, ROSE.blush];
    pts.forEach(([x, y], i) => {
      const sz = (32 - (i % 3) * 4) / 200;
      s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${i * 47}) scale(.42)">${leafG(36, 16)}</g>`;
      s += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${sz.toFixed(3)})">${roseG(kinds[i % 4], i + 1)}</g>`;
    });
    return s + `</svg>`;
  }

  // ------------------------------------------------------------ 60fps physics rose petals & gold dust
  const RosePetalCanvas = (function () {
    let canvas, ctx, W = 0, H = 0, dpr = 1, raf = 0, last = 0;
    let particles = [], sprites = {}, lastPaletteKey = "", wind = 0, targetWind = 0;

    function buildSprites() {
      const key = IC.recolor("#7a2430");
      if (key === lastPaletteKey && sprites.ready) return;
      lastPaletteKey = key;
      const palette = [IC.recolor("#8c2233"), IC.recolor("#c44b5e"), "#f2c4c8", "#fff9ef", "#edd6a4"];
      sprites = { ready: true, petals: [], dust: null };
      palette.forEach((col) => {
        const c = document.createElement("canvas");
        c.width = c.height = 52;
        const g = c.getContext("2d");
        g.translate(26, 26);
        const grad = g.createRadialGradient(-4, -6, 2, 0, 0, 22);
        grad.addColorStop(0, "#fffdf8");
        grad.addColorStop(0.28, col);
        grad.addColorStop(1, col);
        g.fillStyle = grad;
        g.beginPath();
        g.moveTo(0, -18);
        g.bezierCurveTo(15, -14, 15, 10, 0, 18);
        g.bezierCurveTo(-15, 10, -15, -14, 0, -18);
        g.fill();
        sprites.petals.push(c);
      });
      const dc = document.createElement("canvas");
      dc.width = dc.height = 24;
      const dg = dc.getContext("2d");
      const dgrad = dg.createRadialGradient(12, 12, 0, 12, 12, 10);
      dgrad.addColorStop(0, "rgba(255, 246, 206, 0.95)");
      dgrad.addColorStop(0.45, "rgba(214, 178, 92, 0.45)");
      dgrad.addColorStop(1, "rgba(214, 178, 92, 0)");
      dg.fillStyle = dgrad;
      dg.fillRect(0, 0, 24, 24);
      sprites.dust = dc;
    }

    function resize() {
      if (!canvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initParticles() {
      particles = [];
      for (let i = 0; i < 24; i++) {
        const depth = i < 8 ? 0.55 : i < 19 ? 0.85 : 1.15;
        particles.push({
          dust: false,
          sprite: sprites.petals[i % sprites.petals.length],
          x: Math.random() * W,
          y: Math.random() * H,
          scale: (0.28 + Math.random() * 0.24) * depth,
          speedY: (0.42 + Math.random() * 0.45) * depth,
          swayAmp: 0.4 + Math.random() * 0.7,
          swayFreq: 0.01 + Math.random() * 0.015,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.028,
          alpha: depth < 0.7 ? 0.34 : depth > 1 ? 0.45 : 0.62
        });
      }
      for (let i = 0; i < 10; i++) {
        particles.push({
          dust: true,
          sprite: sprites.dust,
          x: Math.random() * W,
          y: Math.random() * H,
          scale: 0.45 + Math.random() * 0.65,
          speedY: -(0.14 + Math.random() * 0.22),
          swayAmp: 0.25 + Math.random() * 0.35,
          swayFreq: 0.008 + Math.random() * 0.01,
          angle: Math.random() * Math.PI * 2,
          spin: 0.012,
          alpha: 0.35 + Math.random() * 0.45
        });
      }
    }

    function tick(now) {
      if (document.hidden) { last = 0; raf = requestAnimationFrame(tick); return; }
      const k = last ? Math.min(2.6, (now - last) / 16.667) : 1;
      last = now;
      wind += (targetWind - wind) * 0.05;
      targetWind *= 0.96;

      ctx.clearRect(0, 0, W, H);
      for (const p of particles) {
        p.y += p.speedY * k;
        p.angle += p.spin * k;
        p.x += (Math.sin(p.y * p.swayFreq + p.angle * 0.3) * p.swayAmp + wind * 0.8) * k;

        if (!p.dust && p.y > H + 26) { p.y = -26; p.x = Math.random() * W; }
        if (p.dust && p.y < -20) { p.y = H + 20; p.x = Math.random() * W; }
        if (p.x > W + 26) p.x = -26;
        else if (p.x < -26) p.x = W + 26;

        ctx.save();
        ctx.translate(p.x, p.y);
        if (!p.dust) {
          ctx.rotate(p.angle);
          ctx.scale(p.scale, p.scale * (Math.sin(p.angle * 1.5) * 0.58 + 0.42));
          ctx.globalAlpha = p.alpha;
          ctx.drawImage(p.sprite, -26, -26);
        } else {
          ctx.globalAlpha = p.alpha * (0.6 + 0.4 * Math.sin(p.angle * 2));
          ctx.scale(p.scale, p.scale);
          ctx.drawImage(p.sprite, -12, -12);
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    }

    return {
      start() {
        if (QUIET) return;
        buildSprites();
        if (!canvas) {
          canvas = h("canvas", { id: "petal-canvas", class: "gl-petal-canvas", "aria-hidden": "true" });
          document.body.append(canvas);
          ctx = canvas.getContext("2d");
          resize();
          initParticles();
          window.addEventListener("resize", resize);
          window.addEventListener("pointermove", (e) => {
            targetWind = ((e.clientX / Math.max(1, W)) - 0.5) * 1.2;
          }, { passive: true });
        } else {
          particles.forEach((p) => { if (!p.dust) p.sprite = sprites.petals[(Math.random() * sprites.petals.length) | 0]; });
        }
        if (!raf) raf = requestAnimationFrame(tick);
      }
    };
  })();

  // ------------------------------------------------------------ dual calendars & hand-drawn grid
  function dualDates(isoDate, lang) {
    if (!isoDate) return [];
    const [y, m, day] = isoDate.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, day, 12));
    if (isNaN(dt)) return [];
    const out = [];
    // Hijri (Islamic Umm al-Qura) date
    try {
      const loc = lang === "bn" ? "bn-BD-u-ca-islamic-umalqura" : lang === "hi" ? "hi-IN-u-ca-islamic-umalqura" : "en-GB-u-ca-islamic-umalqura";
      const hijri = new Intl.DateTimeFormat(loc, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(dt);
      if (hijri && !/undefined/i.test(hijri)) out.push(hijri);
    } catch {}
    // Bengali Bangabda date (shown in Bangla mode or as dual heritage date)
    if (lang === "bn") {
      const bnMonths = [
        ["পৌষ", 14], ["মাঘ", 13], ["ফাল্গুন", 14], ["চৈত্র", 14],
        ["বৈশাখ", 14], ["জ্যৈষ্ঠ", 15], ["আষাঢ়", 16], ["শ্রাবণ", 16],
        ["ভাদ্র", 16], ["আশ্বিন", 16], ["কার্তিক", 16], ["অগ্রহায়ণ", 15]
      ];
      const [mName, splitDay] = bnMonths[m - 1];
      const prevIdx = (m + 10) % 12;
      const bnMonth = day >= splitDay ? mName : bnMonths[prevIdx][0];
      const bnDay = day >= splitDay ? (day - splitDay + 1) : (day + 16);
      const bnYear = (m > 4 || (m === 4 && day >= 14)) ? y - 593 : y - 594;
      const toBn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
      out.push(`${toBn(bnDay)} ${bnMonth} ${toBn(bnYear)}`);
    }
    return out;
  }

  function miniCalendar(d) {
    const iso = d.wedding.date;
    if (!iso) return null;
    const [y, m, targetDay] = iso.split("-").map(Number);
    if (!y || !m || !targetDay) return null;
    const loc = { en: "en-GB", bn: "bn-BD", hi: "hi-IN" }[d.lang] || "en-GB";
    const nf = new Intl.NumberFormat(loc);
    const monthTitle = new Intl.DateTimeFormat(loc, { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, 1));
    const subDates = dualDates(iso, d.lang);
    const firstDow = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const dows = Array.from({ length: 7 }, (_, i) =>
      new Intl.DateTimeFormat(loc, { weekday: "narrow", timeZone: "UTC" }).format(Date.UTC(2023, 0, 1 + i))
    );

    const grid = h("div", { class: "gl-cal-grid" },
      dows.map((w) => h("span", { class: "gl-cal-dow", "aria-hidden": "true" }, w)),
      Array.from({ length: firstDow }, () => h("span", { class: "gl-cal-day is-empty", "aria-hidden": "true" })),
      Array.from({ length: daysInMonth }, (_, idx) => {
        const dayNum = idx + 1;
        const isWed = dayNum === targetDay;
        return h("span", { class: `gl-cal-day${isWed ? " is-wedding" : ""}`, "aria-current": isWed ? "date" : null },
          nf.format(dayNum),
          isWed ? h("span", {
            class: "gl-day-ring",
            "aria-hidden": "true",
            svg: `<svg viewBox="0 0 44 44"><path d="M22 4 C34 3, 41 12, 40 23 C39 34, 30 41, 19 40 C9 39, 3 30, 5 19 C6 10, 14 5, 25 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`
          }) : null
        );
      })
    );

    const card = h("div", { class: "gl-cal-card foil-frame rv" },
      h("div", { class: "gl-cal-head" },
        h("p", { class: "gl-cal-month" }, monthTitle),
        subDates.length ? h("p", { class: "gl-cal-sub" }, subDates[0]) : null
      ),
      grid
    );
    IC.onShow(card, () => card.classList.add("drawn"));
    return card;
  }

  // ------------------------------------------------------------ .ics calendar blob builder
  function downloadInviteIcs(d) {
    const start = IC.instant(d.wedding.date, d.wedding.time, d.wedding.tz);
    if (!start) return;
    const end = start + 4 * 3600 * 1000;
    const fmt = (t) => new Date(t).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    const esc = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
    const names = IC.people(d).map((p) => p.name).filter(Boolean).join(" & ");
    const title = `${names} — ${d.wedding.title || "Nikah"}`;
    const where = [d.wedding.venue, d.wedding.address].filter(Boolean).join(", ");
    const dressNotes = d.events.map((e) => (e.dress ? `${e.name}: ${e.dress}` : null)).filter(Boolean);
    if (d.reception && d.reception.enabled && d.reception.dress) dressNotes.push(`${d.reception.note || "Walima"}: ${d.reception.dress}`);
    const maps = IC.mapsLink(d);
    const descParts = [
      d.inviteLine || "",
      dressNotes.length ? `Dress code: ${dressNotes.join(" | ")}` : "",
      maps ? `Directions: ${maps}` : "",
      location.href.split("#")[0]
    ].filter(Boolean);

    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Invite//Gulnar//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
      `UID:${Date.now()}@gulnar`, `DTSTAMP:${fmt(Date.now())}`, `DTSTART:${fmt(start)}`, `DTEND:${fmt(end)}`,
      `SUMMARY:${esc(title)}`, `LOCATION:${esc(where)}`, `DESCRIPTION:${esc(descParts.join("\n"))}`,
      maps ? `URL:${maps}` : "",
      "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${esc(title)}`, "END:VALARM",
      "END:VEVENT", "END:VCALENDAR"
    ].filter(Boolean).join("\r\n");

    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = h("a", { href: url, download: "nikah-invitation.ics" });
    document.body.append(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
    IC.toast(own(d).icsAdded);
  }

  // ------------------------------------------------------------ intro: tactile gatefold & frosted vellum
  const VINE_URL = () => `url("${IC.svgUrl(vineTileSVG())}")`;
  const DAMASK_URL = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='150' viewBox='0 0 100 150'%3E%3Cpath d='M50 0C50 30 98 44 98 75C98 106 50 120 50 150M50 0C50 30 2 44 2 75C2 106 50 120 50 150' fill='none' stroke='%23b8913f' stroke-opacity='.09' stroke-width='1.2'/%3E%3C/svg%3E")`;
  const GRAIN_URL = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.06 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

  function intro(d, open) {
    const L = labels(d);
    const [p1, p2] = IC.people(d);
    const dp = IC.dateParts(d.wedding.date, d);
    const face = () => h("div", {
      class: "face",
      style: { backgroundImage: `${VINE_URL()}, ${DAMASK_URL}, ${GRAIN_URL}, linear-gradient(135deg, #fffdf8, #f3ebdc)` }
    },
      h("span", { class: "gl-flap-crest", svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M44 44H10C10 34 18 28 28 28M44 44V10C34 10 28 18 28 28M28 28C22 22 22 14 28 10" fill="none" stroke="#b8913f" stroke-width="1.3" stroke-linecap="round"/><circle cx="28" cy="28" r="2" fill="#b8913f"/></svg>` })
    );

    const fold = h("button", { class: "na-fold", type: "button", "aria-label": L.tapSeal },
      h("div", { class: "na-inside gl-peek" },
        h("div", { class: "gl-vellum-peek" },
          h("p", { class: "gl-peek-kicker" }, d.wedding.title || "Nikah"),
          h("div", { class: "gl-peek-names" }, p1.name, h("i", null, "&"), p2.name),
          dp ? h("p", { class: "gl-peek-date" }, `${dp.day} ${dp.month} ${dp.year}`) : null
        )
      ),
      h("div", { class: "na-flap l" }, face()),
      h("div", { class: "na-flap r" }, face()),
      h("div", { class: "na-band gl-band" }),
      IC.img(SATIN_BOW, { class: "na-bow" }),
      waxSealBtn(d)
    );

    const scene = h("div", { class: "na-gate gl-gate" },
      h("div", { class: "gl-rays anim", "aria-hidden": "true" }, h("i"), h("i"), h("i")),
      motes(14, 11),
      h("div", { class: "layer back", "aria-hidden": "true" },
        bouquet("corner", "gate-b1"), bouquet("blush", "gate-b2"), bouquet("corner", "gate-b3")
      ),
      h("span", { class: "gl-fold-halo", "aria-hidden": "true" }),
      fold,
      h("p", { class: "na-hint" }, h("span", null, L.tapSeal)),
      h("div", { class: "layer front", "aria-hidden": "true" },
        bouquet("spray", "gate-f1"), bouquet("ivory", "gate-f2")
      )
    );

    scene.addEventListener("pointermove", (e) => {
      scene.style.setProperty("--px", (e.clientX / innerWidth - 0.5).toFixed(3));
      scene.style.setProperty("--py", (e.clientY / innerHeight - 0.5).toFixed(3));
    }, { passive: true });

    let done = false;
    fold.addEventListener("click", () => {
      if (done) return;
      done = true;
      // Start audio synchronously inside the user tap gesture so mobile Safari/Chrome never block playback.
      document.body.classList.add("gl-unboxing");
      open();
      scene.classList.add("opening");
      const sealEl = fold.querySelector(".gl-wax-btn");
      if (sealEl) {
        const r = sealEl.getBoundingClientRect();
        IC.fx.burst(r.left + r.width / 2, r.top + r.height / 2, {
          count: 26,
          kinds: ["petal"],
          colors: ["#8c2233", "#f2c4c8", "#fffaf0", "#e9d8a6"]
        });
      }
      setTimeout(() => scene.classList.add("zoom"), 1550);
      setTimeout(() => {
        document.dispatchEvent(new Event("gl:open"));
        RosePetalCanvas.start();
        IC.fx.rain({ count: 36, duration: 3000, kinds: ["petal"], colors: ["#8c2233", "#f3b3b3", "#fffaf0", "#e9dcc4"] });
      }, 1850);
      setTimeout(() => document.body.classList.remove("gl-unboxing"), 2150);
      setTimeout(() => scene.classList.add("gone"), 2450);
      setTimeout(() => scene.classList.add("off"), 3450);
    });
    return scene;
  }

  // ------------------------------------------------------------ hero: Mughal arch, chandelier, word-shimmer typography
  function shimmerCouplePages(d) {
    const slides = NA.couplePages(d, { verse: "pairs", qabool: true });
    if (slides[0]) slides[0]._dur = 6600;
    slides.forEach((slide) => {
      if (!slide) return;
      slide.querySelectorAll(".pg-name").forEach((el) => {
        const text = (el.textContent || "").trim();
        if (!text) return;
        const words = text.split(/\s+/);
        el.textContent = "";
        words.forEach((w, idx) => {
          if (idx > 0) el.append(document.createTextNode(" "));
          el.append(h("span", { class: "gl-foil-word", style: { "--wi": idx } }, w));
        });
      });
    });
    return NA.pages(slides, { interval: 4800 });
  }

  function hero(d) {
    const arch = h("div", { class: "gl-hero-arch foil-frame" },
      h("div", { class: "gl-hero-bg", "aria-hidden": "true" },
        d.cover ? h("div", { class: "gl-hero-photo anim" }, h("img", { src: d.cover.src, alt: "" })) : null
      ),
      h("div", { class: "gl-edge l", style: { backgroundImage: VINE_URL() }, "aria-hidden": "true" }),
      h("div", { class: "gl-edge r", style: { backgroundImage: VINE_URL() }, "aria-hidden": "true" }),
      h("div", { class: "gl-top", "aria-hidden": "true" },
        h("span", { class: "gl-chand-glow" }),
        IC.img(chandelierSVG(), { class: "chand" }),
        spark("50%", "54px", 15, 1.4)
      ),
      h("div", { class: "na-copy" }, shimmerCouplePages(d)),
      h("div", { class: "gl-stage", "aria-hidden": "true" },
        IC.img(NA.brideSeated({ dress: "#8a9c77", dress2: "#6b7d59", veil: "#e5e9d7" }), { class: "gl-bride" }),
        IC.img(floralArch(), { class: "gl-arch" }),
        IC.img(NA.groomSeated(), { class: "gl-groom" })
      )
    );
    return h("section", { class: "na-hero gl-hero" },
      motes(12, 23),
      arch,
      h("div", { class: "gl-frame", "aria-hidden": "true" },
        bouquet("corner", "c-tl"), bouquet("corner", "c-tr"),
        bouquet("spray", "c-bl"), bouquet("spray", "c-br")
      ),
      h("div", { class: "scroll-cue", "aria-hidden": "true" }, h("span"), h("span"))
    );
  }

  // ------------------------------------------------------------ save the date: tied vellum card + mini ring calendar
  function saveTheDate(d) {
    const L = labels(d);
    const dp = IC.dateParts(d.wedding.date, d);
    if (!dp) return null;
    const dual = dualDates(d.wedding.date, d.lang);
    const btn = h("button", { class: "gl-tie", type: "button", "aria-label": L.tapSeal },
      h("span", { class: "gl-tie-band" }),
      waxSealBtn(d, "small")
    );
    const card = h("div", { class: "gl-card foil-frame" },
      h("div", { class: "gl-card-in" },
        h("p", { class: "date-label" }, L.saveDate),
        h("p", { class: "date-week" }, dp.weekday),
        h("p", { class: "date-day foil-text" }, dp.day),
        h("p", { class: "date-month" }, `${dp.month} ${dp.year}`),
        dual.length ? h("div", { class: "gl-dual-dates" }, dual.map((txt) => h("span", { class: "gl-date-pill" }, txt))) : null,
        d.wedding.time ? h("p", { class: "date-time" }, IC.fmtTime(d.wedding.time, d)) : null,
        d.wedding.venue ? h("p", { class: "date-venue" }, d.wedding.venue) : null
      ),
      h("div", {
        class: "gl-card-cover",
        style: { backgroundImage: `${VINE_URL()}, ${DAMASK_URL}, ${GRAIN_URL}, linear-gradient(135deg, #fffdf8, #f3ebdc)` }
      }),
      btn
    );
    const hint = h("p", { class: "std-hint" }, L.tapSeal);
    btn.addEventListener("click", () => {
      if (card.classList.contains("open")) return;
      card.classList.add("open");
      hint.classList.add("gone");
      setTimeout(() => {
        const r = card.getBoundingClientRect();
        IC.fx.burst(r.left + r.width / 2, r.top + r.height * 0.4, {
          count: 54,
          kinds: ["petal"],
          colors: ["#8c2233", "#f3b3b3", "#fffaf0", "#d8b45f"]
        });
      }, 650);
    });
    return h("section", { class: "sec std" },
      h("p", { class: "sec-kicker rv" }, L.saveDate),
      h("div", { class: "rv" }, card),
      hint,
      h("div", { class: "rv" }, IC.countdown(d)),
      miniCalendar(d),
      h("div", { class: "rv" }, IC.calendar(d))
    );
  }

  // ------------------------------------------------------------ woven silk dress code palette
  function dressCode(d) {
    const O = own(d);
    const dc = d.dressCode || null;
    const eventDresses = d.events.filter((e) => e.dress).map((e) => `${e.name}: ${e.dress}`);
    const rawSwatches = (dc && dc.swatches) || (d.events.some((e) => e.color) ? [
      ...d.events.filter((e) => e.dress && e.color).slice(0, 3).map((e) => ({ name: `${e.dress} (${e.name})`, color: e.color })),
      ...O.defaultSwatches
    ] : O.defaultSwatches);
    const seenCols = new Set();
    const swatches = rawSwatches.filter((s) => {
      const k = String(s.color || "").toLowerCase();
      if (!k || seenCols.has(k)) return false;
      seenCols.add(k);
      return true;
    }).slice(0, 4);

    const activeLabel = h("p", { class: "gl-dc-active" }, swatches[0].name);
    const grid = IC.keepColors(() =>
      h("div", { class: "gl-dc-swatches" },
        swatches.map((s, idx) => {
          const btn = h("button", {
            type: "button",
            class: `gl-silk-swatch${idx === 0 ? " active" : ""}`,
            style: { "--sw-c": s.color },
            "aria-label": s.name
          });
          btn.addEventListener("click", () => {
            grid.querySelectorAll(".gl-silk-swatch").forEach((el) => el.classList.remove("active"));
            btn.classList.add("active");
            activeLabel.textContent = s.name;
          });
          return btn;
        })
      )
    );

    const note = (dc && dc.note) || (eventDresses.length ? eventDresses.join(" · ") : O.dressNote);
    return h("section", { class: "sec dc-sec" },
      h("h2", { class: "sec-title rv" }, O.dressTitle),
      ornament("rv"),
      h("div", { class: "gl-dc-card foil-frame rv" },
        note ? h("p", { class: "gl-dc-note" }, note) : null,
        grid,
        activeLabel,
        dc && (dc.women || dc.men) ? h("div", { class: "gl-dc-roles" },
          dc.women ? h("p", null, h("strong", null, `${O.women}: `), dc.women) : null,
          dc.men ? h("p", null, h("strong", null, `${O.men}: `), dc.men) : null
        ) : null
      )
    );
  }

  // ------------------------------------------------------------ Mughal arch couple portrait + story
  function storySec(d, baseStory) {
    if (!d.cover && !baseStory) return null;
    const O = own(d);
    const L = labels(d);
    const portrait = d.cover ? h("div", { class: "gl-portrait-wrap rv" },
      h("div", { class: "mughal-arch foil-frame" },
        h("div", { class: "mughal-arch-inner" },
          h("img", { src: d.cover.src, alt: d.cover.caption || "", loading: "lazy", decoding: "async" })
        )
      ),
      bouquet("spray", "gl-portrait-rose"),
      h("p", { class: "mughal-arch-cap" }, d.cover.caption || O.portraitCap)
    ) : null;

    if (baseStory && portrait) {
      const divider = baseStory.querySelector(".gl-ornament, .na-divider");
      if (divider && divider.nextSibling) baseStory.insertBefore(portrait, divider.nextSibling);
      else baseStory.append(portrait);
      return baseStory;
    }
    return h("section", { class: "sec story" },
      h("h2", { class: "sec-title rv" }, L.story),
      ornament("rv"),
      portrait
    );
  }

  // ------------------------------------------------------------ editorial feast / dastarkhwan menu
  function feastMenu(d) {
    const O = own(d);
    const courses = Array.isArray(d.menu) && d.menu.length ? d.menu : O.courses;
    const card = h("div", { class: "gl-menu-card foil-frame rv" },
      h("p", { class: "gl-menu-sub" }, O.menuSub),
      h("ul", { class: "gl-menu-list" },
        courses.map((item, i) => h("li", { class: "gl-menu-item", style: { "--mi": i } },
          item.course ? h("span", { class: "gl-menu-course" }, item.course) : null,
          h("span", { class: "gl-menu-dish" }, item.dish || item.name),
          item.note ? h("span", { class: "gl-menu-note" }, item.note) : null
        ))
      )
    );
    IC.onShow(card, () => card.classList.add("revealed"));
    return h("section", { class: "sec menu-sec" },
      h("h2", { class: "sec-title rv" }, O.menuTitle),
      ornament("rv"),
      card
    );
  }

  // ------------------------------------------------------------ gifting / salami one-tap copy pills
  function salami(d) {
    const O = own(d);
    const live = Boolean(d.slug) && !Q.has("preview");
    const raw = d.salami || d.gifting;
    const accounts = Array.isArray(raw) ? raw : raw && Array.isArray(raw.accounts) ? raw.accounts : null;
    if (live && (!accounts || !accounts.length)) return null;

    const list = (accounts && accounts.length) ? accounts : [
      { provider: "bKash · Personal", number: "01711-000000" },
      { provider: "Nagad · Personal", number: "01811-000000" }
    ];
    const isDemo = !accounts || !accounts.length;

    return h("section", { class: "sec salami-sec" },
      h("h2", { class: "sec-title rv" }, O.salamiTitle),
      ornament("rv"),
      h("div", { class: "gl-salami-card foil-frame rv" },
        h("p", { class: "gl-salami-note" }, (raw && raw.note) || O.salamiNote),
        h("div", { class: "gl-salami-list" },
          list.map((acc) => {
            const badge = h("span", { class: "gl-sal-badge" }, O.copyLabel);
            const btn = h("button", { class: "gl-salami-pill", type: "button", "aria-label": `${acc.provider} ${acc.number}` },
              h("span", { class: "gl-sal-left" },
                h("span", { class: "gl-sal-provider" }, acc.provider),
                h("span", { class: "gl-sal-num" }, acc.number)
              ),
              badge
            );
            let resetTimer = 0;
            btn.addEventListener("click", () => {
              IC.copy(acc.number, `${acc.provider} · ${O.copiedLabel}`);
              btn.classList.add("copied");
              badge.textContent = `✓ ${O.copiedLabel}`;
              clearTimeout(resetTimer);
              resetTimer = setTimeout(() => {
                btn.classList.remove("copied");
                badge.textContent = O.copyLabel;
              }, 2200);
            });
            return btn;
          })
        ),
        isDemo ? h("p", { class: "gl-salami-demo" }, O.salamiDemo) : null
      )
    );
  }

  // ------------------------------------------------------------ core.js wrappers (eventCard, RSVP, audio pill)
  const origEventCard = IC.eventCard;
  IC.eventCard = function (ev, d) {
    const card = origEventCard.call(IC, ev, d);
    card.classList.add("gl-event-card", "foil-frame");
    card.prepend(h("span", { class: "gl-ev-corner tl", "aria-hidden": "true" }));
    card.append(h("span", { class: "gl-ev-corner br", "aria-hidden": "true" }));
    return card;
  };

  const origRsvp = IC.rsvp;
  IC.rsvp = function (d) {
    const sec = origRsvp.call(IC, d);
    if (!sec) return null;
    const O = own(d);
    const box = sec.querySelector(".rsvp-card");
    if (!box) return sec;
    box.classList.add("foil-frame", "gl-rsvp-card");

    const makeIcsBtn = () => h("button", {
      type: "button",
      class: "btn btn-ghost gl-rsvp-ics",
      onclick: () => downloadInviteIcs(d)
    }, h("span", { class: "ico", svg: IC.icons.calendar, "aria-hidden": "true" }), O.addIcs);

    const decorate = () => {
      const yesBox = box.querySelector(".rsvp-yes");
      if (yesBox && !yesBox.querySelector(".gl-rsvp-ics") && IC.instant(d.wedding.date, d.wedding.time, d.wedding.tz)) {
        yesBox.append(makeIcsBtn());
      }
      const count = box.querySelector(".rsvp-count");
      if (count && !count._glHooked) {
        count._glHooked = true;
        box.querySelectorAll(".rsvp-step").forEach((btn) => btn.addEventListener("click", () => {
          count.classList.remove("pop");
          void count.offsetWidth;
          count.classList.add("pop");
        }));
      }
      const doneBox = box.querySelector(".rsvp-done");
      if (doneBox && !doneBox.querySelector(".gl-rsvp-ics") && IC.instant(d.wedding.date, d.wedding.time, d.wedding.tz)) {
        const thanks = doneBox.querySelector(".rsvp-thanks");
        if (thanks && thanks.textContent === labels(d).thanksYes) {
          doneBox.insertBefore(makeIcsBtn(), doneBox.querySelector(".btn-ghost"));
        }
      }
    };

    decorate();
    new MutationObserver(decorate).observe(box, { childList: true });
    return sec;
  };

  let currentMusicLabel = "Music";
  let musicObserved = false;
  function enhanceMusicButton(d) {
    currentMusicLabel = own(d).musicLabel;
    const apply = () => {
      const btn = document.querySelector(".music-btn:not(.yt):not(.gl-enhanced)");
      if (!btn) return;
      btn.classList.add("gl-enhanced");
      btn.prepend(h("span", { class: "gl-vinyl", "aria-hidden": "true" }));
      btn.append(h("span", { class: "gl-music-label" }, currentMusicLabel));
    };
    queueMicrotask(apply);
    if (!musicObserved) {
      musicObserved = true;
      new MutationObserver(apply).observe(document.body, { childList: true });
    }
  }

  // ------------------------------------------------------------ render
  function render(d, root) {
    const s = NA.sections(d, {
      map: { bg: "#fbf6ec", block: "#efe4d2", park: "#dfe6d2", water: "#d6e2e4", route: "#7a2430", pin: "#7a2430" },
      receptionArt: () => [bouquet("corner", "rc-art rc-l"), bouquet("corner", "rc-art rc-r"), motes(8, 37)],
      closingArt: () => IC.img(chandelierSVG(), { class: "chand closing-chand" })
    });

    // Replace NA plain dividers with Gulnar's antique-gold botanical ornament
    [s.festivities, s.story, s.location].forEach((sec) => {
      if (!sec) return;
      const oldDiv = sec.querySelector(".na-divider");
      if (oldDiv) oldDiv.replaceWith(ornament("rv"));
    });
    if (s.reception) {
      const rcCard = s.reception.querySelector(".na-reception");
      if (rcCard) rcCard.classList.add("foil-frame");
    }
    if (s.closing) {
      s.closing.append(bouquet("spray", "gl-closing-rose rv d3"));
    }

    root.append(
      ...[
        hero(d),
        saveTheDate(d),
        s.festivities,
        dressCode(d),
        storySec(d, s.story),
        feastMenu(d),
        s.reception,
        salami(d),
        s.location,
        s.closing
      ].filter(Boolean)
    );

    enhanceMusicButton(d);
    if (document.body.classList.contains("opened") || Q.has("open")) RosePetalCanvas.start();
  }

  // Chandelier swings gently with scroll velocity
  let swing = 0, target = 0, raf = 0;
  IC.onScroll((y, v) => { target = Math.max(-8, Math.min(8, v * 0.36)); if (!raf) raf = requestAnimationFrame(step); });
  function step() {
    swing += (target - swing) * 0.1;
    target *= 0.9;
    document.documentElement.style.setProperty("--swing", swing.toFixed(2) + "deg");
    raf = Math.abs(swing) > 0.05 || Math.abs(target) > 0.05 ? requestAnimationFrame(step) : 0;
  }

  // Dynamic metallic foil reflection via mobile tilt or desktop pointer
  let foilAngle = 115;
  const updateFoil = (deg) => {
    foilAngle = Math.max(65, Math.min(165, deg));
    document.documentElement.style.setProperty("--foil-angle", foilAngle.toFixed(1) + "deg");
  };
  window.addEventListener("pointermove", (e) => {
    updateFoil(80 + (e.clientX / Math.max(1, window.innerWidth)) * 70);
  }, { passive: true });
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma !== null) updateFoil(115 + e.gamma * 0.9);
  }, { passive: true });

  IC.boot({
    id: "gulnar",
    intro,
    render,
    onOpen: () => RosePetalCanvas.start()
  });
})();
