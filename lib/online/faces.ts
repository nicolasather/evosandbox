/* THE FACES two players can make at each other. No words: nothing to read, nothing to be rude with. Each is a line drawing in a 24 x 24 box. */
export const FACE_LIST: readonly { name: string; d: string }[] = [
  { name: 'Hello', d: 'M8.500 10v.010M15.500 10v.010M8 14.500c1.200 1.700 2.500 2.500 4 2.500s2.800-.800 4-2.500M12 2.500v0' },
  { name: 'Ha ha', d: 'M7 10.500l2-1.500 2 1.500M13 10.500l2-1.500 2 1.500M7.500 13.500h9c-.300 2.700-2 4.500-4.500 4.500s-4.200-1.800-4.500-4.500z' },
  { name: 'Oh', d: 'M8.500 9.500v.010M15.500 9.500v.010M12 13a2 2.400 0 1 0 .010 0zM6.500 6.500l2.500-.800M17.500 6.500l-2.500-.800' },
  { name: 'Hmm', d: 'M8.500 10.500v.010M15.500 10.500v.010M8.500 16l7-1.500M6.800 8l3.200.500M14 7.200l3.200-1' },
  { name: 'Phew', d: 'M7 10.500h3M14 10.500h3M9 16c1-1 2-1.300 3-1.300s2 .300 3 1.300M18.500 5c1 1.500 1.400 2.200 1.400 2.900a1.400 1.400 0 0 1-2.800 0c0-.700.400-1.400 1.400-2.900z' },
];
export const FACES = FACE_LIST.length;
