import altRoutesJson from '@/data/verified/alt_routes.json';

/** An editor-approved extra route to an EXISTING item (never a new item). Written only by the
 *  reviewed publish step (tools/verified_content.py); see docs/VERIFIED_CONTENT_PIPELINE.md. */
export interface ApprovedAltRoute { targetId: string; ingredientIds: string[] }

/** The small file both the game pipeline and the release hash read, in the browser too. */
export const altRoutesFile = altRoutesJson as unknown as { schemaVersion: number; routes?: ApprovedAltRoute[]; manifestSha256?: string };
