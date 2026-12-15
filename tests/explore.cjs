// Check both modes' arithmetic, fixed examples and ordinary rolls without touching any saved state.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const root=require('node:path').resolve(__dirname,'..');
const src=['atlas','fieldbook','engine','portraits','collection','placenames','english','language','explore']
  .map(n=>fs.readFileSync(root+'/src/'+n+'.js','utf8')).join('\n');
const {D,E,X,L,T,counts}=vm.runInNewContext(src+'\n;({D:DiceEarth,E:EnglishBook,X:EarthExplore,L:FieldLedger,T:EarthLanguage,counts:landingCounts})',
  {atob,Math,crypto:{getRandomValues(){throw Error('Reading about the rules must not roll dice');}}});
const six=(i,n)=>[...i.toString(6).padStart(n,'0')].map(n=>Number(n)+1);
assert.deepEqual(Object.keys(X).sort(),['inquiry','mount','unknown']);
const unique=new Set(),polarCells=new Set(),cols=new Map(),rows=new Map();
const column=lon=>Math.floor((D.wrap(lon)+180)*D.land.w/360);
const row=lat=>Math.floor((90-lat)*D.land.h/180);
const add=(bins,i)=>bins.set(i,(bins.get(i)||0)+1);
for(let i=0;i<7776;i++){
  const d=six(i,5),s={},pt=D.coords('polar',d,s);
  assert.equal(s.north,d[0]<=3);
  assert.equal(s.east,d[3]<=3);
  assert.equal(s.latBand,(d[1]-1)*15);
  assert.equal(s.lonBand,(s.east?d[3]-1:6-d[3])*60);
  assert.equal(pt.lat,(s.north?1:-1)*(s.latBand+(d[2]-0.5)*2.5));
  assert.equal(pt.lon,(s.east?1:-1)*(s.lonBand+(d[4]-0.5)*10));
  polarCells.add(row(pt.lat)*D.land.w+column(pt.lon));
  unique.add([pt.lat,pt.lon].join(','));
}
assert.equal(unique.size,2592);
assert.equal(unique.size,counts.polar);
assert.equal(polarCells.size,2592);
assert.equal((100*polarCells.size/(D.land.w*D.land.h)).toFixed(5),'0.00174');
assert.equal(6**5,2*3600+9*60+36);
for(let x=0;x<46656;x++){
  const y=46655-x,d=six(x,6).concat(six(y,6));
  const s={},pt=D.coords('fair',d,s);
  assert.equal(s.u,(x+.5)/46656);
  assert.equal(s.v,(y+.5)/46656);
  add(cols,column(pt.lon));add(rows,row(pt.lat));
  assert.equal(s.x,x);assert.equal(s.y,y);
  assert.ok(Math.abs((pt.lon+180)/360-(x+.5)/46656)<1e-12);
  assert.ok(Math.abs((Math.sin(pt.lat*Math.PI/180)+1)/2-(y+.5)/46656)<1e-12);
}
// Each pair of independent axis values is one possible ordered roll.
const cellCount=D.land.w*D.land.h;
assert.equal(cellCount,149299200);
assert.deepEqual([cols.size,rows.size],[17280,8316]);
assert.equal(cols.size*rows.size,143700480);
assert.equal(cols.size*rows.size/cellCount*100,96.25);
const axisTotal=m=>[...m.values()].reduce((sum,n)=>sum+n,0);
assert.equal(axisTotal(cols)*axisTotal(rows),counts.fair);
assert.equal(counts.fair,2176782336);
assert.equal(Math.round(counts.fair/(365.25*86400)),69);
for(const [code,area,en,rare] of [
  ['13125','四川盆地','Sichuan Basin',false],
  ['165433561163','加利福尼亚州','California',false],
  ['424655564424','海域未详','Sea name unknown',true],
  ['446556613354','黑海','Black Sea',false],
  ['461116611244','里海','Caspian Sea',false],
  ['151165442343','北太平洋','North Pacific Ocean',false]
]){
  const k=code.length===5?'polar':'fair',d=D.parseDice(k,code);
  const v=D.play(k,d);
  assert.equal(X.unknown(v),rare);
  assert.equal(X.unknown(L.replay(k,{d:code,q:v.qid})),rare);
  const pt=D.coords(k,d),r={...pt,...D.lookup(pt.lat,pt.lon)};
  assert.equal(r.area,area);assert.equal(T.location(r).area,en);
  assert.equal(r.lon,v.lon);assert.equal(r.lat,v.lat);
  assert.equal(r.form==='human',v.win);assert.equal(r.kind,v.kind);
}
for(const [book,name] of [[D,'加利福尼亚州'],[E,'California']]){
  const note=book.quotes['gold.visitor'].anecdote;
  assert.ok(note.place.includes(name)&&note.paragraphs[0].includes(name));
  assert.equal(Object.keys(book.quotes).length,241);
  assert.ok(!JSON.stringify(book.quotes).includes('地理学的边界'));
  assert.ok(!JSON.stringify(book.quotes).includes('The Limits of Geography'));
}
assert.equal(D.secrets.length,14);
console.log('PASS notebook coordinates, 7,776 polar combinations, 2,592 centers, 46,656 bins per fair axis, bilingual labels, secret scope, California story.');
