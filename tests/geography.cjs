// Exercise both editions and compare the globe palettes to the full land mask.
'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'..');
const files=['atlas','fieldbook','engine','portraits','collection','placenames','language','globe'];
const {D,L,E,G,N,paint}=vm.runInNewContext(files.map(f=>fs.readFileSync(root+'/src/'+f+'.js','utf8')).join('\n')+
  '\n({D:DiceEarth,L:FieldLedger,E:EarthLanguage,G:GEO_DATA,N:PLACE_NAMES,paint:globeTexture})',{atob,Math});
const samples=[
  ['546125441265','安达曼海岛屿一带','东南亚','Andaman Sea island region','Southeast Asia'],
  ['546162445324','丹老群岛','缅甸','Myeik Archipelago','Myanmar'],
  ['633636452346','关岛','马里亚纳群岛','Guam','Mariana Islands'],
  ['633633452156','关岛','马里亚纳群岛','Guam','Mariana Islands'],
  ['645225344223','新乔治亚群岛','西南太平洋','New Georgia Islands','Southwest Pacific'],
  ['542515445665','安达曼群岛','孟加拉湾东部','Andaman Islands','Eastern Bay of Bengal'],
  ['434324441542','非洲东北部','陆地','Northeastern Africa','Land'],
  ['315664422562','南美洲东北部','陆地','Northeastern South America','Land'],
  ['631235343123','新几内亚','西太平洋','New Guinea','Western Pacific'],
  ['431635415126','刚果盆地','中非地区','Congo Basin','Central Africa'],
  ['361261451316','西非','非洲','Western Africa','Africa'],
  ['565124563621','华北平原','中国','North China Plain','China'],
  ['611435232531','西澳大利亚州','澳大利亚','Western Australia','Australia'],
  ['446556613354','黑海','近岸海域','Black Sea','Coastal waters'],
  ['424655564424','海域未详','近岸海域','Sea name unknown','Coastal waters'],
  ['611442522436','台湾岛','中国 · 台湾省','Taiwan Island','Taiwan Province · China'],
  ['611642524524','台湾岛','中国 · 台湾省','Taiwan Island','Taiwan Province · China'],
  ['563411515666','香港特别行政区','中国','Hong Kong SAR','China'],
  ['563155515553','澳门特别行政区','中国','Macao SAR','China'],
  ['563415516353','广东省','中国','Guangdong Province','China'],
  ['563145515624','广东省','中国','Guangdong Province','China'],
  ['563215515526','南海','近岸海域','South China Sea','Coastal waters'],
  ['566543522215','澎湖列岛','中国 · 台湾省','Penghu Islands','Taiwan Province · China'],
  ['566111523514','金门岛','中国 · 福建省','Kinmen Island','Fujian Province · China'],
  ['564112443563','南沙群岛','中国','Nansha Qundao','China'],
  ['561526456322','西沙群岛','中国','Xisha Qundao','China'],
  ['541513536346','青藏高原','中国 · 西藏自治区','Tibetan Plateau','Xizang Autonomous Region · China'],
  ['543461534322','喜马拉雅山脉','中国 · 西藏自治区 · 藏南地区','Himalayas','Zangnan · Xizang Autonomous Region · China'],
  ['523643551425','克什米尔','南亚','Kashmir','Southern Asia'],
  ['524234553525','克什米尔','南亚','Kashmir','Southern Asia'],
  ['632513626211','萨哈林岛（库页岛）','俄罗斯 · 萨哈林州','Sakhalin Island','Sakhalin Oblast · Russia'],
  ['621111635633','斯塔诺夫山脉（外兴安岭）','俄罗斯 · 阿穆尔州','Stanovoy Range','Amur · Russia'],
  ['561223511126','海南岛','中国 · 海南省','Hainan Island','Hainan Province · China']
];
for(const [code,zh,where,en,place] of samples){
  const dice=D.parseDice('fair',code),r=D.play('fair',dice),pt=D.coords('fair',dice);
  for(const v of [r,L.replay('fair',{d:code,q:r.qid})]){
    assert.equal(v.lat,pt.lat);assert.equal(v.lon,pt.lon);
    assert.deepEqual([v.area,v.place],[zh,where],code);
    const t=E.location(v);
    assert.deepEqual([t.area,t.place],[en,place],code);
    assert.equal(v.kind,where==='近岸海域'?'water':'land');
  }
}
for(const k of ['sea','geo','places','areas','waters'])
  assert.deepEqual(Array.from(G[k][0].slice(0,2)),[D.land.w,D.land.h]);
for(const r of G.places[1])if(r[3])assert.ok(N.zones[r[3]],r[3]);
// Sample corrected names and fallbacks in both new games and replays.
for(const [code,zh,en] of [
  ['662314421621','北太平洋','North Pacific Ocean'],
  ['365564411135','北大西洋','North Atlantic Ocean'],
  ['632533366666','南太平洋','South Pacific Ocean'],
  ['263323616461','内陆湖泊','Inland lake'],
  ['146646341346','瓦普岛','Ua Pou'],
  ['642634253122','K’gari 岛（原弗雷泽岛）','K’gari (Fraser Island)'],
  ['351443665544','克里斯蒂安王储地','Kronprins Christian Land'],
  ['253662432165','中央山脉','Cordillera Central'],
  ['553514413123','廖内群岛','Riau Islands'],
  ['651266661132','熊群岛','Bear Islands'],
  ['546162445324','丹老群岛','Myeik Archipelago'],
  ['515424611542','图尔克斯坦州','Turkistan Region'],
  ['524532455334','通格珀德拉水库','Tungabhadra Reservoir'],
  ['322214261336','巴拉博尼塔水库','Barra Bonita Reservoir'],
  ['552445465312','南俄一号水库','Nam Ngum 1 Reservoir'],
  ['465362611121','萨雷卡梅什湖','Sarygamysh Lake'],
  ['535136123613','西冰架','West Ice Shelf'],
  ['265223362126','亚马逊盆地','Amazon Basin'],
  ['244133663613','海域','Marine waters'],
  ['256632653662','内陆湖泊','Inland lake'],
  ['516656631433','哈萨克斯坦','Kazakhstan']
]){
  const r=D.play('fair',D.parseDice('fair',code));
  for(const v of [r,L.replay('fair',{d:code,q:r.qid})]){
    assert.equal(v.area,zh,code);
    assert.equal(E.location(v).area,en,code);
  }
}
// Only the unrounded reference position gets a citation, including replays.
for(const code of ['16362','26362','36362']){
  const r=D.play('polar',D.parseDice('polar',code));
  for(const v of [r,L.replay('polar',{d:code,q:r.qid})]){
    assert.deepEqual([v.lat,v.lon,v.kind],[81.25,-15,'ice']);
    assert.equal(D.paperPoint(v),true);
    assert.deepEqual([v.area,v.place],['Flade Isblink 冰帽','格陵兰']);
    assert.deepEqual([E.location(v).area,E.location(v).place],['Flade Isblink Ice Cap','Greenland']);
    assert.equal(D.paperPoint({...v,lon:-14.9999}),false);
  }
}
for(const [code,zh,en,kind] of [
  ['354111665542','冰雪覆盖区','Ice-covered terrain','ice'],
  ['331111661152','格陵兰冰盖','Greenland Ice Sheet','ice'],
  ['654152113431','麦克默多湾','McMurdo Sound','water'],
  ['653522114543','罗斯海一带','Ross Sea region','water'],
  ['656263113446','罗斯海一带','Ross Sea region','water'],
  ['444251542646','死海南部一带','Southern Dead Sea area','water'],
  ['525624612252','伊塞克湖','Lake Issyk-Kul','water']
]){
  const v=D.play('fair',D.parseDice('fair',code));
  assert.equal(D.paperPoint(v),false);
  assert.deepEqual([v.area,E.location(v).area,v.kind],[zh,en,kind],code);
}
// All labels, both sides of the equator and exact zero. No other sea can change.
for(const [id,[zh]] of G.sea[1].entries()){
  for(const lat of [-0.001,0,0.001]){
    const adjusted=D.oceanLabelId(id,lat);
    if(lat&&/^[南北](太平洋|大西洋)$/.test(zh)){
      assert.equal(G.sea[1][adjusted][0],(lat>0?'北':'南')+zh.slice(1));
      assert.equal(N.sea[adjusted],(lat>0?'North':'South')+N.sea[id].slice(5));
    }else assert.equal(adjusted,id);
  }
}
const east={lat:8.75,lon:45,...D.lookup(8.75,45)};
assert.equal(east.place,'东非');
assert.equal(E.location(east).place,'Eastern Africa');
// IDs with no cell stay unlabelled. Never enlarge a feature to make it reachable.
let unreachable=0;
for(const k of ['sea','geo','places','areas','waters']){
  const data=Buffer.from(G[k][0][2],'base64'),ids=new Set();
  for(let p=2;p<data.length;p+=4)ids.add(data.readUInt16LE(p));
  for(let i=1;i<G[k][1].length;i++)if(!ids.has(i)){
    unreachable++;
    assert.equal(G[k][1][i][0],'',k+i);
    assert.equal(N[k][i],'',k+i);
  }
}
assert.equal(unreachable,17);
for(const code of ['SCR','diaoyu'])assert.equal(G.places[1].find(r=>r[1]===code)[0],'');
assert.ok(G.geo[1].some(r=>r[0]==='斯坦诺沃伊高地'));
assert.ok(!G.places[1].some(r=>r[0]==='威克岛'||r[0]==='台湾地区'));
console.log('PASS',samples.length,'bilingual locations, exact coordinates, water, parents and replays.');
const tex=paint(),{w,h,data,palettes}=tex,mask=new Uint8Array(w*h);
const [width,height,b64]=G.surface,raw=Buffer.from(b64,'base64');
assert.equal(width,w*6);assert.equal(height,h*6);
let p=0;
for(let y=0;y<height;y++){
  let x=0;
  const offset=Math.floor(y/6)*w;
  while(x<width){
    const last=raw.readUInt16LE(p),kind=raw.readUInt16LE(p+2);p+=4;
    for(;x<last;x++)mask[offset+Math.floor(x/6)]|=1<<kind;
  }
}
assert.equal(p,raw.length);
let mixed=0;
for(let i=0;i<data.length;i++){
  const colour=data[i],bits=mask[i];
  if(!(bits&(bits-1))){
    if(colour<0xff000000)assert.fail('Missing base colour at '+i);
    continue;
  }
  assert.equal(colour,4*mixed++);
  for(let k=0;k<4;k++)assert.equal(palettes[colour+k]>=0xff000000,!!(bits&(1<<k)));
}
assert.equal(palettes.length,4*mixed);assert.ok(mixed>0);
console.log('PASS',width*height,'surface cells,',mixed,'mixed tiles checked against the drawn palettes.');
