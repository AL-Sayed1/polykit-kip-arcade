// Kiplings: what every gene is called. LOOKS in genes.js has the short names the code uses; these are the ones the player
// reads, on beads, in letters and under a child that has just hatched. All of them fit "Wanted: somebody with ...".
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});
  const { LOOKS, SLOTS, tierOf } = parts.kiplingGenes;

  const SLOT = { body: 'Body', ears: 'Ears', eyes: 'Eyes', mouth: 'Mouth', tail: 'Tail', coat: 'Coat', colour: 'Colour', second: 'Belly', size: 'Size', back: 'Back', top: 'Head', skin: 'Skin' };
  const NAMES = {
    body: ['a dumpling body', 'a bean body', 'a pear body', 'a loaf body', 'a gumdrop body', 'a teardrop body', 'a marshmallow body', 'a ghost body', 'a snowman body', 'a toadstool body', 'a pancake body', 'a pillar body'],
    ears: ['cat ears', 'bunny ears', 'bear ears', 'little horns', 'bobbles', 'leafy ears', 'antlers', 'floppy ears', 'ram horns', 'gills', 'no ears at all', 'owl tufts', 'pronged horns'],
    eyes: ['dot eyes', 'button eyes', 'tall eyes', 'sparkling eyes', 'sleepy eyes', 'round eyes', 'long lashes', 'coloured eyes', 'star eyes', 'slit eyes', 'one big eye', 'three eyes'],
    mouth: ['a smile', 'a cat mouth', 'one fang', 'a beak', 'big teeth', 'a smirk', 'tusks', 'whiskers'],
    tail: ['a puff tail', 'a curly tail', 'a brush tail', 'a bobtail', 'a tufted tail', 'a fin', 'no tail', 'a lizard tail', 'a lightning tail', 'a burning tail', 'two tails'],
    coat: ['a plain coat', 'a pale belly', 'spots', 'stripes', 'a mask', 'socks', 'a cap of fur', 'two halves', 'bands', 'an eye patch', 'drips', 'a heart on it', 'painted bones'],
    colour: ['apricot fur', 'coral fur', 'rose fur', 'plum fur', 'periwinkle fur', 'sky blue fur', 'teal fur', 'leaf green fur', 'moss green fur', 'butter yellow fur', 'cocoa fur', 'slate fur', 'snowy fur', 'midnight fur'],
    second: ['a touch of cream', 'a touch of snow', 'a touch of peach', 'a touch of blossom', 'a touch of lilac', 'a touch of ice', 'a touch of mint', 'a touch of lemon', 'a touch of sand', 'a touch of cherry', 'a touch of dusk', 'a touch of bark'],
    size: ['a small build', 'a middling build', 'a big build'],
    back: ['a bare back', 'spines', 'bat wings', 'moth wings', 'a snail shell', 'feathered wings', 'crystals on its back', 'a garden on its back'],
    top: ['a bare head', 'a tuft of hair', 'a mohawk', 'one long horn', 'feelers', 'a flower on its head', 'a candle on its head', 'a crown'],
    skin: ['smooth skin', 'fluffy fur', 'wool', 'scales', 'a jelly skin', 'shaggy hair', 'a starry skin', 'a golden skin'],
  };
  // A habit in one word, as somebody who does it, and as a line about it.
  const HABITS = {
    digger: ['Digger', 'digs tunnels', 'Digs wherever the earth is soft.'],
    glower: ['Glower', 'glows', 'Shines when it is happy and not alone.'],
    hoarder: ['Hoarder', 'collects shiny things', 'Carries everything shiny home and guards it.'],
    copycat: ['Copycat', 'copies everybody', 'Does what it sees others do.'],
    sleepwalker: ['Sleepwalker', 'walks in its sleep', 'Walks through the dark with its eyes shut.'],
    floater: ['Floater', 'floats when startled', 'Fills up with air when something is loud.'],
    singer: ['Singer', 'sings', 'Sings from anything high. Loves company.'],
    gardener: ['Gardener', 'grows things', 'Plants something wherever there is a hole.'],
    cook: ['Cook', 'cooks', 'Takes food to a warm place and stirs.'],
    stacker: ['Stacker', 'builds towers', 'Puts one thing on top of the next.'],
    climber: ['Climber', 'climbs up everything', 'Wants to be higher than it is.'],
    shy: ['Shy one', 'hides', 'Hides from noise, and dances when nobody looks.'],
  };
  const TIER = { n: '', c: '', u: 'uncommon', r: 'rare', x: 'very rare' };

  /** A gene, as { k, v }, the way a letter says it: "a curly tail", or for a habit "digs tunnels". */
  const say = ({ k, v }) => (k === 'habit' ? HABITS[v][1] : NAMES[k][v]);
  /** The same as a label: "Curly tail", "Digger". */
  const label = ({ k, v }) => {
    if (k === 'habit') return HABITS[v][0];
    const words = NAMES[k][v].replace(/^(an?|one|two) (?=\S)/, (m) => (/^a/.test(m) ? '' : m)).replace(/^touch of /, '');
    return words[0].toUpperCase() + words.slice(1);
  };
  const rarity = ({ k, v }) => (k === 'habit' ? '' : TIER[tierOf(k, v)]);
  /** "a, b and c" */
  const list = (all) => (all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}`);

  for (const slot of SLOTS) if (NAMES[slot].length !== LOOKS[slot].length) throw new Error(`names for ${slot}`);

  const api = { SLOT, NAMES, HABITS, say, label, rarity, list };
  parts.kiplingWords = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
