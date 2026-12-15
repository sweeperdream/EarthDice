// The two worked examples use fixed dice. Reading never changes the ledger.
'use strict';
// Each ordered fair roll has its own center. Three polar rolls share one.
const landingCounts=Object.freeze({polar:6**5/3,fair:6**12});
const EarthExplore=(()=>{
  const examples={polar:'13125',fair:'151165442343'};
  const chapters=[
    ['极地传送门','Polar Portal','五骰','5 dice'],
    ['公平地球','Fair Earth','十二骰','12 dice'],
    ['落点之后','After landing','判定','Result'],
    ['这颗地球有多准？','Limits of the model','局限','Limits']
  ];
  const pick=en=>(zh,eng)=>en?eng:zh;
  // Orthographic diagrams, viewed from the equator. The same number of
  // illustrative parallels in both globes makes the high-latitude effect visible.
  function sphere(equal){
    let lines='';
    const coord=i=>equal?i/6:Math.sin(i*Math.PI/12);
    for(let k=-5;k<=5;k++){
      const y=52*coord(k),edge=Math.sqrt(Math.max(0,52*52-y*y));
      lines+='<path d="M'+(-edge)+' '+y+'H'+edge+'"/>';
    }
    for(const x of [13.46,26,36.77,45.03,50.23])
      lines+='<ellipse rx="'+x+'" ry="52"/>';
    const stripe=i=>{
      const y=52*coord(i),b=52*coord(i+1),x=Math.sqrt(2704-y*y),a=Math.sqrt(2704-b*b);
      return '<path d="M'+(-x)+' '+(-y)+'A52 52 0 0 1 '+(-a)+' '+(-b)+'H'+a+'A52 52 0 0 1 '+x+' '+(-y)+'Z" fill="#ffad65"/>';
    };
    return '<svg viewBox="-60 -60 120 120" aria-hidden="true"><circle r="52" fill="#22636b"/>'+stripe(0)+stripe(5)+
      '<g fill="none" stroke="#f8fff2" stroke-opacity=".69" stroke-width=".72">'+lines+'<path d="M0 -52V52"/></g><circle r="52" fill="none" stroke="#d6f5e8" stroke-width="1.8"/></svg>';
  }
  function comparison(t,part){
    return '<figure class="compare"><div class="globes">'+[0,1].map(i=>'<div class="'+(part===i?'selected':'')+'">'+sphere(i)+
      '<b>'+[t('等角度','Equal angles'),t('等面积','Equal areas')][i]+'</b></div>').join('')+'</div><figcaption>'+
      t('橙色标出赤道旁和北极旁各一带。为方便比较，图中每个半球只画了六带。','Orange marks one belt by the equator and one by the North Pole. Each hemisphere is simplified to six belts.')+
      '</figcaption></figure>';
  }
  const entry=(a,b)=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>';
  // Fixed statistics, checked against the coordinate and surface grids in tests/explore.cjs.
  // Opening the notebook never enumerates rolls or changes the player's statistics.
  function freefall(t,mode){
    const fair=mode==='fair',count=landingCounts[mode].toLocaleString('en-US');
    const title=fair?t('我们有 21 亿种自由落体方式','Over 2.1 billion ways to fall'):
      t('每个落点，三个航班','Three flights to every destination');
    const explanation=fair?
      t('经度和纬度各有 46,656 个可选值。每组骰点对应一个不同落点，几个落点可以挤进同一个地表格。',
        'There are 46,656 possible longitudes and just as many latitudes. Every roll has its own landing point, but several points can share a surface cell.'):
      t('第一颗骰子只负责选择南北半球。1、2、3 都向北，4、5、6 都向南。于是每个落点恰好对应三组骰点。',
        'The first die only picks a hemisphere. A 1, 2 or 3 sends you north. A 4, 5 or 6 sends you south. Exactly three rolls share each landing point.');
    return '<section class="freefall"><h3>'+title+'</h3><p>'+explanation+'</p><dl>'+
      entry(t('骰点组合','Ordered rolls'),fair?'6¹² = 2,176,782,336':'6⁵ = 7,776')+
      entry(t('不同落点','Distinct landings'),count)+
      entry(t('地表格总数','Surface cells'), '149,299,200')+
      entry(t('可命中的地表格','Reachable cells'),fair?'143,700,480':'2,592')+
      entry(t('按格数计算的覆盖率','Share of cells'),fair?'96.25%':'≈ 0.00174%')+
      '</dl><small>'+t('地表网格为 17,280 × 8,640。高纬度的格子更小，因此格数占比不能当作地球表面积占比。',
        'The surface grid is 17,280 × 8,640. Cells shrink toward the poles, so their share by count differs from their share of Earth’s area.')+
      '</small><div class="flightTime">'+t('每秒试一组骰点，不重复，全部试完','One roll per second, no repeats')+
      '<b>'+(fair?t('约需 69 年','About 69 years'):t('需 2 小时 9 分 36 秒','2 h 9 min 36 s'))+'</b></div>'+
      '<strong>'+(fair?t('系统备注　本作仍归类为十分钟小游戏。','System note: Still classified as a ten-minute game.'):
        t('系统备注　返程航班尚未安排。','System note: Return flights have yet to be scheduled.'))+'</strong></section>';
  }
  function polarSteps(t,d,p,s){
    const lat=s.north?'N':'S',lon=s.east?'E':'W';
    const a=s.latBand+(d[2]-1)*2.5,b=s.lonBand+(d[4]-1)*10;
    const span=(x,w,k)=>x+'°'+k+' → '+(x+w)+'°'+k;
    const midpoint=(x,w,angle,k)=>span(x,w,k)+'<br>'+t('中点','Center')+'　('+x+' + '+(x+w)+') ÷ 2 = '+Math.abs(angle)+'°'+k;
    const line=(i,label,result)=>entry('<em>'+d[i]+'</em>'+label,result);
    return '<dl class="workings polarSteps">'+
      line(0,t('半球','Hemisphere'),s.north?t('北半球','Northern'):t('南半球','Southern'))+
      line(1,t('纬度带','Latitude belt'),span(s.latBand,15,lat))+
      line(2,t('纬度格','Latitude cell'),midpoint(a,2.5,p.lat,lat))+
      line(3,t('经度带','Longitude belt'),span(s.lonBand,60,lon))+
      line(4,t('经度格','Longitude cell'),midpoint(b,10,p.lon,lon))+'</dl>';
  }
  function fairSteps(t,d,p,s){
    const convert=(v,k)=>{
      const digits=v.map(a=>a-1);
      const sum=digits.map((n,i)=>n&&n+[' × 6⁵',' × 6⁴',' × 6³',' × 6²',' × 6',''][i]).filter(Boolean).join(' + ');
      return '<code>'+v.join('')+' → '+digits.join('')+'₆</code><br>'+sum+' = '+k;
    };
    return '<dl class="workings fairSteps">'+
      entry(t('经度组','Longitude'),convert(d.slice(0,6),s.x)+'<br>u = ('+s.x+' + 0.5) / 46,656 ≈ '+s.u.toFixed(7))+
      entry(t('纬度组','Latitude'),convert(d.slice(6),s.y)+'<br>v = ('+s.y+' + 0.5) / 46,656 ≈ '+s.v.toFixed(7))+
      entry(t('经度','Longitude'),'360u − 180 ≈ '+p.lon.toFixed(5)+'°')+
      entry(t('纬度','Latitude'),'arcsin(2v − 1) ≈ '+p.lat.toFixed(5)+'°')+'</dl>'+
      '<p class="tinyNote">'+t('下标 ₆ 表示六进制。正数向东或向北，负数向西或向南。中间数值只在显示时舍入。',
      'The subscript ₆ means base six. Positive angles point east or north, negative angles west or south. Rounding is for display only.')+'</p>';
  }
  function lesson(en,part){
    const t=pick(en),p=s=>'<p>'+s+'</p>',title=s=>'<h3>'+s+'</h3>';
    const example=mode=>{
      const d=DiceEarth.parseDice(mode,examples[mode]),steps={};
      const pt=DiceEarth.coords(mode,d,steps),r={...pt,...DiceEarth.lookup(pt.lat,pt.lon)};
      const {area}=en?EarthLanguage.location(r):r;
      return '<div class="worked"><header><code>'+(mode==='polar'?d.join(' '):d.slice(0,6).join('')+' '+d.slice(6).join(''))+'</code><b>'+area+'</b></header>'+
        (mode==='polar'?polarSteps:fairSteps)(t,d,pt,steps)+'<strong>'+DiceEarth.format(pt)+'</strong></div>';
    };
    if(part===0)return freefall(t,'polar')+title(t('为什么老往两极跑？','Why do the poles keep coming up?'))+
      p(t('沿纬线绕地球一圈，越靠近两极，路程越短。经纬度间隔相同的格子，到了高纬就会变小。每格被抽到的机会却一样，极地因此占了便宜。',
          'A trip around a parallel gets shorter near the poles. Cells with the same angular width and height shrink there. Each still gets the same chance, so the poles get more rolls per square kilometer.'))+
      comparison(t,part)+title(t('五颗骰子，找一个格心','Five dice, one cell center'))+
      p(t('第一颗掷出 1 至 3 选北半球，4 至 6 选南半球。第二颗从赤道起每 15° 选一带，第三颗在带内每 2.5° 选一格。',
          'Die 1 picks north on 1–3 or south on 4–6. Die 2 counts 15° belts from the equator. Die 3 picks a 2.5° cell in that belt.'))+
      p(t('第四颗掷出 1、2、3，分别从 0°、60°E、120°E 往东数。掷出 4、5、6，分别从 120°W、60°W、0° 往西数。第五颗每 10° 选一格。最后取经纬度的中点。',
          'Die 4 sets a starting longitude. On 1, 2 or 3, count east from 0°, 60°E or 120°E. On 4, 5 or 6, count west from 120°W, 60°W or 0°. Die 5 picks a 10° cell. Take both midpoints.'))+
      title(t('算例 · 五颗骰子','Example · Five dice'))+example('polar');
    if(part===1)return freefall(t,'fair')+title(t('多掷七颗，公平从哪里来？','What makes twelve dice fair?'))+
      p(t('想象用平行于赤道的刀面，把一个橙子从上到下切成等高的薄片。靠近两极的切片更窄，果皮却更倾斜。在理想球面上，这些等高带的外皮面积恰好一样。',
         'Imagine slicing an orange horizontally into slices of equal height. Near the poles, the slices are narrower but the peel slopes more steeply. On a sphere each slice has exactly the same area of peel.'))+
      comparison(t,part)+p(t('前六颗等分经度，后六颗等分球面上的南北高度。单位球上的高度就是纬度的正弦。用反正弦换回角度，靠近两极的格子就能多占一些纬度。',
         'The first six dice divide longitude evenly. The last six divide height along the polar axis. On a unit sphere that height is the sine of latitude. Inverse sine turns height back into degrees.'))+
      p(t('每组骰点取一个等面积格的中心。随机投掷时，每个中心被抽中的机会相同。国家、陆地、海洋和各种角色的概率仍各不相同。',
         'Each roll selects the center of an equal-area cell. Every center is equally likely on a random roll. Countries, oceans, land and characters still have different odds.'))+
      title(t('算例 · 十二颗骰子','Example · Twelve dice'))+
      p(t('每颗点数减 1，从左往右按六进制读出每组的整数 k。每组取 (k + 0.5) / 46,656，依次记作 u 和 v。加 0.5 是为了取每档的中点。反正弦结果换算成度。',
          'Subtract one from each die and read each group left to right as a base-six integer k. Compute (k + 0.5) / 46,656 for each to get u and v. Adding 0.5 selects the midpoint. Convert the inverse sine to degrees.'))+example('fair');
    if(part===2)return title(t('针尖落下以后','Once the pin lands'))+
      '<div class="flow"><b>'+t('骰点 → 未舍入的经纬度','Dice → unrounded coordinates')+'</b><span>↓</span><div><em>'+t('水域','Water')+'</em><strong>'+t('陆地','Land')+'</strong><em>'+t('极地冰区','Polar ice')+'</em></div><span>↓</span><b>'+t('陆地再查聚落密度','Land only → check settlements')+'</b><span>↓</span><b>'+t('配上地名、角色和吐槽','Add a name, a character and a quip')+'</b></div>'+
      title(t('01　脚下是什么？','01　What’s underfoot?'))+
      p(t('按 Natural Earth 的海陆、湖泊、冰川和冰架资料查地表。湖泊和里海算水域。南纬 60° 以南的陆地、南极冰架和北纬 60° 以北被冰川覆盖的陆地单列为极地冰区。',
          'Natural Earth supplies the surface data. Lakes and the Caspian count as water. Land south of 60°S, Antarctic ice shelves and glaciated land north of 60°N count as polar ice.'))+
      title(t('02　怎样算找到人类？','02　What counts as a hit?'))+
      p(t('只有陆地点才查欧盟联合研究中心的 GHS-SMOD R2023A 聚落层，使用 2020 年的数据。把 64 个 1 平方公里单元合为一个 8 × 8 公里格。至少 8 个单元属于村落、城郊或城镇类，就算命中。命中也计入陆地。',
         'For land, the game uses 2020 settlement data from the European Commission’s Joint Research Centre (GHS-SMOD R2023A). In an 8 × 8 km block, at least eight of the 64 one-square-kilometer cells must be village, suburban, town or city cells. A hit also counts as land.'))+
      title(t('03　为什么会遇见它？','03　Why this character?'))+
      p(t('未命中时，游戏按经纬度、地形和离岸情况等线索安排角色。靠近海岸也可能落水。「适配度」综合地表、聚落和角色给出，只评价游戏中的这次降落。地名是对落点的补充说明，不会把针尖移到附近的陆地上。',
         'After a miss, location, terrain and proximity to shore help select a character. A landing in water counts as water, even right next to shore. “Fit” rates this landing using surface, settlement and character. A place name never pulls a pin onto land.'));
    const limits=[
      ['地球模型','Model','计算采用理想球体，忽略真实地球的扁率及地形起伏。','The model uses a sphere and ignores flattening and elevation.'],
      ['经纬度','Coordinates','小票保留两位小数。显示位数不能保证实际精度。','Tickets show two decimal places. Those digits do not guarantee accuracy.'],
      ['海陆与冰区','Surface','每度 48 格，赤道附近每格约 2.3 公里。格心可能错过小岛、窄水道和曲折的岸线。未模拟季节性海冰。','There are 48 cells per degree, about 2.3 km across at the equator. Cell centers can miss islands, narrow channels or winding shores. Seasonal sea ice is not modeled.'],
      ['地名','Names','地名标示大致范围。陆地优先显示平原、盆地和山脉等地名，其次参考省州等大区。区划可能滞后，游戏不定位到城市。','Names are approximate. Landforms come first, then large regions such as states and provinces. Divisions may be out of date. The game does not pinpoint cities.'],
      ['人口','Population','2020 年的聚落分类和游戏阈值无法说明实时人口。未命中也可能有人居住。','Settlement classes from 2020 and a game threshold cannot tell who lives there today. A miss can still be inhabited.'],
      ['动物','Animals','出现地点是游戏安排，无法据此判断种群分布。','Encounters are fictional and cannot establish a species’ range.'],
      ['地形与云层','Relief and clouds','明暗与云层由程序绘制，不反映真实海拔或实时天气。','Procedural shading and clouds do not measure altitude or live weather.']
    ];
    return title(t('哪些地方要留点余地？','Where can the game be off?'))+
      '<dl class="limitations">'+limits.map(([a,b,c,d])=>entry(t(a,b),t(c,d))).join('')+'</dl>'+
      EarthAbout.worldNote(en)+'<div class="sourceLinks"><button id="methodSources">'+t('数据来源','Data sources')+
      ' ›</button><button id="methodNotice">'+t('作品说明与使用须知','About this work')+' ›</button></div>'+
      '<div class="systemAside"><b>'+t('系统声明','System statement')+'</b><br>'+
      t('本系统能够准确计算您应该落在哪里。<br>至于那里究竟有什么，建议您对地球保留适当的怀疑。','The system can calculate exactly where you should land.<br>As for what you will find there, a healthy skepticism toward the planet is advised.')+'</div>';
  }

  function mount(box,state,en,onReference){
    const t=pick(en);
    box.innerHTML='<div class="study"><div class="chapters" role="group" aria-label="'+t('原理目录','Chapters')+'">'+
      chapters.map(([zh,eng,short,brief],i)=>'<button data-part="'+i+'"><i>0'+(i+1)+'</i><span>'+t(zh,eng)+'</span><small>'+t(short,brief)+'</small></button>').join('')+
      '</div><article class="studyPage"></article></div>';
    const reader=box.querySelector('article'),buttons=[...box.querySelectorAll('[data-part]')];
    function open(part,focus=false){
      state.part=part;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===part)));
      const [zh,eng]=chapters[part];
      reader.innerHTML='<div class="chapterTitle" tabindex="-1">0'+(part+1)+'　'+t(zh,eng)+'</div><div class="chapterBody"></div>';
      const body=reader.lastChild;
      body.innerHTML=lesson(en,part);
      if(part===3){
        body.querySelector('#methodSources').onclick=()=>onReference('aboutData','methodSources');
        body.querySelector('#methodNotice').onclick=()=>onReference('aboutNotice','methodNotice');
      }
      const bar=document.createElement('div');
      bar.className='chapterSteps';
      for(const step of [-1,1]){
        const dest=part+step;
        if(!chapters[dest])continue;
        const b=document.createElement('button');
        b.textContent=step<0?t('‹ 上一节','‹ Previous'):t('下一节 ›','Next ›');
        b.className=step<0?'prevChapter':'nextChapter';
        b.onclick=()=>open(dest,true);bar.append(b);
      }
      reader.append(bar);
      box.closest('dialog').scrollTop=0;
      if(focus)reader.firstChild.focus({preventScroll:true});
    }
    for(const b of buttons)b.onclick=()=>open(Number(b.dataset.part));
    open(state.part);
  }
  // The absence of a marine label is a display condition, never a collectible.
  const unknown=r=>r.kind==='water'&&r.area==='海域未详';
  function inquiry(en,r){
    const t=pick(en);
    return '<article class="inquiry"><header><div><small>'+t('✦ 调查报告','✦ Inquiry report')+'</small><h3>'+
      t('地理学的边界','The Limits of Geography')+'</h3><span>'+
      t('关于本次落水地点的调查报告','An Inquiry into Your Present Whereabouts')+'</span></div>'+
      '<div class="wetSeal" aria-hidden="true">'+t('已核实','VERIFIED')+'</div></header>'+
      '<code>'+DiceEarth.format(r)+' · '+t('海域未详','Sea name unknown')+'</code>'+
      '<blockquote>'+t('经核实，您确实落入了水中。至于是哪一片水，目前学术界尚未向本系统提供足够的经费。',
         'We can confirm that you are in the water. Establishing which body of water would require a second research grant.')+'</blockquote>'+
      '<h3>'+t('调查经过','Initial findings')+'</h3><p>'+
      t('本游戏采用 Natural Earth 提供的地理数据。其中，海陆轮廓和海域名称分别记录在两个独立的图层中。',
         'Earth Dice uses geographic data from Natural Earth. Coastlines and marine names come from separate layers.')+'</p><p>'+
      t('前者负责判断您有没有落水，后者负责告诉您落进了哪里。','One department determines whether you are wet. The other determines where.')+'</p><p>'+
      t('遗憾的是，这两位同事偶尔对海岸线的位置存在不同意见。','Occasionally, the two departments disagree on the location of the coastline.')+'</p>'+
      '<h3>'+t('进一步调查','Further investigation')+'</h3><p>'+
      t('游戏将地球划分为细小的网格，在赤道附近，每格宽约 2.3 公里。当某个格子的中心落在海水范围内，却恰好位于海域名称的标注范围之外时，就会出现「海域未详」。',
         'The game divides Earth into cells about 2.3 km wide at the equator. A cell’s center can fall in the sea but outside the areas covered by our marine names. In that case, the ticket reads “Sea name unknown.”')+'</p><p>'+
      t('即使附近有一片著名的海，本系统也不愿在缺乏依据的情况下擅自替它认领您。',
         'A well-known sea may be nearby. We lack sufficient evidence to assign you to its custody.')+'</p>'+
      '<h3>'+t('调查结论','Conclusions')+'</h3><ul><li>'+t('落水事实已经确认。','Immersion confirmed.')+'</li><li>'+
      t('经纬度记录完整。','Coordinates on file.')+'</li><li>'+t('所属海域暂未查明。','Body of water undetermined.')+'</li></ul>'+
      '<div class="systemAside"><b>'+t('系统备注','System note')+'</b><br>'+
      t('本次调查未能改善您的干燥程度。','This investigation has done nothing to improve your state of dryness.')+'</div></article>';
  }
  return {mount,unknown,inquiry};
})();
