/* Demo data shown on /templates/<id>/ (the showcase "Live demo" links).
 * Real invites never use this: the server injects window.__INVITE__ instead. */
(function () {
  // Demo wedding is always ~75 days from today so the countdown looks alive.
  const day = (offset) => {
    const d = new Date(Date.now() + offset * 86400000);
    return d.toISOString().slice(0, 10);
  };
  const W = 75;
  // photo4 is a real photo (.jpg); the others are the drawn .svg placeholders.
  // Story photos for the named moments (used by every template's demo).
  const STORY = {
    "Our first meeting": "story-first-meet.jpg",
    "Golden hour": "story-golden-hour.jpg",
    "Under the stars": "story-under-the-stars.jpg",
    "Our journey": "story-our-journey.jpg",
  };
  const photos = (caps) => caps.map((c, i) => ({ src: STORY[c] ? `/templates/_demo/${STORY[c]}` : `/templates/_demo/photo${i + 1}.${i === 3 ? "jpg" : "svg"}`, caption: c }));

  window.IC_SAMPLE = {
    "royal-velvet": {
      template: "royal-velvet",
      lang: "en",
      emblem: "bismillah",
      couple: {
        groom: { name: "Ayaan", parents: "Mr. Mahbubur & Mrs. Farhana Rahman" },
        bride: { name: "Ayesha", parents: "Mr. Shahriar & Mrs. Nusrat Karim" },
      },
      closingLine: "With duas, the Rahman & Karim families",
      wedding: { title: "Wedding", date: day(W), time: "19:00", tz: "+06:00", venue: "InterContinental Dhaka", address: "1 Minto Road, Shahbag, Dhaka 1000", mapsUrl: "" },
      events: [
        { name: "Mehendi Night", date: day(W - 3), time: "19:00", place: "Karim Residence, Dhanmondi", dress: "Green & gold", color: "#4f7a3a", icon: "mehendi" },
        { name: "Gaye Holud", date: day(W - 2), time: "16:00", place: "Rooftop Garden, Gulshan", dress: "Wear yellow", color: "#e0a100", icon: "haldi" },
        { name: "Aqd (Nikah)", date: day(W - 1), time: "11:00", place: "Gulshan Central Mosque", dress: "White & ivory", color: "#0f4c3a", color2: "#d8c58a", icon: "nikah" },
        { name: "Wedding", date: day(W), time: "19:00", place: "InterContinental Dhaka", dress: "Festive", color: "#9e1b2c", color2: "#d4a62a", icon: "rings" },
      ],
      reception: { enabled: true, date: day(W + 2), time: "20:00", place: "Ballroom, InterContinental Dhaka", dress: "Formal", note: "Walima" },
      photos: photos(["Where it all began", "Our first trip", "City lights", "The proposal", "Forever starts now"]),
      coverIndex: 0,
      music: { type: "none" },
    },
    "holud-utsav": {
      template: "holud-utsav",
      lang: "bn",
      emblem: "monogram",
      couple: {
        groom: { name: "তানভীর", parents: "জনাব আনোয়ার হোসেন ও মিসেস রাশেদা বেগম" },
        bride: { name: "মেহজাবিন", parents: "জনাব কামরুল ইসলাম ও মিসেস নাসরিন আক্তার" },
      },
      closingLine: "শুভেচ্ছান্তে, হোসেন ও ইসলাম পরিবার",
      wedding: { title: "বিয়ে", date: day(W), time: "18:00", tz: "+06:00", venue: "সেনা প্রাঙ্গণ", address: "বনানী, ঢাকা ১২১৩", mapsUrl: "" },
      events: [
        { name: "মেহেদি সন্ধ্যা", date: day(W - 3), time: "18:00", place: "কনের বাসা, ধানমন্ডি", dress: "সবুজ", color: "#3f7d3a", icon: "mehendi" },
        { name: "গায়ে হলুদ", date: day(W - 2), time: "16:00", place: "রুফটপ, গুলশান", dress: "হলুদ ও কমলা", color: "#e09a00", color2: "#f05a28", icon: "haldi" },
        { name: "আকদ", date: day(W - 1), time: "11:00", place: "বায়তুল মোকাররম", dress: "সাদা", color: "#2f6f62", icon: "nikah" },
        { name: "বিয়ে", date: day(W), time: "18:00", place: "সেনা প্রাঙ্গণ, বনানী", dress: "লাল ও সোনালি", color: "#a3182f", color2: "#d4a62a", icon: "rings" },
      ],
      reception: { enabled: true, date: day(W + 2), time: "19:00", place: "রেডিসন ব্লু, ঢাকা", dress: "উৎসবের পোশাক", note: "বৌভাত" },
      photos: photos(["প্রথম দেখা", "একসাথে পথচলা", "শহরের আলো", "সেই বিশেষ দিন", "নতুন শুরু", "হলুদের রঙে"]),
      coverIndex: 5,
      music: { type: "none" },
    },
    "emerald-nikah": {
      template: "emerald-nikah",
      lang: "en",
      emblem: "bismillah",
      couple: {
        groom: { name: "Rayan", parents: "Mr. Faisal & Mrs. Nadia Rahman" },
        bride: { name: "Zara", parents: "Mr. Imran & Mrs. Sabrina Chowdhury" },
        brideFirst: false,
      },
      inviteLine: "request the honour of your presence at their Nikah ceremony",
      closingLine: "With duas, the Rahman & Chowdhury families",
      wedding: { title: "Nikah", date: day(W), time: "17:00", tz: "+06:00", venue: "Bashundhara Convention Center", address: "Kuril, Bashundhara R/A, Dhaka 1229", mapsUrl: "" },
      events: [
        { name: "Mehendi Night", date: day(W - 3), time: "19:00", place: "Rahman Residence, Gulshan", dress: "Green & gold", color: "#3d6b45", color2: "#c9a34e", icon: "mehendi" },
        { name: "Gaye Holud", date: day(W - 2), time: "16:30", place: "Lakeshore Garden, Banani", dress: "Yellow", color: "#d99a00", icon: "haldi" },
        { name: "Nikah", date: day(W), time: "17:00", place: "Bashundhara Convention Center", dress: "White & emerald", color: "#0f4c3a", color2: "#d8c58a", icon: "nikah" },
      ],
      reception: { enabled: true, date: day(W + 1), time: "19:30", place: "Grand Ballroom, Pan Pacific Sonargaon", dress: "Formal", note: "Walima" },
      photos: photos(["Our first meeting", "Golden hour", "Under the stars", "The garden", "Our journey"]),
      coverIndex: 3,
      music: { type: "none" },
    },
    "shamiana": {
      template: "shamiana",
      lang: "en",
      emblem: "bismillah",
      couple: {
        groom: { name: "Arif", parents: "Mr. Habibur & Mrs. Selina Rahman" },
        bride: { name: "Nabila", parents: "Mr. Jahangir & Mrs. Ruksana Alam" },
      },
      closingLine: "With duas, the Rahman & Alam families",
      wedding: { title: "Biye", date: day(W), time: "18:30", tz: "+06:00", venue: "Shamiana Lawn, Purbachal", address: "Sector 2, Purbachal, Dhaka", mapsUrl: "" },
      events: [
        { name: "Gaye Holud", date: day(W - 2), time: "16:00", place: "Alam Residence, Mirpur DOHS", dress: "Yellow & green", color: "#e0a100", icon: "haldi" },
        { name: "Aqd", date: day(W - 1), time: "11:00", place: "Baitul Aman Mosque, Mirpur", dress: "White", color: "#0e5e63", color2: "#d8c58a", icon: "nikah" },
        { name: "Biye", date: day(W), time: "18:30", place: "Shamiana Lawn, Purbachal", dress: "Festive", color: "#0b4a4e", color2: "#e8a23a", icon: "rings" },
      ],
      reception: { enabled: true, date: day(W + 2), time: "19:30", place: "Rahman Residence, Uttara", dress: "Traditional", note: "Bou Bhat" },
      photos: photos(["The first hello", "Rickshaw rides", "Monsoon in Sylhet", "The yes", "Ready for the big day"]),
      coverIndex: 1,
      music: { type: "none" },
    },
    "nakshi-kantha": {
      template: "nakshi-kantha",
      lang: "bn",
      emblem: "monogram",
      couple: {
        groom: { name: "সাকিব", parents: "জনাব মাহফুজ আলম ও মিসেস শাহানা আলম" },
        bride: { name: "তাসনিম", parents: "জনাব রফিকুল হক ও মিসেস ফারজানা হক" },
      },
      closingLine: "দোয়াসহ, আলম ও হক পরিবার",
      wedding: { title: "গায়ে হলুদ", date: day(W), time: "16:00", tz: "+06:00", venue: "উঠোন, হক বাড়ি", address: "মোহাম্মদপুর, ঢাকা", mapsUrl: "" },
      events: [
        { name: "মেহেদি সন্ধ্যা", date: day(W - 1), time: "19:00", place: "হক বাড়ির ছাদ", dress: "সবুজ ও লাল", color: "#3f7a3a", color2: "#b8322a", icon: "mehendi" },
        { name: "গায়ে হলুদ", date: day(W), time: "16:00", place: "উঠোন, হক বাড়ি", dress: "হলুদ শাড়ি ও পাঞ্জাবি", color: "#e3a21b", color2: "#b8322a", icon: "haldi" },
        { name: "আকদ", date: day(W + 1), time: "11:00", place: "তাকওয়া মসজিদ, ধানমন্ডি", dress: "সাদা", color: "#1e2b63", icon: "nikah" },
      ],
      reception: { enabled: false },
      photos: photos(["প্রথম দেখা", "বৃষ্টির দিনে", "নদীর পাড়ে", "হলুদের রঙে", "নতুন শুরু"]),
      coverIndex: 3,
      music: { type: "none" },
    },
    "memory-box": {
      template: "memory-box",
      lang: "en",
      emblem: "none",
      couple: {
        groom: { name: "Kamal", parents: "" },
        bride: { name: "Shirin", parents: "" },
      },
      inviteLine: "invite you to celebrate twenty-five years together",
      closingLine: "With love, Tania, Rafi and the whole family",
      wedding: { title: "Silver anniversary", date: day(W), time: "19:30", tz: "+06:00", venue: "The Garden Room, Gulshan", address: "Road 113, Gulshan 2, Dhaka", mapsUrl: "" },
      events: [
        { name: "Family dinner", date: day(W), time: "19:30", place: "The Garden Room, Gulshan", dress: "Navy & blush", color: "#22304a", color2: "#e59a9a", icon: "reception" },
        { name: "Milad & lunch", date: day(W + 1), time: "12:30", place: "Home, Banani", dress: "Comfortable", color: "#7c9478", icon: "nikah" },
      ],
      reception: { enabled: false },
      photos: photos(["1999, the wedding", "Our first home", "Cox's Bazar, 2004", "The children", "Still us"]),
      coverIndex: 0,
      music: { type: "none" },
    },
    "candle-wish": {
      template: "candle-wish",
      lang: "en",
      emblem: "none",
      celebrant: { name: "Ayra", age: 5, line: "" },
      couple: { groom: { name: "" }, bride: { name: "" } },
      letter: "Dear Ayra,\n\nFive years ago you arrived and turned our whole house upside down, in the best way. You laugh with your whole body, you name every cat on our street, and you still ask for one more story every night.\n\nWhatever you wish for when you blow out your candles, we hope it comes true. We love you more than all the stars you count from the balcony.",
      closingLine: "Love, Ammu and Abbu",
      wishes: [
        { from: "Nanu", text: "Happy birthday, my little moon. May Allah keep you smiling always." },
        { from: "Chachu", text: "Five already! Save me the biggest slice of cake." },
        { from: "Mitu Khala", text: "To the best dancer in the family. Happy birthday, sweetheart!" },
        { from: "Rafi bhaiya", text: "Happy birthday Ayra! Let's build the biggest Lego house ever." },
      ],
      wedding: { title: "Ayra's 5th birthday party", date: day(W), time: "16:00", tz: "+06:00", venue: "Funland Party Room, Uttara", address: "Sector 7, Uttara, Dhaka", mapsUrl: "" },
      events: [
        { name: "Games and magic show", date: day(W), time: "16:00", place: "Funland Party Room", dress: "Something colourful", color: "#ff7a59", color2: "#ffc94d", icon: "reception" },
        { name: "Cake cutting", date: day(W), time: "17:30", place: "Funland Party Room", dress: "", color: "#3d1f4a", color2: "#f49ac1", icon: "rings" },
      ],
      reception: { enabled: false },
      photos: ["Day one", "First steps", "Cox's Bazar!", "Her first cat", "School day", "Four candles"].map((c, i) => ({ src: `/templates/_demo/bday${i + 1}.svg`, caption: c })),
      coverIndex: 2,
      music: { type: "none" },
    },
    "jharokha": {
      template: "jharokha",
      lang: "en",
      emblem: "bismillah",
      couple: {
        groom: { name: "Zayed", parents: "Mr. Anwar & Mrs. Dilara Chowdhury" },
        bride: { name: "Mahira", parents: "Mr. Kaiser & Mrs. Shirin Ahmed" },
      },
      closingLine: "With duas, the Chowdhury & Ahmed families",
      wedding: { title: "Nikah", date: day(W), time: "17:30", tz: "+06:00", venue: "Ahsan Manzil Courtyard Hall", address: "Islampur, Old Dhaka", mapsUrl: "" },
      events: [
        { name: "Mehendi", date: day(W - 2), time: "19:00", place: "Ahmed Residence, Lalbagh", dress: "Green & gold", color: "#3f6b43", color2: "#d4a24c", icon: "mehendi" },
        { name: "Nikah", date: day(W), time: "17:30", place: "Ahsan Manzil Courtyard Hall", dress: "Ivory & rose", color: "#5c2a1f", color2: "#e3a48a", icon: "nikah" },
      ],
      reception: { enabled: true, date: day(W + 1), time: "20:00", place: "The Courtyard, Gulshan", dress: "Formal", note: "Walima" },
      photos: photos(["Old Dhaka afternoons", "Tea at the haveli", "Rooftop kites", "The proposal", "Together"]),
      coverIndex: 1,
      music: { type: "none" },
    },
    "purnima": {
      template: "purnima",
      lang: "en",
      emblem: "bismillah",
      couple: {
        groom: { name: "Ishraq", parents: "Mr. Moinul & Mrs. Rokeya Hasan" },
        bride: { name: "Noor", parents: "Mr. Ashraf & Mrs. Lubna Siddiqui" },
      },
      inviteLine: "request the honour of your presence at their Nikah under the full moon",
      closingLine: "With duas, the Hasan & Siddiqui families",
      wedding: { title: "Nikah", date: day(W), time: "19:30", tz: "+06:00", venue: "The Lake Garden, Purbachal", address: "Purbachal, Dhaka", mapsUrl: "" },
      events: [
        { name: "Gaye Holud", date: day(W - 2), time: "16:30", place: "Siddiqui Residence, Banani", dress: "Yellow", color: "#c99a2e", icon: "haldi" },
        { name: "Nikah", date: day(W), time: "19:30", place: "The Lake Garden, Purbachal", dress: "Ivory & silver", color: "#1c2650", color2: "#e9d9a6", icon: "nikah" },
      ],
      reception: { enabled: true, date: day(W + 1), time: "20:00", place: "The Lake Garden, Purbachal", dress: "Midnight blue", note: "Walima" },
      photos: photos(["A night in Sylhet", "First Eid together", "Moonrise walks", "The yes", "Forever"]),
      coverIndex: 2,
      music: { type: "none" },
    },
    "gulnar": {
      template: "gulnar",
      lang: "en",
      emblem: "bismillah",
      couple: {
        groom: { name: "Ahnaf", parents: "Mr. Tanvir & Mrs. Ruksana Haque" },
        bride: { name: "Mehreen", parents: "Mr. Kamal & Mrs. Shirin Ahmed" },
        brideFirst: false,
      },
      inviteLine: "request the pleasure of your company at their Nikah",
      closingLine: "With love and duas, the Haque & Ahmed families",
      wedding: { title: "Nikah", date: day(W), time: "16:00", tz: "+06:00", venue: "The Rose Garden Hall", address: "Road 11, Banani, Dhaka 1213", mapsUrl: "" },
      events: [
        { name: "Mehendi", date: day(W - 2), time: "18:30", place: "Ahmed Residence, Dhanmondi", dress: "Sage & rose", color: "#5f7052", color2: "#e8b4b8", icon: "mehendi" },
        { name: "Nikah", date: day(W), time: "16:00", place: "The Rose Garden Hall", dress: "Ivory & garnet", color: "#7a2430", color2: "#f3e6c4", icon: "nikah" },
      ],
      reception: { enabled: true, date: day(W + 1), time: "19:30", place: "Ballroom, InterContinental Dhaka", dress: "Formal", note: "Walima" },
      photos: photos(["Where it began", "Rose season", "A quiet afternoon", "Two hearts", "Our forever"]),
      coverIndex: 1,
      music: { type: "none" },
    },
    "mehrab": {
      template: "mehrab",
      lang: "en",
      emblem: "bismillah",
      couple: {
        groom: { name: "Zayan", parents: "Mr. Habib & Mrs. Farzana Karim" },
        bride: { name: "Inaya", parents: "Mr. Saif & Mrs. Lubna Siddiqui" },
        brideFirst: false,
      },
      inviteLine: "request the honour of your presence as they begin their life together",
      closingLine: "With duas, the Karim & Siddiqui families",
      wedding: { title: "Nikah", date: day(W), time: "16:00", tz: "+06:00", venue: "Senate Bhaban Hall", address: "Nilkhet Road, Dhaka 1000", mapsUrl: "" },
      events: [
        { name: "Mehendi", date: day(W - 2), time: "19:00", place: "Siddiqui Residence, Uttara", dress: "Green & pink", color: "#3d6b45", color2: "#e48a98", icon: "mehendi" },
        { name: "Nikah", date: day(W), time: "16:00", place: "Senate Bhaban Hall", dress: "Maroon & ivory", color: "#5e0f1a", color2: "#efe6d2", icon: "nikah" },
      ],
      reception: { enabled: true, date: day(W + 1), time: "20:00", place: "Ruposhi Bangla Ballroom", dress: "Formal", note: "Walima" },
      photos: photos(["The first hello", "Old Dhaka walks", "Monsoon tea", "The proposal", "Together"]),
      coverIndex: 0,
      music: { type: "none" },
    },
    "banafsha": {
      template: "banafsha",
      lang: "en",
      emblem: "bismillah",
      couple: {
        groom: { name: "Arham", parents: "Mr. Nasir & Mrs. Selina Hossain" },
        bride: { name: "Aleena", parents: "Mr. Reza & Mrs. Tahmina Islam" },
        brideFirst: false,
      },
      inviteLine: "joyfully invite you to celebrate their Nikah",
      closingLine: "With love, the Hossain & Islam families",
      wedding: { title: "Nikah", date: day(W), time: "16:00", tz: "+06:00", venue: "Lilac Courtyard, Gulshan Club", address: "Road 50, Gulshan 2, Dhaka 1212", mapsUrl: "" },
      events: [
        { name: "Mehendi", date: day(W - 2), time: "18:00", place: "Islam Residence, Baridhara", dress: "Lilac & mint", color: "#6e5a86", color2: "#cfe5d6", icon: "mehendi" },
        { name: "Nikah", date: day(W), time: "16:00", place: "Lilac Courtyard, Gulshan Club", dress: "Pastels", color: "#8a6bb5", color2: "#f4eefb", icon: "nikah" },
      ],
      reception: { enabled: true, date: day(W + 1), time: "19:30", place: "Garden Terrace, Gulshan Club", dress: "Soft pastels", note: "Walima" },
      photos: photos(["Spring in Sylhet", "Wisteria walk", "Our little café", "The question", "Always"]),
      coverIndex: 2,
      music: { type: "none" },
    },
    "darwaza": {
      template: "darwaza",
      lang: "en",
      emblem: "bismillah",
      couple: {
        groom: { name: "Faiz", parents: "Mr. Jamil & Mrs. Shaheen Chowdhury" },
        bride: { name: "Nooria", parents: "Mr. Anwar & Mrs. Dilruba Rahman" },
        brideFirst: false,
      },
      inviteLine: "cordially invite you to the Nikah of their beloved children",
      closingLine: "With duas, the Chowdhury & Rahman families",
      wedding: { title: "Nikah", date: day(W), time: "16:00", tz: "+06:00", venue: "The Grand Ivory Hall", address: "Tejgaon Link Road, Dhaka 1208", mapsUrl: "" },
      events: [
        { name: "Mehendi", date: day(W - 2), time: "19:00", place: "Rahman Residence, Mirpur DOHS", dress: "Emerald & gold", color: "#2f5d4a", color2: "#c9a34e", icon: "mehendi" },
        { name: "Nikah", date: day(W), time: "16:00", place: "The Grand Ivory Hall", dress: "Ivory & burgundy", color: "#6b1a2b", color2: "#f1e8d8", icon: "nikah" },
      ],
      reception: { enabled: true, date: day(W + 1), time: "20:00", place: "Crystal Ballroom, Le Méridien Dhaka", dress: "Black tie", note: "Walima" },
      photos: photos(["First glance", "Coffee and rain", "Eid lights", "Say yes", "Our door to forever"]),
      coverIndex: 3,
      music: { type: "none" },
    },
  };

  // ---------------------------------------------------------------- video-style designs (mehndi-art.js)
  const S = window.IC_SAMPLE;
  const wed = (o) => Object.assign({ lang: "en", emblem: "bismillah", music: { type: "none" }, coverIndex: 0 }, o);
  const mehndiEvents = (place) => [
    { name: "Dholki", date: day(W - 5), time: "20:00", place, dress: "Pastels", color: "#c86a8a", color2: "#f3d6c8", icon: "sangeet" },
    { name: "Mehndi", date: day(W - 2), time: "19:00", place, dress: "Green & yellow", color: "#4f7a3a", color2: "#f2c14e", icon: "mehendi" },
    { name: "Nikah", date: day(W), time: "16:00", place: "Gulshan Central Mosque", dress: "Ivory & gold", color: "#0f4c3a", color2: "#d8c58a", icon: "nikah" },
  ];
  S["shaam-e-mehndi"] = wed({
    template: "shaam-e-mehndi", emblem: "none",
    couple: { groom: { name: "Rafan", parents: "Mr. Iqbal & Mrs. Sultana Mahmud" }, bride: { name: "Farzana", parents: "Mr. Habib & Mrs. Rehana Akter" }, brideFirst: true },
    inviteLine: "Join us for Farzana's Mehndi and Dholki night",
    closingLine: "Ladies only · With love, the Akter family",
    wedding: { title: "Mehndi", date: day(W - 2), time: "19:30", tz: "+06:00", venue: "Celebrations Banquet Hall", address: "Road 27, Dhanmondi, Dhaka 1209", mapsUrl: "" },
    events: mehndiEvents("Akter Residence, Dhanmondi"),
    reception: { enabled: true, date: day(W + 1), time: "20:00", place: "Ballroom, Radisson Blu Dhaka", dress: "Formal", note: "Walima" },
    photos: photos(["Sisters", "Henna evening", "Our girls", "Laughter", "The bride-to-be"]),
  });
  S["gendaphool"] = wed({
    template: "gendaphool", emblem: "none",
    couple: { groom: { name: "Haris", parents: "Mr. Naveed & Mrs. Sadia Qureshi" }, bride: { name: "Areeba", parents: "Mr. Tariq & Mrs. Huma Khan" }, brideFirst: false },
    inviteLine: "The families of Haris & Areeba invite you to their Mehndi",
    closingLine: "With love, the Qureshi & Khan families",
    wedding: { title: "Mehndi Ceremony", date: day(W - 2), time: "19:00", tz: "+06:00", venue: "Empire Marquee", address: "Airport Road, Uttara, Dhaka", mapsUrl: "" },
    events: mehndiEvents("Khan Residence, Uttara"),
    reception: { enabled: true, date: day(W + 1), time: "20:00", place: "Empire Marquee, Uttara", dress: "Formal", note: "Walima" },
    photos: photos(["Garden days", "Marigold season", "Two hearts", "The proposal", "Forever"]),
  });
  S["jhoola"] = wed({
    template: "jhoola", emblem: "none",
    couple: { groom: { name: "Omar", parents: "Mr. Zahid & Mrs. Nighat Farooq" }, bride: { name: "Ayra", parents: "Mr. Asif & Mrs. Rubina Malik" }, brideFirst: false },
    inviteLine: "request your presence at the Dholki of their beloved children",
    closingLine: "Awaiting to welcome you · the Farooq & Malik families",
    wedding: { title: "Dholki Night", date: day(W - 6), time: "20:00", tz: "+06:00", venue: "Malik Residence", address: "House 9, Road 4, Banani, Dhaka", mapsUrl: "" },
    events: mehndiEvents("Malik Residence, Banani"),
    reception: { enabled: false },
    photos: photos(["Swing days", "Tea at dusk", "Us", "The ring", "Always"]),
  });
  S["qubool"] = wed({
    template: "qubool",
    couple: { groom: { name: "Ahsan Kabir", parents: "Mr. & Mrs. Mahmud Kabir" }, bride: { name: "Munira Jahan", parents: "Mr. & Mrs. Jahangir Alam" }, brideFirst: false },
    inviteLine: "cordially invite you to attend the Nikah ceremony of their beloved children",
    closingLine: "With duas, the Kabir & Alam families",
    wedding: { title: "Nikah", date: day(W), time: "19:00", tz: "+06:00", venue: "Al-Noor Marquee", address: "Kemal Ataturk Avenue, Banani, Dhaka", mapsUrl: "" },
    events: [
      { name: "Mehndi", date: day(W - 2), time: "19:00", place: "Alam Residence, Mohammadpur", dress: "Green & gold", color: "#4f7a3a", color2: "#f2c14e", icon: "mehendi" },
      { name: "Nikah", date: day(W), time: "19:00", place: "Al-Noor Marquee", dress: "Ivory & beige", color: "#7a5f3e", color2: "#efe3cc", icon: "nikah" },
    ],
    reception: { enabled: true, date: day(W + 1), time: "20:00", place: "Al-Noor Marquee", dress: "Formal", note: "Walima" },
    photos: photos(["First meeting", "Rainy tea", "Old town", "The proposal", "Qubool"]),
  });
  S["lifafa"] = wed({
    template: "lifafa",
    couple: { groom: { name: "Salman", parents: "Mr. & Mrs. Anwar Hossain" }, bride: { name: "Hania", parents: "Mr. & Mrs. Nasir Uddin" }, brideFirst: false },
    inviteLine: "Mr. & Mrs. Anwar Hossain request the pleasure of your company at the Nikah of their son",
    closingLine: "With love, the Hossain & Uddin families",
    wedding: { title: "Nikah", date: day(W), time: "17:00", tz: "+06:00", venue: "Holiday Inn Dhaka City Centre", address: "Tejgaon, Dhaka 1208", mapsUrl: "" },
    events: [
      { name: "Mehndi", date: day(W - 2), time: "19:00", place: "Uddin Residence, Gulshan", dress: "Green & pink", color: "#4f7a3a", color2: "#e48a98", icon: "mehendi" },
      { name: "Nikah", date: day(W), time: "17:00", place: "Holiday Inn Dhaka City Centre", dress: "Red & gold", color: "#8e1d2c", color2: "#d4a62a", icon: "nikah" },
    ],
    reception: { enabled: true, date: day(W + 1), time: "20:00", place: "The Westin Dhaka", dress: "Formal", note: "Reception" },
    photos: photos(["The first letter", "Autumn walk", "City nights", "Say yes", "Red and gold"]),
  });
  S["gulabi"] = wed({
    template: "gulabi",
    couple: { groom: { name: "Ahsan", parents: "Mr. & Mrs. Ali Siddiqui" }, bride: { name: "Maira", parents: "Mr. & Mrs. Zahid Rafiq" }, brideFirst: true },
    inviteLine: "request your presence at the Nikah ceremony of their beloved daughter",
    closingLine: "Your presence would make our day more special",
    wedding: { title: "Nikah", date: day(W), time: "17:00", tz: "+06:00", venue: "The Blossom Hall", address: "Gulshan Avenue, Dhaka 1212", mapsUrl: "" },
    events: [
      { name: "Mehndi", date: day(W - 2), time: "19:00", place: "Rafiq Residence, Baridhara", dress: "Blush & sage", color: "#c86a8a", color2: "#cfe0c4", icon: "mehendi" },
      { name: "Nikah", date: day(W), time: "17:00", place: "The Blossom Hall", dress: "Blush & ivory", color: "#b06a7a", color2: "#f7e8e6", icon: "nikah" },
    ],
    reception: { enabled: true, date: day(W + 1), time: "20:00", place: "The Blossom Hall", dress: "Pastels", note: "Walima" },
    photos: photos(["Blush mornings", "Petals", "Our café", "The question", "Qubool hai"]),
  });
  S["dholak"] = wed({
    template: "dholak", emblem: "none",
    couple: { groom: { name: "Zeeshan", parents: "Mr. & Mrs. Imran Shah" }, bride: { name: "Armeen", parents: "Mr. & Mrs. Kashif Ali" }, brideFirst: true },
    inviteLine: "Come sing, dance and celebrate with us",
    closingLine: "With love, the Ali & Shah families",
    wedding: { title: "Mehndi Ceremony", date: day(W - 2), time: "19:00", tz: "+06:00", venue: "At their residence", address: "House 21, Road 7, Bashundhara R/A, Dhaka", mapsUrl: "" },
    events: mehndiEvents("Ali Residence, Bashundhara"),
    reception: { enabled: false },
    photos: photos(["Dholak nights", "Yellow & pink", "Best friends", "The ring", "Mehndi hands"]),
  });
  S["mayoon"] = wed({
    template: "mayoon", emblem: "none",
    couple: { groom: { name: "Rehan", parents: "Mr. & Mrs. Javed Iqbal" }, bride: { name: "Alisha", parents: "Mr. & Mrs. Majid Hussain" }, brideFirst: true },
    inviteLine: "Join us for a golden evening of haldi, songs and blessings",
    closingLine: "With love, the Hussain family",
    wedding: { title: "Mayoon", date: day(W - 4), time: "18:30", tz: "+06:00", venue: "Majid Uncle's House", address: "Lake Road, Gulshan 1, Dhaka", mapsUrl: "" },
    events: mehndiEvents("Hussain Residence, Gulshan"),
    reception: { enabled: false },
    photos: photos(["Golden hour", "Haldi hands", "Sisters", "The bride", "Sunshine"]),
  });
  S["dulha"] = wed({
    template: "dulha", emblem: "none",
    couple: { groom: { name: "Yahya", parents: "Mr. & Mrs. Ahsan Chowdhury" }, bride: { name: "Noor", parents: "Mr. & Mrs. Faruk Ahmed" }, brideFirst: false },
    inviteLine: "Please join us to celebrate the",
    closingLine: "With love, the Chowdhury family",
    wedding: { title: "Mehndi", date: day(W - 2), time: "19:00", tz: "+06:00", venue: "At their residence", address: "Road 12, Sector 4, Uttara, Dhaka", mapsUrl: "" },
    events: mehndiEvents("Chowdhury Residence, Uttara"),
    reception: { enabled: true, date: day(W + 1), time: "20:00", place: "Ruposhi Bangla Ballroom", dress: "Formal", note: "Walima" },
    photos: photos(["Brothers", "Dhol beats", "Yellow day", "The groom", "Celebrate"]),
  });

  // Every demo shows the RSVP form, so visitors see the whole invitation. In a demo the
  // form answers locally and never posts (core.js treats a missing slug as a demo).
  for (const k of Object.keys(S)) {
    S[k].rsvp = Object.assign({ enabled: true, deadline: day(W - 14), maxGuests: 6, askEvents: (S[k].events || []).length > 1 }, S[k].rsvp);
  }
})();
