// Kip Break Arcade: the songs of Lo-Fi Beat Tapper as notes. The recordings in music/ are made from this same list
// (.music/lofi.py), so what you tap is the tune you hear. One entry a bar, sixteen steps each: a note, '.' for a rest,
// '=' while the note before it is held. The data between the markers is plain JSON.
(function (root) {
  'use strict';
  const inNode = typeof module !== 'undefined' && Boolean(module.exports);
  const parts = (root.KipArcadeParts = root.KipArcadeParts || {});

  const LOFI_SONGS = /*songs*/{
    "rain": {
      "name": "Rain on Antennas",
      "beatMs": 650,
      "chords": ["Bbmaj7", "Am7", "Gm7 C7", "Fmaj7", "Bbmaj7", "Am7", "Gm7 C7", "Fmaj7", "Bbmaj7", "Am7", "Gm7 C7", "Fmaj7", "Bbmaj7", "Am7", "Gm7 C7", "Fmaj7",
        "Dm7", "Gm7", "C7", "Fmaj7", "Bbmaj7", "Em7b5 A7", "Dm7", "Cm7 F7", "Bbmaj7", "Am7", "Gm7 C7", "Fmaj7", "Bbmaj7", "Am7", "Gm7 C7", "Fmaj7"],
      "lead": [
        "D5 . . . . . C5 Bb4 A4 = = = . . . .", ". . . . C5 Bb4 A4 . G4 = = = . . E4 .", "F4 . . . A4 . . . Bb4 C5 D5 . C5 . Bb4 .", "A4 = = = = = . . . . . . C5 . D5 .",
        "F5 . . . . . E5 . D5 = = = . . . .", ". . . . E5 . D5 . C5 = = = . . A4 .", "Bb4 . . A4 . . G4 . . . E4 F4 G4 . A4 .", "F4 = = = = = . . . . A4 Bb4 C5 Bb4 A4 .",
        "D5 . . D5 . . C5 Bb4 A4 . C5 . A4 G4 F4 .", "G4 . . . C5 Bb4 A4 . G4 = = = . . E4 .", "F4 . G4 . A4 . . . Bb4 C5 D5 . C5 . Bb4 .", "A4 = = = . . C5 . . . A4 Bb4 C5 . D5 .",
        "F5 . . F5 . . E5 . D5 E5 F5 E5 D5 . C5 .", "E5 . . . D5 . C5 Bb4 A4 = = = . . C5 .", "Bb4 . . A4 . . G4 A4 Bb4 C5 D5 . E5 F5 G5 .", "F5 = = = = = = = . . . . . . . .",
        "A4 . . . D5 . . E5 F5 = = = E5 . D5 .", "D5 . . Bb4 . . G4 . . . . . Bb4 C5 D5 .", "E5 . . . D5 . . . C5 . Bb4 A4 G4 . . .", "A4 = = = . . . . C5 Bb4 A4 Bb4 C5 . F5 .",
        "D5 . . . F5 . . G5 A5 = = = G5 . F5 .", "G5 . . E5 . . D5 . C#5 . . . E5 F5 G5 .", "F5 = = = . . D5 . A4 . . . D5 . . .", "Eb5 . . . D5 . C5 Bb4 A4 Bb4 C5 D5 Eb5 . . .",
        "D5 E5 F5 E5 D5 . C5 Bb4 A4 = = = . . . .", ". . E5 D5 C5 Bb4 A4 . G4 = = = . . E4 .", "F4 . . . A4 . . . Bb4 C5 D5 . C5 . Bb4 .", "A4 . . C5 . . F5 . . . . . C5 . D5 .",
        "F5 . . A5 . . F5 E5 D5 = = = . . . .", "E5 . . G5 . . E5 D5 C5 = = = . . A4 .", "Bb4 . A4 . G4 . A4 . Bb4 . C5 . D5 . E5 .", "F5 = = = C5 Bb4 A4 G4 F4 = = = . . . ."
      ]
    },
    "bus": {
      "name": "Last Bus Home",
      "beatMs": 600,
      "chords": ["Dm7", "G7", "Cmaj7", "Am7", "Dm7", "G7", "Cmaj7", "A7", "Dm7", "G7", "Cmaj7", "Am7", "Dm7", "G7", "Em7", "Cmaj7",
        "Fmaj7", "Em7", "Dm7 G7", "Cmaj7 C7", "Fmaj7", "Fm6", "Em7 A7", "Dm7 G7", "Dm7", "G7", "Cmaj7", "Am7", "Dm7", "G7", "Cmaj7", "Cmaj7"],
      "lead": [
        "F5 . . . E5 . D5 . . . A4 B4 C5 . D5 .", "B4 . . D5 . . F5 . E5 = = = . . D5 .", "E5 . . . G5 F5 E5 . . . B4 C5 D5 . C5 .", "A4 = = = = = . . C5 . . . E5 F5 G5 .",
        "A5 . . . G5 . F5 . . . D5 E5 F5 G5 A5 .", "G5 . . F5 . . D5 . E5 = = = . . B4 .", "C5 . D5 . E5 F5 G5 . . . E5 . D5 . C5 .", "C#5 = = = E5 . . . G5 . . . E5 . . .",
        "F5 . F5 . E5 . D5 . A4 . . . C5 . D5 .", "B4 . . D5 . . F5 . E5 . D5 C5 B4 C5 D5 .", "E5 . . E5 . . G5 F5 E5 . . . D5 . C5 .", "A4 B4 C5 D5 E5 . . . G5 = = = . . E5 .",
        "A5 . . A5 . . G5 . F5 E5 D5 . F5 G5 A5 .", "B5 . . . A5 . G5 . F5 E5 D5 E5 F5 . G5 .", "E5 . . G5 . . E5 . D5 C5 B4 . A4 . B4 .", "C5 = = = = = = = . . . . . . . .",
        "A4 . . . C5 . . D5 E5 = = = . . C5 .", "B4 . . . D5 . . F5 G5 = = = . . D5 .", "F5 . E5 . D5 . . . B4 C5 D5 E5 F5 . . .", "E5 = = = . . . . Bb4 . C5 D5 E5 F5 G5 .",
        "A5 . . . G5 F5 E5 D5 C5 = = = . . E5 .", "Ab5 . . . G5 . F5 . D5 = = = . . F5 .", "G5 . . E5 . . B4 . C#5 D5 E5 F5 G5 . A5 .", "F5 . . . D5 . . . B4 C5 D5 F5 G5 . . .",
        "F5 G5 A5 G5 F5 E5 D5 . . . A4 B4 C5 . D5 .", "B4 . . D5 . . F5 . E5 = = = . . D5 .", "E5 F5 G5 . B5 A5 G5 F5 E5 . . . D5 . C5 .", "A4 . . C5 . . E5 . . . . . G5 . A5 .",
        "C6 . . A5 . . F5 E5 D5 . . . F5 G5 A5 .", "B5 . . G5 . . F5 E5 D5 . . . F5 . G5 .", "E5 . D5 . C5 . D5 . E5 F5 G5 . A5 . B5 .", "C6 = = = G5 F5 E5 D5 C5 = = = . . . ."
      ]
    }
  }/*songs*/;

  const STEPS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const pitchOf = (name) => { const [, n, sign, octave] = /^([A-G])([#b]?)(\d)$/.exec(name); return 12 * (Number(octave) + 1) + STEPS[n] + (sign === '#' ? 1 : sign === 'b' ? -1 : 0); };

  /** A song's tune: [{ at: sixteenths from its first bar, len, pitch }]. */
  function songNotes(song) {
    const out = [];
    song.lead.forEach((bar, b) => bar.split(' ').forEach((s, i) => {
      if (s === '=') out[out.length - 1].len += 1;
      else if (s !== '.') out.push({ at: b * 16 + i, len: 1, pitch: pitchOf(s) });
    }));
    return out;
  }

  const api = { LOFI_SONGS, songNotes };
  parts.songs = api;
  if (inNode) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
