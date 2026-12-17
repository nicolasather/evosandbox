import type { Metadata } from 'next';
import { EarthPage } from '@/components/earth/EarthPage';

/* Earth view: a separate page that READS the player's save. It does not change the game. Kept out of search results until the
   owner has supplied the Earth pictures (docs/EARTH_FRAMEWORK.md). */
export const metadata: Metadata = {
  title: 'Earth',
  robots: { index: false, follow: false },
  alternates: { canonical: '/earth' },
};

export default function Page() {
  return <EarthPage />;
}
