// Kiplings: the six rooms of their burrow, and everything that can stand in one. Only what they are: where the floors,
// ladders and windows are, how large a thing is, which tags it carries and what it does when it is pressed. What comes of
// it is in world.js, how it looks in roomView.js. All rooms are 480 x 270 with the same floor and the same earth below it.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  const FLOOR = 202;

  // Shelves: `by` says how one gets up there: over the ladder, with a hop from the floor, or (null) only by floating,
  // climbing or a friendly hand. ladder: x is where it meets its shelf, foot where it stands. dim: how much daylight gets in.
  const ROOMS = {
    nest: {
      name: 'Nest', price: 0, about: 'Where they sleep, and where the eggs are.', tags: ['soft', 'dark'], dim: 1,
      shelves: [{ id: 'loft', x0: 6, x1: 145, y: 117, by: 'ladder' }, { id: 'sill', x0: 186, x1: 294, y: 132, by: 'hop' }, { id: 'shelf', x0: 356, x1: 460, y: 96, by: null }],
      ladder: { x: 139, y: 117, foot: 147 }, window: { x: 240, y: 84, w: 104, h: 92, r: 37, curtains: true },
      nooks: [{ x: 98, y: 117 }, { x: 74, y: FLOOR }, { x: 438, y: FLOOR }, { x: 196, y: FLOOR }],
      things: [['bed', 42, 117], ['lamp', 392, 96], ['radio', 212, 132], ['bell', 276, 132], ['cushion', 344, FLOOR], ['box', 246, FLOOR], ['tin', 290, FLOOR], ['ball', 372, FLOOR], ['marble', 86, FLOOR], ['marble', 316, FLOOR], ['marble', 112, 117]],
    },
    kitchen: {
      name: 'Kitchen', price: 40, about: 'Warm, and always something to eat.', tags: ['food', 'warm'], dim: 0.95,
      shelves: [{ id: 'counter', x0: 150, x1: 290, y: 160, by: 'hop' }, { id: 'pantry', x0: 336, x1: 474, y: 112, by: 'ladder' }, { id: 'rack', x0: 128, x1: 196, y: 92, by: null }],
      ladder: { x: 342, y: 112, foot: 334 }, window: { x: 246, y: 84, w: 74, h: 66, r: 32 },
      nooks: [{ x: 420, y: 112 }, { x: 440, y: FLOOR }, { x: 112, y: FLOOR }],
      things: [['stove', 54, FLOOR], ['kettle', 44, 150], ['tin', 176, 160], ['pumpkin', 400, FLOOR], ['spoon', 262, 160], ['jam', 380, 112]],
    },
    pond: {
      name: 'Pond', price: 70, about: 'Water, moss and a good place for ducks.', tags: ['wet', 'soft', 'moving'], dim: 1, water: { x0: 268, x1: 418 },
      shelves: [{ id: 'ledge', x0: 6, x1: 122, y: 106, by: 'ladder' }, { id: 'rock', x0: 176, x1: 240, y: 168, by: 'hop' }, { id: 'root', x0: 296, x1: 388, y: 112, by: null }],
      ladder: { x: 116, y: 106, foot: 124 }, window: { x: 300, y: 54, w: 130, h: 62, r: 34 },
      nooks: [{ x: 52, y: 106 }, { x: 60, y: FLOOR }, { x: 446, y: FLOOR }],
      things: [['duck', 330, FLOOR], ['lily', 384, FLOOR], ['shell', 150, FLOOR], ['can', 90, FLOOR], ['wheel', 208, 168]],
    },
    workshop: {
      name: 'Workshop', price: 100, about: 'Blocks, wheels and things that rattle.', tags: ['shiny', 'high', 'moving'], dim: 0.85,
      shelves: [{ id: 'bench', x0: 40, x1: 172, y: 160, by: 'hop' }, { id: 'gallery', x0: 330, x1: 474, y: 108, by: 'ladder' }, { id: 'swing', x0: 214, x1: 286, y: 100, by: null }],
      ladder: { x: 336, y: 108, foot: 328 }, window: { x: 106, y: 88, w: 92, h: 60, r: 30 },
      nooks: [{ x: 420, y: 108 }, { x: 214, y: FLOOR }, { x: 436, y: FLOOR }],
      things: [['block', 60, 160], ['block', 82, 160], ['block', 260, FLOOR], ['block', 392, FLOOR], ['robot', 140, 160], ['gear', 280, FLOOR], ['gear', 370, 108]],
    },
    attic: {
      name: 'Attic', price: 130, about: 'Dark, dusty and full of hiding places.', tags: ['dark', 'hole', 'high'], dim: 0.24,
      shelves: [{ id: 'beam', x0: 6, x1: 160, y: 110, by: 'ladder' }, { id: 'crates', x0: 216, x1: 288, y: 158, by: 'hop' }, { id: 'rafter', x0: 326, x1: 440, y: 92, by: null }],
      ladder: { x: 154, y: 110, foot: 162 }, window: { x: 250, y: 72, w: 72, h: 72, r: 30 },
      nooks: [{ x: 60, y: 110 }, { x: 60, y: FLOOR }, { x: 330, y: FLOOR }],
      things: [['trunk', 398, FLOOR], ['sofa', 104, FLOOR], ['moon', 250, 158], ['teddy', 92, 186], ['musicbox', 60, 110]],
    },
    stage: {
      name: 'Stage', price: 160, about: 'For everybody who likes to be seen, or heard.', tags: ['loud', 'light', 'high'], dim: 0.6,
      shelves: [{ id: 'boards', x0: 160, x1: 390, y: 176, by: 'hop' }, { id: 'box', x0: 6, x1: 112, y: 112, by: 'ladder' }, { id: 'rig', x0: 226, x1: 326, y: 84, by: null }],
      ladder: { x: 106, y: 112, foot: 114 }, window: { x: 436, y: 72, w: 50, h: 50, r: 22 },
      nooks: [{ x: 50, y: 112 }, { x: 60, y: FLOOR }, { x: 438, y: FLOOR }],
      things: [['spotlight', 184, 176], ['drum', 350, 176], ['trumpet', 300, 176], ['stool', 240, 176], ['mirrorball', 420, FLOOR]],
    },
  };
  const ROOM_IDS = Object.keys(ROOMS);

  // What a thing is: its size, how it falls, the tags it always has. top: it can be stood on. carry: a Kipling can carry it.
  // roll: it rolls. fixed: it belongs to the room. does: what a press does (world.js, hit). states: pictures in its strip.
  // price: in bits, for what can be bought. bites: how often one can bite off it.
  const KINDS = {
    lamp: { name: 'Lamp', w: 18, h: 30, bounce: 0.1, tags: [], does: 'light', price: 14 },
    bell: { name: 'Bell', w: 16, h: 18, bounce: 0.25, tags: ['shiny'], carry: true, sounds: true, does: 'ring', price: 10 },
    marble: { name: 'Marble', w: 9, h: 9, bounce: 0.5, roll: true, tags: ['shiny'], carry: true, price: 4 },
    find: { name: 'Something shiny', w: 9, h: 9, bounce: 0.4, tags: ['shiny'], carry: true },
    cushion: { name: 'Cushion', w: 32, h: 13, bounce: 0.15, tags: ['soft'], top: 9, carry: true, price: 9 },
    radio: { name: 'Radio', w: 30, h: 22, bounce: 0.1, tags: [], sounds: true, top: 20, does: 'music', price: 22 },
    ball: { name: 'Ball', w: 16, h: 16, bounce: 0.72, roll: true, tags: [], carry: true, price: 8 },
    tin: { name: 'Biscuit tin', w: 21, h: 22, bounce: 0.12, tags: ['shiny', 'food'], top: 20, carry: true, does: 'give', price: 18 },
    biscuit: { name: 'Biscuit', w: 10, h: 9, bounce: 0.3, tags: ['food'], carry: true, bites: 3 },
    bed: { name: 'Bed', w: 46, h: 18, bounce: 0.1, tags: ['soft'], top: 16, fixed: true },
    box: { name: 'Cardboard box', w: 38, h: 25, bounce: 0.12, tags: ['dark', 'hole'], top: 25, hides: true, price: 7 },
    // the kitchen
    stove: { name: 'Stove', w: 58, h: 54, bounce: 0, tags: ['warm'], top: 52, fixed: true, does: 'light', states: 2 },
    kettle: { name: 'Kettle', w: 20, h: 18, bounce: 0.1, tags: ['warm', 'shiny'], carry: true, sounds: true, does: 'whistle', states: 2, price: 12 },
    pot: { name: 'Soup pot', w: 26, h: 20, bounce: 0.08, tags: ['warm', 'food'], top: 18, does: 'serve', states: 2, price: 24 },
    pumpkin: { name: 'Pumpkin', w: 22, h: 18, bounce: 0.15, tags: ['food'], carry: true, bites: 5, states: 5, price: 6 },
    jam: { name: 'Jar of jam', w: 12, h: 14, bounce: 0.15, tags: ['food', 'shiny'], carry: true, bites: 3, states: 3, price: 5 },
    spoon: { name: 'Big spoon', w: 16, h: 7, bounce: 0.3, tags: ['shiny'], carry: true, states: 1, price: 4 },
    sack: { name: 'Flour sack', w: 30, h: 24, bounce: 0.05, tags: ['soft'], top: 19, does: 'dust', states: 2, price: 11 },
    // the pond
    duck: { name: 'Rubber duck', w: 18, h: 15, bounce: 0.4, tags: ['wet'], carry: true, floats: true, sounds: true, does: 'quack', states: 2, price: 9 },
    lily: { name: 'Lily pad', w: 32, h: 7, bounce: 0, tags: ['soft', 'wet'], top: 5, floats: true, states: 2, price: 8 },
    can: { name: 'Watering can', w: 24, h: 17, bounce: 0.1, tags: ['wet', 'shiny'], carry: true, does: 'pour', states: 2, price: 13 },
    shell: { name: 'Sea shell', w: 13, h: 10, bounce: 0.2, tags: ['shiny'], carry: true, states: 1, price: 6 },
    wheel: { name: 'Pinwheel', w: 14, h: 27, bounce: 0.05, tags: ['moving'], does: 'spin', states: 4, price: 8 },
    pot_plant: { name: 'Flowerpot', w: 16, h: 14, bounce: 0.05, tags: ['soft'], bed: true, states: 1, price: 7 },
    // the workshop
    block: { name: 'Wooden block', w: 16, h: 16, bounce: 0.1, tags: [], carry: true, top: 16, looks: 4, states: 4, price: 3 },
    robot: { name: 'Clockwork robot', w: 18, h: 23, bounce: 0.05, tags: ['shiny'], carry: true, sounds: true, does: 'march', states: 3, price: 26 },
    gear: { name: 'Gear', w: 15, h: 15, bounce: 0.3, roll: true, tags: ['shiny'], carry: true, states: 2, price: 7 },
    lantern: { name: 'Lantern', w: 14, h: 21, bounce: 0.1, tags: [], carry: true, does: 'light', states: 2, price: 16 },
    spring: { name: 'Springboard', w: 30, h: 13, bounce: 0.05, tags: [], top: 11, springs: 460, states: 2, price: 20 },
    horn: { name: 'Bicycle horn', w: 20, h: 15, bounce: 0.2, tags: ['shiny'], carry: true, sounds: true, does: 'honk', states: 2, price: 11 },
    clock: { name: 'Alarm clock', w: 17, h: 19, bounce: 0.2, tags: ['shiny'], carry: true, sounds: true, does: 'ring', states: 3, price: 15 },
    // the attic
    trunk: { name: 'Old trunk', w: 50, h: 30, bounce: 0, tags: ['dark', 'hole'], top: 29, hides: true, fixed: true, states: 2 },
    sofa: { name: 'Sofa', w: 68, h: 30, bounce: 0, tags: ['soft'], top: 15, fixed: true, states: 1 },
    moon: { name: 'Moon lamp', w: 20, h: 20, bounce: 0.2, roll: true, tags: [], carry: true, does: 'light', states: 2, price: 19 },
    teddy: { name: 'Teddy', w: 18, h: 19, bounce: 0.15, tags: ['soft'], carry: true, does: 'squeeze', states: 2, price: 12 },
    quilt: { name: 'Quilt', w: 40, h: 9, bounce: 0, tags: ['soft', 'warm'], top: 6, carry: true, states: 1, price: 15 },
    globe: { name: 'Globe', w: 18, h: 25, bounce: 0.08, tags: ['moving'], does: 'spin', states: 4, price: 17 },
    musicbox: { name: 'Music box', w: 20, h: 18, bounce: 0.1, tags: ['shiny'], carry: true, sounds: true, does: 'music', states: 3, price: 28 },
    // the stage
    drum: { name: 'Drum', w: 28, h: 21, bounce: 0.1, tags: [], top: 19, sounds: true, springs: 330, does: 'boom', states: 2, price: 20 },
    trumpet: { name: 'Trumpet', w: 25, h: 11, bounce: 0.2, tags: ['shiny'], carry: true, sounds: true, does: 'honk', states: 2, price: 18 },
    spotlight: { name: 'Spotlight', w: 20, h: 35, bounce: 0.05, tags: [], does: 'light', states: 2, price: 25 },
    stool: { name: 'Stool', w: 20, h: 18, bounce: 0.1, tags: [], top: 18, carry: true, states: 1, price: 6 },
    mirrorball: { name: 'Mirror ball', w: 18, h: 18, bounce: 0.3, roll: true, tags: ['shiny', 'light'], carry: true, states: 3, price: 30 },
    // what they make, bring or lose
    soup: { name: 'Bowl of soup', w: 15, h: 10, bounce: 0.05, tags: ['food', 'warm'], carry: true, bites: 3, states: 3 },
    berry: { name: 'Berry', w: 9, h: 9, bounce: 0.35, tags: ['food'], carry: true, roll: true, bites: 2, states: 2 },
    plant: { name: 'Plant', w: 14, h: 24, bounce: 0, tags: ['soft'], rooted: true, does: 'shed', states: 5 },
    page: { name: 'Page', w: 12, h: 13, bounce: 0.05, tags: [], carry: true, states: 1 },
    hat: { name: 'Something to wear', w: 15, h: 11, bounce: 0.2, tags: [], carry: true, wear: true },
    egg: { name: 'Egg', w: 20, h: 24, bounce: 0, tags: ['warm'], fixed: true, states: 1 },
  };
  /** What the shop sells. */
  const WARES = Object.keys(KINDS).filter((k) => KINDS[k].price);

  // What can be worn: on the head or round the neck. shiny ones are tempting.
  const WEAR = {
    beanie: { name: 'Bobble hat', at: 'head', price: 8 }, straw: { name: 'Straw hat', at: 'head', price: 9 }, tophat: { name: 'Top hat', at: 'head', price: 16 },
    party: { name: 'Party hat', at: 'head', price: 6 }, chef: { name: "Cook's hat", at: 'head', price: 11 }, acorn: { name: 'Acorn cap', at: 'head', price: 7 },
    bow: { name: 'Bow', at: 'head', price: 7 }, saucepan: { name: 'Saucepan', at: 'head', price: 10, shiny: true }, wizard: { name: 'Wizard hat', at: 'head', price: 18 }, laurel: { name: 'Laurels', at: 'head', price: 0, shiny: true },
    scarf: { name: 'Scarf', at: 'neck', price: 9 }, bowtie: { name: 'Bow tie', at: 'neck', price: 8 }, collar: { name: 'Bell on a ribbon', at: 'neck', price: 12, shiny: true }, medal: { name: 'Medal', at: 'neck', price: 0, shiny: true }, cape: { name: 'Cape', at: 'neck', price: 17 },
  };
  const WEAR_IDS = Object.keys(WEAR);
  const CLOTHES = WEAR_IDS.filter((id) => WEAR[id].price);

  // What a room can be done up with. A paper is one colour laid over the painted wall (roomView.js), a floor its own picture.
  const PAPERS = [{ name: 'As it was' }, { name: 'Rose', color: '#c2506e' }, { name: 'Ochre', color: '#c08a30' }, { name: 'Moss', color: '#5f8a3c' }, { name: 'Sky', color: '#3f86c4' }, { name: 'Plum', color: '#8a4aa8' }, { name: 'Ink', color: '#3c4a9c' }];
  const FLOORS = [{ name: 'Moss', picture: 'ground' }, { name: 'Boards', picture: 'groundboards' }, { name: 'Tiles', picture: 'groundtiles' }, { name: 'Sand', picture: 'groundsand' }, { name: 'Carpet', picture: 'groundcarpet' }, { name: 'Leaves', picture: 'groundleaves' }];

  const api = { FLOOR, ROOMS, ROOM_IDS, KINDS, WARES, WEAR, WEAR_IDS, CLOTHES, PAPERS, FLOORS };
  parts.kiplingRooms = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
