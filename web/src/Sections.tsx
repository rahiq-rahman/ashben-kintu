import type { Pack } from "./catalog";
import { money, MSG, S, whatsappUrl } from "./config";
import { BrandMark, MessengerLink } from "./ui";

// Static sections of the showcase page: the guest list, paper vs digital, steps, questions, closing.

export function Guests() {
  return (
    <section className="guests" id="guests" aria-labelledby="guests-title">
      <div className="guests-intro">
        <p className="eyebrow">Who it's for</p>
        <h2 id="guests-title">Made for everyone on your list</h2>
        <p>A printed card reaches the people you can visit. A link reaches everyone. Here's what it does for each of them.</p>
      </div>
      <ol className="guest-list">
        <li>
          <div className="guest-who">
            <h3>Nanu and Dada</h3>
            <p lang="bn">নানু-দাদু</p>
          </div>
          <p>Headings in Bangla if you like, and nothing to download: it opens straight from WhatsApp. One tap shows the venue to whoever is driving them.</p>
        </li>
        <li>
          <div className="guest-who">
            <h3>The cousins in London, Dubai and Toronto</h3>
            <p lang="bn">বিদেশে থাকা কাজিনরা</p>
          </div>
          <p>The countdown and the calendar reminder show the right time where they live. They see your photos and every event, even if they can only join the Nikah on a video call.</p>
        </li>
        <li>
          <div className="guest-who">
            <h3>Your friends</h3>
            <p lang="bn">বন্ধুরা</p>
          </div>
          <p>Each event gets its own card with the time, the place and what colour to wear for the Holud. The venue opens in Google Maps, and the date goes into their calendar in one tap.</p>
        </li>
        <li>
          <div className="guest-who">
            <h3>Your parents' colleagues and neighbours</h3>
            <p lang="bn">আব্বু-আম্মুর সহকর্মী ও প্রতিবেশী</p>
          </div>
          <p>When the link is shared, WhatsApp and Facebook show your names, the date and your photo, so it arrives looking as considered as a card in an envelope.</p>
        </li>
        <li>
          <div className="guest-who">
            <h3>The two of you, two days before the Walima</h3>
            <p lang="bn">আপনারা দুজন</p>
          </div>
          <p>The venue moves, or the time changes. Tell us, and we update the same link. Everyone who opens it sees the new details: no reprints, no second round of phone calls.</p>
        </li>
      </ol>
    </section>
  );
}

export function Versus() {
  return (
    <section className="versus" id="paper-vs-digital" aria-labelledby="versus-title">
      <div className="section-head">
        <p className="eyebrow">Paper vs digital</p>
        <h2 id="versus-title">A printed card, or a link?</h2>
        <p>Both have their place. Here's how they compare for an occasion with family in town and abroad.</p>
      </div>
      <div className="versus-wrap">
        <table className="versus-table">
          <thead>
            <tr>
              <th scope="col">
                <span className="sr">Question</span>
              </th>
              <th scope="col">Printed card</th>
              <th scope="col" className="vs-digital">Digital invitation</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Getting it to everyone</th>
              <td>Hand-delivered across town, one house at a time</td>
              <td className="vs-digital">One WhatsApp message to the family groups, sent in a minute</td>
            </tr>
            <tr>
              <th scope="row">Relatives abroad</th>
              <td>A courier, or a photo of the card</td>
              <td className="vs-digital">Opens on their phone in London or Doha, with the countdown in their own time</td>
            </tr>
            <tr>
              <th scope="row">Several events</th>
              <td>Extra inserts, or a card for each event</td>
              <td className="vs-digital">Holud, Nikah and Walima together, each with its own time and place</td>
            </tr>
            <tr className="vs-lang">
              <th scope="row">Language</th>
              <td>One language, fixed once it's printed</td>
              <td className="vs-digital">
                <span lang="bn">বাংলা</span> or English headings, and names in any script, including Arabic
              </td>
            </tr>
            <tr>
              <th scope="row">Finding the venue</th>
              <td>An address written on the card</td>
              <td className="vs-digital">The venue opens in Google Maps in one tap</td>
            </tr>
            <tr>
              <th scope="row">Remembering the date</th>
              <td>On the fridge, if it isn't misplaced</td>
              <td className="vs-digital">Added to their calendar in one tap</td>
            </tr>
            <tr>
              <th scope="row">A date or venue changes</th>
              <td>Reprint, or phone everyone again</td>
              <td className="vs-digital">We update the same link; everyone sees the new details</td>
            </tr>
            <tr>
              <th scope="row">Photos and music</th>
              <td>Every photo adds to the printing cost</td>
              <td className="vs-digital">Your photos included, music if you want it</td>
            </tr>
            <tr>
              <th scope="row">Cost</th>
              <td>Grows with every card you print</td>
              <td className="vs-digital">One price, however many people you send it to</td>
            </tr>
            <tr>
              <th scope="row">Something to hold</th>
              <td>Yes, a keepsake in the hand</td>
              <td className="vs-digital vs-no">No, which is why many families print a few as well</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="printed">
        <h3 id="printed-title">Still want printed cards?</h3>
        <p>
          Many families do both. A few printed cards for the elders who expect one in their hands, and this link for everyone else: the relatives abroad, the friends, the office. It also saves the afternoons spent delivering cards across town.
        </p>
      </div>
    </section>
  );
}

export function How() {
  return (
    <section className="how" id="how" aria-labelledby="how-title">
      <div className="rule-head">
        <p className="eyebrow">Five steps</p>
      </div>
      <h2 id="how-title">How it works</h2>
      <ol className="steps">
        <li>
          <h3>Choose a design</h3>
          <p>
            Try the demos above and note the code of the one you like, such as <code>EN-03</code>.
          </p>
        </li>
        <li>
          <h3>Message us the code</h3>
          <p>
            Tap <em>Choose</em> and Messenger opens with the code already written. A bKash advance books your date.
          </p>
        </li>
        <li>
          <h3>Send your details</h3>
          <p>Names, each event with its date and venue, a few photos, and music only if you want it. We send a short list so nothing is missed.</p>
        </li>
        <li>
          <h3>Check your preview</h3>
          <p>
            A private link arrives <span>{S.deliveryTime || "within 24 hours"}</span>. Read every line, show your parents, ask for changes.
          </p>
        </li>
        <li>
          <h3>Share it</h3>
          <p>When it's right, you get your own link with your names in it. Send it to the family groups, one by one, or both.</p>
        </li>
      </ol>
    </section>
  );
}

export function Faq({ packages }: { packages: Pack[] }) {
  // Advance amounts come from the live packages once they have loaded; the text here is the fallback.
  const advance = (id: string, fallback: string) => {
    const p = packages.find((x) => x.id === id);
    return p && typeof p.advance === "number" ? money(p.advance) : fallback;
  };
  return (
    <section className="faq" id="faq" aria-labelledby="faq-title">
      <div className="rule-head">
        <p className="eyebrow">Questions</p>
      </div>
      <h2 id="faq-title">Questions families ask</h2>
      <details>
        <summary>Will our elders be able to open it?</summary>
        <p>Yes. It opens like any website, straight from WhatsApp, Messenger or SMS, on Android phones and iPhones. There's nothing to install and no account to make.</p>
      </details>
      <details>
        <summary>Can it be in Bangla?</summary>
        <p>Yes. The headings and buttons can be in Bangla or English, and names, venues and events can be written in any script, including Arabic.</p>
      </details>
      <details>
        <summary>Can it begin with Bismillah, or include a dua?</summary>
        <p>Yes. Any design can open with Bismillah in Arabic calligraphy, and you write the invitation line and the family's closing words yourselves.</p>
      </details>
      <details>
        <summary>Do we have to include music?</summary>
        <p>No. Music is optional and many families leave it off. If you'd like a nasheed or a song, send an MP3 or a YouTube link; it plays only after a guest taps to open the invitation.</p>
      </details>
      <details>
        <summary>Who can see our photos?</summary>
        <p>Only people who have the link. Invitation pages are hidden from Google and other search engines. You can also leave photos out entirely.</p>
      </details>
      <details>
        <summary>Can we see it before anyone else does?</summary>
        <p>Yes. We send you a private preview first. Nothing is shared until you're happy with every detail.</p>
      </details>
      <details>
        <summary>What if a date or venue changes after we've shared it?</summary>
        <p>Message us the change and we update the same link. Anyone who opens it again sees the new details.</p>
      </details>
      <details>
        <summary>How do we pay?</summary>
        <p>
          Book with an advance by bKash: <span>{advance("wedding", "৳500")}</span> for a wedding invitation, <span>{advance("custom", "৳300")}</span> for a custom design. The advance confirms your booking, and we send the payment details on Messenger.
        </p>
      </details>
      <details>
        <summary>How long does the link stay online?</summary>
        <p>
          Six months from the day you first share it. That covers every event from the Holud to the Walima, and leaves time for guests to look back at the photos afterwards. If you'd like it to stay open longer, ask us.
        </p>
      </details>
    </section>
  );
}

export function Closing() {
  const wa = whatsappUrl(MSG.ask);
  return (
    <section className="closing-cta">
      <p className="eyebrow" style={{ color: "var(--gold)" }}>
        Begin
      </p>
      <h2>
        Let's make your <em>invitation</em>
      </h2>
      <p>Send us the design code and the date of your occasion. We'll reply on Messenger with the few things we need from you.</p>
      <div className="hero-actions">
        <MessengerLink className="btn btn-light" text={MSG.ask}>
          Message us on Facebook
        </MessengerLink>
        {wa ? (
          <a className="btn btn-line-light" href={wa} target="_blank" rel="noopener">
            WhatsApp
          </a>
        ) : null}
      </div>
    </section>
  );
}

export function Footer({ brand }: { brand: string }) {
  return (
    <footer className="foot">
      {/* The logo as live text: the Bangla name is set in Li Mayukh, like every Bangla word on the site. */}
      <div className="foot-logo" role="img" aria-label={`${brand} · আসবেন কিন্তু · Digital Invitations`}>
        <BrandMark className="foot-mark" />
        <span className="foot-bn" lang="bn" aria-hidden="true">আসবেন কিন্তু</span>
        <span className="foot-en" aria-hidden="true">{brand}</span>
        <span className="foot-rule" aria-hidden="true">
          <i />
        </span>
        <span className="foot-sub" aria-hidden="true">
          Digital Invitations · <span lang="bn">ডিজিটাল নিমন্ত্রণ</span>
        </span>
      </div>
      <p>Interactive invitations for every occasion, made in Dhaka.</p>
      <nav className="foot-links" aria-label="Contact and social">
        <a href="mailto:ashbenkintu@gmail.com">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>ashbenkintu@gmail.com</span>
        </a>
        <a href="https://www.instagram.com/ashben_kintu/" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="17.3" cy="6.7" r="1.2" fill="currentColor" />
          </svg>
          <span>Instagram</span>
        </a>
        <a href="https://www.facebook.com/AshbenKintu03" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M14 8.5V6.8c0-.8.5-1.3 1.3-1.3H17V2.6h-2.4C11.9 2.6 10.7 4.3 10.7 6.6v1.9H8.3v3H10.7v9.9H14v-9.9h2.6l.4-3z" fill="currentColor" />
          </svg>
          <span>Facebook</span>
        </a>
      </nav>
    </footer>
  );
}
