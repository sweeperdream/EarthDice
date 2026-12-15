// Boundary tests for the rolling per-mode record, independent of the browser.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=['atlas','fieldbook','engine','portraits','collection']
  .map(f=>fs.readFileSync(path.join(__dirname,'../src',f+'.js'),'utf8')).join('\n');
const {D,L,P}=vm.runInNewContext(src+'\n({D:DiceEarth,L:FieldLedger,P:Portraits})',
  {atob,crypto:require('node:crypto').webcrypto});
assert.equal(L.historyLimit,30000);
const codes=['461116611244','151165442343','444136412315','111111111111'];
const one=(save,mode,code,manual=true)=>{
  const v=D.play(mode,D.parseDice(mode,code));
  return {v,...L.add(save,mode,v,manual)};
};
function load(text){
  const r=L.read(text);assert.equal(r.issue,undefined);return r.save;
}
let s=L.fresh();
const first=one(s,'fair',codes[0]);
L.remember(s.fair,[first]);
assert.equal(first.t.inland,true);
const other=one(s,'polar','13125');
L.remember(s.polar,[other]);
// Start with a window previously capped at 1,000. Do not manufacture lost entries.
L.remember(s.fair,Array.from({length:1000},(_,i)=>one(s,'fair',codes[(i+1)%4])));
s.fair.history.length=1000;
s=load(JSON.stringify(s));
assert.equal(s.fair.history.at(-1).n,2);
const newer=one(s,'fair',codes[2]);
L.remember(s.fair,[newer]);
const small=L.write(s);
s=load(small);
assert.equal(s.fair.history.at(-1).n,2);
assert.equal(s.fair.history.length,1001);
assert.equal(s.polar.history[0].d,'13125');
for(const change of [
  h=>h.rows.pop(),h=>h.rows[1][1]=-1,h=>h.rows[5][0]=0,
  h=>h.rows[0][2]=33,h=>h.rows[0][3]=[100,0,0,0,0],
  h=>h.rows.find(row=>(row[2]&4)!==0)[2]^=4
]){
  const raw=JSON.parse(small);change(raw.fair.history);
  assert.equal(L.read(JSON.stringify(raw)).issue,'invalid');
}
const portrait=JSON.stringify(s.fair.portrait);
const seq=Array.from({length:28998},(_,i)=>one(s,'fair',codes[i%4]));
L.remember(s.fair,seq);
assert.equal(s.fair.history.length,29999);
L.remember(s.fair,[one(s,'fair',codes[1])]);
assert.equal(s.fair.history.length,30000);
assert.equal(s.fair.history.at(-1).n,2);
L.remember(s.fair,[one(s,'fair',codes[2])]);
assert.equal(s.fair.history.at(-1).n,3);
L.remember(s.fair,Array.from({length:1000},()=>one(s,'fair',codes[1],false)));
assert.equal(s.fair.history.at(-1).n,1003);
L.remember(s.polar,Array.from({length:30000},(_,i)=>one(s,'polar',i%3?'13125':'66216')));
const packed=L.write(s);
const reloaded=load(packed);
for(const mode of ['fair','polar']){
  const before=s[mode],after=reloaded[mode];
  assert.equal(after.history.length,30000);
  assert.equal(after.total,before.total);
  assert.deepEqual(after.found,before.found);
  for(const [i,t] of after.history.entries()){
    assert.equal(t.n,after.total-i);
    const a=before.history[i];
    for(const key of ['d','q','inland','manual','absence','look'])assert.deepEqual(t[key],a[key]);
    if(t.look)assert.ok(P.valid(t.look));
  }
}
assert.equal(JSON.stringify(reloaded.fair.portrait),portrait);
assert.equal(reloaded.fair.specimens.fish.n,1);
assert.equal(reloaded.fair.misses,1000);
assert.equal(reloaded.fair.history.filter(t=>t.absence).length,1);
assert.ok(packed.length*2<5*1024*1024);
reloaded.polar=L.empty();
const reset=load(L.write(reloaded));
assert.equal(reset.fair.history.length,30000);
assert.equal(reset.polar.history.length,0);
console.log('PASS 30,000 per mode, single and batch rollover, counts, first discoveries, portraits, old window, invalid entries, reset;',packed.length,'characters');
