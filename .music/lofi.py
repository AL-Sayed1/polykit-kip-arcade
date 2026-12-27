"""The two songs of Lo-Fi Beat Tapper. Their tunes and chords come from arcade/songs.js, which the game's records are
made from too. Three layers, so a miss can silence the tune alone: base, lead, and top for fever.

    python .music/lofi.py <work folder> [rain|bus]
"""
import json
import re
from pathlib import Path

from band import Band, main, words

SONGS = json.loads(re.search(r'/\*songs\*/(.*?)/\*songs\*/', (Path(__file__).parent.parent / 'arcade' / 'songs.js').read_text(encoding='utf8'), re.S)[1])
FORM = [('verse', 8), ('turn', 8), ('bridge', 8), ('home', 8)]
SWING = 0.56  # as LOFI_TUNING.SWING


def band(ident, layers, idea, gives):
    song = SONGS[ident]
    b = Band(ident, song['name'], 60000 / song['beatMs'], FORM, 'beats/lo-fi', idea, gives, words(ident), layers=layers, lufs=-16)
    b.chords(song['chords'])
    return b, song


def rain():
    b, song = band('rain', {'base': ['drums', 'bass', 'keys', 'pad', 'crackle'], 'lead': ['lead'], 'top': ['drops', 'shaker']},
                   'Too wet to hike, somebody sits on the roof in a bathrobe and sneakers with toffee and olives, by the tomato plants. '
                   'Rain pings on the birdbath and every antenna, sandstone darkens, the jackhammer below has stopped, an urchin of an '
                   'umbrella drips, and the hourglass runs down.',
                   [('sounds', 'the ping: orchestra bells as single drops', 'drops, every section'),
                    ('harmony', 'the hourglass: chords that sink a step a bar', 'verse, turn, home'),
                    ('rhythm', 'the jackhammer has stopped: a soft kick, never four in a row', 'drums')])
    lead = b.part('lead', 'melody', 'guitar_shiny 0:26', -20, 0.05, -15, swing=SWING, feel={'feel': 0}, lowpass=5200, highpass=140, delay={'beats': 0.75, 'feedback': 0.25, 'send_db': -19}, wow_flutter={'wow_cents': 5, 'wow_hz': 0.5})
    b.tune(lead, 1, song['lead'], vel=88)
    drums = b.part('drums', 'drums', 'rusty', -19, 0, -24, swing=SWING, lowpass=6500, saturate=0.25, effects=[{'type': 'bitcrush', 'bits': 12, 'downsample': 2, 'mix': 0.5}])
    b.hits(drums, 1, {36: ['x.....x...x.....', 'x.....x.x.......', 'x.....x...x.....', 'x..o..x.x.....o.'], 38: ['....x..g.g..x...', '....x.......x..g', '....x..g.g..x...', '....x.....g.x.go'],
                      42: ['x.o.x.o.x.oox.o.', 'x.o.x.oox.o.x...'], 46: ['................', '..............o.']}, bars=32, vel=-8)
    bass = b.part('bass', 'bass', 'bass_sneaky 0:32', -20, 0, None, swing=SWING, lowpass=2600)
    b.bass(bass, 1, ['R-----R-..5---..', 'R-----R-..5-..a-', 'R-----5-R-----a-', 'R-----R-..5-..8-'], bars=32, vel=80)
    keys = b.part('keys', 'harmony', 'surge:factory/keys/soft_suitcase', -24, -0.2, -17, swing=SWING, highpass=170, lowpass=3800, wow_flutter={'wow_cents': 10, 'wow_hz': 0.6}, duck={'by': 'drums', 'keys': [36], 'depth_db': 3})
    b.comp(keys, 1, ['x-----..o-----..', 'x-----..o---..o-', 'x-----o-x-----..', 'x-------..o---..'], bars=32, low=53, high=72, vel=62)
    pad = b.part('pad', 'texture', 'synth:warm_pad', -33, 0.2, -12, highpass=200, lowpass=2200)
    b.comp(pad, 17, ['x---------------'], bars=8, low=58, high=76, voices=3, vel=54, tie=True)
    drops = b.part('drops', 'texture', 'iowa_perc 0:9', -29, 0.35, -11, swing=SWING, bus='fx', highpass=400, lowpass=9000, delay={'beats': 0.75, 'feedback': 0.4, 'send_db': -10, 'ping_pong': True})
    b.arp(drops, 1, ['..3...1.....2...', '.....2....3.....', '..1.....3...2...', '....3.......1.2.'], bars=32, low=77, high=93, vel=58, length=2)
    shaker = b.part('shaker', 'rhythm', 'machine:808', -31, -0.3, -22, swing=SWING, bus='fx')
    b.hits(shaker, 1, {70: ['o.gox.goo.gox.go']}, bars=32)
    crackle = b.part('crackle', 'texture', 'noise:', -25, 0, None, level_mode='peak')
    crackle.note(1, 1, 60, 128, articulation='vinyl')
    return b


def bus():
    b, song = band('bus', {'base': ['drums', 'bass', 'piano', 'crackle'], 'lead': ['lead', 'glow'], 'top': ['chimes', 'claps']},
                   'The last bus passes the laundromat: a hoodie turning in the drum, gauze curtains, one spotlight. Cider simmers at the back, '
                   'somebody types on a typewriter, a tentacle of licorice and a fig in a paper bag, the engine whirrs, and the hourglass says ten to one.',
                   [('rhythm', 'the laundromat drum: the kick turns over just before each bar', 'drums'),
                    ('sounds', 'the typewriter: short dry piano chords between the beats', 'piano'),
                    ('mix', 'one spotlight: the flute alone in front, the rest behind gauze', 'lead')])
    lead = b.part('lead', 'melody', 'iowa_winds 0:73', -20, 0, -14, swing=SWING, feel={'feel': 0}, lowpass=7000, highpass=180, bus='lead', delay={'beats': 0.75, 'feedback': 0.25, 'send_db': -18})
    b.tune(lead, 1, song['lead'], vel=88)
    glow = b.part('glow', 'melody', 'surge:factory/keys/ep_1', -28, 0.2, -16, swing=SWING, feel={'feel': 0}, bus='lead', highpass=150, wow_flutter={'wow_cents': 8, 'wow_hz': 0.6})
    b.tune(glow, 1, song['lead'], vel=66, up=-12)
    drums = b.part('drums', 'drums', 'rusty', -18, 0, -24, swing=SWING, lowpass=8000, saturate=0.25, effects=[{'type': 'bitcrush', 'bits': 12, 'downsample': 2, 'mix': 0.5}])
    beat = {36: ['x..x......x....x', 'x.....x...x.....', 'x..x......x....x', 'x.....x.x....x..'], 38: ['....X..g....X.g.', '....X..g.g..X...', '....X..g....X.g.', '....X....g..X.oo'],
            42: ['x.x.x.x.x.x.x.xo', 'x.xox.x.x.x.x...'], 46: ['................', '..............x.']}
    b.hits(drums, 1, beat, bars=16, vel=-6)
    b.hits(drums, 17, {36: ['x.........x.....'], 37: [*['........x.......'] * 7, '....x...x...x.xx'], 51: ['x...x..ox...x...']}, bars=8, vel=-10)
    b.hits(drums, 25, beat, bars=8, vel=-3)
    bass = b.part('bass', 'bass', 'bass_sneaky 0:32', -20, 0, None, swing=SWING, lowpass=2800)
    walk = ['R---..R-..5-8-5-', 'R---..R-..3-5-a-', 'R---..5-R---..7-', 'R---..R-..5-..a-']
    b.bass(bass, 1, walk, bars=16, vel=84)
    b.bass(bass, 17, ['R-------5---..a-', 'R-------5-----a-'], bars=8, vel=80)
    b.bass(bass, 25, walk, bars=8, vel=88)
    piano = b.part('piano', 'harmony', 'vcsl_keys 0:3', -22, -0.25, -18, swing=SWING, highpass=220, lowpass=4200, wow_flutter={'wow_cents': 12, 'wow_hz': 0.5}, duck={'by': 'drums', 'keys': [36], 'depth_db': 3})
    typing = ['x-..x-....x-..o-', '..x-..x-....x---', 'x-..x-....x-..o-', '..x-..x-x-----..']
    b.comp(piano, 1, typing, bars=16, low=54, high=74, vel=68)
    b.comp(piano, 17, ['x-------o-------'], bars=8, low=54, high=74, vel=64)
    b.comp(piano, 25, typing, bars=8, low=54, high=74, vel=72)
    chimes = b.part('chimes', 'texture', 'vcsl_world 0:14', -28, 0.35, -12, swing=SWING, bus='fx', highpass=300, delay={'beats': 0.5, 'feedback': 0.3, 'send_db': -13, 'ping_pong': True})
    b.arp(chimes, 1, ['0.1.2.3.2.1.2.3.', '3.2.1.2.0.1.2.1.'], bars=32, low=67, high=86, vel=60, length=2)
    claps = b.part('claps', 'rhythm', 'machine:808', -27, 0.1, -14, bus='fx')
    b.hits(claps, 1, {39: ['....x.......x...'], 70: ['..o...o...o...oo']}, bars=32)
    crackle = b.part('crackle', 'texture', 'noise:', -25, 0, None, level_mode='peak')
    crackle.note(1, 1, 60, 128, articulation='vinyl')
    return b


if __name__ == '__main__':
    main({'rain': rain, 'bus': bus}, Path(__file__).parent.parent / 'music')
