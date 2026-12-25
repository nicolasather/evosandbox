import { register } from 'node:module';
register('./loader.mjs', import.meta.url);
// the generator reads the game with corrected years and stages, before any recipe is changed
process.env.NEXT_PUBLIC_ERA_RULE ??= 'dates';
process.env.NEXT_PUBLIC_EXPANSION_3255 ??= 'on';
