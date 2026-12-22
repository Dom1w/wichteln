import { strict as assert } from 'node:assert';
import { draw, encode, decode, validate, parseList, asList, invitation, invitationList } from './draw.js';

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
for(const invalid of ['Anna+','+Max','A+B+C+a','A+a','A,a,B','A++B']){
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

const family=parseList('Anna K + Franz F. + Lisa + Max\nMaria, Lukas, Eva + Paul');
assert.equal(family.names.length,8);
assert.deepEqual(family.pairs,[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3],[6,7]]);
for(let i=0;i<100;i++){
  const result=draw(8,family.pairs);
  assert.equal(new Set(result).size,8);
  assert.ok(result.slice(0,4).every(j=>j>=4));
  assert.ok(result.slice(4).every(j=>j<4));
}
assert.equal(draw(7,family.pairs.slice(0,6)),null);
const mixed=parseList('A+B+C, b + C + D, A + B, E, F');
assert.equal(mixed.names.length,6);
assert.equal(mixed.pairs.length,5);
assert.ok(!mixed.pairs.some(pair=>pair.includes(0)&&pair.includes(3)));
assert.equal(parseList(asList(mixed.names,mixed.pairs)).pairs.length,5);
assert.throws(()=>parseList('Anna K + Max + anna k.'));
assert.equal(parseList(Array.from({length:40},(_,i)=>String(i)).join('+')).pairs.length,780);
console.log('Family exclusion checks passed.');

const original='Maria\nLukas\nAnna K. + Franz F.\nEva + Paul + Lisa';
const list=parseList(original);
const extra=[...list.pairs,[0,1]];
const edited=asList(list.names,extra,original);
assert.equal(edited,original+'\nMaria + Lukas');
assert.equal(asList(list.names,list.pairs,edited),original);
const remaining=list.pairs.filter(([a,b])=>a!==4||b!==5);
const removed=asList(list.names,remaining,original);
assert.ok(removed.includes('Anna K. + Franz F.'));
assert.equal(parseList(removed).names.length,7);
assert.equal(parseList(removed).pairs.length,3);
assert.ok(!removed.includes('Eva + Paul'));
assert.equal(parseList(asList(mixed.names,mixed.pairs,'A+B+C, b + C + D, A + B, E, F')).pairs.length,5);
console.log('Group editing checks passed.');

const party='Anna K. + Franz F., Maria, Lukas, Eva, Paul';
const guests=parseList(party);
const link='https://wichteln.kettemer.net/#v1.example';
const message=invitation(guests.names,guests.pairs,party,link);
assert.equal(invitationList(message),party);
assert.ok(message.endsWith('🎁 '+link));
assert.deepEqual(parseList(invitationList(message.replaceAll('*','').replaceAll('\n','\r\n'))),guests);
assert.deepEqual(parseList(invitationList(message.replaceAll('*','**'))),guests);
assert.equal(invitationList(party),null);
assert.equal(invitationList(link),null);
assert.equal(invitationList(invitation(guests.names,[],party,link)),guests.names.join(', '));
function canonical({names,pairs}){
  return [names.slice().sort(), pairs.map(edge=>edge.map(i=>names[i]).sort().join('+')).sort()];
}
for(const [raw,data] of [
  ['A+B+C, b+C+D, A+B, E, F',mixed],
  [original,{names:list.names,pairs:extra}],
  [original,{names:list.names,pairs:remaining}],
  ['Anna K + Franz F. + Lisa + Max\nMaria, Lukas, Eva + Paul',family]
]){
  const block=invitationList(invitation(data.names,data.pairs,raw,link));
  assert.deepEqual(canonical(parseList(block)),canonical(data));
}
assert.equal(invitationList(invitation(list.names,extra,original,link)),'Anna K. + Franz F., Eva + Paul + Lisa, Maria + Lukas');
console.log('Invitation copy and re-import checks passed.');
