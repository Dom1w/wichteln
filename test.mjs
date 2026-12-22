import { strict as assert } from 'node:assert';
import { draw, encode, decode, validate, parseList, asList } from './draw.js';

function possible(n, pairs, used = []) {
  const i = used.length;
  if (i === n) return true;
  for (let j = 0; j < n; j++) {
    if (i === j || used.includes(j) || pairs.some(p => p.includes(i) && p.includes(j))) continue;
    if (possible(n, pairs, [...used, j])) return true;
  }
  return false;
}

for (let n = 2; n <= 5; n++) {
  const edges = [];
  for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) edges.push([a,b]);
  for (let mask = 0; mask < 2 ** edges.length; mask++) {
    const pairs = edges.filter((_,k) => mask & (1 << k));
    const order = draw(n, pairs);
    assert.equal(!!order, possible(n,pairs));
    if (!order) continue;
    assert.equal(new Set(order).size,n);
    assert.ok(order.every((j,i) => j !== i && j >= 0 && j < n));
    for (const [a,b] of pairs) assert.ok(order[a] !== b && order[b] !== a);
  }
}
const names = ['Änne', 'Sepp', 'Zoë', 'Łukasz'];
const order = draw(4,[[0,1]]);
assert.deepEqual(decode(encode(names,order)), {names,order});
assert.throws(() => validate(['Änne', 'änne']));
assert.throws(() => decode('#v1.!'));
assert.throws(() => decode(encode(names,[0,1,2,3])));
assert.throws(() => decode(encode(names,[1,0,1,2])));
console.log('Draw and link checks passed.');

const sample={names:['Anna','Franz','Lisa','Max'],pairs:[[0,1]]};
for(const input of ['Anna+Franz, Lisa, Max','Anna + Franz\nLisa\nMax','Anna + Franz, Lisa\r\nMax','Anna, Franz, Lisa, Max;Anna+Franz;FRANZ+anna']){
  assert.deepEqual(parseList(input),sample);
}
assert.deepEqual(parseList(asList(sample.names,sample.pairs)),sample);
assert.deepEqual(parseList('Anna+Franz, Lisa\n Max, Anna+Lisa').pairs,[[0,1],[0,2]]);
assert.deepEqual(parseList('A,B\nC;D').names,['A','B','C','D']);
for(const invalid of ['Anna+','+Max','A+B+C','A+a','A,a,B','A++B']){
  assert.throws(()=>parseList(invalid));
}
console.log('Bulk input checks passed.');
const initials=parseList('Anna K + Franz F\nAnna K. + Lisa, anna M. + FRANZ F.');
assert.deepEqual(initials.names,['Anna K','Franz F','Lisa','anna M.']);
assert.deepEqual(initials.pairs,[[0,1],[0,2],[3,1]]);
assert.deepEqual(parseList('Anna K. + Franz F.\nAnna K, Franz F').pairs,[[0,1]]);
assert.throws(()=>parseList('Anna K. + anna k'));
assert.throws(()=>parseList('Anna K., Anna K, Franz'));
assert.throws(()=>parseList('..., Peter'));
console.log('Initial checks passed.');
