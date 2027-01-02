import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TryGate } from '@/components/story/TryGate';

export const metadata: Metadata = { title: 'Trying things out', robots: { index: false, follow: false } };

/** Drafts for the owner to play. The live site has no such page. */
export default function TryPage() {
  if (process.env.NEXT_PUBLIC_DEPLOY_ENV === 'production') notFound();
  return <TryGate />;
}
