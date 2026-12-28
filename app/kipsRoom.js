// What the arcade brings into Kip's own room (api.kip.addCosmetics): the one Kipling that may stay on his desk. Its picture
// is rows of colour keys, worked out from its genes (arcade/kiplings/onDesk.js).
window.KipArcadeKipsRoom = function kipsRoom(api, parts) {
  'use strict';
  const can = typeof api.kip.addCosmetics === 'function'; // an older PolyKit does without
  let guest = null; // { piece, look }: the Kipling on his desk
  function invite(s) {
    const { find, formOf } = parts.kiplingLife;
    const k = s.home ? find(s, s.home) : null;
    const look = k ? JSON.stringify([k.id, k.name, k.genes, formOf(s, k), k.wear]) : null;
    if (guest?.look === look || (!guest && !k)) return;
    if (!k) { guest.piece.remove(); guest = null; return; }
    const picture = parts.kiplingOnDesk.picture({ id: k.id, genes: k.genes, form: formOf(s, k), wear: k.wear });
    const words = { name: k.name, description: 'Stays on his desk for as long as you like. Its home is the burrow.', label: `Pet ${k.name}` };
    if (guest) guest.piece.update('kipling', { ...words, picture });
    else guest = { piece: api.kip.addCosmetics([{ id: 'kipling', spot: 'desk', puff: 'heart', ...words, picture }]) };
    guest.look = look;
  }

  return {
    can,
    /** The burrow as it is now, or nothing when there is none yet. */
    changed(s) { if (can && s?.kips) invite(s); },
  };
};
