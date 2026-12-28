"""Bounce Back's one tune in three layers: base, to read and think over, and power, drums and bass, which the game fades in
once a block has what it needs, and boss, which comes with a boss and goes with it. The first two are one mix; the third is
a recording of its own over the same bars and chords, so that a new boss layer never touches the other two. The chords leave room for five notes, D F G A C, because the game plays them, one a step,
as a combo climbs: none of them stands a half step above a chord.

    python .music/bounce.py <work folder>
"""
from pathlib import Path

from band import Band, main, words

REST = '. . . . . . . . . . . . . . . .'
WHOLE = 'x---------------'
CHORDS = ['Dm7', 'Dm7', 'Bbadd9', 'Bbadd9', 'F6/9', 'F6/9', 'Gm7', 'C9sus4',
          'Dm7', 'Dm7', 'Bbadd9', 'Bbadd9', 'Gm7', 'Gm7', 'F6/9', 'C9sus4',
          'Gm7', 'Gm7', 'Dm7', 'Dm7', 'Bbadd9', 'Bbadd9', 'C9sus4', 'C9sus4',
          'Dm7', 'F6/9', 'Bbadd9', 'Bbadd9 C9sus4', 'Dm7', 'F6/9', 'Gm7', 'Gm7 C9sus4']
SECTIONS = [('roof', 8), ('wires', 8), ('water', 8), ('cord', 8)]


def bounce():
    b = Band('bounce', 'Tug the Cord', 100, SECTIONS, 'electronic/synthwave',
             'The power is out and the baker cannot bake, so the lodgers sit on a rug on the roof with a lunchbox on a trivet. Napkins billow on the '
             'line. The city under them is as quiet as a submarine; one gasket on the water tank ticks. Somebody tugs a cord out of a haystack of '
             'wires, tries it on the tongue, sparks, and sweeps the dead fuse into the dustpan.',
             [('rhythm', 'the gasket: one small tick that never lands on the first beat', 'tick, every section'),
              ('sounds', 'the submarine: a single bell with a long echo, and a bass clarinet for its horn', 'ping, every section; horn, water'),
              ('harmony', 'napkins on a line: the chords move, the five notes they hang from do not', 'every bar'),
              ('form', 'the tug: the last section pulls its chords twice as fast', 'cord')],
             words('bounce'), lufs=-16, layers={'base': ['tick', 'keys', 'pad', 'ping', 'horn'], 'power': ['drums', 'claps', 'bass', 'spark']})
    b.song.project['plan'] = {
        'identity': 'five notes that fit every chord, ticked by a plucked string off the beat, over a city with its lights out',
        'high_point': {'section': 'cord', 'means': 'the chords change twice as fast, the bass climbs in octaves and the spark runs in sixteenths'},
        'sections': [
            {'section': 'roof', 'sounds': ['tick', 'keys', 'pad', 'ping', 'drums', 'bass', 'spark']},
            {'section': 'wires', 'sounds': ['tick', 'keys', 'pad', 'ping', 'drums', 'claps', 'bass', 'spark'], 'differs': 'the tick doubles, claps on the backbeat'},
            {'section': 'water', 'sounds': ['tick', 'keys', 'pad', 'ping', 'horn', 'drums', 'bass', 'spark'], 'differs': 'a bass clarinet calls from below, the kick thins out'},
            {'section': 'cord', 'sounds': ['tick', 'keys', 'pad', 'ping', 'drums', 'claps', 'bass', 'spark'], 'harmony': 'faster', 'differs': 'two chords a bar at the turns, octaves in the bass'},
        ],
    }
    b.chords(CHORDS)

    # ------------------------------------------------ base: harmony and a pulse, nothing that asks to be followed
    tick = b.part('tick', 'rhythm', 'surge:factory/plucks/woody', -23, -0.25, -17, highpass=180, delay={'beats': 0.75, 'feedback': 0.35, 'send_db': -13, 'ping_pong': True})
    b.arp(tick, 1, ['..0...2..1....2.', '..0...2..3......', '..0...2..1....2.', '..1...3..2......'], bars=8, low=57, high=77, vel=64, length=1)
    b.arp(tick, 9, ['..0.1.2..1..3.2.', '..0.1.2..3....1.'], bars=8, low=57, high=77, vel=66, length=1)
    b.arp(tick, 17, ['..0......2......', '..1......3...2..'], bars=8, low=57, high=77, vel=60, length=1)
    b.arp(tick, 25, ['..0.1.2..1..3.2.', '..0.1.2..3..2.1.', '..1.2.3..2..4.3.', '..0.1.2..3..2.1.'], bars=8, low=57, high=77, vel=69, length=1)
    keys = b.part('keys', 'harmony', 'surge:factory/keys/ep_1', -24, 0.2, -16, highpass=130, lowpass=9000, wow_flutter={'wow_cents': 6, 'wow_hz': 0.5})
    b.comp(keys, 1, ['x---------......', '......o---------', 'x---------..o---', '......o-----....'], bars=8, low=53, high=69, voices=3, vel=62)
    b.comp(keys, 9, ['x---------o-----', '......o---------', 'x-----o-----....', '......o-----o---'], bars=8, low=53, high=69, voices=3, vel=64)
    b.comp(keys, 17, [WHOLE, '................'], bars=8, low=53, high=69, voices=3, vel=60)
    b.comp(keys, 25, ['x---------o-----', '......o---------', 'x-----o---------', 'x-------x-------'], bars=8, low=53, high=69, voices=3, vel=68)
    # a finger that answers the chord: one note over it, each time somewhere else in the bar
    b.arp(keys, 1, ['....3...........', '..........3.....', '......3.........', '............2...'], bars=16, low=62, high=77, vel=58, length=4)
    b.arp(keys, 17, ['....2.......3...', '........3.......'], bars=8, low=62, high=77, vel=54, length=4)
    b.arp(keys, 25, ['....3...........', '..........3...2.', '......3.........', '............3...'], bars=8, low=62, high=77, vel=62, length=4)
    pad = b.part('pad', 'texture', 'surge:cybersoda/pads/lush', -28, 0, -11, highpass=90, lowpass=3400)
    b.comp(pad, 1, [WHOLE], bars=32, low=50, high=69, voices=3, vel=58, tie=True)
    ping = b.part('ping', 'accent', 'iowa_perc 0:9', -29, 0.35, -9, bus='fx', highpass=400, delay={'beats': 1.5, 'feedback': 0.5, 'send_db': -9, 'ping_pong': True})
    b.tune(ping, 1, ['. . . . . . . . . . . . A5 . . .', REST, REST, '. . . . . . . . D6 . . . . . . .', REST, '. . . . . . . . . . . . G5 . . .', REST, REST], vel=66)
    b.tune(ping, 9, ['. . . . . . . . . . . . A5 . . .', REST, REST, '. . . . . . . . F6 . . . . . . .', REST, '. . . . D6 . . . . . . . G5 . . .', REST, REST], vel=66)
    b.tune(ping, 17, ['. . . . . . . . D6 . . . . . . .', REST, '. . . . . . . . . . . . A5 . . .', REST, REST, '. . . . . . . . F6 . . . . . . .', REST, '. . . . G5 . . . . . . . C6 . . .'], vel=68)
    b.tune(ping, 25, ['. . . . . . . . . . . . A5 . . .', REST, '. . . . . . . . D6 . . . . . . .', REST, '. . . . . . . . . . . . F6 . . .', REST, '. . . . . . . . G5 . . . . . . .', REST], vel=66)
    horn = b.part('horn', 'texture', 'iowa_winds 0:70', -27, -0.1, -12, highpass=55, lowpass=3000)
    b.tune(horn, 17, ['D3 = = = = = = = = = = = F3 = = =', 'G3 = = = = = = = = = = . . . . .', 'A3 = = = = = = = = = = = F3 = = =', 'D3 = = = = = = = = = = . . . . .',
                      'F3 = = = = = = = = = = = D3 = = =', 'Bb2 = = = = = = = = = = . . . . .', 'C3 = = = = = = = = = = = D3 = = =', 'G3 = = = = = = = = = . . . . . .'], vel=62)

    # ------------------------------------------------ power: what comes on with the lights
    drums = b.part('drums', 'drums', 'rusty', -17, 0, -22, compressor={'threshold_db': -24, 'ratio': 3, 'attack_ms': 12, 'release_ms': 90, 'makeup_db': 7})
    b.hits(drums, 1, {36: ['X.....x...x.....', 'X.....x.x.......'], 38: ['....X.......X..g', '....X..g....X...'], 42: ['x.o.x.o.x.o.x.oo', 'x.o.x.oox.o.x...'], 46: ['................', '..............o.'], 49: ['X...............', *['................'] * 7]}, bars=8, vel=-6)
    b.hits(drums, 9, {36: ['X.....x...x..x..', 'X.....x.x.....x.'], 38: [*['....X..g....X..g'] * 7, '....X..g..x.X.xX'], 42: ['x.oox.o.x.oox.o.'], 46: ['................', '..............x.'], 49: ['x...............', *['................'] * 7]}, bars=8, vel=-4)
    b.hits(drums, 17, {36: ['X...............', 'X.........x.....'], 37: ['....x.......x...'], 51: ['o...g...o...g.g.'], 38: [*['................'] * 7, '........o.o.xxXX']}, bars=8, vel=-10)
    b.hits(drums, 25, {36: ['X.....x...x..x..', 'X.....x.x.....x.'], 38: [*['....X..g....X..g'] * 7, '....X..g..x.X.xX'], 42: ['x.oox.oox.oox.o.'], 46: ['................', '..............x.'], 49: ['X...............', *['................'] * 3, 'x...............', *['................'] * 3]}, bars=8, vel=0)
    claps = b.part('claps', 'drums', 'machine:808', -25, 0.08, -15)
    b.hits(claps, 9, {39: ['....x.......x...']}, bars=8, vel=-4)
    b.hits(claps, 25, {39: ['....x.......x...']}, bars=8)
    b.hits(claps, 25, {70: ['g.g.o.g.g.g.o.gg']}, bars=8, vel=-12)
    bass = b.part('bass', 'bass', 'surge:luna/basses/waveshaper_bass', -18, 0, None, saturate=0.2, lowpass=3600, compressor={'threshold_db': -25, 'ratio': 3, 'attack_ms': 15, 'release_ms': 100, 'makeup_db': 6}, duck={'by': 'drums', 'keys': [36], 'depth_db': 3})
    b.bass(bass, 1, ['R-----R-----8-..', 'R-----R-----5-..'], bars=8, vel=90, gate=0.85)
    b.bass(bass, 9, ['R-----R-..R-8-..', 'R-----R-..5-8-a.'], bars=8, vel=92, gate=0.85)
    b.bass(bass, 17, ['R---------------', 'R---------5---..'], bars=8, vel=84)
    b.bass(bass, 25, ['R-R-8-R-R-8-R-8-', 'R-R-8-R-R-8-5-8-'], bars=8, vel=96, gate=0.8)
    spark = b.part('spark', 'texture', 'surge:factory/plucks/square_pop', -27, 0.3, -15, bus='fx', highpass=300, delay={'beats': 0.75, 'feedback': 0.3, 'send_db': -14, 'ping_pong': True}, duck={'by': 'drums', 'keys': [36], 'depth_db': 3})
    b.arp(spark, 1, ['0..1..2.3..2..1.'], bars=8, low=62, high=82, vel=62, length=1)
    b.arp(spark, 9, ['0.12..2.3.21..1.'], bars=8, low=62, high=82, vel=64, length=1)
    b.arp(spark, 17, ['0...1...2...3...'], bars=8, low=62, high=82, vel=56, length=2)
    b.arp(spark, 25, ['0123210123214321', '0123210123213210'], bars=8, low=62, high=82, vel=66, length=1)
    b.song.decisions_from(str(Path(__file__).parent / 'bounce-decisions.md'))
    return b


def boss():
    b = Band('bounce_boss', 'Tug the Cord: It Tugs Back', 100, SECTIONS, 'electronic/synthwave',
             'Something on the roof tugs back at the cord. It is heavier than a baker and it sweeps the lodgers\' lunch off the trivet; the napkins fly, '
             'the submarine under the quiet city turns out to be awake, and the dustpan becomes a drum.',
             [('melody', 'the thing that tugs back: a low tune in short steps that keeps returning to its first note', 'theme, every section'),
              ('rhythm', 'the dustpan as a drum: heavy, on the beat and just before it', 'war, every section'),
              ('sounds', 'the submarine awake: a growl that gallops under everything', 'growl, every section')],
             words('bounce'), lufs=-16)
    b.song.project['plan'] = {
        'identity': 'a trombone that stalks through the five notes of the tune, over a gallop',
        'high_point': {'section': 'cord', 'means': 'the theme goes up an octave at its end, the drum doubles'},
        'sections': [
            {'section': 'roof', 'sounds': ['theme', 'growl', 'war', 'timp', 'shiver'], 'leads': 'theme'},
            {'section': 'wires', 'sounds': ['theme', 'growl', 'war', 'timp', 'stabs', 'shiver'], 'leads': 'theme', 'differs': 'brass answers the theme'},
            {'section': 'water', 'sounds': ['theme', 'war', 'timp', 'stabs', 'shiver'], 'leads': 'theme', 'differs': 'the gallop stops and the theme is held long'},
            {'section': 'cord', 'sounds': ['theme', 'growl', 'war', 'timp', 'stabs', 'shiver'], 'leads': 'theme', 'differs': 'everything, and the drum twice as often'},
        ],
    }
    b.chords(CHORDS)
    theme = b.part('theme', 'melody', 'default 0:57', -15, -0.1, -17, highpass=90, saturate=0.15)
    stalk = ['D3 . . D3 F3 . D3 . G3 . F3 . D3 . C3 .', 'D3 . . D3 F3 . A3 = = = G3 . F3 . . .', 'D3 . . D3 F3 . D3 . G3 . F3 . D3 . F3 .', 'D3 = = . C3 . D3 = = = . . . . . .']
    b.tune(theme, 1, [*stalk, 'F3 . . F3 G3 . F3 . A3 . G3 . F3 . D3 .', 'F3 . . F3 G3 . C4 = = = A3 . G3 . . .', 'G3 . . G3 F3 . G3 . D3 . F3 . G3 . F3 .', 'G3 = = . F3 . G3 = = = . . C3 . C3 .'], vel=88)
    b.tune(theme, 9, [*stalk, 'G3 . . G3 F3 . G3 . A3 . G3 . F3 . D3 .', 'G3 . . G3 F3 . D3 = = = F3 . G3 . . .', 'A3 . . A3 G3 . F3 . G3 . F3 . D3 . C3 .', 'G3 = = . F3 . G3 = = = . . C3 . C3 .'], vel=92)
    b.tune(theme, 17, ['G3 = = = = = = = F3 = = = D3 = = =', 'G3 = = = = = = = = = . . . . . .', 'A3 = = = = = = = F3 = = = D3 = = =', 'A3 = = = = = = = = = . . . . . .',
                       'D3 = = = = = = = F3 = = = G3 = = =', 'F3 = = = = = = = = = . . . . . .', 'G3 = = = = = = = A3 = = = C4 = = =', 'D4 = = = C4 = = = G3 . G3 . C3 . C3 .'], vel=84)
    b.tune(theme, 25, ['D3 . . D3 F3 . D3 . G3 . F3 . D3 . C3 .', 'F3 . . F3 A3 . C4 = = = A3 . G3 . . .', 'D3 . . D3 F3 . D3 . G3 . F3 . D3 . F3 .', 'D3 . F3 . G3 . F3 . G3 . F3 . C3 . C3 .',
                       'D3 . . D3 F3 . D3 . G3 . F3 . D3 . C3 .', 'F3 . . F3 A3 . C4 = = = D4 . C4 . . .', 'D4 . . D4 C4 . A3 . G3 . F3 . G3 . A3 .', 'G3 . F3 . D3 . G3 . F3 . G3 . C3 . C3 .'], vel=96)
    growl = b.part('growl', 'bass', 'surge:cybersoda/basses/growl', -21, 0.12, None, highpass=70, lowpass=2600, saturate=0.3)
    b.bass(growl, 1, ['R.RRR.RRR.RRR.8.', 'R.RRR.RRR.RR5.8.'], bars=8, low=40, vel=78, gate=0.7)
    b.bass(growl, 9, ['R.RRR.RRR.RR8.5.', 'R.RRR.RRR.RR5.8.'], bars=8, low=40, vel=82, gate=0.7)
    b.bass(growl, 25, ['R.RRR.RRR.RR8.5.', 'RRR.RRR.R.8.5.8.'], bars=8, low=40, vel=88, gate=0.7)
    war = b.part('war', 'drums', 'default 8:116', -17, 0, -15, highpass=32)
    b.hits(war, 1, {38: ['X.....x.....x...', 'X.....x...x.....']}, bars=16, vel=0)
    b.hits(war, 17, {38: ['X...............', 'X...........x.x.']}, bars=8, vel=-4)
    b.hits(war, 25, {38: ['X.....x.X...x.x.', 'X..x..x.X.x.x.x.']}, bars=8, vel=4)
    timp = b.part('timp', 'accent', 'default 0:47', -21, 0.2, -13, highpass=45)
    b.bass(timp, 1, ['................', '..........R.R.R.'], bars=8, low=36, vel=80)
    b.bass(timp, 9, ['................', '........R.RRR.R.'], bars=8, low=36, vel=84)
    b.bass(timp, 17, ['R-------........', '........R.R.R.R.'], bars=8, low=36, vel=78)
    b.bass(timp, 25, ['............R.R.', '........RRRRR.R.'], bars=8, low=36, vel=90)
    stabs = b.part('stabs', 'harmony', 'surge:luna/brass/saw_difference_brass', -23, -0.25, -14, highpass=160, lowpass=6500)
    b.comp(stabs, 9, ['................', '............o-x-'], bars=8, low=53, high=69, voices=3, vel=78, gate=0.6)
    b.comp(stabs, 17, ['............x---', '..........x-----'], bars=8, low=53, high=69, voices=3, vel=70)
    b.comp(stabs, 25, ['......x-......x-', '............x-x-'], bars=8, low=53, high=69, voices=3, vel=84, gate=0.6)
    shiver = b.part('shiver', 'texture', 'default 0:44', -27, 0.3, -11, highpass=175)
    b.comp(shiver, 1, [WHOLE], bars=32, low=65, high=81, voices=3, vel=54, tie=True)
    b.song.decisions_from(str(Path(__file__).parent / 'bounce-boss-decisions.md'))
    return b


if __name__ == '__main__':
    main({'bounce': bounce, 'bounce_boss': boss}, Path(__file__).parent.parent / 'music')
