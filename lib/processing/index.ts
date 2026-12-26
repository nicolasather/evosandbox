/** The game database. On the server, in tests and in the tools it is put together from the data files (./assemble). In the
 *  browser, next.config.ts swaps ./source for ./source.browser, which holds the copy packed at build time (lib/play). */
export * from '@/lib/processing/source';
