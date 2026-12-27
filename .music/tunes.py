"""The arcade's other tunes: the hall and four games.

    python .music/tunes.py <work folder> [hall|planet_jam|overdue|signal_untangle|late_lecture]
"""
from pathlib import Path

from band import Band, main, words

FOUR = 'x---------------'


def hall():
    b = Band('hall', 'Mind the Carpet', 112, [('floor', 8), ('upstairs', 8), ('again', 8)], 'electronic/chiptune',
             'Up a ladder in the attic over the arcade a scarecrow keeps a notebook of high scores. At night it pounces, does a backflip through '
             'a canyon of beige cement and carpet, and is paid in figs, mint and one truffle.',
             [('rhythm', 'the pounce: the bass lands just before the third beat', 'bass'), ('sounds', 'the machines on the floor: a pulse wave leads', 'floor, again'),
              ('form', 'up the ladder and down: a sax takes the middle', 'upstairs')], words('hall'), lufs=-16)
    a = ['Gm7', 'C9', 'Gm7', 'C9', 'Ebmaj7', 'F6', 'Gm7', 'D7#9']
    b.chords([*a, 'Cm7', 'F9', 'Bbmaj7', 'Ebmaj7', 'Am7b5', 'D7b9', 'Gm7', 'D7#9', *a])
    tune = ['G4 . . Bb4 . . C5 . D5 . . C5 . . Bb4 .', 'C5 . . Bb4 . . G4 . E4 = = . . . F4 .', 'G4 . . Bb4 . . C5 . D5 . F5 . D5 . C5 .', 'D5 . C5 . Bb4 . C5 . G4 = = = . . . .',
            'Bb4 . . D5 . . F5 . G5 . . F5 . . D5 .', 'C5 . . A4 . . F4 . A4 . C5 . F5 . . .', 'G5 . F5 . D5 . C5 . Bb4 . . C5 . . D5 .']
    lead = b.part('lead', 'melody', 'synth:chip_pulse25', -23, 0.05, -20, swing=0.54, lowpass=7500, delay={'beats': 0.75, 'feedback': 0.3, 'send_db': -14, 'ping_pong': True})
    b.tune(lead, 1, [*tune, 'F5 . . . D5 . . . F#4 . A4 . C5 . . .'], vel=84)
    b.tune(lead, 17, [*tune, 'D5 . C5 . Bb4 . A4 . F#4 . A4 . C5 . D5 .'], vel=88)
    sax = b.part('sax', 'melody', 'vcsl_winds 0:64', -21, -0.05, -15, swing=0.54, highpass=180)
    b.tune(sax, 9, ['Eb5 = = = = = D5 . C5 . . . G4 . Bb4 .', 'A4 = = = = = . . C5 . D5 . Eb5 . F5 .', 'D5 = = = = = C5 . Bb4 . . . F4 . A4 .', 'G4 = = = = = . . Bb4 . C5 . D5 . Eb5 .',
                    'C5 = = = Eb5 = = . C5 . . A4 . . G4 .', 'F#4 = = = A4 = = . C5 . . Eb5 . . D5 .', 'G4 = = = = = = = . . D5 . C5 . Bb4 .', '. . . . Bb4 . C5 . D5 . F5 . F#5 . A5 .'], vel=84)
    drums = b.part('drums', 'drums', 'rusty', -18, 0, -24, swing=0.54, compressor={'threshold_db': -24, 'ratio': 3, 'attack_ms': 12, 'release_ms': 90, 'makeup_db': 7})
    b.hits(drums, 1, {36: ['X..x..x...x..x..', 'X..x..x...x.....'], 38: ['....X..g.g..X..g', '....X..g.g..X.go'], 42: ['x.o.x.oox.o.x.o.', 'x.o.x.oox.o.x...'], 46: ['................', '..............x.'],
                      49: ['X...............', *['................'] * 7]}, bars=24, vel=-4)
    bass = b.part('bass', 'bass', 'bass_darkblack 0:33', -19, 0, None, swing=0.54, saturate=0.2, compressor={'threshold_db': -25, 'ratio': 3, 'attack_ms': 15, 'release_ms': 100, 'makeup_db': 7})
    b.bass(bass, 1, ['R..R..8.R..7.8.5', 'R..R..8...R.3.5.', 'R..R..8.R..7.8.5', 'R..R..8.R.5.3.a.'], bars=24, vel=94, gate=0.8)
    clav = b.part('clav', 'rhythm', 'vcsl_keys 0:7', -26, 0.35, -22, swing=0.54, highpass=250, lowpass=6000)
    b.comp(clav, 1, ['..x..x.x..x..x.o', '..x..x.x..x.x.x.'], bars=24, low=55, high=79, voices=3, vel=70, gate=0.6)
    keys = b.part('keys', 'harmony', 'surge:factory/keys/ep_1', -27, -0.3, -17, swing=0.54, highpass=160)
    b.comp(keys, 1, ['x-----x---------', 'x-----x-----x---'], bars=24, low=52, high=72, vel=62)
    claps = b.part('claps', 'rhythm', 'machine:808', -27, 0.1, -16)
    b.hits(claps, 17, {39: ['....x.......x...']}, bars=8)
    brass = b.part('brass', 'accent', 'vsco 0:62', -25, 0.25, -16, highpass=160)
    b.comp(brass, 17, ['................', '......x-......x-', '................', '..........x-x-..'], bars=8, low=55, high=79, voices=3, vel=84)
    return b


def planet_jam():
    b = Band('planet_jam', 'Preserves', 150, [('orchard', 16), ('dark', 16), ('jar', 16)], 'game/town',
             'A florist with an orchard on the far side of the Moon makes jam. The planets come up the hill in a wheelbarrow, on a winch, muddy as '
             'pumpkins: a pomegranate for Mars, an oyster for Pluto. A walrus in paisley crouches by the jar. At halftime everyone waltzes.',
             [('rhythm', 'the waltz at halftime: three in a bar all the way', 'every section'), ('sounds', 'round, hollow things for planets: ocarina, kalimba, plucked strings', 'every section'),
              ('harmony', 'the far side: the fourth chord turned minor', 'bars 12, 26, 44')], words('planet_jam'), meter=(3, 4), lufs=-17)
    a = ['Fmaj7', 'Fmaj7', 'Dm7', 'Dm7', 'Gm7', 'C7', 'Fmaj7', 'C7sus4', 'Fmaj7', 'F7', 'Bbmaj7', 'Bbm6']
    b.chords([*a, 'Am7', 'D7', 'Gm7', 'C7', 'Bbmaj7', 'C7', 'Am7', 'Dm7', 'Gm7', 'C7', 'Fmaj7', 'F7', 'Bbmaj7', 'Bbm6', 'Am7', 'D7', 'G7', 'G7', 'C7sus4', 'C7', *a, 'Gm7', 'C7', 'Fmaj7', 'C7'])
    tune = ['C5 = = = = = . . A4 . C5 .', 'F5 = = = = = = = . . . .', 'E5 = = = = = . . D5 . E5 .', 'A4 = = = = = = = . . . .', 'Bb4 . . . D5 . . . G5 . . .', 'F5 . . . E5 . . . C5 . . .', 'A4 = = = = = = = = = . .', '. . . . G4 . . . Bb4 . . .',
            'C5 = = = = = . . A4 . C5 .', 'Eb5 = = = = = = = . . . .', 'D5 . . . F5 . . . A5 . . .', 'G5 = = = F5 = = = Db5 . . .']
    first = [*tune, 'C5 = = = = = . . B4 . C5 .', 'F#5 = = = = = = = . . . .', 'G5 . . . F5 . . . D5 . . .', 'E5 . . . C5 . . . G4 . . .']
    last = [*tune, 'G5 . . . F5 . . . D5 . . .', 'E5 . . . G5 . . . Bb4 . . .', 'F5 = = = = = = = = = . .', '. . . . G4 . . . Bb4 . . .']
    lead = b.part('lead', 'melody', 'vcsl_winds 1:79', -21, 0, -13, highpass=250, delay={'beats': 1, 'feedback': 0.25, 'send_db': -18})
    b.tune(lead, 1, first, vel=84)
    b.tune(lead, 33, last, vel=88)
    bells = b.part('bells', 'countermelody', 'vsco 0:9', -30, 0.3, -12, highpass=500)
    b.tune(bells, 33, last, vel=66, up=12)
    strings = b.part('strings', 'melody', 'vsco 0:49', -23, -0.1, -12, highpass=180)
    b.tune(strings, 17, ['D5 = = = = = = = F5 = = =', 'E5 = = = = = = = C5 = = =', 'C5 = = = = = = = E5 = = =', 'A4 = = = = = = = . . . .', 'Bb4 = = = = = = = D5 = = =', 'G4 = = = Bb4 = = = E5 = = =', 'F5 = = = = = = = = = = =', 'Eb5 = = = = = = = . . . .',
                         'D5 = = = = = = = F5 = = =', 'Db5 = = = = = = = F5 = = =', 'E5 = = = = = = = G5 = = =', 'F#5 = = = = = = = D5 = = =', 'G5 = = = = = = = = = = =', 'F5 = = = = = = = B4 = = =', 'C5 = = = = = = = = = = =', '. . . . E5 = = = G5 = = ='], vel=76)
    low = b.part('low', 'bass', 'vsco_strings 2:42', -19, -0.1, -20)
    b.bass(low, 1, ['R---........', '5---........', 'R---........', 'R---....a---'], bars=48, low=36, vel=88)
    pah = b.part('pah', 'rhythm', 'vsco_strings 2:41', -24, 0.2, -18, highpass=150)
    b.comp(pah, 1, ['....x-..x-..'], bars=48, low=57, high=74, voices=3, vel=68)
    kalimba = b.part('kalimba', 'harmony', 'vcsl_world 1:108', -25, 0.4, -16, highpass=180, delay={'beats': 0.5, 'feedback': 0.3, 'send_db': -16, 'ping_pong': True})
    b.arp(kalimba, 1, ['0.1.2.3.2.1.', '..2.1.3...1.', '0.2.3.2.1.2.', '..1.3.2.....'], bars=16, low=62, high=79, vel=66, length=2)
    b.arp(kalimba, 33, ['0.1.2.3.2.1.', '1.2.3.2.3.1.', '0.2.3.2.1.2.', '1.3.2.1.2.3.'], bars=16, low=62, high=79, vel=70, length=2)
    pad = b.part('pad', 'texture', 'surge:factory/pads/newton_was_evil', -31, 0, -10, highpass=200, lowpass=5000)
    b.comp(pad, 1, ['x-----------'], bars=48, low=55, high=74, voices=3, vel=56, tie=True)
    drums = b.part('drums', 'drums', 'machine:808', -25, 0, -18, kit={'decay': 0.7})
    b.hits(drums, 1, {36: ['x...........', '............'], 70: ['..o.x.o.x.o.']}, bars=16, vel=-10)
    b.hits(drums, 17, {36: ['x...........']}, bars=16, vel=-14)
    b.hits(drums, 33, {36: ['x...........', 'x.......o...'], 37: ['....o...o...'], 70: ['..o.x.o.x.o.']}, bars=16, vel=-6)
    return b


def overdue():
    b = Band('overdue', 'Quiet, Please', 122, [('shelves', 8), ('ladder', 8), ('lamp', 8), ('shelves_again', 8)], 'jazz/swing',
             'After closing, the library takes its siesta. A mantis in a visor stitches spines, a bottle of ink steams by the lamp, whiteout dries on '
             'the date stamp. Something with one tusk tiptoes down the sidewalk between the shelves with a bookmark, in a huddle of late books.',
             [('rhythm', 'tiptoe: plucked and short, with holes where somebody listens', 'shelves, ladder'), ('harmony', 'the late fee: a dominant that comes a bar early', 'bars 5, 13'),
              ('sounds', 'bassoon for the one with the tusk, clarinet for the mantis', 'every section')], words('overdue'), lufs=-17)
    a = ['Am', 'Am', 'Dm', 'Am', 'F7', 'E7', 'Am', 'E7']
    b.chords([*a, 'Am', 'C7', 'Dm', 'Dm6', 'B7', 'E7', 'Am', 'Am', 'C6', 'G7', 'C6', 'A7', 'Dm', 'Am', 'B7', 'E7', *a[:7], 'Am E7'])
    creep = ['A3 . . . C4 . B3 . A3 . . . E3 . . .', '. . . . A3 . C4 . E4 . D#4 . E4 . . .', 'F4 . . . D4 . F4 . A4 . . . D4 . . .', 'E4 . . . C4 . . . A3 . . . . . . .', 'A4 . . . F4 . . . Eb4 . . . C4 . . .', 'B3 . . . G#3 . B3 . E4 . D4 . B3 . G#3 .', 'A3 . . . C4 . E4 . A4 . . . E4 . . .']
    bassoon = b.part('bassoon', 'melody', 'vsco 1:70', -20, -0.1, -15)
    b.tune(bassoon, 1, [*creep, 'E4 . D4 . B3 . G#3 . E3 . . . . . . .'], vel=88)
    b.tune(bassoon, 25, [*creep, 'A3 . . . E3 . . . G#3 . B3 . D4 . . .'], vel=92)
    clarinet = b.part('clarinet', 'melody', 'vsco 1:71', -21, 0.12, -15)
    b.tune(clarinet, 9, ['A4 . . . C5 . B4 . A4 . . . E4 . . .', 'Bb4 . . . E5 . . . G5 . . . E5 . C5 .', 'F5 . E5 . D5 . . . A4 . . . F4 . . .', 'D5 . C5 . B4 . A4 . F4 . . . A4 . . .',
                         'D#5 . . . F#5 . . . A5 . . . F#5 . D#5 .', 'E5 . . . D5 . C5 . B4 . A4 . G#4 . . .', 'A4 . . . E5 . . . C5 . A4 . E4 . . .', 'A4 . . . . . . . . . . . . . . .'], vel=86)
    b.tune(clarinet, 25, creep, vel=76, up=12)
    air = b.part('air', 'melody', 'vsco 0:71', -21, 0.05, -13)
    b.tune(air, 17, ['E5 = = = = = G5 . E5 . D5 . C5 . . .', 'D5 = = = = = F5 . D5 . B4 . G4 . . .', 'C5 . E5 . G5 . C6 . B5 . A5 . G5 . E5 .', 'G5 = = = E5 . C#5 . A4 = = = . . . .',
                    'F5 = = = = = A5 . F5 . E5 . D5 . . .', 'E5 = = = = = A5 . E5 . C5 . A4 . . .', 'D#5 . F#5 . A5 = = . F#5 . D#5 . B4 . . .', 'E5 . D5 . C5 . B4 . A4 . G#4 . F#4 . E4 .'], vel=82)
    low = b.part('low', 'bass', 'vsco_strings 2:42', -19, 0, -20)
    b.bass(low, 1, ['R---....5---....', 'R---....5-..8---'], bars=16, low=36, vel=88)
    b.bass(low, 17, ['R---5---8---5---', 'R---3---5---a---'], bars=8, low=36, vel=84)
    b.bass(low, 25, ['R---..R-5---....', 'R---....5---a---'], bars=8, low=36, vel=92)
    harpsi = b.part('harpsichord', 'rhythm', 'vcsl_keys 0:6', -25, 0.3, -18, highpass=200)
    b.comp(harpsi, 1, ['....x.......x...', '....x.....o.x...'], bars=16, low=57, high=74, voices=3, vel=66, gate=0.7)
    b.comp(harpsi, 17, ['..x...x...x...x.'], bars=8, low=57, high=74, voices=3, vel=64, gate=0.7)
    b.comp(harpsi, 25, ['....x..o....x...', '....x.....o.x.o.'], bars=8, low=57, high=74, voices=3, vel=70, gate=0.7)
    dust = b.part('dust', 'texture', 'vsco 0:9', -31, 0.35, -10, highpass=500)
    b.tune(dust, 4, ['. . . . . . . . . . E6 . C6 . A5 .'], vel=60)
    b.tune(dust, 16, ['. . . . A5 . C6 . E6 . A6 . . . . .'], vel=60)
    b.arp(dust, 17, ['0...2...1...3...', '3...1...2...0...'], bars=8, low=79, high=96, vel=54, length=3)
    b.tune(dust, 28, ['. . . . . . . . . . E6 . C6 . A5 .'], vel=60)
    ticks = b.part('ticks', 'drums', 'machine:808', -29, -0.25, -18, kit={'tune': 2, 'decay': 0.6})
    b.hits(ticks, 1, {37: ['x...o...x...o...'], 70: ['..g...g...g...go']}, bars=16, vel=-8)
    b.hits(ticks, 17, {70: ['o.g.x.g.o.g.x.g.']}, bars=8, vel=-6)
    b.hits(ticks, 25, {37: ['x..oo...x...o.o.'], 70: ['..g...g...g...go'], 36: ['x.......o.......']}, bars=8, vel=-4)
    return b


def signal_untangle():
    b = Band('signal_untangle', 'Channel Nothing', 84, [('dusk', 8), ('current', 8), ('dawn', 8)], 'electronic/ambient',
             'A projector left running in a field shows a chess game nobody finished. A jellyfish drifts under the awning, a ladybug walks the matte '
             'screen, cobwebs hold the buttons down, a faucet drips, far off a steamroller turns for home, and every sound rebounds off the hill.',
             [('sounds', 'the drip and its rebound: one bell with a long echo', 'ping, every other bar'), ('form', 'the picture comes in slowly: the tune only in the middle', 'current'),
              ('mix', 'matte: nothing bright above the pad', 'pad, arp')], words('signal_untangle'), lufs=-18)
    b.chords(['Em9', 'Em9', 'Cmaj9', 'Cmaj9', 'Am9', 'Am9', 'Bm7', 'Bm7', 'Cmaj7', 'D', 'Bm7', 'Em7', 'Am7', 'Bm7', 'Cmaj7', 'D7sus4', 'Em9', 'Em9', 'Cmaj9', 'Cmaj9', 'Am9', 'Am9', 'Bm7', 'Bm7'])
    lead = b.part('lead', 'melody', 'surge:zoozither/leads/add_wind', -22, 0, -10, highpass=200, delay={'beats': 0.75, 'feedback': 0.35, 'send_db': -14, 'ping_pong': True})
    b.tune(lead, 9, ['B4 = = = = = D5 = E5 = = = = = = =', 'F#5 = = = = = E5 = D5 = = = = = . .', 'B4 = = = = = = = A4 = = = D5 = = =', 'E5 = = = = = = = = = = = . . . .',
                     'C5 = = = = = E5 = G5 = = = = = = =', 'F#5 = = = = = D5 = B4 = = = = = . .', 'E5 = = = = = = = G5 = = = B5 = = =', 'A5 = = = = = = = G5 = = = E5 = = ='], vel=80)
    b.tune(lead, 17, ['B5 = = = = = = = = = = = . . . .'], vel=70)
    pad = b.part('pad', 'harmony', 'surge:factory/pads/newton_was_evil', -24, 0, -9, highpass=130, lowpass=4200)
    b.comp(pad, 1, [FOUR], bars=24, low=52, high=72, vel=64, tie=True)
    arp = b.part('arp', 'rhythm', 'surge:dan_maurer/plucks/comb_harp', -26, -0.3, -13, highpass=200, lowpass=6500, delay={'beats': 0.75, 'feedback': 0.45, 'send_db': -11, 'ping_pong': True})
    b.arp(arp, 1, ['0...2...3...1...', '..3...1...2...3.'], bars=4, low=59, high=83, vel=58, length=2)
    b.arp(arp, 5, ['0.2.3.1.2.3.1.2.', '3.1.2.0.1.2.3.1.'], bars=12, low=59, high=83, vel=62, length=2)
    b.arp(arp, 17, ['0.2.3.1.2...1...', '3...2.0.1...3...'], bars=8, low=59, high=83, vel=58, length=2)
    ping = b.part('ping', 'accent', 'iowa_perc 0:9', -27, 0.35, -8, delay={'beats': 1.5, 'feedback': 0.55, 'send_db': -8, 'ping_pong': True})
    b.tune(ping, 1, ['. . . . . . . . . . . . B5 . . .', *['. . . . . . . . . . . . . . . .'], '. . . . G5 . . . . . . . . . . .', *['. . . . . . . . . . . . . . . .'], '. . . . . . . . E6 . . . . . . .'], vel=70)
    b.tune(ping, 17, ['. . . . . . . . . . . . B5 . . .', *['. . . . . . . . . . . . . . . .'], '. . . . G5 . . . . . . . . . . .', *['. . . . . . . . . . . . . . . .'], '. . . . . . . . E6 . . . . . . .', *['. . . . . . . . . . . . . . . .'], '. . . . D6 . . . . . . . A5 . . .'], vel=66)
    bass = b.part('bass', 'bass', 'surge:factory/basses/sub_2', -21, 0, None, saturate=0.25)
    b.bass(bass, 1, ['R---------......', '..........R-5---'], bars=8, vel=84)
    b.bass(bass, 9, ['R-----R-....5---', 'R-----R-....a---'], bars=8, vel=88)
    b.bass(bass, 17, ['R---------......', '..........R-5---'], bars=8, vel=84)
    drums = b.part('drums', 'drums', 'machine:808', -24, 0, -14, lowpass=9000, kit={'decay': 0.8})
    b.hits(drums, 5, {36: ['x.....o.........', 'x.........o.....'], 37: ['........x.......'], 42: ['..o...o...o...og']}, bars=4, vel=-14)
    b.hits(drums, 9, {36: ['x.....x...o.....', 'x.........x..o..'], 37: ['........x.......', '........x.....g.'], 42: ['o.g.o.g.o.g.o.go']}, bars=8, vel=-8)
    b.hits(drums, 17, {36: ['x...............', '..........o.....'], 37: ['........o.......']}, bars=8, vel=-14)
    return b


def late_lecture():
    b = Band('late_lecture', 'Room Four Is That Way', 156, [('gate', 8), ('hedge', 8), ('clock_tower', 8), ('door', 8)], 'electronic/chiptune',
             'One hairpin, one sock, a jumpsuit back to front: out of the door. Past the daisies, over a sleeping caterpillar, round a tractor, down '
             'the lichen steps on a tin tray for a sled, with a dog that will not stop barking and a giraffe on the zoology lawn, prancing, leaves rustling.',
             [('rhythm', 'running feet: straight eighths under everything, a skip on the off-beats', 'bass, piano'), ('form', 'a long look at the clock before the last sprint', 'clock_tower'),
              ('sounds', 'an old console with a real band behind it', 'every section')], words('late_lecture'), lufs=-16)
    a = ['Am', 'F', 'G', 'Em', 'Am', 'F', 'G', 'E7']
    b.chords([*a, 'Am', 'F', 'G', 'Em', 'F', 'G', 'Am', 'Am', 'F', 'G', 'Em', 'Am', 'F', 'G', 'E7', 'E7', *a])
    run = ['A4 . E5 . D5 . C5 . B4 . C5 . A4 . E4 .', 'F4 . A4 . C5 . . . A4 . C5 . F5 . . .', 'G5 . F5 . E5 . D5 . B4 . D5 . G5 . . .', 'E5 = = = = = D5 . B4 . . . G4 . . .']
    sprint = [*run, 'A4 . E5 . D5 . C5 . B4 . C5 . E5 . A5 .', 'C6 . A5 . F5 . . . C5 . F5 . A5 . . .', 'B5 . A5 . G5 . F5 . D5 . F5 . G5 . B5 .', 'G#5 = = = = = E5 . B4 . D5 . E5 . . .']
    lead = b.part('lead', 'melody', 'synth:chip_square', -22, 0.05, -22, feel=False, lowpass=9000, delay={'beats': 0.5, 'feedback': 0.2, 'send_db': -17})
    b.tune(lead, 1, sprint, vel=88)
    b.tune(lead, 9, [*run, 'F5 . E5 . C5 . A4 . C5 . F5 . A5 . . .', 'G5 . F5 . D5 . B4 . D5 . G5 . B5 . . .', 'A5 . . . E5 . . . C5 . . . E5 . . .', 'A5 = = = . . . . . . . . . . . .'], vel=88)
    b.tune(lead, 25, sprint, vel=92)
    echo = b.part('echo', 'countermelody', 'synth:chip_pulse12', -29, -0.35, -22, feel=False, lowpass=8000)
    b.arp(echo, 9, ['0.1.2.3.2.1.2.3.'], bars=8, low=64, high=84, vel=70)
    b.arp(echo, 17, ['0123210123210123'], bars=8, low=64, high=84, vel=62)
    b.arp(echo, 25, ['0.1.2.3.2.1.2.3.', '3.2.1.0.1.2.3.4.'], bars=8, low=64, high=84, vel=74)
    brass = b.part('brass', 'melody', 'vsco 0:61', -21, 0, -14, highpass=150)
    b.tune(brass, 17, ['C5 = = = = = = = F5 = = = E5 . D5 .', 'D5 = = = = = = = G5 = = = F5 . E5 .', 'E5 = = = = = = = B4 = = = D5 . E5 .', 'C5 = = = = = = = A4 = = = . . . .',
                       'A5 = = = = = G5 . F5 = = = C5 . F5 .', 'B5 = = = = = A5 . G5 = = = D5 . G5 .', 'G#5 = = = = = = = E5 = = = B4 = = =', 'D5 . E5 . G#5 . B5 . G#5 . B5 . D6 . E6 .'], vel=88)
    stabs = b.part('stabs', 'accent', 'vsco 0:62', -24, 0.25, -17, highpass=160)
    b.comp(stabs, 9, ['x-............x-', '......x-........', 'x-............x-', '......x-....x-..'], bars=8, low=57, high=77, voices=3, vel=86)
    b.comp(stabs, 25, ['x-............x-', '......x-........', 'x-............x-', '......x-....x-..'], bars=8, low=57, high=77, voices=3, vel=92)
    bass = b.part('bass', 'bass', 'bass_darkblack 0:33', -19, 0, None, saturate=0.25, compressor={'threshold_db': -25, 'ratio': 3, 'attack_ms': 12, 'release_ms': 80, 'makeup_db': 7})
    b.bass(bass, 1, ['R-R-8-R-R-5-8-5-', 'R-R-8-R-5-5-3-a-'], bars=16, vel=96, gate=0.85)
    b.bass(bass, 17, ['R-R-R-R-R-R-R-R-', 'R-R-R-R-R-R-5-a-'], bars=8, vel=94, gate=0.85)
    b.bass(bass, 25, ['R-R-8-R-R-5-8-5-', 'R-R-8-R-5-5-3-a-'], bars=8, vel=100, gate=0.85)
    piano = b.part('piano', 'rhythm', 'piano_salamander 0:0', -24, 0.3, -20, highpass=250)
    b.comp(piano, 1, ['..x...x...x...x.'], bars=16, low=60, high=79, voices=3, vel=78, gate=0.7)
    b.comp(piano, 17, ['x-------x-------'], bars=8, low=57, high=76, voices=3, vel=70)
    b.comp(piano, 25, ['..x...x...x...x.'], bars=8, low=60, high=79, voices=3, vel=84, gate=0.7)
    drums = b.part('drums', 'drums', 'rusty', -17, 0, -24, compressor={'threshold_db': -23, 'ratio': 3.5, 'attack_ms': 10, 'release_ms': 80, 'makeup_db': 7})
    rest = '................'
    b.hits(drums, 1, {36: ['X.....x.X.......', 'X.....x.X.....x.'], 38: [*['....X.......X...'] * 7, '....X...x.xxXXXX'], 42: ['x.x.x.x.x.x.x.x.'], 49: ['X...............', *[rest] * 7]}, bars=16, vel=-2)
    b.hits(drums, 17, {36: ['X.......X.x.....'], 38: [*['........X.......'] * 6, '....x...x...x.x.', 'x.x.x.x.xxxxXXXX'], 51: ['x...x...x...x...'], 49: ['X...............', *[rest] * 7]}, bars=8, vel=-4)
    b.hits(drums, 25, {36: ['X.....x.X.....x.'], 38: [*['....X.......X...'] * 7, '....X...x.xxXXXX'], 42: ['x.x.x.x.x.x.x.x.'], 49: ['X...............', rest, rest, rest, 'x...............', rest, rest, rest]}, bars=8, vel=0)
    return b


if __name__ == '__main__':
    main({'hall': hall, 'planet_jam': planet_jam, 'overdue': overdue, 'signal_untangle': signal_untangle, 'late_lecture': late_lecture}, Path(__file__).parent.parent / 'music')
