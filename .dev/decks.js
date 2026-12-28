'use strict';
// Made-up decks for trying the study games (node .dev/play.js): every kind of question PolyKit has, on general topics.
const fs = require('node:fs');
const path = require('node:path');

const picture = (file) => `data:image/png;base64,${fs.readFileSync(path.join(__dirname, '..', file)).toString('base64')}`;

function decks() {
  const volcano = picture('assets/bounce/volcano.png');
  const mixed = [
    { type: 'mcq', prompt: 'What is the capital of Australia?', options: ['Sydney', 'Canberra', 'Melbourne', 'Perth'], correctIndices: [1], answerText: 'Canberra', explanation: 'It was planned from scratch, as a compromise between Sydney and Melbourne.' },
    { type: 'mcq', prompt: 'Which organelle makes most of a cell\'s ATP?', options: ['The nucleus', 'The ribosome', 'The mitochondrion', 'The Golgi apparatus'], correctIndices: [2], answerText: 'The mitochondrion', explanation: 'Most of it is made on the inner membrane.' },
    { type: 'ordering', prompt: 'Put these in order, from the smallest to the largest.', items: ['Planet', 'Star', 'Solar system', 'Galaxy'], answerText: 'Planet, star, solar system, galaxy' },
    { type: 'truefalse', prompt: 'Ice floats because it is denser than liquid water.', options: ['True', 'False'], correctIndices: [1], answerText: 'False', explanation: 'It is less dense: hydrogen bonds hold the molecules further apart in the crystal.' },
    { type: 'numerical', prompt: 'What is 15% of 80?', numericAnswer: 12, tolerance: 0.01, answerText: '12', explanation: '10% is 8, and half of that again is 4.' },
    { type: 'shortanswer', prompt: 'What is the past tense of the Spanish verb "ir" for "yo"?', acceptedAnswers: ['fui', 'yo fui'], answerText: 'Fui', explanation: '"Ser" has the very same form.' },
    { type: 'gapselect', prompt: 'Fill the gaps about a wind turbine.', template: 'The wind turns the {{1}}, the {{2}} speeds that up, and the {{3}} makes electricity of it.', choices: [{ text: 'rotor' }, { text: 'gearbox' }, { text: 'generator' }, { text: 'tower' }], gaps: [{ index: 1, answer: 'rotor' }, { index: 2, answer: 'gearbox' }, { index: 3, answer: 'generator' }], answerText: 'rotor, gearbox, generator' },
    { type: 'flashcard', prompt: 'What is opportunity cost?', answerText: 'The value of the best thing you give up when you choose something else.' },
    { type: 'match', prompt: 'Who found what?', pairs: [{ prompt: 'Marie Curie', match: 'Radium' }, { prompt: 'Alexander Fleming', match: 'Penicillin' }, { prompt: 'Charles Darwin', match: 'Natural selection' }], answerText: 'Curie: radium. Fleming: penicillin. Darwin: natural selection.' },
    { type: 'ddmarker', prompt: 'Put a pin on the crater and one on the magma chamber.', backgroundImage: volcano, markers: [{ id: 'm1', label: 'Crater', count: 1 }, { id: 'm2', label: 'Magma chamber', count: 1 }], dropzones: [{ id: 'z1', x: 50, y: 27, markerId: 'm1', shape: 'rectangle', coords: '42,22;16,12' }, { id: 'z2', x: 50, y: 85, markerId: 'm2', shape: 'rectangle', coords: '34,73;32,23' }], answerText: 'The crater is at the top, the chamber is under the ground.' },
    { type: 'cloze', prompt: 'Fill in the blanks about the sea.', template: 'The deepest ocean is the {{1}}. Its deepest place is the {{2}} Trench, almost {{3}} kilometres down.', blanks: [{ index: 1, answer: 'Pacific' }, { index: 2, answer: 'Mariana', acceptedAnswers: ['Mariana', 'Marianas'] }, { index: 3, answer: '11', kind: 'numerical', tolerance: 0.2 }], answerText: 'Pacific, Mariana, 11' },
    { type: 'mcq', multiSelect: true, prompt: 'Which of these countries are in South America? Pick all of them.', options: ['Peru', 'Panama', 'Uruguay', 'Cuba'], correctIndices: [0, 2], answerText: 'Peru and Uruguay', explanation: 'Panama belongs to North America, and Cuba is in the Caribbean.' },
    { type: 'ddimageortext', prompt: 'Name the parts of this volcano.', backgroundImage: volcano, dragItems: [{ id: 'a', text: 'Crater' }, { id: 'b', text: 'Vent' }, { id: 'c', text: 'Magma chamber' }, { id: 'd', text: 'Ash cloud' }], dropzones: [{ id: 'z1', x: 50, y: 48, correctItemId: 'b' }, { id: 'z2', x: 50, y: 85, correctItemId: 'c' }, { id: 'z3', x: 62, y: 11, correctItemId: 'd' }], answerText: 'Vent, magma chamber, ash cloud' },
    { type: 'ddwtos', prompt: 'Drag the right words into the text.', template: '{{1}} carry blood away from the heart, {{2}} bring it back, and in the {{3}} it gives its oxygen to the cells.', choices: [{ text: 'Arteries' }, { text: 'veins' }, { text: 'capillaries' }, { text: 'nerves' }], gaps: [{ index: 1, answer: 'Arteries' }, { index: 2, answer: 'veins' }, { index: 3, answer: 'capillaries' }], answerText: 'Arteries, veins, capillaries' },
    { type: 'calculated', prompt: 'A car goes {d} km in {t} hours. What is its average speed?', formula: '{d} / {t}', variables: [{ name: 'd', min: 120, max: 400 }, { name: 't', min: 2, max: 5 }], unit: 'km/h', tolerance: 0.1, answerText: 'The distance divided by the time' },
    { type: 'essay', prompt: 'Compare a virus and a bacterium in three points.', answerText: '- A bacterium is a living cell, a virus is not\n- A bacterium can multiply by itself, a virus needs a host cell\n- Antibiotics work on bacteria, not on viruses' },
    { type: 'mcq', prompt: 'Who painted "The Starry Night"?', options: ['Claude Monet', 'Edvard Munch', 'Paul Cézanne', 'Vincent van Gogh'], correctIndices: [3], answerText: 'Vincent van Gogh', explanation: 'He painted it in June 1889, from the view out of his window in Saint-Rémy.' },
    { type: 'mcq', prompt: 'What does HTTP status code 404 mean?', options: ['Forbidden', 'Not Found', 'Server error', 'Moved for good'], correctIndices: [1], answerText: 'Not Found', explanation: 'The server answered, but has nothing at that address.' },
    { type: 'numerical', prompt: 'In which year did the Berlin Wall fall?', numericAnswer: 1989, tolerance: 0.01, answerText: '1989', explanation: 'On 9 November.' },
    { type: 'shortanswer', prompt: 'What is the longest bone in the human body?', acceptedAnswers: ['femur', 'the femur', 'thigh bone', 'thighbone'], answerText: 'The femur', explanation: 'It is about a quarter of a person\'s height.' },
    { type: 'mcq', prompt: 'Which planet has the shortest day?', options: ['Mercury', 'Earth', 'Jupiter', 'Mars'], correctIndices: [2], answerText: 'Jupiter', explanation: 'It turns once in just under 10 hours.' },
    { type: 'flashcard', prompt: 'What does "mise en place" mean in a kitchen?', answerText: 'Everything measured, cut and laid out before you start to cook.' },
    { type: 'ordering', prompt: 'Put the steps of the water cycle in order, starting from the sea.', items: ['Evaporation', 'Condensation', 'Rain', 'Run-off'], answerText: 'Evaporation, condensation, rain, run-off' },
    { type: 'shortanswer', prompt: 'What is the chemical symbol for potassium?', acceptedAnswers: ['K'], answerText: 'K', explanation: 'From kalium, its name in Latin.' },
    { type: 'flashcard', prompt: 'What is the difference between weather and climate?', answerText: 'Weather is what the air does today. Climate is what it usually does over about 30 years.' },
    { type: 'truefalse', prompt: 'A day on Venus is longer than its year.', options: ['True', 'False'], correctIndices: [0], answerText: 'True', explanation: 'It turns once in 243 days and goes round the Sun in 225.' },
    { type: 'flashcard', prompt: 'What is a metaphor?', answerText: 'Saying that one thing is another, to show what they share.', explanation: 'A simile says it is like the other.' },
    { type: 'essay', prompt: 'Explain in two or three sentences why we have seasons.', answerText: 'The Earth\'s axis is tilted by about 23.4 degrees. For half a year one hemisphere leans towards the Sun, gets steeper light and has longer days, and then it is the other one\'s turn.', explanation: 'Distance is not the reason: the Earth is closest to the Sun in early January.' },
  ];

  const capitals = Object.entries({
    France: 'Paris', Japan: 'Tokyo', Canada: 'Ottawa', Brazil: 'Brasília', Kenya: 'Nairobi', Norway: 'Oslo', Egypt: 'Cairo', India: 'New Delhi', Peru: 'Lima', Turkey: 'Ankara',
    Vietnam: 'Hanoi', Greece: 'Athens', Chile: 'Santiago', Morocco: 'Rabat', Finland: 'Helsinki', Iceland: 'Reykjavik', Portugal: 'Lisbon', Poland: 'Warsaw', Cuba: 'Havana', Nepal: 'Kathmandu',
    Hungary: 'Budapest', Ireland: 'Dublin', Austria: 'Vienna', Senegal: 'Dakar', Ghana: 'Accra', Jordan: 'Amman', Mongolia: 'Ulaanbaatar', Uruguay: 'Montevideo', Denmark: 'Copenhagen', Belgium: 'Brussels',
  });
  const choices = capitals.map(([land, city], i) => {
    const options = [1, 7, 13].map((step) => capitals[(i + step) % capitals.length][1]);
    options.splice(i % 4, 0, city);
    return { type: 'mcq', prompt: `What is the capital of ${land}?`, options, correctIndices: [i % 4], answerText: city };
  });

  return [
    { title: 'Mixed Bag', courseCode: 'GEN100', cards: mixed },
    { title: 'Capital Cities', courseCode: 'GEO110', cards: choices },
    { title: 'Four Cards', courseCode: 'GEN100', cards: choices.slice(0, 4).map((c) => ({ ...c, prompt: `${c.prompt} (again)` })) },
    { title: 'Nothing Yet', courseCode: 'GEN100', cards: [] },
  ];
}

/** More names on the board, to try the search with (node .dev/play.js). What they ask is the capitals again. */
function shelf() {
  const { cards } = decks()[1];
  return [['Cell Biology', 'BIO101'], ['Organic Chemistry', 'CHE210'], ['World History', 'HIS120'], ['Statistics for Beginners', 'MAT130'], ['Spanish Verbs', 'SPA101'], ['Café French', 'FRE101'], ['Music Theory', 'MUS105'], ['Human Anatomy', 'BIO220'], ['Astronomy', 'PHY115'], ['Art of the Renaissance', 'ART200']]
    .map(([title, courseCode], i) => ({ title, courseCode, cards: cards.slice(i, i + 8).map((c) => ({ ...c, prompt: `${c.prompt} (${title})` })) }));
}

module.exports = { decks, shelf };
