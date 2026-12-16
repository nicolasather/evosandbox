import { classifyItem } from '@/lib/families/classify';

/* The visual family is decided by the server with the game's own classifier (lib/families/classify.ts),
   from the generated name. The provider's familyId is only a hint and is used when the classifier has no signal. */
export function chooseFamily(name: string, id: string, hint: string): string {
  const c = classifyItem({ id, n: name });
  if (c.score > 0) return c.family;
  return hint;
}
