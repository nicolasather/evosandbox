import type { Metadata } from 'next';
import { StaticPage, DocLink } from '@/components/StaticPage';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What Evolution Sandbox stores, where it stores it, and what it never collects.',
  alternates: { canonical: '/privacy' },
};

/** set only where the site runs with it (app/layout.tsx) */
const GOOGLE = !!process.env.NEXT_PUBLIC_GA_ID;

export default function PrivacyPage() {
  return (
    <StaticPage
      eyebrow="Privacy"
      title="What this stores"
      lead="Short, because there is very little to describe."
    >
      <section>
        <h2>What is stored</h2>
        <p>
          Your progress (which discoveries you have made, the order you made them in, and how
          many combinations failed) is written to <code>localStorage</code> in
          your own browser, under the key <code>evo.sandbox.v1</code>. A game that begins later has a place of its own beside it. A very large game is kept in the
          browser&rsquo;s own database (IndexedDB) instead, on the same device.
        </p>
        <p>
          That data stays on the device you are using. It is not sent to a server, it does not
          follow you to another browser or another machine, and nobody else can read it. Clearing
          your site data, or using a private window, removes it. <b>Start over</b>, under Settings in
          the top bar, deletes the game you are in after you confirm. <b>Your game</b> writes everything into a file on your
          own computer when you ask for it, and reads such a file back. The file goes nowhere else.
        </p>
      </section>

      <section>
        <h2>What is counted</h2>
        <p>
          To see which pages work and where people stop playing, visits are counted without cookies by Vercel Web
          Analytics and Speed Insights, the service this site runs on. It counts pages, the kind of browser, the country
          and how fast a page was. When you make your 1st, 10th, 32nd, 100th and 1,000th find, one more visit is counted
          under an address like <code>/reached/10</code>. What you found, and anything about you, is not part of it. A
          browser that asks not to be tracked is left out of that count.
        </p>
        {GOOGLE && (
          <p>This build also loads Google Analytics, which sets cookies of its own to tell one visit from another.</p>
        )}
      </section>

      <section>
        <h2>What is not collected</h2>
        <ul>
          <li>No account, sign-in, or email address.</li>
          <li>No tracking pixels or advertising identifiers.</li>
          {!GOOGLE && <li>No cookies.</li>}
          <li>No name, address or anything else that says who you are.</li>
          <li>Nothing about what you find or make.</li>
        </ul>
      </section>

      <section>
        <h2>What is loaded from elsewhere</h2>
        <p>
          One thing: pictures of extinct animals, early humans, cities and wild places in the Earth tab. They are loaded from
          Wikimedia Commons when the panel beside the globe opens or when you go to a place, so Wikimedia sees
          your IP address, as any site does that you open. No cookie and no address of a page is sent along. Everything else
          comes from here. The three typefaces are downloaded once, when the site
          is built, and served from here like every other file, so your browser never contacts a
          font service. The discovery database ships with the page.
        </p>
        <p>
          Source links in the exhibit panel point to external institutions. Opening one takes you
          to that organisation&rsquo;s site, under their privacy policy, not this one.
        </p>
      </section>

      <p className="pt-[34px]"><DocLink href="/">← Back to the sandbox</DocLink></p>
    </StaticPage>
  );
}
