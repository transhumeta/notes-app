// Unit tests for the three-way merge (js/merge.js). Runs in Node, no browser.
const path = require('path');
global.self = global;
require(path.join(__dirname, '..', 'js', 'merge.js'));
const { ok, count } = require('./lib');

const L = (...lines) => lines.join('\n');
const base = L('# Shopping', 'milk', 'bread', 'eggs', 'butter');

try {
  ok(self.merge3(base, base, base) === base, 'nothing changed');
  ok(self.merge3(base, L('# Shopping', 'milk', 'bread', 'eggs', 'butter', 'jam'), base) === L('# Shopping', 'milk', 'bread', 'eggs', 'butter', 'jam'), 'only this device changed');
  ok(self.merge3(base, base, L('# Shopping', 'oat milk', 'bread', 'eggs', 'butter')) === L('# Shopping', 'oat milk', 'bread', 'eggs', 'butter'), 'only the other device changed');
  ok(self.merge3(base, L('# Shopping', 'milk', 'bread', 'eggs', 'butter', 'jam'), L('# Shopping', 'oat milk', 'bread', 'eggs', 'butter')) === L('# Shopping', 'oat milk', 'bread', 'eggs', 'butter', 'jam'),
    'edits on different lines are combined (one at the end, one at the start)');
  ok(self.merge3(base, L('# Shopping', 'milk', 'eggs', 'butter'), L('# Shopping', 'milk', 'bread', 'eggs', 'salted butter')) === L('# Shopping', 'milk', 'eggs', 'salted butter'),
    'a deleted line and an edited line elsewhere are combined');
  ok(self.merge3(base, L('# Groceries', 'milk', 'bread', 'eggs', 'butter'), L('# Shopping', 'milk', 'bread', 'eggs', 'butter', 'tea')) === L('# Groceries', 'milk', 'bread', 'eggs', 'butter', 'tea'),
    'a new title and a new last line are combined');
  ok(self.merge3(base, L('# Shopping', 'milk', 'brown bread', 'eggs', 'butter'), L('# Shopping', 'milk', 'brown bread', 'eggs', 'butter')) === L('# Shopping', 'milk', 'brown bread', 'eggs', 'butter'),
    'the same change on both devices is kept once');
  ok(self.merge3(base, L('# Shopping', 'milk', 'white bread', 'eggs', 'butter'), L('# Shopping', 'milk', 'brown bread', 'eggs', 'butter')) === null,
    'different changes to the same line are a conflict (returns null)');
  ok(self.merge3(base, L('# Shopping', 'milk', 'bread', 'cheese', 'eggs', 'butter'), L('# Shopping', 'milk', 'bread', 'ham', 'eggs', 'butter')) === null,
    'two different lines added at the same spot are a conflict');
  ok(self.merge3('', 'hello', 'world') === null, 'both devices filled an empty note differently: conflict');
  ok(self.merge3(L('a', 'b', 'c', 'd', 'e', 'f'), L('A', 'b', 'c', 'd', 'e', 'f'), L('a', 'b', 'c', 'd', 'e', 'F')) === L('A', 'b', 'c', 'd', 'e', 'F'), 'edits far apart are combined');
  console.log(`\nAll ${count()} checks passed.`);
} catch (err) {
  console.error('\n' + err.message);
  process.exitCode = 1;
}
