export const clean = s => s.normalize('NFC').trim().replace(/\s+/gu,' ');
// Keep display names intact. Match dotted and plain initials in both forms.
export const key = s => clean(s).replace(/\s*\.\s*/gu,' ').trim().toLocaleLowerCase('de');
export function validate(names) {
  if (!Array.isArray(names) || names.length<2 || names.length>40)
    throw Error('Bitte gib 2 bis 40 Namen ein.');
  if (names.some(s=>typeof s!=='string' || !key(s) || s!==clean(s) || s.length>32 || /[\p{Cc}\p{Cf}]/u.test(s)))
    throw Error('Verwende kurze Namen mit bis zu 32 Zeichen ohne Steuerzeichen.');
  if (new Set(names.map(key)).size!==names.length)
    throw Error('Die Namen müssen eindeutig sein. Probiere etwa „Anna M.“ und „Anna K.“.');
}

function shuffle(items) {
  const values=crypto.getRandomValues(new Uint32Array(items.length));
  for (let i=items.length-1;i>0;i--) {
    const j=Math.floor(values[i]/2**32*(i+1));
    [items[i],items[j]]=[items[j],items[i]];
  }
  return items;
}

export function draw(n,pairs) {
  const ids=Array.from({length:n},(_,i)=>i);
  const allowed=ids.map(i=>new Set(ids.filter(j=>j!==i)));
  for (const [a,b] of pairs) {
    allowed[a].delete(b);
    allowed[b].delete(a);
  }
  // Prefer random permutations. For tight constraints, find augmenting
  // paths to guarantee a solution if one exists, with bounded runtime.
  for(let trial=0;trial<64;trial++){
    const order=shuffle(ids.slice());
    if(order.every((j,i)=>allowed[i].has(j))) return order;
  }
  const choices=allowed.map(set=>shuffle([...set]));
  const giver=ids.map(()=>-1);
  function assign(i,seen) {
    for(const j of choices[i]) {
      if(seen.has(j)) continue;
      seen.add(j);
      if(giver[j]===-1 || assign(giver[j],seen)) {
        giver[j]=i;
        return true;
      }
    }
    return false;
  }
  if(!shuffle(ids).every(i=>assign(i,new Set()))) return null;
  const order=[];
  giver.forEach((i,j)=>order[i]=j);
  return order;
}

export function encode(names,order) {
  const bytes=new TextEncoder().encode(JSON.stringify([names,order]));
  return '#v1.'+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}

export function decode(hash) {
  if(hash.length>10000 || !/^#v1\.[a-zA-Z0-9_-]+$/.test(hash)) throw Error('Invalid link');
  const bytes=Uint8Array.from(atob(hash.slice(4).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const [names,order]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  validate(names);
  if (!Array.isArray(order) || order.length!==names.length || new Set(order).size!==names.length ||
      order.some((j,i)=>!Number.isInteger(j)||j<0||j>=names.length||i===j)) throw Error('Invalid draw');
  return {names,order};
}

// Expand each plus-separated group independently. Overlapping groups
// share participants, but do not imply exclusions between other members.
export function parseList(text) {
  const names=[],pairs=[],indices=new Map(),singles=new Set(),edges=new Set();
  for(const entry of text.split(/[\r\n,;]+/).map(clean).filter(Boolean)){
    const parts=entry.split('+').map(clean);
    if(parts.some(s=>!s))
      throw Error('Vor und nach jedem + muss ein Name stehen.');
    const ids=parts.map(name=>{
      const k=key(name);
      if(!indices.has(k)){
        if(names.length>=40) throw Error('Bitte gib höchstens 40 Personen ein.');
        indices.set(k,names.length);
        names.push(name);
      }
      return indices.get(k);
    });
    if(ids.length===1){
      if(singles.has(ids[0])) throw Error('Ein Name steht zweimal einzeln in der Liste. Verwende bei gleichen Namen einen Zusatz.');
      singles.add(ids[0]);
      continue;
    }
    if(new Set(ids).size!==ids.length)
      throw Error('In einer Gruppe kommt ein Name doppelt vor. Verwende bei gleichen Namen einen Zusatz.');
    for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){
      const a=ids[i], b=ids[j];
      const edge=Math.min(a,b)+'-'+Math.max(a,b);
      if(!edges.has(edge)){
        edges.add(edge);
        pairs.push([a,b]);
      }
    }
  }
  validate(names);
  return {names,pairs};
}

// Preserve intact groups when editing individual exclusions. Only split
// groups affected by a removal, keeping all remaining edges exactly once.
export function asList(names,pairs,previous=''){
  const indices=new Map(names.map((name,i)=>[key(name),i]));
  const edge=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
  const excluded=new Set(pairs.map(([a,b])=>edge(a,b)));
  const covered=new Set(), listed=new Set(), entries=[];
  for(const entry of previous.split(/[\r\n,;]+/).filter(s=>s.trim())){
    const ids=entry.split('+').map(name=>indices.get(key(name)));
    if(ids.some(id=>id===undefined))continue;
    const edges=ids.flatMap((a,i)=>ids.slice(i+1).map(b=>edge(a,b)));
    if(edges.every(e=>excluded.has(e)) && (!edges.length || edges.some(e=>!covered.has(e)))){
      entries.push(ids.map(i=>names[i]).join(' + '));
      ids.forEach(i=>listed.add(i));
      edges.forEach(e=>covered.add(e));
    }
  }
  for(const [a,b] of pairs){
    if(!covered.has(edge(a,b)))entries.push(names[a]+' + '+names[b]);
    listed.add(a).add(b);
  }
  return entries.concat(names.filter((_,i)=>!listed.has(i))).join('\n');
}

// Keep the names usable as plain input, including overlapping exclusions.
// A person already in a group doesn't need a separate single entry.
export function invitation(names,pairs,previous,url){
  const grouped=new Set(pairs.flat().map(i=>names[i]));
  const list=pairs.length
    ?asList(names,pairs,previous).split('\n').filter(line=>!grouped.has(line))
    :names;
  return [
    '🎄 *Christkindlziehen* ⭐',
    'Die Wichtel sind ausgelost!\nÖffne den Link und gib deinen Namen ein.',
    '👥 *Teilnehmer*\n'+list.join(', '),
    '🎁 '+url
  ].join('\n\n');
}

// Accept plain, WhatsApp and Markdown headings. Never open the pasted link.
export function invitationList(text){
  if(!text.trimStart().startsWith('🎄'))return null;
  const lines=text.trim().split(/\r?\n/).map(s=>s.trim());
  if(!/^🎄\s*\*{0,2}Christkindlziehen\*{0,2}\s*⭐/u.test(lines[0]))return null;
  const start=lines.findIndex(s=>/^👥\s*\*{0,2}Teilnehmer\*{0,2}\s*:?$/u.test(s));
  if(start<0||!/^🎁\s*\[?https?:\/\//u.test(lines.at(-1)))return null;
  return lines.slice(start+1,-1).join('\n').trim();
}
