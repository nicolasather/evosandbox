import type { Metadata } from 'next';
import { StaticPage, DocLink } from '@/components/StaticPage';

export const metadata: Metadata = {
  title: 'What is fact and what is play',
  description: 'Evolution Sandbox is a game. What in it rests on sources, what is a prediction, what is a joke, and what is made up.',
  alternates: { canonical: '/notice' },
};

export default function NoticePage() {
  return (
    <StaticPage
      eyebrow="Notice"
      title="What is fact and what is play"
      lead="Evolution Sandbox is a game. It is not a news service, a textbook or advice. This page says once, for the whole game, what is real in it and what is not."
    >
      <section>
        <h2>Everything after today is a prediction</h2>
        <p>
          Every item, date, figure, headline, picture, sign beside the road and state of the world that lies after 2025 is a prediction or is
          made up for this game. Some of it follows published work, such as the population forecasts of the United Nations or studies of the
          Kardashev scale. Most of it is imagination. None of it is a claim that something will happen, and none of it is about any real
          person, company or state of the future.
        </p>
      </section>
      <section>
        <h2>World News is part of the game</h2>
        <ul>
          <li><b>Real events</b> of the past are told in our own words, after sources. Dates of early times are estimates, and some are debated.</li>
          <li><b>Small stories of everyday life</b>, such as a child who eats too many figs, are made up. They show how life may have been. No find tells of that very day.</li>
          <li><b>Jokes</b> run between the headlines, in every age. They are jokes, also when something real is behind them.</li>
          <li><b>Breaking news</b> is either a great event of the Earth that is known, or a small one about animals, weather or people, made up for the time in between.</li>
          <li><b>News of the future</b> is made up.</li>
        </ul>
        <p>None of it is current news. Please do not share a headline from this game as if it were.</p>
      </section>
      <section>
        <h2>Figures and pictures</h2>
        <p>
          Figures are rounded. For early times they are estimates, and studies differ. Drawings of places, animals, planets and other ages
          show what they may have looked like. Beyond what has been measured, such as the inside of particles, what lies outside the
          universe that can be seen, or the homes that people may build in space, they show ideas, not observations.
        </p>
        <p>
          The insides of animals are fitted from real organs of one body and simplified, and so are the food chains: a living forest has
          thousands of kinds. The lights on the galaxy in &ldquo;Why is it so quiet?&rdquo; are ideas at play. Nobody has found anybody there.
        </p>
        <p>
          Kip, Vex and Orra, their homes, their families and whoever sat at the table before you are a story made up for this game. Europa, the
          rings of a turning city and the clouds of a gas world are real ideas; nobody is known to live there.
        </p>
        <p>How the sources were chosen, and whose work is in the models, is on <DocLink href="/method">the method page</DocLink>.</p>
      </section>
      <section>
        <h2>Not advice</h2>
        <p>
          Nothing here is medical, legal, financial or safety advice. Do not try to make things in real life because they can be made in the
          game: many of them are dangerous.
        </p>
      </section>
      <section>
        <h2>Mistakes</h2>
        <p>
          There will be some. The game is offered as it is, and we do not promise that everything in it is right or complete. Check anything
          that matters to you against a proper source. The conditions of use are on <DocLink href="/terms">the terms page</DocLink>.
        </p>
      </section>
    </StaticPage>
  );
}
