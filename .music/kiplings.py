"""Kiplings: the tune of their room, in two layers over the same bars. `home` is always there: a finger-picked guitar, a
thumb piano that answers in the rests, an ocarina with the tune, and a thread of a pad. `radio` is the band that plays along once
the radio on the shelf is on: brushes, a double bass, a ukulele and a clarinet. The game only changes how loud each is
(arcade/kiplings/roomSound.js). Whatever the Kiplings say is on F G A C D, so the chords leave those five free: no chord
has an E, which would lie a half step under the F.

Three more belong to it. `kiplings_drill` is a piece of its own for while cards are asked: one calm piano tune over a guitar that
never stops. It is never heard together with the room (arcade/audio.js: one piece at a time). `kiplings_rooms` has one or two players for each of the other rooms, who join the band in the
nest while one is in there. `kiplings_olympics` is a piece of its own: a brass band that means well.

    python .music/kiplings.py <work folder> [ids]
"""
from pathlib import Path

from band import Band, main, words

REST = '. . . . . . . . . . . . . . . .'
WHOLE = 'x---------------'
CHORDS = ['F6/9', 'Dm7', 'Bbadd9', 'C9sus4', 'F6/9', 'Dm7', 'Gm7 C9sus4', 'F6/9',
          'F6/9', 'Dm7', 'Bbadd9', 'Gm7', 'F6/9', 'Bbadd9', 'Gm7 C9sus4', 'F6/9',
          'Bb6/9', 'F6/9', 'Gm7', 'Dm7', 'Bb6/9', 'F6/9', 'Gm7', 'C9sus4',
          'Dm7', 'Bbadd9', 'Gm7', 'C9sus4']
SECTIONS = [('stove', 8), ('marsh', 8), ('bingo', 8), ('daisy', 4)]
SWING = (0.58, 0.25)


def kiplings():
    b = Band('kiplings', 'Toffee on the Stove', 80, SECTIONS, 'game/town',
             'Under a hill by the marsh a pan of toffee stands on the stove. Somebody drops popcorn in the lid, and it goes off whenever it likes. '
             'A hen has clucked twice, and now the tune does. The mantis cleans its teeth with a daisy for a toothbrush, the sponge has a mushroom growing out of '
             'it, and one thread of a cobweb runs from wall to wall and never breaks. The radio, held together with a gasket, calls out bingo '
             'numbers, and the room answers.',
             [('rhythm', 'popcorn in the lid: the thumb piano goes off only where the ocarina breathes, and never on the first beat', 'pop, every section'),
              ('melody', 'the hen that clucks twice: the tune starts with one note said two times', 'sing, stove and bingo'),
              ('form', 'the radio is held together and holds together: its clarinet has no tune, only one low note a bar under the ocarina', 'call, every section'),
              ('sounds', 'the toothbrush: the drums are brushes', 'brushes, every section'),
              ('harmony', 'the thread of a cobweb: tones two chords share are held over the change', 'thread, every section')],
             words('kiplings'), lufs=-17, layers={'home': ['pick', 'pop', 'sing', 'thread'], 'radio': ['brushes', 'bass', 'strum', 'call']}, dynamics='wide')
    b.song.project['plan'] = {
        'identity': 'one note said twice and a step up, on an ocarina over a picked guitar, with a thumb piano in its rests',
        'high_point': {'section': 'bingo', 'means': 'the ocarina holds its highest note, C6, and the clarinet holds the lowest third under it'},
        'sections': [
            {'section': 'stove', 'sounds': ['pick', 'pop', 'sing', 'thread', 'brushes', 'bass', 'strum', 'call'], 'leads': 'sing'},
            {'section': 'marsh', 'sounds': ['pick', 'pop', 'sing', 'thread', 'brushes', 'bass', 'strum', 'call'], 'differs': 'the thumb piano has the tune first and the ocarina only ends it'},
            {'section': 'bingo', 'sounds': ['pick', 'pop', 'sing', 'thread', 'brushes', 'bass', 'strum', 'call'], 'leads': 'sing', 'differs': 'long notes, up to the highest, and the bass walks'},
            {'section': 'daisy', 'sounds': ['pick', 'pop', 'sing', 'thread', 'brushes', 'bass', 'strum', 'call'], 'differs': 'the tune is down to its two notes; the chords turn back to the start'},
        ],
    }
    b.chords(CHORDS)

    # ------------------------------------------------ home: what is there without the radio
    sing = b.part('sing', 'melody', 'vcsl_winds 0:79', -17.5, 0.12, -12, swing=SWING, highpass=300)
    b.tune(sing, 1, ['A4 . A4 . C5 = = = . . D5 = C5 = . .', 'A4 = = = . . F5 = D5 = = = . . . .', 'D5 . D5 . F5 = = = . . G5 = F5 = . .', 'D5 = = = C5 = = = = = . . . . . .',
                     'A4 . A4 . C5 = = = . . D5 = C5 = . .', 'D5 = = = . . F5 = A5 = = = . . . .', 'G5 = = F5 D5 = = = C5 = = D5 = . C5 .', 'F5 = = = = = = = . . . . . . . .'], vel=82)
    b.tune(sing, 13, ['A5 . A5 . G5 = = = . . F5 = D5 = . .', 'F5 = = = . . G5 = F5 = = = . . . .', 'D5 . D5 . F5 = = = G5 = = F5 = . D5 .', 'F5 = = = = = = = . . . . . . . .'], vel=80)
    b.tune(sing, 17, ['D5 = = = = = = = F5 = = = G5 = = =', 'A5 = = = = = = = = = G5 = F5 = . .', 'G5 = = = = = = = D5 = = = F5 = = =', 'A4 = = = C5 = = = D5 = = = . . . .',
                      'D5 = = = = = = = F5 = = = A5 = = =', 'C6 = = = = = = = = = A5 = G5 = . .', 'A5 = G5 = F5 = = = G5 = F5 = D5 = = =', 'G5 = = = = = = = = = . . . . . .'], vel=86)
    b.tune(sing, 25, ['D5 . D5 . . . . . . . . . . . . .', 'F5 . F5 . . . . . . . . . . . . .', 'D5 . D5 . F5 = = = . . . . . . . .', 'D5 = = = = = = = C5 = = = . . . .'], vel=74)
    pick = b.part('pick', 'harmony', 'iowa_guitar 0:24', -23, -0.18, -17, swing=SWING, highpass=44)
    b.bass(pick, 1, ['R-------5-------', 'R-------5-----5-'], bars=16, low=40, vel=74)
    b.bass(pick, 17, ['R-----5-8---5---', 'R-----5-8-------'], bars=8, low=40, vel=78)
    b.bass(pick, 25, ['R---------------', 'R-------5-------'], bars=4, low=40, vel=70)
    b.arp(pick, 1, ['..1.2.3...2.3.1.', '..1.3.2.....2.3.', '..1.2.3...2.3.1.', '..2.3.......2.1.'], bars=16, low=53, high=69, vel=62, length=2)
    b.arp(pick, 17, ['..1.2.3.4.3.2.1.', '..1.3.4...3.2.3.'], bars=8, low=53, high=69, vel=66, length=2)
    b.arp(pick, 25, ['....1...2...3...', '....2...3...1...'], bars=4, low=53, high=69, vel=60, length=4)
    pop = b.part('pop', 'rhythm', 'default 0:108', -22, 0.32, -14, swing=SWING, highpass=180)
    # two or three notes where the ocarina breathes, and nothing under it
    b.tune(pop, 4, ['. . . . . . . . . . . . F5 . A5 .'], vel=62)
    b.tune(pop, 8, ['. . . . . . . . . . A5 . C6 . A5 .'], vel=64)
    # the marsh: now it has the tune, two notes at a time
    b.tune(pop, 9, ['. . A4 . A4 . C5 . . . D5 . C5 . . .', '. . A4 . . . F5 . D5 . . . . . C5 .', '. . D5 . D5 . F5 . . . G5 . F5 . . .', '. . D5 . . . C5 . D5 . . . F5 . . .'], vel=74)
    b.tune(pop, 16, ['. . . . . . . . . . A5 . C6 . A5 .'], vel=64)
    b.tune(pop, 20, ['. . . . . . . . . . . . A5 . F5 .'], vel=62)
    b.tune(pop, 24, ['. . . . . . . . . . . . A5 . G5 .'], vel=62)
    b.tune(pop, 25, ['. . . . . . F5 . A5 . . . . . . .', '. . . . . . D5 . F5 . . . . . . .'], vel=60)
    thread = b.part('thread', 'texture', 'synth:warm_pad', -31, 0, -10, highpass=140, lowpass=3000)
    b.comp(thread, 1, [WHOLE], bars=28, low=55, high=69, voices=3, vel=54, tie=True)

    # ------------------------------------------------ radio: the band behind the dial
    dial = {'highpass': 210, 'lowpass': 5200, 'saturate': 0.15}
    brushes = b.part('brushes', 'drums', 'default 128:40', -18.5, 0.05, -20, swing=SWING, lowpass=11000)
    grooves = {36: ['X.......x.......', 'X.......x.....o.'], 40: ['o.......o.......'], 38: ['....X..g....X.g.', '....X..g....X..g'], 44: ['....x.......x...'], 42: ['x...x.o.x...x.o.', 'x...x.o.x.o.x...']}
    b.hits(brushes, 1, grooves, bars=16, vel=-8)
    b.hits(brushes, 17, {**grooves, 36: ['X.....x.x.......', 'X.....x.x...x...'], 38: [*['....X..g....X.gg'] * 7, '....X..g..x.x.xx']}, bars=8, vel=-3)
    b.hits(brushes, 25, {36: ['X...............', 'X.......x.......'], 38: ['............x...', '............x...', '............x.g.', '....x..g..x.x.xx'], 40: ['o.......o.......'], 44: ['....x.......x...']}, bars=4, vel=-10)
    bass = b.part('bass', 'bass', 'default 0:32', -18.5, 0, -26, swing=SWING, highpass=24, lowpass=4000)
    b.bass(bass, 1, ['R-----..5-----..', 'R-----..5---..a-', 'R-----..5-----..', 'R---..5-8---5-a-'], bars=16, vel=92, gate=0.92)
    b.bass(bass, 17, ['R---3---5---8---', 'R---5---8---5-a-'], bars=8, vel=94, gate=0.9)
    b.bass(bass, 25, ['R-------........', 'R-------5-------', 'R-------5-----a-', 'R---R---5---5-a-'], vel=88, gate=0.95)
    strum = b.part('strum', 'harmony', 'default 8:24', -24, 0.3, -18, swing=SWING, bus='fx', **dial)
    b.comp(strum, 1, ['....x-......x-o-', '....x-..o-..x-..'], bars=16, low=60, high=76, voices=4, vel=74, gate=0.7)
    b.comp(strum, 17, ['..o-x-..o-..x-o-', '....x-o-..o-x-o-'], bars=8, low=60, high=76, voices=4, vel=78, gate=0.7)
    b.comp(strum, 25, ['....x-------....', '....x-------....', '....x-......x-..', '....x-o-x-o-x-x-'], low=60, high=76, voices=4, vel=70, gate=0.8)
    # the clarinet has no tune of its own: it holds one low note a bar under the ocarina's
    call = b.part('call', 'harmony', 'vsco 0:71', -26, -0.28, -15, swing=SWING, bus='fx', **{**dial, 'highpass': 130})
    hold = lambda n: ' '.join([n] + ['='] * 13 + ['.', '.'])
    two = lambda m, n: ' '.join([m] + ['='] * 7 + [n] + ['='] * 5 + ['.', '.'])
    b.tune(call, 1, [hold('C4'), hold('D4'), hold('F4'), two('G4', 'F4'), hold('C4'), hold('D4'), two('D4', 'C4'), hold('C4')], vel=66)
    b.tune(call, 9, [hold('C4'), hold('D4'), hold('F4'), hold('D4'), hold('C4'), hold('D4'), two('D4', 'G4'), hold('F4')], vel=66)
    b.tune(call, 17, [hold('F4'), hold('A4'), hold('G4'), hold('F4'), hold('F4'), hold('A4'), hold('G4'), two('G4', 'F4')], vel=70)
    b.tune(call, 25, [hold('F4'), hold('F4'), hold('D4'), two('G4', 'F4')], vel=62)
    b.song.decisions_from(str(Path(__file__).parent / 'kiplings-decisions.md'))
    return b


DRILL_CHORDS = ['F6/9', 'Dm7', 'Bbadd9', 'C9sus4', 'F6/9', 'Dm7', 'Gm7', 'C9sus4',
                'Bbadd9', 'F6/9', 'Gm7', 'Dm7', 'Bbadd9', 'F6/9', 'Gm7', 'C9sus4',
                'Dm7', 'Bbadd9', 'F6/9', 'C9sus4', 'Dm7', 'Bbadd9', 'Gm7', 'C9sus4',
                'F6/9', 'Dm7', 'Bbadd9', 'C9sus4', 'F6/9', 'Dm7', 'Gm7 C9sus4', 'F6/9']


def drill():
    b = Band('kiplings_drill', 'Toffee on the Stove, Turned Down', 80, [('stove', 8), ('marsh', 8), ('bingo', 8), ('embers', 8)], 'game/town',
             'The same pan of toffee under the same hill by the marsh, but somebody is thinking, so the lid is on. The one thread of cobweb runs from wall to wall '
             'and never breaks: a guitar that picks the same way from the first bar to the last. An old piano has the tune, says it once and lets it ring. The '
             'popcorn goes off only where the piano is silent, and the toothbrush keeps very quiet time.',
             [('form', 'the thread that never breaks: one guitar figure carries every bar, so the piece is one thing and not several', 'pick, every section'),
              ('melody', 'the hen that clucks twice: the tune starts with one note said two times and a step up', 'piano, stove and embers'),
              ('rhythm', 'popcorn under the lid: the thumb piano plays two notes, and only where the tune rests', 'pop, four places')],
             words('kiplings'), lufs=-19, dynamics='wide')
    b.song.project['plan'] = {
        'identity': 'one calm piano tune over a guitar that never stops',
        'high_point': {'section': 'bingo', 'means': 'the piano reaches A5, its highest note, and holds the phrase longer'},
        'sections': [
            {'section': 'stove', 'sounds': ['piano', 'pick', 'bass', 'brushes', 'thread', 'pop'], 'leads': 'piano'},
            {'section': 'marsh', 'sounds': ['piano', 'pick', 'bass', 'brushes', 'thread', 'pop'], 'leads': 'piano', 'differs': 'the tune starts after the beat and comes down in long steps'},
            {'section': 'bingo', 'sounds': ['piano', 'pick', 'bass', 'brushes', 'thread', 'pop'], 'leads': 'piano', 'differs': 'the longest notes, over the minor chord, up to the highest'},
            {'section': 'embers', 'sounds': ['piano', 'pick', 'bass', 'brushes', 'thread'], 'leads': 'piano', 'differs': 'the first tune again, and this time it comes home'},
        ],
    }
    b.chords(DRILL_CHORDS)
    piano = b.part('piano', 'melody', 'piano_salamander 0:0', -19.5, 0.08, -15, swing=SWING, highpass=120, lowpass=7500)
    first = ['A4 = A4 = C5 = = = = = = = . . . .', '. . . . D5 = C5 = A4 = = = = = = =', 'D5 = D5 = F5 = = = = = = = . . . .', '. . . . D5 = C5 = G4 = = = = = = =']
    b.tune(piano, 1, [*first, 'A4 = A4 = C5 = = = = = = = . . . .', '. . . . D5 = F5 = D5 = = = C5 = = =', 'D5 = = = C5 = A4 = G4 = = = = = = =', 'F4 = = = G4 = = = = = = = . . . .'], vel=62)
    b.tune(piano, 9, ['. . D5 = = = F5 = = = = = D5 = = =', 'C5 = = = = = A4 = = = = = . . . .', '. . Bb4 = = = D5 = = = = = C5 = = =', 'A4 = = = = = F4 = = = = = . . . .',
                      '. . D5 = = = F5 = = = = = G5 = = =', 'F5 = = = = = C5 = = = = = . . . .', '. . Bb4 = = = A4 = = = = = F4 = = =', 'G4 = = = = = = = = = . . A4 = C5 ='], vel=60)
    b.tune(piano, 17, ['D5 = = = = = = = F5 = = = = = = =', 'G5 = F5 = D5 = = = = = = = = = . .', 'C5 = = = = = = = A4 = = = C5 = = =', 'D5 = = = = = = = = = = = . . . .',
                       'D5 = = = = = = = F5 = = = G5 = = =', 'A5 = = = = = G5 = F5 = = = = = = =', 'D5 = = = = = F5 = D5 = = = C5 = = =', 'D5 = = = C5 = = = G4 = = = = = . .'], vel=66)
    b.tune(piano, 25, [*first, 'A4 = A4 = C5 = = = = = = = . . . .', '. . . . D5 = C5 = A4 = = = F4 = = =', 'G4 = = = A4 = = = C5 = = = A4 = = =', 'F4 = = = = = = = = = = = . . . .'], vel=60)
    pick = b.part('pick', 'harmony', 'iowa_guitar 0:24', -25.5, -0.18, -17, swing=SWING, highpass=60)
    b.bass(pick, 1, ['R-------5-------'], bars=32, low=41, vel=62)
    b.arp(pick, 1, ['..1.2.1...1.2.1.', '..1.2.1...2.1.2.'], bars=32, low=53, high=67, voices=3, vel=54, length=2)
    bass = b.part('bass', 'bass', 'default 0:32', -21, 0, -26, highpass=30, lowpass=2600)
    b.bass(bass, 1, ['R-----------....', 'R-----------..5-'], bars=32, low=29, vel=74, gate=0.95)
    brushes = b.part('brushes', 'drums', 'default 128:40', -27, 0.05, -20, swing=SWING, lowpass=9000)
    b.hits(brushes, 1, {40: ['o.......o.......'], 44: ['....x.......x...']}, bars=32, vel=-14)
    pop = b.part('pop', 'accent', 'default 0:108', -25, 0.3, -13, swing=SWING, highpass=200)
    b.tune(pop, 8, ['. . . . . . . . . . . . C6 . A5 .'], vel=58)
    b.tune(pop, 12, ['. . . . . . . . . . . . A5 . C6 .'], vel=56)
    b.tune(pop, 20, ['. . . . . . . . . . . . C6 . D6 .'], vel=58)
    thread = b.part('thread', 'texture', 'synth:warm_pad', -30, 0, -10, highpass=160, lowpass=2000)
    b.comp(thread, 1, [WHOLE], bars=32, low=55, high=67, voices=3, vel=50, tie=True)
    b.song.decisions_from(str(Path(__file__).parent / 'kiplings-drill-decisions.md'))
    return b


def rooms():
    b = Band('kiplings_rooms', 'Toffee on the Stove, Through the House', 80, SECTIONS, 'game/town',
             'The smell of toffee goes through the whole hill. In the kitchen spoons keep time on the lid. By the marsh it drips from the roof into the pond. In the '
             'workshop somebody files a gasket in time. In the attic a music box plays under a cobweb, and on the stage an old piano has heard the bingo numbers '
             'and wants to join in.',
             [('sounds', 'one or two players for each room, each made of what is in it', 'every part'),
              ('rhythm', 'spoons on the popcorn lid', 'spoons'), ('harmony', 'drops from the roof fall on the tones of the chord, never on the tune', 'drops')],
             words('kiplings'), lufs=-20, layers={'kitchen': ['spoons', 'squeeze'], 'pond': ['drops'], 'workshop': ['pluck', 'tick'], 'attic': ['box'], 'stage': ['piano']}, dynamics='wide')
    b.song.project['plan'] = {
        'identity': 'one small player for each room, playing round the tune of the nest and never over it',
        'high_point': {'section': 'bingo', 'means': 'every player has its fullest pattern there'},
        'sections': [{'section': n, 'sounds': ['spoons', 'squeeze', 'drops', 'pluck', 'tick', 'box', 'piano'], **more} for n, more in
                     [('stove', {}), ('marsh', {'differs': 'sparser, a half bar later'}), ('bingo', {'differs': 'the fullest pattern of each'}), ('daisy', {'differs': 'one stroke a bar'})]],
    }
    b.chords(CHORDS)
    b.tunes += kiplings().tunes  # what they have to leave room for
    spoons = b.part('spoons', 'drums', 'default 128:0', -21, 0.25, -18, swing=SWING, highpass=200)
    b.hits(spoons, 1, {75: ['..x.x.....x.x...', '..x.x.....x.x.oo'], 76: ['......o.......o.']}, bars=8, vel=-16)
    b.hits(spoons, 9, {75: ['....x.......x.o.', '....x.....x.x...'], 81: ['o...............', '................']}, bars=8, vel=-18)
    b.hits(spoons, 17, {75: ['..x.x.o...x.x.oo', '..x.x.o.x.x.x...'], 76: ['......o.......o.'], 81: ['o...............', '................']}, bars=8, vel=-12)
    b.hits(spoons, 25, {75: ['....x...........', '....x.......x...'], 81: ['o...............', '................']}, bars=4, vel=-18)
    squeeze = b.part('squeeze', 'harmony', 'default 0:21', -27, -0.25, -15, swing=SWING, highpass=120, lowpass=5200)
    b.comp(squeeze, 1, ['....x---....x-..', '........x-------'], bars=8, low=57, high=72, voices=3, vel=60)
    b.comp(squeeze, 9, ['........x-------', '................'], bars=8, low=57, high=72, voices=3, vel=58)
    b.comp(squeeze, 17, ['x-------....x-..', '....x---x-------'], bars=8, low=57, high=74, voices=3, vel=64)
    b.comp(squeeze, 25, ['x---------------'], bars=4, low=57, high=72, voices=3, vel=56, tie=True)
    drops = b.part('drops', 'texture', 'default 0:11', -24, 0.1, -8, highpass=250, delay={'beats': 1.5, 'feedback': 0.4, 'send_db': -11, 'ping_pong': True})
    b.arp(drops, 1, ['......5.........', '..4..........6..', '................', '.........7......'], bars=8, low=60, high=76, vel=54, length=6)
    b.arp(drops, 9, ['.............5..', '................', '....6......4....', '................'], bars=8, low=60, high=76, vel=52, length=6)
    b.arp(drops, 17, ['..4...6.......5.', '.......7........', '..5......6......', '....4.......7...'], bars=8, low=60, high=76, vel=56, length=6)
    b.arp(drops, 25, ['......5.........', '................', '..........6.....', '................'], bars=4, low=60, high=76, vel=50, length=6)
    pluck = b.part('pluck', 'harmony', 'default 0:45', -23, 0.3, -17, swing=SWING, highpass=90)
    b.bass(pluck, 1, ['..R...5...R...5.', '..R...5...8...5.'], bars=8, low=52, vel=62, gate=0.5)
    b.bass(pluck, 9, ['......R.......5.', '..R...........5.'], bars=8, low=52, vel=58, gate=0.5)
    b.bass(pluck, 17, ['..R.3.5...8.5.3.', '..R.5.8...5...3.'], bars=8, low=52, vel=64, gate=0.5)
    b.bass(pluck, 25, ['......R.........', '......R.......5.'], bars=4, low=52, vel=56, gate=0.5)
    tick = b.part('tick', 'drums', 'default 128:0', -27, -0.35, -19, swing=SWING, highpass=900)
    b.hits(tick, 1, {77: ['x...x...x...x...'], 76: ['..o...o...o...o.'], 73: ['................', '............o...']}, bars=24, vel=-22)
    b.hits(tick, 25, {77: ['x.......x.......']}, bars=4, vel=-24)
    box = b.part('box', 'texture', 'default 0:10', -23, 0.15, -10, highpass=300)
    b.arp(box, 1, ['4...6...5...7...', '..5...6...4.....'], bars=8, low=62, high=77, vel=52, length=3)
    b.arp(box, 9, ['4.......6.......', '......5.....7...'], bars=8, low=62, high=77, vel=50, length=4)
    b.arp(box, 17, ['4.5.6.7.6.5.4...', '..5.6.7...6.5.4.'], bars=8, low=62, high=77, vel=54, length=3)
    b.arp(box, 25, ['4...5...6...7...', '7...6...5.......', '4.......5.......', '6...............'], bars=4, low=62, high=77, vel=48, length=4)
    piano = b.part('piano', 'harmony', 'default 0:3', -24, -0.2, -17, swing=SWING, highpass=120)
    b.comp(piano, 1, ['....x...o...x...', '....x..o....x.o.'], bars=8, low=58, high=74, voices=3, vel=60, gate=0.6)
    b.comp(piano, 9, ['............x-..', '....x-......o...'], bars=8, low=58, high=74, voices=3, vel=56, gate=0.6)
    b.comp(piano, 17, ['..o.x..ox...x.o.', '..o.x..o.o..x...'], bars=8, low=58, high=76, voices=3, vel=64, gate=0.6)
    b.comp(piano, 25, ['....x-------....'], bars=4, low=58, high=74, voices=3, vel=54)
    b.song.decisions_from(str(Path(__file__).parent / 'kiplings-rooms-decisions.md'))
    return b


OLYMPIC = ['F', 'F', 'Bb', 'F', 'Dm', 'Gm', 'C7', 'F',
           'Dm', 'Dm', 'Gm', 'Dm', 'Bb', 'F', 'Gm', 'C7',
           'Bb', 'F', 'Bb', 'F', 'Gm', 'C7', 'F', 'C7',
           'F', 'F', 'Bb', 'F', 'Dm', 'Gm', 'C7', 'F']


def olympics():
    b = Band('kiplings_olympics', 'The Trout in the Trombone', 132, [('parade', 8), ('tiptoe', 8), ('telephone', 8), ('pretzel', 8)], 'game/overworld',
             'By the inlet of a lagoon the hill holds its games. The brass band sits at a table with a gingham cloth. The tuba player keeps broth warm in a skillet '
             'and stirs it between the notes. The trombone player fishes with the slide, and now and then a trout dangles from it, so the note goes up when it '
             'should not. In the middle the only telephone rings, and the whole tune has to wait for it. First prize is a pretzel chiselled out of ice from the '
             'fridge, so whoever wins has to run, and everybody else goes home on tiptoe.',
             [('melody', 'the telephone: two notes ring a third apart over a tune that waits', 'cornet and pipe, telephone'),
              ('sounds', 'the trout on the slide: the trombone scoops up into its long notes', 'slide, parade, telephone and pretzel'),
              ('rhythm', 'tiptoe: the brass is silent, and only short plucked and wooden notes walk', 'toes, tiptoe'),
              ('form', 'the pretzel: in the last part the tune and its answer from the pipe cross over each other', 'pretzel')],
             words('kiplings_olympics'), lufs=-16)
    b.song.project['plan'] = {
        'identity': 'the two repeated notes of the Kiplings as a march, over a tuba that is very sure of itself',
        'high_point': {'section': 'pretzel', 'means': 'the cornet reaches C6, held, with the pipe running round it and every drum in'},
        'sections': [
            {'section': 'parade', 'sounds': ['cornet', 'slide', 'tuba', 'horns', 'drums'], 'leads': 'cornet'},
            {'section': 'tiptoe', 'sounds': ['toes', 'pluck', 'pipe', 'tuba', 'drums'], 'leads': 'toes', 'differs': 'no brass but the tuba, very quiet, in the minor'},
            {'section': 'telephone', 'sounds': ['slide', 'cornet', 'pipe', 'tuba', 'horns', 'drums'], 'leads': 'slide', 'differs': 'the trombone has the tune, and the telephone breaks into it'},
            {'section': 'pretzel', 'sounds': ['cornet', 'pipe', 'slide', 'tuba', 'horns', 'toes', 'drums'], 'leads': 'cornet', 'differs': 'everybody at once, the tune reaches its highest note'},
        ],
    }
    b.chords(OLYMPIC)
    cornet = b.part('cornet', 'melody', 'vsco 0:56', -15.5, 0.1, -17, highpass=160)
    b.tune(cornet, 1, ['A4 . A4 . C5 = A4 . D5 . C5 . A4 . F4 .', 'A4 . A4 . C5 = = = . . . . C5 . C5 .', 'D5 . D5 . F5 = D5 . Bb4 . D5 . F5 . D5 .', 'C5 = = = A4 = = = . . . . . . . .',
                       'D5 . D5 . F5 = D5 . A4 . D5 . F5 . D5 .', 'G5 = = F5 D5 . Bb4 . G4 . Bb4 . D5 . . .', 'C5 . C5 . E5 . G5 . E5 . C5 . D5 . E5 .', 'F5 . C5 . F5 = = = . . . . . . . .'], vel=92)
    b.tune(cornet, 17, [REST, 'A5 C6 A5 C6 A5 C6 A5 C6 . . . . . . . .', REST, 'A5 C6 A5 C6 A5 C6 A5 C6 . . . . A5 C6 A5 C6'], vel=76)
    b.tune(cornet, 23, ['. . . . . . . . . . . . C5 . C5 .', 'C5 . C5 . E5 . E5 . G5 . G5 . E5 . C5 .'], vel=88)
    b.tune(cornet, 25, ['A4 . A4 . C5 = A4 . D5 . C5 . A4 . F4 .', 'C5 . C5 . F5 = = = . . . . F5 . F5 .', 'D5 . F5 . Bb5 = F5 . D5 . F5 . Bb5 . F5 .', 'A5 = = = F5 = = = . . . . C5 . C5 .',
                        'D5 . D5 . F5 = D5 . A5 . F5 . D5 . F5 .', 'G5 = = = Bb5 = = = = = A5 . G5 . D5 .', 'E5 . G5 . C6 = = = = = = = Bb5 . G5 .', 'F5 . C5 . A4 . C5 . F4 = = = . . . .'], vel=98)
    slide = b.part('slide', 'melody', 'default 0:57', -17.5, -0.3, -17, highpass=70, lowpass=7000)
    b.tune(slide, 1, [REST, '. . . . . . . . F3 = = = . . . .', REST, '. . . . . . . . C4 . A3 . F3 . . .', REST, '. . . . . . . . . . . . G3 . Bb3 .', 'C4 = = = = = = = . . . . . . . .', '. . . . . . . . F3 = C4 = F4 = = .'], vel=84)
    b.tune(slide, 17, ['Bb3 = = = D4 = F4 = = = D4 = Bb3 = = =', '. . . . . . . . C4 = = = A3 = = =', 'D4 = = = F4 = Bb4 = = = F4 = D4 = = =', '. . . . . . . . C4 = A3 = F3 = = .',
                       'G3 = = = Bb3 = D4 = G4 = = = D4 = = =', 'E4 = = = G4 = E4 = C4 = = = = = . .', 'F4 = = = C4 = A3 = F3 = = = . . . .', '. . . . . . . . C4 = = = = = = .'], vel=92)
    b.tune(slide, 25, ['F3 = = = = = = = C4 = = = = = = .', '. . . . . . . . A3 = = = = = = .', 'Bb3 = = = = = = = D4 = = = = = = .', '. . . . . . . . C4 . A3 . F3 . . .',
                       'D4 = = = = = = = A3 = = = = = = .', 'G3 = = = = = = = Bb3 = = = D4 = = =', 'C4 = = = = = = = = = = = = = = .', '. . . . . . . . F3 = = = . . . .'], vel=86)
    # the trout: it scoops up into the long notes from a third below
    scoops = [(2, 8), (7, 0), (8, 12), (17, 0), (18, 8), (19, 0), (21, 0), (22, 0), (23, 0), (24, 8), (25, 0), (26, 8), (27, 0), (29, 0), (30, 0), (31, 0), (32, 8)]
    bend = [[0, 0]]
    for bar, step in scoops:
        at = (bar - 1) * 4 + step / 4
        bend += [[at - 0.02, 0], [at - 0.01, -3], [at + 0.3, 0]]
    slide.track['performance'].update({'bend': bend, 'bend_range': 4})
    pipe = b.part('pipe', 'melody', 'default 0:72', -21, 0.35, -15, highpass=400)
    b.tune(pipe, 13, ['. . . . . . . . . . . . F6 . D6 .', 'C6 . . . . . . . . . . . . . . .', '. . . . . . . . . . . . G6 . A6 .', 'Bb6 . . . . . . . . . . . . . . .'], vel=66)
    b.tune(pipe, 18, ['F6 A6 F6 A6 F6 A6 F6 A6 . . . . . . . .', REST, 'F6 A6 F6 A6 F6 A6 F6 A6 . . . . F6 A6 F6 A6'], vel=62)
    b.tune(pipe, 25, ['F6 . E6 . F6 . G6 . A6 . G6 . F6 . C6 .', 'A5 = C6 = F6 = = = . . . . . . . .', 'D6 . C6 . D6 . F6 . Bb6 . A6 . F6 . D6 .', 'C6 = = = A5 = = = . . . . . . . .',
                      'D6 . C#6 . D6 . F6 . A6 . F6 . D6 . A5 .', 'Bb5 = D6 = G6 = = = = = . . . . . .', 'G6 . E6 . G6 . Bb6 . C7 . Bb6 . G6 . E6 .', 'F6 . . . C6 . . . F6 = = = . . . .'], vel=78)
    tuba = b.part('tuba', 'bass', 'default 0:58', -15, -0.05, -24, highpass=30, lowpass=3200)
    b.bass(tuba, 1, ['R-......5-......', 'R-......5-......', 'R-......5-......', 'R-..R-..5-..a-..'], bars=7, low=29, vel=94, gate=0.85)
    b.bass(tuba, 8, ['R-......R.3.5.8.'], low=29, vel=96, gate=0.85)
    b.bass(tuba, 9, ['R...............', 'R.......5.......'], bars=7, low=29, vel=62, gate=0.7)
    b.bass(tuba, 16, ['R...............'], low=29, vel=62, gate=0.7)
    b.bass(tuba, 17, ['R-......5-......', 'R-......5-..a-..'], bars=8, low=29, vel=92, gate=0.85)
    b.bass(tuba, 25, ['R-..5-..8-..5-..', 'R-..5-..R-..a-..'], bars=7, low=29, vel=98, gate=0.85)
    b.bass(tuba, 32, ['R-..5-..R---....'], low=29, vel=100, gate=0.9)
    horns = b.part('horns', 'harmony', 'default 0:60', -21.5, 0.25, -18, highpass=140)
    b.comp(horns, 1, ['....x.......x...', '....x.......x.x.'], bars=8, low=53, high=69, voices=3, vel=78, gate=0.55)
    b.comp(horns, 17, ['....x.......x...'], bars=8, low=53, high=69, voices=3, vel=74, gate=0.55)
    b.comp(horns, 25, ['..x...x...x...x.', '..x...x...x.x.x.'], bars=7, low=53, high=69, voices=3, vel=80, gate=0.5)
    b.comp(horns, 32, ['..x...x.x---....'], low=53, high=69, voices=3, vel=84)
    toes = b.part('toes', 'melody', 'default 0:13', -19, -0.2, -16, highpass=200)
    b.tune(toes, 9, ['D5 . . . F5 . . . A5 . . . F5 . . .', 'D5 . F5 . D5 . A4 . D5 . . . . . . .', 'G5 . . . Bb5 . . . D6 . . . Bb5 . . .', 'A5 . F5 . D5 . F5 . A5 . . . . . . .',
                     'Bb5 . . . F5 . . . D5 . . . F5 . . .', 'A5 . F5 . C5 . F5 . A5 . . . . . . .', 'G5 . A5 . Bb5 . A5 . G5 . . . . . . .', '. . . . . . . . C5 . D5 . E5 . G5 ='], vel=74)
    b.tune(toes, 25, ['. . . . . . . . . . . . . . . .', '. . . . . . . . A5 . C6 . . . . .', REST, '. . . . . . . . A5 . F5 . . . . .', REST, '. . . . . . . . . . . . . . . .', 'C5 . . . . . . . . . . . . . . .', '. . . . . . . . F5 . A5 . F6 . . .'], vel=76)
    pluck = b.part('pluck', 'harmony', 'default 0:45', -22, 0.2, -16, highpass=100)
    b.comp(pluck, 9, ['....x.......x...', '....x...x.......'], bars=8, low=55, high=70, voices=3, vel=66, gate=0.4)
    drums = b.part('drums', 'drums', 'default 128:48', -18, 0, -19, highpass=35)
    march = {36: ['X.......x.......', 'X.......x...x...'], 38: ['....x.gg....x.g.', '....x.gg..x.x.xx'], 57: ['................'], 81: ['................']}
    b.hits(drums, 1, {**march, 57: ['X...............', *['................'] * 7]}, bars=8, vel=-6)
    b.hits(drums, 9, {37: ['....o.......o...', '....o...o.......'], 81: ['o...............', '................'], 76: ['x.......x.......', 'x.......x.......']}, bars=7, vel=-14)
    b.hits(drums, 16, {38: ['g.g.g.g.oogoxoxx']}, vel=-8)
    b.hits(drums, 17, {**march, 57: ['X...............', *['................'] * 7]}, bars=7, vel=-8)
    b.hits(drums, 24, {36: ['X...X...X...X...'], 38: ['g.g.o.o.x.x.xxxx']}, vel=-6)
    b.hits(drums, 25, {**march, 57: ['X...............', '................', '................', '................', 'x...............', '................', '................'], 54: ['..o...o...o...o.']}, bars=7, vel=-1)
    b.hits(drums, 32, {36: ['X...x...X.......'], 38: ['....x...X.......'], 57: ['........X.......']}, vel=0)
    b.song.decisions_from(str(Path(__file__).parent / 'kiplings-olympics-decisions.md'))
    return b


if __name__ == '__main__':
    main({'kiplings': kiplings, 'kiplings_drill': drill, 'kiplings_rooms': rooms, 'kiplings_olympics': olympics}, Path(__file__).parent.parent / 'music')
