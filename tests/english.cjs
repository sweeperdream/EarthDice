'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'..');
const files=['atlas','fieldbook','engine','portraits','collection','placenames','english','language'];
const api=vm.runInNewContext(files.map(f=>fs.readFileSync(root+'/src/'+f+'.js','utf8')).join('\n')+
  '\n;({D:DiceEarth,L:FieldLedger,B:EnglishBook,E:EarthLanguage,G:GEO_DATA,N:PLACE_NAMES})',{atob});
const {D,L,B,E,G,N}=api;

const noHan=x=>typeof x==='string'&&x.length>0&&!/[\u3400-\u9fff\ufffd<>]/u.test(x);
assert.equal(Object.keys(B.species).length,36);
assert.equal(Object.keys(B.quotes).length,241);
assert.equal(Object.values(B.quotes).filter(q=>q.gold).length,14);
assert.equal(new Set(Object.values(B.quotes).map(q=>q.text)).size,241);
assert.deepEqual(Object.keys(D.quotes),Object.keys(B.quotes));
for(const [id,zh] of Object.entries(D.quotes)){
  const en=B.quotes[id];
  for(const key of ['id','source','number','gold','limit'])assert.equal(zh[key],en[key],id);
  assert.ok(noHan(en.text),id);
  if(en.gold)for(const k of ['title','hint','rule'])assert.ok(noHan(en[k]),id);
  if(zh.story){
    const {mode,dice,round}=zh.story;
    assert.equal(en.story.round,round);
    assert.equal(en.story.dice,dice);
    const r=D.play(mode,D.parseDice(mode,dice));
    assert.equal(r.qid,id);
    assert.equal(E.location(r).area,en.story.place);
    assert.ok(noHan(en.story.text));
  }
}
for(const [id,s] of Object.entries(B.species)){
  for(const str of [s.name,s.desc,s.range,s.group])assert.ok(noHan(str),id);
  assert.equal(s.ids.length,D.species[id].ids.length);
  s.ids.forEach((k,i)=>assert.equal(B.quotes[k].text,s.lines[i]));
}
assert.match(B.quotes['narwhal.3'].text,/file size limit/);
assert.equal(B.species.harp.name,'Harp Seal');
assert.equal(B.species.sun.name,'Ocean Sunfish');
assert.equal(B.species.goat.name,'Goat');
assert.equal(B.species.deer.name,'Reindeer');
assert.equal(B.species.gull.name,'Seabird');
assert.ok(noHan(E.portrait([2,5,3,0,2])));
assert.ok(noHan(E.portrait([1,10,-1,6,0])));
let size=0;
for(const k of ['sea','geo','places','areas','waters']){
  assert.equal(N[k].length,G[k][1].length);
  let used=0;
  for(let i=1;i<N[k].length;i++){
    const name=N[k][i],row=G[k][1][i],cn=row[0]||(k==='areas'&&row[2]);
    assert.equal(!!name,!!cn,k+i);
    if(name){assert.ok(noHan(name),k+' '+name);used++;}
    else assert.equal(name,'');
    size++;
  }
  assert.equal(used,({areas:1042,places:227,geo:184,sea:106,waters:88})[k],k);
}
assert.equal(size,3864);
for(const [code,area,place] of [
 ['13125','Sichuan Basin','Sichuan Province'],['562654521342','Pearl River Delta','Guangdong Province'],
 ['611633542651','Yangtze River Delta','East China'],['563436541562','Jianghan Plain','Hubei Province'],
 ['444136412315','Western Highlands of Kenya','Kenya'],['534111524461','Ganges Plain','India'],
 ['622222313454','Northern Territory','Australia'],['211111652625','Northwest Territories','Canada'],
 ['555555633241','Lake Baikal','Russia'],['242555621664','Lake Superior','United States'],
 ['661111112663','Ross Ice Shelf','Antarctica'],['331111661152','Greenland Ice Sheet','Greenland'],
 ['151165442343','North Pacific Ocean','Low latitudes'],['344351654422','Greenland Sea','High latitudes']
]){
  const r=D.play(code.length===5?'polar':'fair',[...code].map(Number)),where=E.location(r);
  assert.equal(where.area,area,code);
  assert.ok(where.place.includes(place),where.place);
}
for(const name of ['North Pacific Ocean','South Pacific Ocean','North Atlantic Ocean','South Atlantic Ocean'])assert.ok(N.sea.includes(name));
for (const name of ['Niger Delta','Guiana Shield','Guiana Highlands','Jeju Island','Bear Islands','Batu Islands','Utupua Island'])assert.ok(N.geo.includes(name),name);
for (const name of ['Upper Arrow Lake','Lower Arrow Lake'])assert.ok(N.waters.includes(name),name);
assert.equal(E.location({lat:33.4,lon:126.5,...D.lookup(33.4,126.5)}).area,'Jeju Island');
assert.ok(N.geo.includes('Nullarbor Plain'));
assert.ok(N.waters.includes('Lake Titicaca'));
const sample=(lat,lon)=>{
  const point={lat,lon,...D.lookup(lat,lon)},orig=JSON.stringify(point);
  const {area,place}=E.location(Object.freeze(point));
  assert.ok(noHan(area)&&noHan(place),JSON.stringify({point,area,place}));
  assert.equal(JSON.stringify(point),orig);
};
for(let i=0;i<7776;i++){
  const p=D.coords('polar',i.toString(6).padStart(5,'0').split('').map(d=>Number(d)+1));
  sample(p.lat,p.lon);
}
for(let lat=-89.5;lat<90;lat++)for(let lon=-179.5;lon<180;lon++)sample(lat,lon);
console.log('PASS 36 characters, 241 unique English quips, 14 secrets, 3 stories, '+size+' map entries, 7,776 polar rolls and 64,800 map samples.');
