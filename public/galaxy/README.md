# Star lists for the galaxy page

Made by `tools/galaxy/build.py`. Nothing is generated: every star and thing has a measured distance. A changed list goes into a folder with the next number
(`2/`), and `components/galaxy/data.js` points to it, because browsers keep these files for a year.

| File in `1/` | What | Taken from | Licence |
|---|---|---|---|
| stars.bin, more0..7.bin, names.json | 2,495,421 stars: place, brightness, colour, number, names | AT-HYG 3.2, David Nash, github.com/astronexus (Tycho-2, Gaia DR3, Hipparcos, Gliese) | CC BY-SA 4.0 |
| names.json, `planets` | 7,306 planets and their stars | Stellarium, exoplanet list | GPL 2 or later |
| objects.json | nebulae, clusters, remnants; 3,456 pulsars | Stellarium, nebula and pulsar lists | GPL 2 or later |
| objects.json | 8,175 open clusters | Unified Cluster Catalogue, ucc.ar | GPL 3 |

Changed here: turned into the axes of the page, packed small, names joined. By hand: distances of 69 famous clouds (rounded, from general knowledge),
12 black holes, the two Magellanic Clouds, 9 supernova remnants and clouds.
[đợi xác minh] Check the licence pages of the four sources before a commercial release. The credits must stay visible: they are in the page, under "What is a guess?".
Left out: 60,830 stars and about 7,900 nebulae and clusters that have no distance in these lists. Gaia knows some 1.8 billion stars: too many for a web page.
