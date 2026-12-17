const E = require('../docs/engine.js');
const assert = require('assert');
let pass = 0;
function t(name, fn) { try { fn(); pass++; console.log('ok  -', name); } catch (e) { console.log('FAIL-', name, '\n   ', e.message); process.exitCode = 1; } }

const ai = `Certainly! Here is a revised version of your paragraph.
The Baghdad Book Market, nestled in the heart of Al-Mutanabbi Street, stands as a testament to Iraq's rich literary heritage. Additionally, it serves as a vibrant hub for writers, students, and intellectuals, fostering a deep connection between the past and the present. Experts argue that the market is not just a place to buy books — it's a symbol of resilience. In summary, the market plays a pivotal role in shaping the cultural landscape of the city. The team utilized “new” methods in order to improve results. I hope this helps!`;

t('analyze finds many signs', () => {
  const m = E.analyze(ai);
  const cats = new Set(m.map(x => x.cat));
  for (const c of ['vocab','puffery','copula','parallelism','superficial','vague','summary','stiff','leftovers','style'])
    assert(cats.has(c), 'missing category ' + c);
  // non-overlapping & sorted
  for (let i = 1; i < m.length; i++) assert(m[i].start >= m[i-1].end, 'overlap at ' + i);
  m.forEach(x => assert.strictEqual(ai.slice(x.start, x.end), x.text));
});

t('autoFix applies safe fixes', () => {
  const r = E.autoFix(ai);
  const s = r.text;
  assert(!/Certainly!/.test(s), 'certainly');
  assert(!/I hope this helps/.test(s), 'hope');
  assert(!/Here is a revised/.test(s), 'here is');
  assert(/it is a vibrant hub/.test(s), 'serves as -> is: ' + s);
  assert(/Also, it/.test(s), 'additionally');
  assert(/The market plays/.test(s), 'in summary removed + capitalized: ' + s);
  assert(/used "new" methods to improve/.test(s), 'stiff + quotes: ' + s);
  assert(!/—/.test(s), 'em dash');
  assert(!/  /.test(s), 'double spaces');
  console.log('      ->', s.replace(/\n/g,' | '));
});

t('copula past tense', () => {
  assert.strictEqual(E.autoFix('It served as the capital.').text, 'It was the capital.');
  assert.strictEqual(E.autoFix('Stands as a hub.').text, 'Is a hub.');
});

t('no false positives on plain text', () => {
  const plain = 'The market is on Al-Mutanabbi Street. Writers and students meet there on Fridays. It was rebuilt in 2008.';
  assert.strictEqual(E.analyze(plain).length, 0, JSON.stringify(E.analyze(plain)));
  assert.strictEqual(E.autoFix(plain).text, plain);
});

t('markdown, utm and oaicite cleanup', () => {
  const s = E.autoFix('## Title\nThis is **bold** text. See https://x.com/a?utm_source=chatgpt.com for more. contentReference[oaicite:1]{index=1}').text;
  assert.strictEqual(s, 'Title\nThis is bold text. See https://x.com/a for more.');
});

t('overlap detects copied runs', () => {
  const src = 'Photosynthesis is the process by which green plants use sunlight to synthesize foods from carbon dioxide and water.';
  const draft = 'In biology, photosynthesis is the process by which green plants use sunlight to make food. This is my own sentence here.';
  const r = E.overlap(draft, [src], 6);
  assert.strictEqual(r.spans.length, 1);
  assert.strictEqual(draft.slice(r.spans[0].start, r.spans[0].end), 'photosynthesis is the process by which green plants use sunlight to');
  assert(r.percent > 40 && r.percent < 60, 'percent ' + r.percent);
});

t('overlap ignores short common phrases', () => {
  const r = E.overlap('It is one of the best things.', ['This is one of the best days.'], 6);
  assert.strictEqual(r.copiedWords, 0);
});

t('overlap multiple sources', () => {
  const r = E.overlap('alpha beta gamma delta epsilon zeta and then one two three four five six',
    ['x alpha beta gamma delta epsilon zeta y', 'one two three four five six'], 6);
  assert.strictEqual(r.spans.length, 2);
  assert.strictEqual(r.perSource[0].copiedWords, 6);
  assert.strictEqual(r.perSource[1].copiedWords, 6);
});

t('empty input', () => {
  assert.deepStrictEqual(E.analyze(''), []);
  assert.strictEqual(E.overlap('', ['abc'], 6).percent, 0);
  assert.strictEqual(E.summarize([], '').level, 'low');
});
console.log(pass + ' passed');

t('overlap works on Arabic with spelling variants', () => {
  const src = 'يعد شارع المتنبي في بغداد من أقدم أسواق الكتب في العراق ويقصده الطلاب والكتاب كل جمعة.';
  const draft = 'كتبت في بحثي أن شارع المُتنبي في بغداد من اقدم اسواق الكتب في العراق وهذا معروف.';
  const r = E.overlap(draft, [src], 6);
  assert.strictEqual(r.spans.length, 1, JSON.stringify(r));
  assert.strictEqual(draft.slice(r.spans[0].start, r.spans[0].end), 'شارع المُتنبي في بغداد من اقدم اسواق الكتب في العراق');
});
console.log(pass + ' passed');

t('suggest returns alternatives with case + delete option', () => {
  assert.deepStrictEqual(E.suggest('Crucial').slice(0, 4), ['Important', 'Necessary', 'Essential', 'Main']); assert.strictEqual(E.suggest('Crucial').slice(-1)[0], '');
  assert.deepStrictEqual(E.suggest('serves as a'), ['is a', '']);
  assert(E.suggest('plays a pivotal role').includes('matters'));
  assert.strictEqual(E.suggest('utilized')[0], 'used');
  assert.deepStrictEqual(E.suggest('In summary, '), ['']);
  // every analyzed match yields at least the delete option
  E.analyze(ai).forEach(m => assert(E.suggest(m.text).length >= 1));
});

t('diff counts and lists changes', () => {
  const d = E.diff('The team utilized new methods in order to win.', 'The team used new methods to win.');
  assert.strictEqual(d.removed, 3, JSON.stringify(d));
  assert.strictEqual(d.added, 1);
  assert.deepStrictEqual(d.changes, [{ from: 'utilized', to: 'used' }, { from: 'in order', to: '' }]);
  assert.strictEqual(d.ops.filter(o => o.type !== 'ins').map(o => o.text).join(''), 'The team utilized new methods in order to win.');
  assert.strictEqual(d.ops.filter(o => o.type !== 'del').map(o => o.text).join(''), 'The team used new methods to win.');
});

t('diff identical and full rewrite', () => {
  assert.strictEqual(E.diff('same text', 'same text').changes.length, 0);
  const r = E.autoFix(ai).text, d = E.diff(ai, r);
  assert.strictEqual(d.ops.filter(o => o.type !== 'ins').map(o => o.text).join(''), ai);
  assert.strictEqual(d.ops.filter(o => o.type !== 'del').map(o => o.text).join(''), r);
  console.log('      changes:', d.removed, 'removed,', d.added, 'added,', d.changes.length, 'edits');
});
console.log(pass + ' passed');
t('summary highlight excludes next word', () => {
  const m = E.analyze('It works. In summary, the market is old.').filter(x => x.cat === 'summary');
  assert.strictEqual(m[0].text, 'In summary, ');
});
console.log(pass + ' passed');
t('words.js entries are detected and suggested', () => {
  const W = require('../docs/words.js');
  for (const g of ['vocab', 'puffery', 'filler', 'stiff']) {
    for (const k of Object.keys(W[g])) {
      const txt = 'Here we ' + k + ' now.';
      const m = E.analyze(txt).find(x => x.text.toLowerCase().replace(/’/g, "'") === k.toLowerCase());
      assert(m, g + ': not detected: ' + k + ' -> ' + JSON.stringify(E.analyze(txt).map(x => x.text)));
      assert(E.suggest(m.text).length >= 1);
    }
  }
});
t('filler removed at sentence start is capitalised', () => {
  assert.strictEqual(E.autoFix('Done. It is worth noting that the team won.').text, 'Done. The team won.');
});
console.log(pass + ' passed');
t('diff aligns inserted sentences and long texts', () => {
  const d = E.diff('One. Two utilized here. Three. Four.', 'One. Two used here. New sentence. Three.');
  assert.deepStrictEqual(d.changes, [{ from: 'utilized', to: 'used' }, { from: '', to: 'New sentence.' }, { from: 'Four.', to: '' }]);
  const base = 'The team utilized a plethora of tools. It is worth noting that prior to the study it failed. ';
  const t1 = base.repeat(800), t2 = E.autoFix(t1).text, d2 = E.diff(t1, t2);
  assert(d2.changes.length >= 1600, 'changes ' + d2.changes.length);
  assert.strictEqual(d2.ops.filter(o => o.type !== 'ins').map(o => o.text).join(''), t1);
  assert.strictEqual(d2.ops.filter(o => o.type !== 'del').map(o => o.text).join(''), t2);
});
console.log(pass + ' passed');
t('cleanAll produces clean readable text', () => {
  const r = E.cleanAll('In summary, the market plays a pivotal role in shaping the cultural landscape of the city. I hope this helps!');
  assert.strictEqual(r.text, 'The market is important in shaping the cultural field of the city.');
  assert(/, showcasing their work/.test(E.cleanAll('They sing, showcasing their work.').text), 'claims are kept');
  const r2 = E.cleanAll('Experts argue it is not just a trend, it\'s a shift.');
  assert(/Experts argue/.test(r2.text), 'vague attribution is left for the writer');
  assert.strictEqual(E.cleanAll('Plain text is fine.').text, 'Plain text is fine.');
});
console.log(pass + ' passed');
