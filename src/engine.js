// Earth Dice • spherical sampling, offline geography and play rules.
'use strict';
const DiceEarth = (() => {
  const rad = Math.PI / 180, deg = 1 / rad;
  const clamp = (a,lo,hi) => Math.max(lo,Math.min(a,hi));
  const wrap = x => (x % 360 + 540) % 360 - 180;
  const modes = {
    fair: {name:'公平地球', n:12, labels:['经度','纬度']},
    polar:{name:'极地传送门', n:5, labels:['骰点']}
  };
  function parseDice(mode, value) {
    const str = String(value).replace(/[１-６]/g,s=>String.fromCharCode(s.charCodeAt(0)-65248))
      .replace(/[\s,，、·]/g,'');
    if (!modes[mode] || !/^[1-6]+$/.test(str) || str.length!==modes[mode].n) return null;
    return Array.from(str,Number);
  }
  function coords(mode,dice,steps) {
    if(!modes[mode] || !Array.isArray(dice) || dice.length!==modes[mode].n ||
       Array.from(dice).some(n=>!Number.isInteger(n)||n<1||n>6)) throw Error('骰点无效');
    if(mode==='polar'){
      const [a,b,c,d,e]=dice;
      const latBand=(b-1)*15,lonBand=(d<=3?d-1:6-d)*60;
      if(steps)Object.assign(steps,{latBand,lonBand,north:a<=3,east:d<=3});
      return {lat:(a<=3?1:-1)*(latBand+(c-.5)*2.5),
        lon:(d<=3?1:-1)*(lonBand+(e-.5)*10)};
    }
    const value=a=>a.reduce((k,d)=>k*6+d-1,0);
    const x=value(dice.slice(0,6)),y=value(dice.slice(6));
    const u=(x+.5)/46656,v=(y+.5)/46656;
    if(steps)Object.assign(steps,{x,y,u,v});
    return {lat:Math.asin(2*v-1)*deg,lon:360*u-180};
  }
  // Reject 252..255 so that every face has exactly 42 equally likely byte values.
  const pool=new Uint8Array(2048);
  let pos=pool.length;
  function pip(){
    for(;;){
      if(pos===pool.length){globalThis.crypto.getRandomValues(pool);pos=0;}
      const r=pool[pos++]; if(r<252)return 1+r%6;
    }
  }
  const roll = mode=>Array.from({length:modes[mode].n},pip);
  const format = ({lat,lon}) => Math.abs(lat).toFixed(2)+'°'+(lat<0?'S':'N')+'   '+Math.abs(lon).toFixed(2)+'°'+(lon<0?'W':'E');
  // Index each line once. Use binary search instead of inflating a 150 M-cell land map.
  function grid([w,h,b64]){
    const binary=atob(b64), data=new Uint16Array(binary.length/2), starts=new Uint32Array(h+1);
    let n=0;
    for(let j=0;j<data.length;j++){
      data[j]=binary.charCodeAt(j*2)|(binary.charCodeAt(j*2+1)<<8);
      if(!(j&1)&&data[j]===w) starts[++n]=(j>>1)+1;
    }
    if(n!==h)throw Error('离线地图不完整');
    function sample(x,y){
      const r=clamp(Math.floor(y),0,h-1), c=clamp(Math.floor(x),0,w-1);
      let a=starts[r], b=starts[r+1]-1;
      while(a<b){const m=(a+b)>>1; if(c<data[m*2]) b=m; else a=m+1;}
      return data[a*2+1];
    }
    function at(lat,lon){return sample((wrap(lon)+180)*w/360,(90-lat)*h/180);}
    function raster(width,height){
      const out=new Uint16Array(width*height);
      for(let i=0;i<height;i++){
        let r=Math.floor((i+.5)*h/height),x=0;
        for(let k=starts[r];k<starts[r+1];k++){
          const end=Math.round(data[2*k]*width/w);
          if(end>x)out.fill(data[2*k+1],i*width+x,i*width+end);
          x=end;
        }
      }
      return out;
    }
    // Each bit marks a surface present in a lower-resolution paint cell.
    // Scan runs instead of unpacking 149 million pixels in the browser.
    function surfaceBits(width,height){
      const dx=w/width,dy=h/height;
      if(!Number.isInteger(dx)||!Number.isInteger(dy))throw Error('地球纹理尺寸不匹配');
      const bits=new Uint8Array(width*height);
      for(let r=0;r<h;r++){
        const offset=Math.floor(r/dy)*width;
        let x=0;
        for(let k=starts[r];k<starts[r+1];k++){
          const end=data[k*2], flag=1<<data[k*2+1], stop=Math.ceil(end/dx);
          for(let c=Math.floor(x/dx);c<stop;c++)bits[offset+c]|=flag;
          x=end;
        }
      }
      return bits;
    }
    function eachRun(id,visit){
      for(let y=0;y<h;y++){
        let x=0;
        for(let k=starts[y];k<starts[y+1];k++){
          const end=data[2*k];
          if(data[2*k+1]===id)visit(y,x,end);
          x=end;
        }
      }
    }
    return {sample,at,w,h,raster,surfaceBits,eachRun};
  }
  const land=grid(GEO_DATA.surface),pop=grid(GEO_DATA.people);
  function named([raw,names]){
    const g=grid(raw), get=(lat,lon)=>names[g.at(lat,lon)]||names[0]; get.grid=g;return get;
  }
  const sea=named(GEO_DATA.sea), country=named(GEO_DATA.places), geo=named(GEO_DATA.geo);
  const areas=named(GEO_DATA.areas), waters=named(GEO_DATA.waters);
  // Gameplay uses the original biome and range cells. The finer display
  // grids can change wording on a replay, never its animal or score.
  const biome=named([GEO_DATA.geo[2],GEO_DATA.geo[1]]);
  const range=named([GEO_DATA.places[2],GEO_DATA.places[1]]);
  function projectRow(lat){
    const a=clamp(lat,-89.999,89.999)*rad;
    let t=a;
    for(let i=0;i<10;i++)t-=(2*t+Math.sin(2*t)-Math.PI*Math.sin(a))/(2+2*Math.cos(2*t));
    const r=6378.137*Math.SQRT2;
    return [r*2/Math.PI*rad*Math.cos(t)/8,(9000-r*Math.sin(t))/8];
  }
  function people(lat,lon){
    const [k,y]=projectRow(lat);return pop.sample(18041/8+k*lon,y);
  }
  function coast(lat,lon,km=32){
    const dx=km/(111*Math.max(.03,Math.cos(lat*rad))),dy=km/111;
    for(const t of [1,.35]){
      for(let a=0;a<8;a++){
        let s=land.at(clamp(lat+Math.cos(a*Math.PI/4)*dy*t,-90,90),lon+Math.sin(a*Math.PI/4)*dx*t);
        if(s===1||s===3)return true;
      }
    }
    return false;
  }
  const {forms,quotes,species,groups,secrets}=FieldBook;
  // Label layers are descriptive. Never use them to move a roll, decide a win
  // or select a different species during replay.
  // Use connectivity only to exclude detached ice, never to name an ice
  // cap. Intersect row runs instead of materializing a second surface grid.
  let sheetRows;
  function greenlandSheet(){
    const grl=GEO_DATA.places[1].findIndex(v=>v[1]==='GRL');
    const territory=new Map(),rows=new Map();
    country.grid.eachRun(grl,(y,x,end)=>{
      if(!territory.has(y))territory.set(y,[]);
      territory.get(y).push([x,end]);
    });
    const root=r=>{
      while(r.parent){if(r.parent.parent)r.parent=r.parent.parent;r=r.parent;}
      return r;
    };
    let largest;
    land.eachRun(3,(y,x,end)=>{
      if(!territory.has(y))return;
      for(const [a,b] of territory.get(y)){
        const left=Math.max(a,x),right=Math.min(b,end);
        if(left>=right)continue;
        if(!rows.has(y))rows.set(y,[]);
        const run={left,right,size:right-left};
        rows.get(y).push(run);
        // Half-open intervals touching at a corner are eight-neighbours.
        for(const prev of rows.get(y-1)||[]){
          if(left>prev.right||right<prev.left)continue;
          const group=root(prev);
          if(group!==run){group.parent=run;run.size+=group.size;}
        }
        if(!largest||run.size>largest.size)largest=run;
      }
    });
    for(const [y,list] of rows)rows.set(y,list.filter(run=>root(run)===largest));
    return rows;
  }
  // Compare the original coordinates, never the two-decimal ticket.
  function paperPoint({lat,lon,kind}){
    return kind==='ice'&&lat===81.25&&lon===-15;
  }
  // Several older units were split. Retire their labels as units, without
  // silently extending a successor's name across the old footprint.
  const uncertainAreas=new Set([
    926,40,1279,504,508,513,95,1169,1168,651,261,716,726,
    737,796,1322,771,214,518,260,524,520,536,152,26
  ]);
  // Both editions select the same layers. Only the words and the ordering
  // of parent labels depend on the language. No text feeds back into play.
  function locationNames({lat,lon,kind,place},en=null){
    const ids=regionIds(lat,lon),f=ids.geo;
    const tr=(zh,english)=>en?english:zh;
    const pair=(zh,english,context,translation)=>({area:tr(zh,english),place:tr(context,translation)});
    const name=k=>en?en[k][ids[k]]:GEO_DATA[k][1][ids[k]][0];
    const zoneName=key=>en?en.zones[key]:key;
    const [countryName,code,zone,parentKey]=GEO_DATA.places[1][ids.places];
    const [region,type]=GEO_DATA.geo[1][f];
    const [province,owner,core]=GEO_DATA.areas[1][ids.areas];
    const [water,waterType]=GEO_DATA.waters[1][ids.waters];
    const loc=name('places'),parent=zoneName(parentKey),wide=zoneName(zone);
    const context=(...labels)=>[...new Set((en?labels.reverse():labels).filter(Boolean))].join(' · ');
    const retired=code===owner&&uncertainAreas.has(ids.areas);
    const sub=code===owner&&!retired&&province?name('areas'):'';
    if(kind==='ice'){
      if(lat<0)return {area:waterType==='冰架'&&water?name('waters'):name('geo')||tr('南极冰区','Antarctic ice'),place:tr('南极洲','Antarctica')};
      if(code==='GRL'){
        if(paperPoint({lat,lon,kind}))return {area:tr('Flade Isblink 冰帽','Flade Isblink Ice Cap'),place:loc};
        sheetRows??=greenlandSheet();
        const x=Math.floor((wrap(lon)+180)*land.w/360),y=Math.floor((90-lat)*land.h/180);
        const main=sheetRows.get(y)?.some(r=>r.left<=x&&x<r.right);
        return {area:main?tr('格陵兰冰盖','Greenland Ice Sheet'):tr('冰雪覆盖区','Ice-covered terrain'),place:loc};
      }
      return {area:region&&region!==countryName?name('geo'):tr('北方冰原','Northern ice fields'),place:loc||tr('北极地区','Arctic')};
    }
    if(kind==='water'){
      if(land.at(lat,lon)===2){
        if(ids.waters===697)return pair('死海南部一带','Southern Dead Sea area','西亚','Western Asia');
        if(ids.waters===682)return {area:tr('伊塞克湖','Lake Issyk-Kul'),place:loc||tr('中亚','Central Asia')};
        if(ids.waters===689)return {area:name('waters'),place:tr('西亚','Western Asia')};
        if(ids.waters===156||ids.waters===153)return {area:name('waters'),place:tr('东非大湖区','African Great Lakes region')};
        if(ids.waters===161)return {area:name('waters'),place:tr('安第斯山脉','Andes')};
        if(ids.waters===691)return {area:name('waters'),place:tr('中亚','Central Asia')};
        const area=water&&waterType!=='冰架'?name('waters'):waterType==='水库'?tr('水库','Reservoir'):tr('内陆湖泊','Inland lake');
        return {area,place:context(parent,loc)||wide||tr('内陆水域','Inland waters')};
      }
      const id=oceanLabelId(ids.sea,lat);
      // The polygon reaches well beyond the sound. Retain a conservative
      // interior near its centre only. This is not a surveyed boundary.
      if(id===127&&!(lat>=-77.75&&lat<=-77.25&&lon>=164.5&&lon<=166))
        return pair('罗斯海一带','Ross Sea region','南极洲近海','Antarctic coastal waters');
      const seaName=en?en.sea[id]:GEO_DATA.sea[1][id][0];
      const band={'内陆咸水湖':'Inland salt lake','近岸海域':'Coastal waters','低纬海域':'Low latitudes',
        '中纬海域':'Middle latitudes','高纬海域':'High latitudes'};
      return {area:seaName||(id?tr('海域','Marine waters'):tr('海域未详','Sea name unknown')),place:en?band[place]:place};
    }
    if(parentKey&&code!=='TWN'&&code!=='zangnan')return {area:loc,place:parent};
    // Restrict a generalisation to the source overlap. Do not extrapolate
    // the range of a smaller island or infer a political boundary.
    if(f===988&&code!=='MMR')return pair('安达曼海岛屿一带','Andaman Sea island region','东南亚','Southeast Asia');
    if(f===517)return pair('安达曼群岛','Andaman Islands','孟加拉湾东部','Eastern Bay of Bengal');
    if(f===892)return pair('新乔治亚群岛','New Georgia Islands','西南太平洋','Southwest Pacific');
    if(f===974)return {area:name('geo'),place:tr('西南太平洋','Southwest Pacific')};
    if(code==='GUM')return pair('关岛','Guam','马里亚纳群岛','Mariana Islands');
    if(f===731&&code==='SDS')return pair('非洲东北部','Northeastern Africa','陆地','Land');
    if(code==='FRA'&&ids.areas===31)
      return f===616?{area:name('geo'),place:tr('南美洲','South America')}:pair('南美洲东北部','Northeastern South America','陆地','Land');
    // A country's default region need not describe a distant island.
    if(code==='NOR'&&lat<0)return pair('布韦岛一带','Bouvet Island region','南大西洋','South Atlantic');
    if((code==='NLD'||code==='FRA')&&f===1000)return pair('加勒比海岛屿一带','Caribbean island region','西大西洋','Western Atlantic');
    if(code==='ESP'&&lat<36&&lon>-12)return pair('北非沿岸','North African coast','地中海西部','Western Mediterranean');
    if((code==='ESP'&&lat<36&&lon<-12)||(code==='PRT'&&(lat<34||lon<-20)))
      return {area:region?name('geo'):tr('岛屿一带','Island region'),place:tr('北大西洋','North Atlantic')};
    if(code==='SHN')return pair('岛屿一带','Island region','南大西洋','South Atlantic');
    if(code==='CLP')return pair('东太平洋岛礁一带','Eastern Pacific islands and reefs','北太平洋','North Pacific');
    if(code==='IOT')return pair('印度洋中部岛礁一带','Central Indian Ocean islands and reefs','印度洋','Indian Ocean');
    if((code==='FRA'&&[11,985,986].includes(f))||(code==='MUS'&&f!==68))
      return pair('西南印度洋岛屿一带','Southwest Indian Ocean island region','印度洋','Indian Ocean');
    if(f===651)return {area:name('geo'),place:tr('西太平洋','Western Pacific')};
    if(f===1027)return {area:name('geo'),place:tr('印度洋南部','Southern Indian Ocean')};
    if(f===708&&code==='GRL')return pair('格陵兰岛','Greenland','北美洲','North America');
    if((f===709&&code==='MDG')||(f===68&&code==='MUS'))return {area:name('geo'),place:tr('西南印度洋','Southwest Indian Ocean')};
    if(!countryName&&region&&type==='Island group'){
      if(f===933)return {area:name('geo'),place:tr('地中海','Mediterranean Sea')};
      if(f===921||f===966)return {area:name('geo'),place:tr('东南亚','Southeast Asia')};
      if(f===893||f===978)return {area:name('geo'),place:tr('西南太平洋','Southwest Pacific')};
    }
    let feature=region;
    const useCore=code===owner&&core&&(!region||region==='华北平原');
    if(useCore)feature=core;
    if(feature==='华北平原'&&lat<32.6)feature='';
    if(feature&&(feature!==countryName||type==='Lake')){
      let area=useCore?(en?en.cores[core]:core):name('geo');
      if(f===724&&!useCore)area=tr('刚果盆地','Congo Basin');
      if(type==='Lake'&&!useCore)area+=tr('区',' region');
      if(retired&&wide&&feature!==zone)return {area,place:wide};
      if(retired&&code==='PAN'&&feature===zone)return {area,place:tr('美洲','Americas')};
      const part=(code==='CHN'||code==='RUS')&&sub&&(!province.endsWith('地区')||useCore)&&!feature.startsWith(province)?sub:'';
      return {area,place:context(parent,loc,part)||wide||tr('陆地','Land')};
    }
    if(retired&&wide){
      const continent=code==='PAN'?tr('美洲','Americas'):code==='PNG'?tr('大洋洲','Oceania'):
        code==='KHM'||code==='IDN'?tr('亚洲','Asia'):tr('非洲','Africa');
      return {area:wide,place:continent};
    }
    if(sub&&province!==countryName)return {area:sub,place:loc||wide||tr('陆地','Land')};
    const fallback={RUS:tr('欧亚大陆','Eurasia'),TUR:tr('欧亚大陆','Eurasia'),FRA:tr('陆地','Land'),USA:tr('陆地','Land')};
    return {area:loc||tr('陆地','Land'),place:parent||fallback[code]||wide||tr('区域未详','Region unknown')};
  }
  // Sorted, half-open ranges of cells previously cancelled by overlapping
  // lake polygons. Only retained tickets use the historic classification.
  function correctedLake(lat,lon){
    const ranges=GEO_DATA.lakeFix||[];
    const x=clamp(Math.floor((wrap(lon)+180)*land.w/360),0,land.w-1);
    const y=clamp(Math.floor((90-lat)*land.h/180),0,land.h-1);
    const cell=y*land.w+x;
    let lo=0,hi=ranges.length;
    while(lo<hi){
      const i=(lo+hi)>>>1;
      if(ranges[i][1]<=cell)lo=i+1;else hi=i;
    }
    return lo<ranges.length&&ranges[lo][0]<=cell;
  }
  // A few Natural Earth label polygons cross the equator. Keep the source
  // cell and ocean basin, but select the hemisphere from the unrounded roll.
  const oceanPairs=new Map();
  for(const basin of ['太平洋','大西洋']){
    const pair=['北','南'].map(side=>GEO_DATA.sea[1].findIndex(row=>row[0]===side+basin));
    if(pair.every(id=>id>0))for(const id of pair)oceanPairs.set(id,pair);
  }
  function oceanLabelId(id,lat){
    const pair=oceanPairs.get(id);
    return pair&&lat!==0?pair[lat<0?1:0]:id;
  }
  function lookup(lat,lon,legacy=false,oldWater=false){
    const current=land.at(lat,lon),abs=Math.abs(lat);
    const corrected=current===2&&correctedLake(lat,lon);
    const s=corrected&&(legacy||oldWater)?1:current;
    if(s===3)return {...locationNames({lat,lon,kind:'ice'}),kind:'ice',density:0,form:lat<0?'penguin':'bear'};
    if(s===2)return {...locationNames({lat,lon,kind:'water'}),kind:'water',density:0,form:'fish',...(corrected?{inland:true}:{})};
    if(s===0){
      // No polygon is a distinct condition from an unlabelled polygon.
      const id=oceanLabelId(sea.grid.at(lat,lon),lat);
      const name=id?(GEO_DATA.sea[1][id][0]||'海域'):'海域未详';
      // The Caspian is in the marine layer but counts as an inland salt lake.
      if(name==='里海'&&!legacy&&!oldWater)
        return {area:name,place:'内陆咸水湖',kind:'water',density:0,form:'fish',inland:true};
      const near=coast(lat,lon);
      const form=legacy?(near?'gull':abs>=48?'seal':abs<23.44?'turtle':'whale'):
        FieldBook.ocean(lat,lon,near,coast);
      const place=name==='里海'?'内陆咸水湖':near?'近岸海域':abs<30?'低纬海域':abs<60?'中纬海域':'高纬海域';
      return {...locationNames({lat,lon,kind:'water',place}),kind:'water',density:0,form};
    }
    const density=people(lat,lon);
    const [loc]=range(lat,lon), [,type]=biome(lat,lon);
    const base=density>=3?'human':type==='Desert'?'camel':['Range/mtn','Plateau','Foothills'].includes(type)?'goat':abs>56?'deer':abs<19?'frog':'fox';
    const form=legacy||base==='human'?base:FieldBook.terrestrial(lat,lon,type,loc,base);
    return {...locationNames({lat,lon,kind:'land'}),kind:'land',density,form};
  }
  function play(mode,dice,options={}){
    const point=coords(mode,dice), r=lookup(point.lat,point.lon,options.legacy,options.oldWater);
    const result={...point,...r,mode,dice,win:r.form==='human'};
    return {...result,...FieldBook.dispatch(mode,dice,result,options)};
  }
  // Optional translated labels use these same cells, never a second map.
  function regionIds(lat,lon){
    return {sea:sea.grid.at(lat,lon),places:country.grid.at(lat,lon),geo:geo.grid.at(lat,lon),
      areas:areas.grid.at(lat,lon),waters:waters.grid.at(lat,lon)};
  }
  return {regionIds,oceanLabelId,locationNames,paperPoint,play,quotes,species,groups,secrets,coords,format,parseDice,roll,forms,modes,lookup,wrap,clamp,land,geo,people,pop,projectRow};
})();
