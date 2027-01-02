import type { Metadata } from 'next';
import { StaticPage, DocLink } from '@/components/StaticPage';
import { DAILY_ON } from '@/lib/online/flag';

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
        <p>
          {DAILY_ON ? 'The Online tab, its leaderboard and its item of the day are' : 'The Online tab and the leaderboard are'} the exceptions to &ldquo;not sent to a server&rdquo;. What {DAILY_ON ? 'they send' : 'it sends'} is described below.
        </p>
      </section>

      <section>
        <h2>The Online tab</h2>
        <p>
          Online is a race against other people. It is on trial, and you do not need it to play. Nothing is sent to the
          race server until you look for a race, open a room or join one.
        </p>
        <p><b>What is sent</b></p>
        <ul>
          <li>Your online wins, draws, losses and points, and the Kardashev number of your own game.</li>
          <li>What you choose for a race (how long, two players or more, a room code) and which version of the game you have.</li>
          <li>While you wait and race, about once a second (less often in a large group): that you are still there, how many crafts you have made and how many are left.</li>
          <li>The crafts you made, when you claim the item or the time is up, so that they can be checked.</li>
          <li>Your requests for a hint or another item, the faces you press, and how quick your hand was in the warm-up.</li>
        </ul>
        <p>
          <b>Who sees it.</b> The other people in the same race receive your wins, draws, losses, points and Kardashev
          number, how far you have got, your faces and how you finished. There are no names and no chat. Anyone who has the
          code of a room can join it while it is waiting. The person who runs this site can read what the servers keep.
        </p>
        <p>
          <b>What the server keeps.</b> A record of each race: the item, the room code, a random key for each seat, the
          numbers and choices above, who won and the times. The crafts you made are checked and not kept. Warm-up speeds
          are also added to one total count for all players, with nothing about who they were; that count stays.
        </p>
        <p>
          <b>For how long.</b> A race record is not removed by a timer. Once it is more than two hours old, it is deleted
          when somebody next opens a new race of the same kind (two players, or a group). If nobody does, it stays longer.
        </p>
        <p>
          <b>Where it goes.</b> It passes through Vercel, which hosts this site, to Supabase, whose database and race
          server for this game are in Mumbai, India. As with any website, these companies receive your IP address and the
          kind of browser you use. Supabase writes both into its server logs and keeps them for a limited time. The game
          does not put them in the race record.
        </p>
        <p>
          <b>What stays in your browser.</b> Your online record (wins, draws, losses, points and the items you won), your
          best warm-up, your last choices and, while the tab is open, your seat in the race. <b>Start over</b> does not
          remove your online record. Clearing this site&rsquo;s data does.
        </p>
      </section>

      <section>
        <h2>The leaderboard</h2>
        <p>
          The Online tab has a leaderboard, and the Archive can tell you what share of players hold more finds than you.
          Neither sends anything until you press &ldquo;Join the leaderboard&rdquo; or &ldquo;See how you compare&rdquo;.
          From then on your browser keeps a random id and sends it, with your number of finds and your online points, each
          time you open one of those two places. There is no name: other players see four letters made from the id, your
          points and your finds. The server keeps one row for you: the id, the two numbers and when you last looked. It stays
          until you press &ldquo;Leave the leaderboard&rdquo;, which deletes it. If you clear this site&rsquo;s data first,
          the id is lost and the row stays. It is stored with Supabase in Mumbai, India, like the race records, and the
          person who runs this site can read it. The numbers are not checked.
        </p>
      </section>

      {DAILY_ON && (
        <section>
          <h2>The item of the day</h2>
          <p>
            Once a day the Online tab offers one item, the same for everybody. Nothing is sent until you press
            &ldquo;Play&rdquo; on it. Your browser then makes a random id, keeps it, and sends it so that the clock can
            start. When you finish or give up, it sends the crafts you made, so that they can be checked, and the picture
            you picked among your achievements, if you picked one. The crafts are not kept.
          </p>
          <p>
            For each day you play, the server keeps one row: the id, the day, when you began, how long you took, how many
            crafts you made, your score and that picture. There is no name. Other players see four letters made from the
            id, the picture, the score, the time and the number of crafts. Only your first try of a day is kept.
          </p>
          <p>
            A row is deleted once it is more than 30 days old, when somebody next plays. &ldquo;Remove my daily
            results&rdquo; deletes all of yours at once. If you clear this site&rsquo;s data first, the id is lost and the
            rows stay until they are 30 days old. They are stored with Supabase in Mumbai, India, like the race records,
            and the person who runs this site can read them.
          </p>
        </section>
      )}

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
          <li>We never ask for your name, address or anything else that says who you are.</li>
          <li>Nothing about what you find or make in your own game, apart from what the Online tab{DAILY_ON ? ', the leaderboard and the item of the day' : ' and the leaderboard'} send (above).</li>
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
