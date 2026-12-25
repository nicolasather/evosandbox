/* THE ANIMALS IN 3D (owner, 25/12/2026: a place of their own, in detail). One animal, one model, a few points to ask about, one at a time.
   A model is accepted only when it stands beside the best ones without looking worse, and only when its licence lets us use it.
   Points: `on` says from where one looks, 's' = its left side (u runs from the nose to the tail), 'f' = from the front (u from left to right on the
   screen); v runs from the ground (0) to the top (1) of its box. The viewer finds the skin under that point by itself.
   To add one: put the .glb into a folder, a line into tools/animals/models.json, run tools/animals/pack.mjs and split.py, and write it down here.
   Five are our own: shark, turtle, octopus, frog and crocodile come out of formulas in tools/animals/sculpt. */

export interface Point { on: 's' | 'f'; u: number; v: number; n: string; t: string; /** how near the eye goes, 1 = usual */ near?: number }
export interface Credit { by: string; /** where the model comes from; none for our own */ from?: string; licence: 'CC0' | 'CC BY 4.0' | 'own'; how: string }
export interface Beast3d {
  id: string; /** its branch in lib/life/tree, for the way to the family tree */ life?: string; n: string; latin: string; job: string;
  /** true size of the box: axis and metres */ size: readonly ['x' | 'y' | 'z', number];
  air: 'dry' | 'ice' | 'sea' | 'green' | 'hall'; /** it stands on the bottom of the sea */ floor?: true; /** clips it can play: name in the file, word on the button */ clips?: readonly (readonly [string, string])[]; rest?: string;
  facts: readonly (readonly [string, string])[]; points: readonly Point[]; kin: string; credit: Credit;
}
const s = (u: number, v: number, n: string, t: string, near?: number): Point => ({ on: 's', u, v, n, t, near });
const f = (u: number, v: number, n: string, t: string, near?: number): Point => ({ on: 'f', u, v, n, t, near });
const GRAB: Credit = { by: 'Grab3D', from: 'https://grab3d.com/models/animals/', licence: 'CC0', how: 'Drafted by an AI tool (Meshy) and corrected in Blender by its makers' };
const LASQ = (from: string): Credit => ({ by: 'LasquetiSpice', from, licence: 'CC BY 4.0', how: 'Made by hand. Made smaller for the web' });
const SMITH: Credit = { by: 'Smithsonian Institution', from: 'https://3d.si.edu/', licence: 'CC0', how: 'A scan of the real bones. Fewer triangles here than in the museum\'s file' };

const OWN: Credit = { by: 'Evolution Sandbox', licence: 'own', how: 'Sculpted by formula for this game' };

export const BEASTS: readonly Beast3d[] = [
  { id: 'elephant', life: 'africanelephant', n: 'African elephant', latin: 'Loxodonta africana', job: 'Six tonnes in the heat', size: ['y', 3.39], air: 'dry', credit: GRAB,
    facts: [['To the shoulder', '3.2 m'], ['Weight', '6 tonnes'], ['Lives', '60 to 70 years']], points: [
      f(0.5, 0.36, 'The trunk', 'Nose and upper lip in one: tens of thousands of bundles of muscle and not a single bone. It lifts a tree trunk, and it picks up a crisp without breaking it.'),
      s(0.33, 0.79, 'The ear', 'Thin skin full of blood vessels. When it flaps, the blood comes back several degrees cooler.'),
      s(0.1, 0.5, 'The tusk', 'A front tooth that never stops growing. It digs for water and salt with it, and strips bark.'),
      s(0.6, 0.74, 'The skin', 'The wrinkles hold up to ten times as much water as smooth skin would. That cools it for hours after a bath.'),
      s(0.41, 0.04, 'The foot', 'It stands on its toes, on a cushion of fat. The cushion carries the weight, and feels the deep calls of other elephants through the ground.')],
    kin: 'The woolly mammoth had small ears and a coat almost a metre long, for it had to keep the heat that the elephant wants to lose.' },
  { id: 'giraffe', life: 'giraffe', n: 'Giraffe', latin: 'Giraffa', job: 'To eat where nobody else can', size: ['y', 5.2], air: 'dry', credit: GRAB,
    facts: [['Tall', '5.2 m'], ['Weight', '1 tonne'], ['Sleeps', 'under 5 hours a day']], points: [
      s(0.33, 0.75, 'The neck', 'Seven bones, as in yours, but each as long as your forearm. Males also hit each other with it.'),
      s(0.42, 0.52, 'The heart', 'Eleven kilos, and a wall as thick as a hand. It has to push the blood two metres up.'),
      s(0.14, 0.925, 'The eye', 'As large as a golf ball, and nearly the highest of all. The others graze near a giraffe, because it sees the lion first.', 1.5),
      s(0.62, 0.48, 'The patches', 'Under every patch lies a net of blood vessels that lets out heat. No two giraffes have the same pattern, and a calf takes after its mother.'),
      s(0.44, 0.17, 'The tight stockings', 'The skin of the legs is so tight that the blood does not pool in the feet. Makers of suits for pilots have learned from it.')],
    kin: 'The okapi, its only living cousin, has the same tongue and a neck like a horse. Samotherium, seven million years ago, had one halfway between the two.' },
  { id: 'cheetah', life: 'cheetah', n: 'Cheetah', latin: 'Acinonyx jubatus', job: 'To run faster than anybody', size: ['y', 0.93], air: 'dry', credit: GRAB,
    facts: [['Speed', 'about 100 km/h'], ['Weight', '45 kg'], ['A sprint lasts', '20 seconds']], points: [
      s(0.42, 0.77, 'The spine', 'It bends like a bow and shoots the legs forward. At full speed there are seven metres from one stride to the next.'),
      s(0.78, 0.38, 'The tail', 'Long and heavy: it swings against the turn and keeps the cat from falling over.'),
      s(0.08, 0.02, 'The claws', 'They stay out like the spikes of a sprinter. So it cannot climb as a leopard can.', 1.3),
      f(0.17, 0.87, 'The black tears', 'The dark line from the eye to the mouth may take the glare out of the sun. Nobody has proved it yet.', 1.4),
      s(0.3, 0.68, 'The stripes', 'This one is a king cheetah. One changed gene lets the spots run together, the same one that makes a tabby cat blotched.')],
    kin: 'A lion is four times as heavy, can pull its claws in all the way and hold a buffalo down. The cheetah gave that up for speed, and often loses its dinner to others.' },
  { id: 'rhino', life: 'rhino', n: 'White rhinoceros', latin: 'Ceratotherium simum', job: 'A lawn mower in armour', size: ['z', 3.8], air: 'dry', clips: [['Animation', 'Let it run']], credit: LASQ('https://sketchfab.com/3d-models/animated-3d-grey-rhino-running-loop-2345603eec5e4e54a293c39833684525'),
    facts: [['Weight', '2 tonnes'], ['Speed', '40 km/h'], ['Left', 'about 16,000 in the wild']], points: [
      s(0.03, 0.72, 'The horn', 'No bone inside: hairs of horn, packed tight, the stuff of your fingernails. It grows back, and people still kill for it.'),
      f(0.5, 0.5, 'The wide lip', 'As straight as the edge of a mower. The black rhinoceros has a pointed one, for picking leaves.'),
      s(0.19, 0.95, 'The ears', 'Each turns by itself. It hears and smells very well, and sees badly.'),
      s(0.6, 0.6, 'The skin', 'Up to five centimetres thick on the shoulders, against the horns of others. Yet it gets sunburnt, and so it bathes in mud.')],
    kin: 'Its nearest living kin are tapirs and horses. The woolly rhinoceros grazed in the snow of Siberia until some 14,000 years ago.' },
  { id: 'horse', life: 'horse', n: 'Horse', latin: 'Equus caballus', job: 'To run away, all day', size: ['y', 2.08], air: 'green', credit: GRAB,
    facts: [['To the shoulder', '1.5 m'], ['Weight', '450 kg'], ['With people for', '5,500 years or less']], points: [
      s(0.265, 0.015, 'The hoof', 'The nail of one single finger. There is hardly any weight at the end of the leg, and that makes it quick.', 1.3),
      s(0.29, 0.17, 'The springs', 'Long tendons that stretch and snap back. They give back a good third of every stride.'),
      s(0.05, 0.8, 'The teeth', 'Seven centimetres high in a young horse. Grass wears them down by some three millimetres a year.'),
      s(0.1, 0.88, 'The eye', 'Among the largest of all land animals. It sees nearly all round, and has a blind spot right in front of its nose.', 1.5),
      s(0.62, 0.57, 'The gut', 'Grass is broken down in a large blind gut behind the stomach. It gets less out of it than a cow does, but faster.')],
    kin: 'Eohippus, 56 million years ago, was as small as a fox and had four toes in front. Tapirs still have such feet, and still live in the woods.' },
  { id: 'camel', life: 'camel', n: 'Dromedary', latin: 'Camelus dromedarius', job: 'To cross a desert', size: ['y', 2.16], air: 'dry', credit: GRAB,
    facts: [['Can lose', 'a quarter of its weight in water'], ['Drinks', '100 litres in 10 minutes'], ['Carries', '200 kg']], points: [
      s(0.65, 0.9, 'The hump', 'Up to forty kilos of fat, all in one place. Spread under the skin it would keep the heat in.'),
      s(0.03, 0.885, 'The nose', 'It closes. When the camel breathes out, the nose takes back most of the water in its breath.', 1.3),
      s(0.105, 0.915, 'The eye', 'Two rows of lashes, and a third lid that wipes the sand away and that it can see through.', 1.6),
      s(0.42, 0.55, 'The blood', 'Oval blood cells that can swell to more than twice their size without bursting. So it can drink so much at once.'),
      s(0.44, 0.03, 'The foot', 'Two toes on one broad cushion. It walks on sand as you would on snowshoes.')],
    kin: 'Llamas and alpacas are camels that went to the mountains of South America. They have the same feet and no hump. The family itself comes from North America.' },
  { id: 'crocodile', life: 'crocodiles', n: 'Nile crocodile', latin: 'Crocodylus niloticus', job: 'To wait, and then to bite', size: ['z', 4.5], air: 'green', credit: OWN,
    facts: [['Long', '4.5 m'], ['Weight', '400 kg'], ['Can go without food', 'for months']], points: [
      s(0.13, 0.6, 'The jaws', 'Its cousin, the saltwater crocodile, has the hardest bite ever measured in a living animal: 1.6 tonnes. But the muscles that open the mouth are so weak that you could hold it shut.', 1.2),
      s(0.033, 0.63, 'The tooth in the notch', 'The fourth tooth of the lower jaw shows even when the mouth is shut. In an alligator it hides. That is how you tell the two apart.', 1.9),
      s(0.102, 0.9, 'The eye', 'Eyes, ears and nostrils sit on top, in one line. The rest stays under water, and the zebra sees a log.', 1.7),
      s(0.38, 0.9, 'The plates', 'Bone under horn, full of blood vessels. They are armour, and they may take up the warmth of the Sun.'),
      s(0.78, 0.38, 'The tail', 'Half of the animal, and all of its engine: it swims with the tail alone and holds the legs against the body.')],
    kin: 'Birds are its nearest living kin. More than 200 million years ago many of its relatives walked upright on land, and a few ran on two legs.' },
  { id: 'polarbear', life: 'polarbear', n: 'Polar bear', latin: 'Ursus maritimus', job: 'To live on ice and fat', size: ['y', 1.38], air: 'ice', credit: GRAB,
    facts: [['Weight', '450 kg'], ['Can swim', 'for days'], ['Eats', 'mostly seals']], points: [
      s(0.62, 0.72, 'The coat', 'White is no colour here: the hairs are clear and hollow, and the skin below is black. It loses so little heat that it nearly vanishes for a heat camera.'),
      s(0.62, 0.42, 'The fat', 'Up to eleven centimetres thick. It can live without food for months.'),
      s(0.25, 0.04, 'The paw', 'Thirty centimetres across: a paddle in the water and a snowshoe on thin ice, with small bumps against slipping.'),
      f(0.745, 0.53, 'The nose', 'It smells a seal a kilometre away, and through a metre of snow.', 1.4)],
    kin: 'It parted from the brown bear perhaps half a million years ago (studies differ widely), and the two can still have young together.' },
  { id: 'penguin', life: 'penguin', n: 'Emperor penguin', latin: 'Aptenodytes forsteri', job: 'To breed at 50 below zero', size: ['y', 1.15], air: 'ice', credit: GRAB,
    facts: [['Tall', '1.15 m'], ['Dives', 'more than 500 m deep'], ['Father fasts', 'about 4 months']], points: [
      s(0.5, 0.45, 'The wing', 'Flat and stiff as a board. It flies, only under water.'),
      s(0.72, 0.6, 'The feathers', 'Short, stiff and laid like tiles over down. Bubbles kept in them make it slippery, and it shoots up out of the sea.'),
      f(0.5, 0.14, 'The fold', 'Father keeps the egg on his feet, under a warm fold of skin. If it touches the ice for a minute or two, it is lost.'),
      f(0.36, 0.03, 'The foot', 'Kept just above freezing. Warm blood on its way down hands its heat to the cold blood coming up.', 1.3),
      s(0.49, 0.93, 'The gold', 'Both sexes wear it, and both choose by it. The orange on the bill also shines in ultraviolet, which they can see.', 1.3)],
    kin: 'Its nearest living kin are albatrosses and petrels, the best fliers there are. The first penguins, 62 million years ago, already could not fly.' },
  { id: 'humpback', n: 'Humpback whale', latin: 'Megaptera novaeangliae', job: 'To cross an ocean and sing', size: ['z', 14], air: 'sea', credit: GRAB,
    facts: [['Long', '14 m'], ['Weight', '30 tonnes'], ['Travels', 'up to 16,000 km a year']], points: [
      s(0.12, 0.72, 'The throat', 'Pleats of skin open out, and it takes in a small pool of water at once. Then it presses the water out through a sieve of horn.'),
      s(0.37, 0.28, 'The arm', 'A third as long as the whale, with a whole hand inside. The bumps along its edge let it turn sharply; blades of fans have copied them.'),
      s(0.17, 0.955, 'The nostrils', 'They moved up to the top of the head. In Pakicetus, 50 million years ago, they were still at the tip of the nose.'),
      s(0.95, 0.83, 'The tail', 'It beats up and down, not from side to side like that of a fish. Its underside is as different in each whale as a fingerprint.'),
      s(0.05, 0.9, 'The bumps', 'Each knob on the head holds one hair, a last one left from the time on land. It feels the water with them.')],
    kin: 'The hippo is its nearest living cousin on land. In a whale before it is born one can see buds of hind legs that go away again.' },
  { id: 'shark', life: 'whiteshark', n: 'Great white shark', latin: 'Carcharodon carcharias', job: 'To strike from below', size: ['z', 4.5], air: 'sea', credit: OWN,
    facts: [['Long', '4.5 m'], ['Weight', '1.1 tonnes'], ['Lives', 'perhaps 70 years']], points: [
      s(0.082, 0.42, 'The teeth', 'Edged like a bread knife. Behind the front row stand others, and when one falls out the next moves up. All its life.', 1.5),
      s(0.036, 0.535, 'The dots', 'Pits full of jelly. They feel the weak electric field round every living body, even when it is hidden.', 1.9),
      s(0.073, 0.54, 'The eye', 'It has no lid to close. At the moment of the bite it rolls the eye back into the head.', 1.9),
      s(0.245, 0.48, 'The gills', 'Five tall slits. It has to keep swimming, so that fresh water runs through them.', 1.3),
      s(0.5, 0.42, 'The two colours', 'Seen from above it melts into the dark deep, seen from below into the bright sky. Its scales are tiny teeth, and it feels like sandpaper.')],
    kin: 'Mako sharks are its nearest living kin. Megalodon, three times as long, was probably not its forefather but a cousin from another family.' },
  { id: 'turtle', life: 'greenturtle', n: 'Green sea turtle', latin: 'Chelonia mydas', job: 'To fly through water in armour', size: ['z', 1.45], air: 'sea', credit: OWN,
    facts: [['Shell', '1.1 m'], ['Weight', '150 kg'], ['Asleep, it holds its breath', 'for hours']], points: [
      s(0.4, 0.93, 'The shell', 'Ribs and spine that grew together, under plates of horn. A sea turtle cannot pull its head in.'),
      s(0.58, 0.86, 'The plates', 'Count the large ones along the side: four. A loggerhead turtle has five.'),
      s(0.36, 0.45, 'The wing', 'All the bones of a hand, drawn out long. It beats both at once, like a bird.'),
      s(0.056, 0.765, 'The eye', 'Behind each eye sits a gland that cries out salt. So it can drink the sea.', 1.7),
      f(0.5, 0.69, 'The beak', 'No teeth: a beak with an edge like a saw, for seagrass. Its fat turns green from it, and that is where the name comes from.', 1.6)],
    kin: 'Odontochelys, 220 million years ago, had teeth and only half a shell, the lower one. The house was built from the bottom up.' },
  { id: 'octopus', life: 'octopus', n: 'Common octopus', latin: 'Octopus vulgaris', job: 'To think with its arms', size: ['z', 0.95], air: 'sea', floor: true, credit: OWN,
    facts: [['Hearts', '3'], ['Blood', 'blue'], ['Lives', '1 to 2 years']], points: [
      s(0.522, 0.56, 'The eye', 'The slit stays level however the animal turns. Its nerves leave the eye at the back, so it has no blind spot as you have.', 1.8),
      s(0.74, 0.8, 'Not the head', 'This bag is the body. The stomach, three hearts, the gills and the ink are in there. The brain sits between the eyes.'),
      s(0.42, 0.075, 'The suckers', 'Some two hundred on each arm. They hold, and they taste whatever they touch.', 1.5),
      s(0.7, 0.2, 'The arm', 'Most of its nerve cells are not in the brain but in the arms. An arm can search a hole by itself.'),
      s(0.6, 0.36, 'The skin', 'Thousands of tiny bags of colour, each pulled open by muscles. It changes in less than a second, although it probably sees no colours itself.')],
    kin: 'Snails and clams are its relatives, and its forefathers had a shell. The nautilus still lives in one.' },
  { id: 'frog', life: 'amphibians', n: 'Red-eyed tree frog', latin: 'Agalychnis callidryas', job: 'To vanish on a leaf', size: ['z', 0.069], air: 'green', credit: OWN,
    facts: [['Long', '6.5 cm'], ['Weight', '10 g'], ['Lives in', 'rainforest, from Mexico to Colombia']], points: [
      s(0.17, 0.83, 'The eye', 'Asleep it is a green bump. If it is disturbed the red eyes fly open, and the fright may win it a moment to leap.', 1.3),
      s(0.1, 0.035, 'The pad', 'Tiny six-sided columns with wet channels between them. They hold on a dripping leaf, and every step wipes them clean.', 1.5),
      s(0.5, 0.52, 'The bars', 'Hidden while it sleeps with folded legs. They look different from one region to the next.'),
      s(0.47, 0.72, 'The skin', 'It drinks through it and does part of its breathing through it. So it also lets in every poison.'),
      s(0.3, 0.42, 'The eggs', 'She glues them to a leaf over a pond. If a snake comes, the young feel it shake, hatch days too early and drop into the water.')],
    kin: 'Triadobatrachus, a frog of 250 million years ago, still had a short tail. Frogs and newts had parted long before.' },
  { id: 'monarch', n: 'Monarch butterfly', latin: 'Danaus plexippus', job: 'Half a gram across a continent', size: ['y', 0.055], air: 'green', clips: [['Animation', 'Let it fly']], credit: LASQ('https://sketchfab.com/3d-models/animated-flying-fluttering-butterfly-loop-80f8d9a6dadc411e89ca366cb0cfb0d9'),
    facts: [['Across the wings', '9.5 cm'], ['Weight', 'half a gram'], ['Flies', 'up to 4,000 km']], points: [
      s(0.5, 0.6, 'The scales', 'Tiles of colour, each smaller than a grain of dust. They come off on your fingers.'),
      s(0.45, 0.82, 'The warning', 'Orange and black say: I am poison. As a caterpillar it ate milkweed, and it keeps the poison all its life.'),
      s(0.325, 0.19, 'The eye', 'Thousands of small eyes in one. It sees the Sun, and its feelers know what time it is: together that makes a compass.', 1.8),
      s(0.6, 0.07, 'Four legs?', 'It has six, like every insect. The front pair is tiny and folded away; this family tastes with it.', 1.3)],
    kin: 'Butterflies are day-flying moths. They followed the flowers, some 100 million years ago. No single monarch makes the whole journey and back: it takes four generations.' },
  { id: 'trex', life: 'tyrannosaurus', n: 'Tyrannosaurus', latin: 'Tyrannosaurus rex', job: 'To bite through bone', size: ['z', 12.3], air: 'green', rest: 'idle', clips: [['run', 'Let it run'], ['bite', 'Let it bite'], ['roar', 'Open its mouth']], credit: LASQ('https://sketchfab.com/3d-models/animated-tyrannosaurus-rex-dinosaur-running-loop-38007d947ae74dea83988cb0b08ee053'),
    facts: [['Long', '12.3 m'], ['Weight', '8 tonnes'], ['Lived', '69 to 66 million years ago']], points: [
      s(0.06, 0.8, 'The bite', 'Up to six tonnes on teeth as long as a banana. Crushed bone of a plant-eater was found in its dung.'),
      s(0.265, 0.49, 'The arm', 'One metre long and strong, with two fingers. What for? There are a dozen ideas and no proof.'),
      s(0.1, 0.935, 'The eye', 'As large as an orange, and both looked forwards. The part it saw with both at once was wider than a hawk\'s.', 1.4),
      s(0.75, 0.56, 'The tail', 'The other end of the scales. Its strongest muscle ran from here to the thigh and pulled the leg back.'),
      s(0.35, 0.78, 'The colours', 'Made up. Nobody knows them. The few prints of its skin show small scales; whether it also had feathers somewhere is open.')],
    kin: 'A hen has the same hips, the same wishbone and the same three toes. In a rare mutant, a chick in the egg even began to grow teeth.' },
  { id: 'triceratops', life: 'triceratops', n: 'Triceratops, the bones', latin: 'Triceratops horridus', job: 'To stand its ground', size: ['z', 5.9], air: 'hall', credit: SMITH,
    facts: [['Lived', '68 to 66 million years ago'], ['Weight', '7 tonnes'], ['Skull', 'over 2 m, in the largest']], points: [
      s(0.07, 0.47, 'The horn', 'This is only the core. In life it wore a coat of horn and was longer. Wounds in the frills of others fit it.'),
      s(0.3, 0.6, 'The frill', 'One solid sheet of bone, full of blood vessels. A shield, and perhaps a poster.'),
      s(0.07, 0.24, 'The beak', 'Like a parrot\'s, for cutting tough stems. Behind it stood up to 800 teeth in tight rows, and new ones pushed up all the time.'),
      s(0.48, 0.66, 'The ribs', 'A barrel for a gut that had to cook tough plants for days.'),
      s(0.62, 0.97, 'Why does it lie?', 'The Smithsonian in Washington shows it like this: thrown down, under the foot of a Tyrannosaurus.')],
    kin: 'Its forefather Yinlong, 158 million years ago, was as large as a dog, walked on two legs and had no horns at all.' },
  { id: 'mammoth', life: 'mammoth', n: 'Woolly mammoth, the bones', latin: 'Mammuthus primigenius', job: 'To graze in the cold', size: ['y', 3.1], air: 'hall', credit: SMITH,
    facts: [['To the shoulder', 'about 3 m'], ['Weight', '6 tonnes'], ['The last died', '4,000 years ago']], points: [
      s(0.14, 0.56, 'The tusk', 'Up to four metres. The undersides are often worn flat: it probably swept snow off the grass with them.'),
      s(0.33, 0.8, 'The skull', 'High and full of hollow spaces, so that it was light enough to lift. The one large hole in front was the nose, where the trunk began.'),
      s(0.61, 0.92, 'The hump', 'These long spines carried strong muscles for the head. Cave painters drew the hump with fat on it.'),
      s(0.62, 0.74, 'The ribs', 'About twenty pairs, round a gut that needed 180 kilos of grass and herbs a day.'),
      s(0.42, 0.04, 'The foot', 'Five toes, and behind them a cushion that has long rotted away. It walked on tiptoe, as elephants do.')],
    kin: 'It is closer to the Asian elephant than that one is to the African. Its genes have been read from hair in the ice.' },
];
export const beast3d = (id: string): Beast3d | undefined => BEASTS.find(b => b.id === id);
/** The model of a branch of the family tree, if there is one. */
export const modelOf = (life: string): Beast3d | undefined => BEASTS.find(b => b.life === life);
