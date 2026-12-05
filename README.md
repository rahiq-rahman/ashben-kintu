# Wedding Invite Studio

Interactive Muslim wedding invitations (Nikah, Biye, Gaye Holud, Walima) as a product:

| Part | URL | What it does |
|---|---|---|
| **Showcase website** | `/` | Shows your designs with live demos. "Choose this design" opens Messenger with the design code already typed. |
| **Live demos** | `/templates/<design>/` | The real invitation filled with sample data. |
| **Admin builder** | `/admin/` | Password protected. Fill in a form, see a live preview, press **Save**: the invitation is live at once. |
| **Guest invitations** | `/i/<link-name>` | What you send to the couple, e.g. `/i/ayaan-weds-ayesha`. |

No database to set up and no build step: photos, songs and invitation data are stored in **Netlify Blobs**, and a few small **Netlify Functions** do the rest.

---

## 1. Set your details

Open **`public/site.config.js`** and change:

- `brand`: your business name
- `facebookPage`: your Facebook Page username (the part after `facebook.com/`)
- `whatsapp`: optional, e.g. `8801712345678`
- `deliveryTime`, `currency`

Prices live in **`public/templates/templates.json`**. Set `"price": 2500` for a design to show a price; leave it as `null` to show "Message us for price".

## 2. Put it online on Netlify

> ⚠️ **Don't use Netlify Drop (drag-and-drop) for this project.** Drop only hosts static files: it doesn't install the packages the admin and invite links need. Use one of the two options below. Both are free.

### Option A: GitHub + Netlify (recommended; every change you push goes live automatically)

1. Create a new **private** repository on GitHub and upload this folder's contents (the `.gitignore` already excludes secrets).
2. On **app.netlify.com**, choose **Add new project → Import an existing project → GitHub** and pick the repository. Netlify reads `netlify.toml`, so leave the build settings as they are.
3. Before the first deploy (or right after), go to **Project configuration → Environment variables** and add:

   | Key | Value |
   |---|---|
   | `ADMIN_PASSWORD` | A long password only you know |
   | `SESSION_SECRET` | Any long random text (32+ characters) |

4. Choose **Deploys → Trigger deploy → Deploy project** so the variables take effect.
5. Optional: **Domain management → Options → Edit project name**, e.g. `ashbenkintu` → `ashbenkintu.netlify.app`. A custom domain works too.

### Option B: Netlify CLI from your computer

```bash
npm install
npx netlify-cli login
npx netlify-cli init            # create/link a Netlify project
npx netlify-cli env:set ADMIN_PASSWORD "your-long-password"
npx netlify-cli env:set SESSION_SECRET "any-long-random-text-32-chars-plus"
npx netlify-cli deploy --prod
```

## 3. Daily workflow

1. A customer messages your Page with a design code (e.g. `RV-01`).
2. Collect their details: names, parents, events with dates, times and places, venue and Google Maps link, 4–8 photos and an optional song (MP3 or YouTube link).
3. Go to `your-site/admin/`, sign in, and choose **New invitation**. (Staff sign in with the username and password an admin gave them.)
4. Pick the design, its colours (the customer's choice, e.g. "Plum & Gold"), language (English or বাংলা) and emblem, then fill in the form. The phone on the right updates as you type. On a phone, tap **Preview**.
5. To send a private preview first, untick **Published** and save. Drafts only open for you while you're signed in.
6. Press **Save**. Photos are resized automatically, and a WhatsApp/Facebook link preview image is generated with the names and date.
7. Use **Copy link** or **Send on WhatsApp** to send it to the couple.

Edits are instant: change anything, press **Save**, and the same link shows the new version.

### RSVP (optional, per invitation)

RSVP is off by default. To use it, open the invitation's **RSVP** section and tick **Ask guests to reply**. Then save.

- Guests get a reply form just before the end of the invitation. They enter their name, choose "Yes, we'll be there" or "Sorry, we can't come", say how many people are coming, and can add a phone number and a message. If you tick **Let guests tick which events they'll come to**, they also choose which events (Holud, Nikah, Walima…).
- **Reply by** closes the form after that day. **Most people per reply** caps the head count of one reply.
- A guest can change their reply later from the same phone.
- Replies appear in the same section of the builder: people coming, replies that can't come, a head count per event, and each reply with its message. **Download CSV** gives you a spreadsheet for the venue or caterer. **Remove** deletes a spam or duplicate reply.
- **Replies link for the customer:** after you save with RSVP on, the RSVP section shows a private link (`/replies/#…`) with **Copy link** and **Send on WhatsApp**. Send it to the family, not to guests. It shows the same totals and replies, with search, a Coming / Can't come filter and a download for Excel, and refreshes itself every minute. It is read-only: the family can't remove or change replies. If the link reaches the wrong people, **Make a new link** and save; the old one stops working at once.
- Replies are kept separately from the invitation, so editing and saving the invitation never touches them. Deleting the invitation deletes its replies.
- Spam protection: only published, unexpired invitations with RSVP on take replies. A hidden trap field catches bots, and one connection can send at most 20 replies an hour to an invitation.
- The builder's preview shows the form, but replies sent there aren't saved.

## 4. Team, prices and revenue

Sign in at `/admin/` with username **admin** and your `ADMIN_PASSWORD`. That's the owner account.

- **Prices**: edit the four **packages** shown in the website's Prices section (Wedding ৳1,250 with ৳500 advance, Birthday ৳800, Anniversary ৳950, Custom on request; ৳300 advance each). Defaults live in `public/templates/packages.json`. Below them, set a price for each design (defaults in `templates.json`, all ৳1,250 = Wedding package). Every new invitation takes its design's price automatically, and it counts as revenue. Changing a price later doesn't touch invitations already made. The website shows these prices too (empty = "Message us for price").
- **Offers and discounts** (also on the Prices page): add an offer with a name, % or amount off, what it covers (everything, whole packages or chosen designs) and optional start/end dates. **Public** offers show on the website (crossed-out price, offer badge) and apply automatically to new invitations while they run; if two apply, the bigger saving wins. **Private** offers (e.g. friends & family) are only used when an admin picks one. On a single invitation, admins choose **No discount**, any offer, or **Custom discount** (% or amount, with a reason only the team sees). The invitation stores the price before discount and the discount as given, so editing or deleting an offer later never changes it. Revenue counts what the customer pays; the dashboard shows the total given in discounts.
- **Dashboard**: revenue, collected vs. payment due, average price, revenue by month (last 12 months), and breakdowns by design and by team member. Filter by this month, 3 months, this year or all time.
- **Invitations**: search and filter by who made it, status (live, draft, paid, due) and sort. Click **Due** or **Paid** on a row to change payment status. On an invitation, admins can change the price (discounts, extras) and tick **Paid in full**.
- **Team**: add accounts as **Staff** or **Admin**, reset passwords, change roles and delete accounts.

| | Admin | Staff |
|---|---|---|
| Create invitations | ✓ | ✓ |
| See and edit invitations | All | Only their own |
| Change a price, mark paid | ✓ | ✗ (price is set from the design) |
| Delete invitations | ✓ | ✗ |
| Dashboard, revenue, team, prices | ✓ | ✗ |

**Link lifetime:** a guest link stays open for **6 months from the first time the invitation is published** (drafts don't use up time). After that, guests see "This invitation has ended"; the invitation, its photos and its revenue are kept, and admins and the person who made it can still open it. Every invitation in the builder shows when its link ends. Filter by "Link ends within 30 days" or "Link ended", and see both on the dashboard. Only admins can extend a link, by 6 months or to a chosen date. The period is `LINK_MONTHS` in `netlify/lib/shared.mjs` (and the same constant in `public/admin/admin.js`).

These rules are enforced on the server, not just hidden in the page. Deleting an account signs that person out immediately; the invitations they made, and their revenue, stay. Accounts, prices and the invitation index are stored in Netlify Blobs (`meta` store) and are updated with conflict-safe writes, so several people can save at the same time.

**Occasions:** each design belongs to a package (`package` in `templates.json`), and that decides the form in the builder. Wedding designs ask for the bride and groom and their parents. Anniversary designs (Memory Box) ask for husband and wife. Birthday designs (Candle Wish) ask for one birthday person (name, age, a line under the name), an optional letter, and wishes from family typed one per line as `Name: message`. Event presets, link names (`ayaan-weds-ayesha`, `kamal-and-shirin-anniversary`, `ayra-turns-5`) and titles follow the occasion.

## 5. Project structure

```
netlify.toml                  Netlify settings, security headers
netlify/
  lib/shared.mjs              Auth, validation and storage helpers
  functions/
    auth.mjs                  /api/login, /api/logout, /api/me
    invites.mjs               /api/invites (list, get, save; delete is admin-only)
    users.mjs                 /api/users (team accounts, admins only)
    prices.mjs                /api/prices (prices, packages, offers, dummy "orders to date" starting numbers)
    upload.mjs                /api/upload (photos, songs in chunks, emblem, preview image)
    media.mjs                 /media/... serves uploads (supports iPhone audio)
    invite-page.mjs           /i/<link>: the guest invitation, with link-preview tags
public/
  index.html, site.config.js  Showcase website (+ assets/site.css, site.js)
  admin/                      Admin builder
  templates/
    templates.json            List of designs (name, code, price, colours…)
    _core/                    Shared invitation engine (core.js, core.css, sample.js)
                              nikah-art.js + nikah.css: artwork and text pages shared by the four Nikah designs
    royal-velvet/             Design RV-01
    holud-utsav/              Design HU-02
    emerald-nikah/            Design EN-03
    gulnar/ mehrab/           Designs GU-10 (rose gatefold) and MH-11 (velvet arch, chandelier)
    banafsha/ darwaza/        Designs BF-12 (lilac, palace sketch) and DZ-13 (ivory doors, candelabras)
    _demo/                    Sample photos used by the demos. Replace with real photos.
  assets/thumbs/              Screenshots used on the showcase page
  assets/brand/               Logo: logo-original.png (as supplied), logo.png/.webp, logo-light (for dark
                              backgrounds, used in the footer), mark.svg (arch mark; takes the text colour),
                              wordmark-bn.png (Bangla wordmark, used as a mask), favicon and app icons
  assets/og-default.jpg       Link preview image (1200×630) with the logo
```

## 6. Adding a new design

1. Copy a design folder, e.g. `public/templates/royal-velvet` → `public/templates/my-design`.
2. In the new `index.html`, replace `royal-velvet` with `my-design` and change the body class.
3. In `app.js`, change the id in `IC.boot({ id: "my-design", ... })` and redesign `intro()` and the sections. The shared engine (`_core/core.js`) gives you countdown, calendar, map, music, 3D carousel, petals, emblems, typing effect and translations.
4. Add sample data for the demo under the same id in `_core/sample.js`.
5. Add an entry to `templates.json`. Besides name, code and description, these fields drive the website's design gallery:
   - `package`: which package it belongs to (`wedding`, `birthday`, `anniversary`, `custom`). This sets the occasion tabs and the bKash advance shown.
   - `category`: one short style word (Elegant, Classic, Festive…). This is the Style filter.
   - `ceremonies`: e.g. `["Nikah", "Walima"]`. This is the Ceremony filter.
   - `featured`: `true` puts it first in the gallery; the first 3 featured designs are the ones you can switch between in the top phone.
   - `added`: date like `2026-11-27`. Designs from the last 45 days get a New badge and sort first under Newest.
   - `price`: default price (can be changed later on the admin Prices page).
   - `ordersStart`: the default dummy starting number for "orders to date". The website shows the starting number plus every real order under the design and its package, and the highest total gets the **Most popular** badge. Admins change the starting numbers on the dashboard's **Orders to date on the website** panel (saved on the server; **Reset to defaults** goes back to these values). The same panel shows the real orders, which can't be edited, and the total customers see.
   - `palettes`: the colour choices customers can switch between on the website. The first is the design's own colours. Each other one has a `shift`: `[{ "from": 348, "to": 288, "range": 40 }]` moves every colour whose hue is within 40° of 348° (wine) to 288° (plum). Gold, cream and photos stay as they are. Optional: `sat` (saturation multiplier), `light` (+/- lightness) and `maxLight` (leave colours lighter than this, e.g. cream paper, alone). `colors` are the swatches shown on the website. Try one with `/templates/<design>/?palette=<id>`.

   The gallery shows 24 designs at a time with search, filters and Show more, so the list can grow to hundreds. Filters with only one choice hide themselves.
   A Nikah-style design can also load `_core/nikah-art.js` and `_core/nikah.css` (see Gulnar, Mehrab, Banafsha, Darwaza) for the chandelier, candelabra, couples, roses, wisteria, wax seal, arches and the `NA.pages` text that appears one page at a time. Qur'an verses show only when the emblem isn't Ganesh.
6. Add two screenshots, `assets/thumbs/my-design-intro.webp/.jpg` and `-hero.webp/.jpg` (540×1169). For the hero screenshot, open `/templates/my-design/?open&nofx`.

Keep the comment placeholders `<!--OG-->` and `<!--INVITE_DATA-->` in every design's `index.html`: the server fills them in.

## 7. Good to know

- **Security**: the admin uses an HttpOnly session cookie with CSRF protection and blocks a visitor after repeated wrong passwords. Everything guests see is escaped. Uploads are type-checked. Links other than http/https are dropped.
- **Speed**: invitation pages are cached on Netlify's CDN and refreshed the moment you save. Photos and songs are cached long-term. Animations pause when off-screen.
- **Privacy**: invitation pages and `/admin` are marked `noindex`, so they won't show up on Google.
- **Limits**: 12 photos and 12 events per invitation. Songs up to 15 MB (a 128 kbps MP3 of about 4 minutes is roughly 4 MB).
- **Music on iPhone**: phones only allow sound after a tap, so the song starts when the guest opens the book, envelope or doors. That tap is part of the design.
- **Local development**: copy `.env.example` to `.env`, then run `npm install` and `npm run dev`. The site opens at http://localhost:8888.
