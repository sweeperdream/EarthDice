// Run with Node 20+ from the project root. No network and no npm packages.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const root=require('node:path').resolve(__dirname,'..');
const code=['atlas.js','fieldbook.js','engine.js','portraits.js','collection.js','drawings.js'].map(fn=>fs.readFileSync(root+'/src/'+fn,'utf8')).join('\n');
const {d,L,draw,P,countries}=vm.runInNewContext(code+'\n({d:DiceEarth,L:FieldLedger,draw:creature,P:Portraits,countries:GEO_DATA.places[1].map(p=>p[0])})',{atob,crypto:require('node:crypto').webcrypto});
const fair=x=>d.play('fair',d.parseDice('fair',x));
const polar=x=>d.play('polar',d.parseDice('polar',x));
const check=(r,s)=>assert.equal(d.format(r).replaceAll('   ',' '),s);
check(fair('151165 442343'),'10.36°N 139.73°W');
check(polar('1 3 1 2 5'),'31.25°N 105.00°E');
check(polar('2 2 6 6 3'),'28.75°N 25.00°W');
assert.equal(polar('13125').area,'四川盆地');
assert.ok(polar('13125').win);
assert.ok(fair('444136412315').win);
assert.equal(fair('151165442343').kind,'water');
assert.equal(fair('111111111111').kind,'ice');
assert.equal(fair('666666666666').kind,'water');
assert.equal(d.lookup(35,119.62).kind,'water');
assert.notEqual(d.lookup(35,119.62).form,'human');
assert.equal(d.lookup(23.13,113.27).form,'human');
assert.equal(d.lookup(0,0).kind,'water');
assert.equal(d.lookup(-89,0).kind,'ice');
assert.equal(d.lookup(0,-180).kind,d.lookup(0,180).kind);
// Landforms, administrative fallback, large water bodies and ice labels.
for(const [code,area,place] of [
  ['562654521342','珠江三角洲','中国 · 广东省'],
  ['611633542651','长江三角洲','中国'],
  ['563436541562','江汉平原','湖北省'],
  ['444136412315','肯尼亚西部高地','肯尼亚'],
  ['534111524461','恒河平原','印度'],
  ['622222313454','北领地','澳大利亚'],
  ['211111652625','西北地区','加拿大'],
  ['555555633241','贝加尔湖','俄罗斯'],
  ['242555621664','苏必利尔湖','美国'],
  ['661111112663','罗斯冰架','南极洲'],
  ['331111661152','格陵兰冰盖','格陵兰'],
  ['151165442343','北太平洋','低纬海域'],
]){
  const v=fair(code);
  assert.equal(v.area,area,code);
  assert.ok(v.place.includes(place),code);
  assert.equal(L.replay('fair',{d:code,q:v.qid}).area,v.area);
}
assert.equal(d.lookup(42,51).area,'里海');
assert.equal(d.lookup(35,119.62).area,'黄海');
assert.equal(d.lookup(-3,-60).area,'亚马逊盆地');
assert.equal(d.lookup(23.13,113.27).kind,'land');
assert.equal(d.lookup(-79,170).kind,'ice');
assert.equal(d.lookup(53,108).kind,'water');
assert.equal(d.lookup(37.5,117).area,'华北平原');
assert.equal(d.parseDice('polar','１２３４５').join(''),'12345');
for (const item of ['0','111117','1111','11a23','111111','12340','12347'])
  assert.equal(d.parseDice('polar',item),null);
assert.throws(()=>d.coords('fair',[1]));
const six=i=>i.toString(6).padStart(6,'0').split('').map(a=>Number(a)+1);
for(let i=0;i<46656;i++){
  const r=d.coords('fair',six(i).concat(six(46655-i)));
  const u=(i+.5)/46656;
  assert.ok(Math.abs((r.lon+180)/360-u)<1e-12);
  assert.ok(Math.abs((Math.sin(r.lat*Math.PI/180)+1)/2-(1-u))<1e-12);
}
const distinct=new Set();
const countryNames=new Set(countries);
let ordinaryLand=0,detailed=0,namedLand=0;
for(let i=0;i<7776;i++){
  const r=d.coords('polar',six(i).slice(1)),key=r.lat+','+r.lon;
  if(!distinct.has(key)){
    const v=d.lookup(r.lat,r.lon);
    assert.ok(v.area&&v.place&&!/[市县]/u.test(v.area+v.place));
    if(v.kind==='land'){
      ordinaryLand++;
      if(v.area!=='陆地')namedLand++;
      if(v.area!=='陆地'&&!countryNames.has(v.area))detailed++;
    }
    distinct.add(key);
  }
  assert.ok(Math.abs(r.lat)<=88.75&&Math.abs(r.lon)<=175);
}
assert.equal(distinct.size,2592);
assert.equal(ordinaryLand,588);
// Prefer a verified country to an uncertain local name. Track both coverage levels.
assert.equal(namedLand,587);
assert.equal(detailed,491);
console.log('OK: region labels on '+detailed+'/'+ordinaryLand+' distinct five-die land points.');
for(const mode of ['fair','polar']){
  for(let i=0;i<1000;i++){
    const a=d.roll(mode); assert.equal(a.length,d.modes[mode].n);
    const r=d.play(mode,a);
    assert.ok(d.forms[r.form]&&r.area);
    assert.ok(!r.win||r.kind==='land');
    assert.equal(r.win,r.density>=3);
  }
}
console.log('OK: 46,656 equal-area bins, 7,776 polar rolls, 2,000 random rolls, place and input tests.');

// Validate the two volumes, the illustration set and every gold encounter.
const types=Object.keys(d.species),allLines=Object.values(d.quotes);
assert.equal(types.length,36);
assert.equal(new Set(types.map(k=>draw(k))).size,types.length);
assert.equal(allLines.length,241);
assert.equal(new Set(allLines.map(q=>q.text)).size,allLines.length);
assert.equal(allLines.filter(q=>q.gold).length,14);
assert.equal(fair('332462651644').form,'puffin');
assert.equal(fair('643312623555').form,'tufted');
assert.equal(fair('344351655533').form,'narwhal');
assert.equal(fair('111415662655').form,'ringed');
assert.equal(fair('155356623364').form,'spotted');
assert.equal(fair('225144123361').form,'leopard');
const examples={
  basin:'13125',first:'151165442343',kenya:'444136412315',one:'11111',
  six:'66666',stairs:'12345',mirror:'13231',copy:'662166662166',
  nemo:'166331153136',origin:'366563414563',date:'666545253162',belt:'213422366625'
};
for(const [tag,x] of Object.entries(examples)){
  const v=(x.length===5?polar:fair)(x);
  assert.equal(v.egg?.id,'gold.'+tag);
  assert.ok(v.quip&&v.egg.hint&&v.egg.rule);
}
let seed=13911;
const dice=()=>Array.from({length:12},()=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return Math.floor(seed/4294967296*6)+1;
});
const reachable=new Set();
for(let i=0;i<30000;i++){
  const v=d.play('fair',dice());
  assert.ok(d.quotes[v.qid]);
  reachable.add(v.form);
}
assert.equal(reachable.size,36);
const legacy={mode:'polar',fair:{...L.empty(),found:{whale:1501},water:1501,total:1501},
  polar:{...L.empty(),total:1,land:1,hit:1,first:1,manual:1,found:{human:1},history:[{d:'13125',n:1,manual:true}]}};
assert.equal(L.read(JSON.stringify(legacy)).issue,undefined);
const old=L.decode(legacy),oldLine=L.replay('polar',old.polar.history[0]);
assert.ok(oldLine.qid.startsWith('human.'));
assert.equal(old.polar.found.human,1);
assert.equal(old.polar.lines[oldLine.qid].count,1);
assert.equal(old.polar.lines['gold.basin'].count,1);
assert.equal(old.fair.found.whale,1501);
assert.ok(!Object.keys(old.fair.lines).length);
assert.equal(L.read(JSON.stringify(old)).issue,undefined);
const restored=L.decode(JSON.parse(JSON.stringify(old)));
assert.equal(restored.polar.lines[oldLine.qid].count,1);
assert.equal(L.replay('polar',restored.polar.history[0]).quip,oldLine.quip);
const fresh=L.fresh(),seen=id=>L.has(fresh,'lines',id);
const fixture=d.parseDice('fair','643312623555');
let previous;
for(let i=0;i<7;i++){
  const v=d.play('fair',fixture,{seen,previous});
  if(i<5)assert.ok(!seen(v.qid));
  assert.notEqual(v.qid,previous);
  const {t}=L.add(fresh,'fair',v,false);
  fresh.fair.history.unshift(t);
  assert.equal(L.replay('fair',t).quip,v.quip);
  previous=v.qid;
}
assert.equal(Object.keys(fresh.fair.lines).length,5);
assert.equal(L.read(null).issue,undefined);
assert.equal(L.read('null').issue,'invalid');
assert.equal(L.read('{').issue,'invalid');
assert.equal(L.read(JSON.stringify({...fresh,version:7})).issue,'version');
assert.equal(L.read(JSON.stringify(fresh)).issue,undefined);
assert.equal(L.read(null).save.sound,true);
assert.equal(L.read(JSON.stringify({...fresh,sound:undefined})).save.sound,true);
for(const sound of [false,true]){
  const result=L.read(JSON.stringify({...fresh,sound}));
  assert.equal(result.issue,undefined);
  assert.equal(result.save.sound,sound);
}
console.log('OK: sound defaults on, explicit sound preferences survive reload.');
for(const corrupt of [
  a=>a.fair.total++,
  a=>a.fair.misses=-1,
  a=>a.fair.misses=3.5,
  a=>a.fair.misses=a.fair.total+1,
  a=>delete a.fair.misses,
  a=>a.fair.found.tufted++,
  a=>a.fair.history[0].d='',
  a=>a.fair.history[0].n=-1,
  a=>a.fair.history[0].q='unknown',
  a=>a.fair.specimens.tufted.order=1000000,
  a=>Object.values(a.fair.lines)[0].form=['tufted'],
  a=>delete a.fair.specimens,
  a=>delete a.polar
]){
  const a=JSON.parse(JSON.stringify(fresh));
  corrupt(a);assert.equal(L.read(JSON.stringify(a)).issue,'invalid');
}
console.log('OK: valid, migrated, malformed and unsupported saves.');
// Isolate the dice award from the independent random visitor appearance.
const ordinaryBasin=()=>({...polar('13125'),look:[0,0,0,0,0]});
const awarded=L.add(fresh,'polar',ordinaryBasin(),true);
assert.equal(awarded.newGold,1);
assert.equal(L.add(fresh,'polar',ordinaryBasin(),true).newGold,0);
fresh.polar=L.empty();
assert.ok(!seen('gold.basin')&&seen(previous));
assert.equal(L.first(fresh,'specimens','tufted').n,1);
console.log('OK: 36 distinct and reachable forms, 241 lines, 14 secrets, upgrade, reset, replay, no repeats until exhausted.');

const stories=allLines.filter(q=>q.story);
assert.equal(stories.length,3);
const first=d.quotes['gold.first'];
assert.equal(first.number,222);
for(const word of ['旧版','五颗骰子','不够公平','越靠近两极','十二颗骰子','等分球面','北太平洋','南印度洋']){
  assert.ok(first.story.text.includes(word),word);
}
for(const story of stories)assert.doesNotMatch(story.story.text,/第一局|第二局|原局|公平版/);
for(const q of stories){
  const {mode,dice,round,place,text}=q.story;
  const x=d.play(mode,d.parseDice(mode,dice));
  assert.equal(x.qid,q.id);
  assert.equal(q.hint,'重现「'+d.modes[mode].name+'」作者试玩的第 '+round+' 轮。');
  assert.equal(q.number,{'gold.basin':221,'gold.first':222,'gold.kenya':223}[q.id]);
  assert.equal(round,{'gold.basin':99,'gold.first':1,'gold.kenya':34}[x.qid]);
  assert.ok(q.gold&&place&&text.includes(place));
}
console.log('OK: all three stories point to their original dice and round numbers.');

// Check every ticket in the 1,000-way rarity draw without relying on a lucky run.
const styles=new Set(),buckets=Array(19).fill(0);
let bald=0,dyed=0;
for(let i=0;i<1000;i++){
  let n=0;
  const a=P.roll(()=>n++===0?(i+.5)/1000:((i%60)+.5)/60);
  assert.ok(P.valid(a));
  if(a[1]===10)bald++;else buckets[a[2]]++;
  if(P.dyed(a))dyed++;
  assert.ok(P.describe(a)&&!P.describe(a).includes('undefined'));
}
assert.equal(dyed,50);
assert.equal(bald,30);
assert.equal(buckets[18],2);
assert.ok(buckets.every(n=>n));
for(let h=0;h<=10;h++)styles.add(draw('human',[2,h,h===10?-1:3,6,0]));
assert.equal(styles.size,11);
for(const bad of [null,[],2,{},[2,0,'#fff',3,0],[2,10,1,0,0],[1,4,-1,0,0],
                  [-1,1,2,3,4],[0,3,9,99,0],[0,0,0,0,4],[1,3,8,5.7,0]]){
  assert.equal(P.valid(bad),false);
  assert.equal(draw('human',bad),draw('human'));
}
for(const [index,max] of [[0,6],[2,19],[3,10],[4,4]]){
  const stamps=new Set();
  for(let i=0;i<max;i++){
    const a=[0,0,0,0,0];a[index]=i;
    assert.ok(P.valid(a));
    stamps.add(draw('human',a));
  }
  assert.equal(stamps.size,max);
}
assert.equal(d.species.human.ids.length,14);
assert.equal(d.quotes['human.7'].number,220);
assert.equal(d.quotes['human.8'].number,233);
console.log('OK: 6 skin tones, 10 styles + bald, 14 natural + 5 dyed colours, 10 iris colours, 3 accessories. 50/1000 dyes incl. 2 rainbow.');
// Preserve the first encounter across modes, evictions and reloads without
// rolling during replay. Tests operate on disposable saves only.
const snap=s=>JSON.parse(JSON.stringify(s));
const load=s=>{
  const r=L.read(JSON.stringify(s));
  assert.equal(r.issue,undefined);
  return r.save;
};
function addRoll(s,code){
  const mode=code.length===5?'polar':'fair';
  const v=mode==='fair'?fair(code):polar(code);
  const {t}=L.add(s,mode,v,true);
  s[mode].history.unshift(t);
  if(s[mode].history.length>1000)s[mode].history.pop();
  assert.equal(v.look,t.look);
  return t;
}
const realRoll=P.roll;
P.roll=()=>realRoll(()=>0.2);
let album=L.fresh();
const west=addRoll(album,'444136412315');
assert.ok(P.valid(west.look));
const otherMode=addRoll(album,'13125');
for(let i=0;i<1000;i++)addRoll(album,'151165442343');
assert.equal(album.fair.history.length,1000);
assert.equal(album.fair.history.at(-1).n,2);
album=load(album);
assert.deepEqual(L.first(album,'portrait').look,west.look);
assert.deepEqual(L.first(album,'lines','gold.kenya').look,west.look);
const latest=addRoll(album,'444136412315');
assert.deepEqual(L.first(load(album),'portrait').look,west.look);
assert.deepEqual(L.replay('fair',load(album).fair.history[0]).look,latest.look);
assert.equal(L.replay('fair',latest).quip,fair(latest.d).quip);
assert.equal(L.replay('fair',album.fair.history[1]).look,undefined);
for(const corrupt of [
  a=>a.fair.portrait.look[1]=11,
  a=>a.fair.history[0].look[2]='red',
  a=>a.fair.lines['gold.kenya'].look[3]=-1,
  a=>delete a.fair.portrait,
  a=>a.fair.portrait.d='151165442343',
  a=>a.fair.portrait.order=a.seq+1
]){
  const a=snap(album);
  corrupt(a);assert.equal(L.read(JSON.stringify(a)).issue,'invalid');
}
album.fair=L.empty();
assert.deepEqual(L.first(load(album),'portrait').look,otherMode.look);
album.polar=L.empty();
assert.equal(L.first(load(album),'portrait'),undefined);
// v2 had a single fixed illustration. Keep it on old slips and preserve
// their original first discovery, even after a new portrait enters the book.
const classic=snap(album);
classic.version=2;
const oldHit=addRoll(classic,'13125');
delete oldHit.look;
delete classic.polar.portrait;
delete classic.polar.lines['gold.basin'].look;
let migrated=load(classic);
assert.equal(L.first(migrated,'portrait'),undefined);
assert.equal(L.replay('polar',migrated.polar.history[0]).look,undefined);
const newest=addRoll(migrated,'13125');
migrated=load(migrated);
assert.equal(L.first(migrated,'specimens','human').n,1);
assert.equal(L.first(migrated,'portrait').n,2);
assert.deepEqual(L.first(migrated,'portrait').look,newest.look);
assert.equal(L.replay('polar',migrated.polar.history[1]).look,undefined);
console.log('OK: stable portraits, saved quotes, eviction, cross-mode reset, migration and invalid looks.');

// All 45,840 valid looks. Only brown curls and square glasses matter.
const visitor=d.quotes['gold.visitor'];
assert.equal(visitor.number,239);
assert.equal(visitor.text,'成功找到人类。对方看了你一眼，问 Claude 怎么没来。');
// Exercise every combination of the three equally sized palette draws.
const draft=[5,5,6,9,2],palette=new Set();
const skins=['浅瓷色','浅杏色','小麦色'],browns=['深栗棕','巧克力棕','榛棕'],eyes=['深褐','栗棕','浅棕'];
for(let s=0;s<3;s++)for(let h=0;h<3;h++)for(let e=0;e<3;e++){
  const indices=[s,h,e];
  const look=P.visitorColours(draft,()=>(indices.shift()+.5)/3);
  assert.equal(indices.length,0);
  assert.equal(P.describe(look),browns[h]+'卷发 · '+eyes[e]+'色眼睛 · '+skins[s]+'皮肤 · 方框眼镜');
  assert.ok(P.brownCurlsWithSquareGlasses(look));
  palette.add(look.join(','));
}
assert.equal(palette.size,27);
assert.deepEqual(draft,[5,5,6,9,2]);
// Old and new decisions must agree for every raw look, including those
// with none of the three colours in the new palette.
const realColours=P.visitorColours;
let tintCount=0;
P.visitorColours=look=>{tintCount++;return realColours(look);};
let matches=0,looks=0;
for(let skin=0;skin<6;skin++)for(let iris=0;iris<10;iris++)
  for(let hair=0;hair<=10;hair++)for(let frame=0;frame<4;frame++)
    for(let colour=hair===10?-1:0;colour<(hair===10?0:19);colour++){
      const look=[skin,hair,colour,iris,frame];
      const expected=/棕卷发 · .* · 方框眼镜$/.test(P.describe(look));
      assert.equal(P.brownCurlsWithSquareGlasses(look),expected);
      P.roll=()=>look;
      const v=L.prepare({win:true,form:'human',qid:'human.0'});
      assert.equal(v.qid===visitor.id,expected);
      if(expected)assert.ok(palette.has(v.look.join(',')));
      else assert.equal(v.look,look);
      looks++;if(expected)matches++;
    }
assert.equal(looks,45840);
assert.equal(matches,360);
assert.equal(tintCount,360);
const visitorBook=L.fresh(),appearance=draft;
let draws=0;
P.roll=()=>{draws++;return appearance;};
const meet=(mode,code)=>{
  const v=L.prepare(d.play(mode,d.parseDice(mode,code)));
  const hit=L.add(visitorBook,mode,v,true);
  visitorBook[mode].history.unshift(hit.t);
  assert.equal(hit.t.q,visitor.id);
  assert.equal(v.quip,visitor.text);
  const again=L.replay(mode,hit.t);
  assert.equal(again.quip,v.quip);
  assert.ok(palette.has(v.look.join(',')));
  assert.deepEqual(again.look,hit.t.look);
  assert.equal(again.bonus,v.bonus);
  return hit;
};
const meet1=meet('fair','562654521342');
assert.equal(meet1.newGold,1);
assert.equal(meet1.newLines,1);
assert.equal(Object.keys(visitorBook.fair.lines).length,1);
assert.equal(meet('fair','562654521342').newGold,0);
assert.equal(meet('polar','13125').newGold,1);
assert.equal(meet('fair','444136412315').newGold,1);
const recovered=load(visitorBook);
assert.equal(draws,4);
assert.equal(recovered.fair.lines[visitor.id].count,3);
assert.equal(recovered.polar.lines[visitor.id].count,1);
assert.equal(recovered.fair.lines['gold.kenya'].count,1);
assert.equal(recovered.polar.lines['gold.basin'].count,1);
assert.equal(L.first(recovered,'lines',visitor.id).n,1);
assert.deepEqual(L.first(recovered,'lines',visitor.id).look,meet1.t.look);
assert.deepEqual(L.first(recovered,'portrait').look,meet1.t.look);
assert.equal(tintCount,364);
// A v0.3.1 egg may have all three colours outside the new palette.
const beforeUpdate=snap(recovered);
const oldMode=beforeUpdate.fair;
oldMode.portrait.look=oldMode.lines[visitor.id].look=oldMode.history.at(-1).look=draft;
const original=load(beforeUpdate);
const archived=L.replay('fair',original.fair.history.at(-1));
assert.equal(archived.qid,visitor.id);
assert.deepEqual(Array.from(archived.look),draft);
assert.deepEqual(Array.from(L.first(original,'portrait').look),draft);
assert.equal(tintCount,364);
P.visitorColours=realColours;
console.log('OK: 27 visitor palettes, 360 original triggers unchanged, 45,480 ordinary looks untouched, no recolouring on reload.');
const historical={...meet1.t,q:'human.1'};
assert.equal(L.replay('fair',historical).qid,'human.1');
assert.equal(L.replay('fair',historical).bonus,'');
const bad=snap(recovered);
bad.fair.history[0].look[4]=1;
assert.equal(L.read(JSON.stringify(bad)).issue,'invalid');
P.roll=realRoll;
console.log('OK: visitor matched 360 of 45,840 valid looks, co-awards, old slips, replay and saved portraits.');

// The only streak is the chronological run across both modes. Keep the
// individual rolls in their normal mode, including their regular line.
const absent=d.quotes['gold.absence'],narwhal=d.quotes['narwhal.5'];
assert.equal(absent.number,240);
assert.equal(absent.title,'文明暂时缺席');
assert.equal(absent.limit,320);
assert.equal(d.secrets.length,14);
assert.equal(narwhal.number,241);
assert.equal(narwhal.text,'本次投掷未能找到人类。经征询当地居民意见，本次投掷非常成功。');
assert.equal(d.species.narwhal.ids.length,6);
assert.equal(d.species.narwhal.lines[5],narwhal.text);
const arctic='344351655533';
const seenWhale=new Set();
for(let i=0;i<6;i++){
  const v=d.play('fair',d.parseDice('fair',arctic),{seen:id=>seenWhale.has(id)});
  assert.equal(v.form,'narwhal');
  seenWhale.add(v.qid);
}
assert.equal(seenWhale.size,6);
assert.ok(seenWhale.has(narwhal.id));
const missFair='332462651644',missPolar='22663';
assert.ok(!polar(missPolar).win);
function drop(book,code,manual=false,options={}){
  const mode=code.length===5?'polar':'fair';
  const v=d.play(mode,d.parseDice(mode,code),options);
  const r=L.add(book,mode,v,manual);
  const h=book[mode].history;
  h.unshift(r.t);
  if(h.length>1000)h.pop();
  return {...r,v};
}
function miss(book,code,n){
  for(let i=0;i<n;i++)drop(book,code);
}
for(const code of [missFair,missPolar]){
  const book=L.fresh();
  miss(book,code,319);
  assert.equal(L.streak(book),319);
  assert.equal(L.first(book,'lines',absent.id),undefined);
  const got=drop(book,code);
  assert.equal(got.newGold,1);
  assert.equal(got.t.absence,true);
  assert.equal(got.v.bonus,absent.id);
  assert.equal(L.first(book,'lines',absent.id).form,got.v.form);
  assert.equal(drop(book,code).t.absence,undefined);
  miss(book,code,1000);
  assert.equal(L.first(load(book),'lines',absent.id).count,1);
  assert.equal(L.first(book,'lines',absent.id).n,320);
  assert.equal(book[got.v.mode].history.some(t=>t.absence),false);
}
let across=L.fresh();
miss(across,missFair,160);
miss(across,missPolar,159);
drop(across,'13125',true);
drop(across,'151165442343',true);
assert.equal(L.streak(across),319);
assert.ok(!L.has(across,'lines',absent.id));
across=load(across);
const landed=drop(across,arctic,false,{quote:narwhal.id});
assert.equal(landed.newGold,1);
assert.equal(landed.newLines,2);
assert.equal(landed.t.q,narwhal.id);
assert.equal(landed.t.absence,true);
assert.equal(landed.v.form,'narwhal');
across=load(across);
const replayed=L.replay('fair',across.fair.history[0]);
assert.equal(replayed.quip,narwhal.text);
assert.equal(replayed.bonus,absent.id);
assert.equal(L.streak(across),320);
assert.equal(L.first(across,'lines',absent.id).mode,'fair');
assert.equal(L.first(across,'lines',absent.id).form,'narwhal');
for(const corrupt of [
  b=>b.fair.history[0].manual=true,
  b=>b.fair.history[0].absence=1,
  b=>b.fair.history[0].d='562654521342',
  b=>b.fair.lines[absent.id].form='human',
  b=>delete b.fair.lines[absent.id]
]){
  const b=snap(across);corrupt(b);
  assert.equal(L.read(JSON.stringify(b)).issue,'invalid');
}
drop(across,'13125');
assert.equal(L.streak(across),0);
miss(across,missPolar,319);
drop(across,'444136412315');
assert.equal(L.streak(across),0);
miss(across,missFair,319);
const paired=drop(across,'11111');
assert.equal(paired.t.absence,true);
assert.equal(paired.t.q,'gold.one');
assert.equal(L.replay('polar',paired.t).bonus,absent.id);
assert.equal(L.first(load(across),'lines',absent.id).form,'narwhal');
across.fair=L.empty();
assert.equal(L.streak(across),1);
assert.equal(L.first(load(across),'lines',absent.id).mode,'polar');
across.polar=L.empty();
assert.equal(L.streak(across),0);
assert.equal(L.first(load(across),'lines',absent.id),undefined);
const prior=L.fresh();
drop(prior,arctic,false,{quote:'narwhal.2'});
drop(prior,'13125');
miss(prior,missFair,319);
prior.version=3;
delete prior.fair.misses;delete prior.polar.misses;
const upgraded=load(prior);
assert.equal(upgraded.version,5);
assert.equal(L.streak(upgraded),0);
assert.equal(upgraded.fair.total,320);
assert.deepEqual(snap(upgraded.polar.portrait),snap(prior.polar.portrait));
assert.equal(L.replay('fair',upgraded.fair.history.at(-1)).qid,'narwhal.2');
assert.ok(!drop(upgraded,missPolar).t.absence);
assert.equal(L.streak(load(upgraded)),1);
console.log('OK: 319/320/321, both modes, shared streak, reset, manual input, eviction, animal and egg co-awards, v3 upgrade and all six narwhal lines.');

// Unlocks use the union of animal keys across modes, independent of visible
// history, people, quote completion or whether the player typed the dice.
const animalDice='12514 13541 12254 11211 43321 15361 14242 14262 15512 14234 45111 44212 12556 12421 11124 14236 14633 11123 11135 11111 11553 45316 15265 11513 12113 11151 14512 11112 11451 41632 12315 12432 14114 11116 15311'.split(' ');
assert.equal(L.animals.length,35);
assert.equal(new Set(animalDice.map(x=>polar(x).form)).size,35);
assert.deepEqual(Array.from(L.batches,x=>x.need),[10,15,25]);
assert.deepEqual(Array.from(L.batches,x=>[x.count,!!x.untilWin]),[[1000,true],[100,false],[1000,false]]);
assert.equal(L.medal.title,'全员到齐');
assert.deepEqual(Array.from(L.medal.lines),['本图鉴已收录 35 种动物。','应人类本人要求，人类单独统计。','生物学界对此保留意见。']);
const checkUnlocks=(s,n)=>{
  assert.equal(L.animalCount(s),n);
  assert.deepEqual(Array.from(L.batches,x=>L.allowed(s,x)),[n>=10,n>=15,n>=25]);
};
const zoo=L.fresh();
drop(zoo,'13125',true);
drop(zoo,'444136412315',true);
checkUnlocks(zoo,0);
for(const [i,code] of animalDice.entries()){
  const row=drop(zoo,code,true);
  assert.ok(row.freshForm);
  assert.ok(!drop(zoo,code,true).freshForm);
  checkUnlocks(load(zoo),i+1);
}
assert.ok(!drop(zoo,arctic,true).freshForm);
checkUnlocks(zoo,35);
assert.ok(!L.allowed(zoo,{need:0,count:1000}));
zoo.polar=L.empty();
checkUnlocks(load(zoo),1);
const split=L.fresh();
for(const code of animalDice.slice(0,9))drop(split,code,true);
drop(split,arctic,true);
checkUnlocks(load(split),10);
drop(split,'15311',true);
checkUnlocks(load(split),10);
split.fair=L.empty();
checkUnlocks(load(split),10);
const groupBook=L.fresh();
const batchRows=codes=>codes.map((code,i)=>({index:i+1,...drop(groupBook,code,true)}));
const aRows=batchRows([arctic,arctic,arctic,missFair,missFair,'643312623555','111415662655','151165442343','151165442343','13125']);
const selection=L.summarize(aRows);
assert.equal(selection.wins,1);
assert.equal(selection.firstHit.index,10);
assert.equal(selection.newAnimals.length,5);
assert.equal(selection.newForms,6);
assert.ok(selection.newAnimals.every(r=>!r.v.win));
assert.equal(selection.featured.length,3);
assert.equal(new Set(selection.featured.map(r=>r.v.form)).size,3);
assert.ok(selection.featured.every(r=>!r.v.win&&!r.v.egg&&r.freshLine));
assert.equal(selection.featured[0].index,6);
assert.equal(selection.gold[0].count,2);
assert.equal(selection.gold[0].row.index,8);
const againSummary=L.summarize(batchRows([arctic,arctic,missFair,'155356623364','155356623364','155356623364']));
assert.equal(againSummary.newAnimals.length,1);
assert.equal(againSummary.encountered.length,3);
assert.equal(againSummary.featured[0].v.form,'spotted');
const fullSummary=L.summarize(batchRows([missFair,missFair,arctic]));
assert.equal(fullSummary.newAnimals.length,0);
assert.equal(fullSummary.encountered.length,2);
assert.equal(fullSummary.featured[0].v.form,'narwhal');
assert.equal(fullSummary.wins,0);
const onlyPeople=L.summarize(batchRows(['13125']));
assert.equal(onlyPeople.featured.length,0);
assert.equal(onlyPeople.encountered.length,0);
assert.equal(onlyPeople.wins,1);
console.log('OK: progressive unlocks 0–35, shared animals, medal, reset, actual first slips, highlights and repeated eggs.');

// Snapshots preserve the exact batch including its original discoveries,
// even after 1,000 later single rolls, a reload or another mode's reset.
const touring=L.fresh();
for(const code of animalDice.slice(0,25))drop(touring,code,true);
function makeBatch(book,mode,steps){
  const before=L.animalCount(book);
  const rows=steps.map((code,i)=>({index:i+1,...drop(book,code)}));
  L.keepBatch(book,mode,before,rows);
  return rows;
}
const backupRoll=P.roll;
P.roll=()=>[2,5,3,0,2];
const journey=makeBatch(touring,'fair',Array.from({length:1000},(_,i)=>
  i===319?'151165442343':i===467?'444136412315':i===583?'344351654422':missFair));
P.roll=backupRoll;
const portal=makeBatch(touring,'polar',Array.from({length:100},(_,i)=>i===1?'13125':'22663'));
const summary=r=>snap(L.summarize(r));
const expectedFair=summary(journey),expectedPolar=summary(portal);
assert.equal(journey[319].t.absence,true);
assert.equal(journey[467].t.q,'gold.visitor');
const previousVersion=snap(touring);
previousVersion.version=4;
for(const m of ['fair','polar'])delete previousVersion[m].batch;
const migrated4=load(previousVersion);
assert.equal(migrated4.fair.batch,null);
assert.equal(L.streak(migrated4),L.streak(touring));
assert.equal(migrated4.fair.history[680].absence,true);
for(let i=0;i<1001;i++)drop(touring,arctic,i%2===0);
assert.equal(touring.fair.history.at(-1).n,1002);
assert.equal(touring.fair.batch.rows[0].t.n,1);
const reloaded=load(touring);
const snapshotText=JSON.stringify(reloaded);
P.roll=()=>{throw Error('Replay cannot reroll a portrait');};
assert.deepEqual(summary(L.batchRows('fair',reloaded.fair.batch)),expectedFair);
assert.deepEqual(summary(L.batchRows('polar',reloaded.polar.batch)),expectedPolar);
assert.equal(JSON.stringify(reloaded),snapshotText);
P.roll=backupRoll;
for(const corrupt of [
  r=>r.rows=[],
  r=>r.rows.push(r.rows.at(-1)),
  r=>r.rows[1].t.n=404,
  r=>r.rows[0].t.manual=true,
  r=>r.rows[0].t.d='000',
  r=>r.rows[0].t.q='human.0',
  r=>r.rows[0].freshForm='no',
  r=>r.rows[467].t.look=[100,0,0,0,0],
  r=>r.rows[467].t.absence=true,
  r=>r.rows[0].newGold=-1,
  r=>r.before=36
]){
  const bad=snap(reloaded);
  corrupt(bad.fair.batch);
  assert.equal(L.read(JSON.stringify(bad)).issue,'invalid');
}
makeBatch(reloaded,'fair',['444136412315']);
const shortTrip=load(reloaded);
assert.equal(shortTrip.fair.batch.rows.length,1);
assert.equal(shortTrip.fair.batch.rows[0].t.n,2002);
assert.deepEqual(summary(L.batchRows('polar',shortTrip.polar.batch)),expectedPolar);
shortTrip.fair=L.empty();
assert.equal(load(shortTrip).fair.batch,null);
assert.equal(load(shortTrip).polar.batch.rows.length,100);
console.log('OK: per-mode batch snapshots, old saves, preserved highlights, eviction, reset, replacement and invalid records.');

{
  const ledger=L.fresh(),v=fair('461116611244');
  const {t}=L.add(ledger,'fair',v,true);
  ledger.fair.history.unshift(t);
  assert.ok(t.inland && !L.read(JSON.stringify(ledger)).issue);
  for(const field of ['specimens','lines']){
    for(const marker of [undefined,'wrong']){
      const data=JSON.parse(JSON.stringify(ledger));
      Object.values(data.fair[field])[0].inland=marker;
      assert.equal(L.read(JSON.stringify(data)).issue,'invalid');
    }
  }
  for(let i=0;i<1000;i++){
    ledger.fair.history.unshift(L.add(ledger,'fair',fair('151165442343'),true).t);
    ledger.fair.history.length=Math.min(ledger.fair.history.length,1000);
  }
  assert.ok(!L.read(JSON.stringify(ledger)).issue);
  for(const [field,id] of [['specimens','fish'],['lines',t.q]]){
    const data=JSON.parse(JSON.stringify(ledger));
    delete data.fair[field][id].inland;
    assert.equal(L.read(JSON.stringify(data)).issue,'invalid');
  }
  console.log('OK: inconsistent inland markers rejected before and after eviction.');
}
