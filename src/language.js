// Presentation only. The engine and ledger always operate on original IDs.
'use strict';
const EarthLanguage = (() => {
  const pref='earth-dice:language';
  function read(){
    try{return localStorage.getItem(pref)==='en';}catch{return false;}
  }
  function remember(en){
    try{localStorage.setItem(pref,en?'en':'zh');}catch{/* Session only. */}
  }
  function location(r){
    return DiceEarth.locationNames(r,PLACE_NAMES);
  }

  function portrait(look){
    if(!Portraits.valid(look))return 'Classic portrait';
    const [s,h,c,e,g]=look;
    const tones=['Porcelain','Light apricot','Tan','Honey brown','Chestnut','Deep brown'];
    const styles=['short hair','buzz cut','center part','straight bangs','long straight hair','curls','afro','ponytail','bun','braids','Bald'];
    const colors=['Black','Black-brown','Dark chestnut','Chocolate brown','Hazel brown','Light brown','Ash brown','Auburn','Copper','Dark blond','Honey blond','Light blond','Silver gray','White','Lavender','Mint green','Cherry pink','Ocean blue','Rainbow'];
    const eyes=['Dark brown','Chestnut','Light brown','Amber','Hazel','Olive green','Gray-green','Blue-gray','Ocean blue','Silver gray'];
    const glasses=['','Round glasses','Square glasses','Sunglasses'];
    return [(c<0?'':colors[c]+' ')+styles[h],eyes[e]+' eyes',tones[s]+' skin',glasses[g]].filter(Boolean).join(' · ');
  }
  const batches={
    10:['Until you find a human','Stop at the first hit or after 1,000 rolls'],
    15:['Roll 100 times','Try a hundred landings'],
    25:['Roll 1,000 times','Compare water, land and ice']
  };
  const medal={title:'Everyone’s Here',lines:[
    'All 35 animals are in the field guide.',
    'At their own request, humans are counted separately.',
    'The biology department has reservations.'
  ]};

  // Cache only the static shell. Re-render tickets and menus from the data.
  function shell(){
    const changes=[];
    const words={
      '地球掷骰':'Earth Dice','EARTH DICE':'','图鉴':'Guidebook','记录':'History','玩法':'How to play',
      '落点是怎么算的？':'How landings work','落点原理':'How it works','原理':'Method','关于':'About','关于本游戏':'About Earth Dice',
      '本游戏的最终解释权归骰子所有。':'The dice reserve the right of final interpretation.',
      '如对投掷结果存在异议，请直接与骰子协商。':'Any disputes regarding the results should be settled directly with the dice.',
      '游戏工具':'Game tools','形态与吐槽图鉴':'Characters and quips','落点记录':'Landing history','玩法说明':'How to play',
      '落点地球仪':'Landing globe','可拖动旋转的地球，方向键旋转，滚轮缩放':'Drag or use arrow keys to rotate the globe. Scroll to zoom.',
      '缩小地球':'Zoom out','缩小':'Zoom out','放大地球':'Zoom in','放大':'Zoom in',
      '回到落点并复位缩放':'Return to landing and reset zoom','回到落点':'Return to landing','拖动旋转':'Drag to rotate',
      '投掷控制台':'Roll controls','投掷模式':'Dice mode','公平地球':'Fair Earth','极地传送门':'Polar Portal',
      '连掷回顾':'Batch replay','回顾进度':'Replay progress','‹ 上一张':'‹ Previous','下一张 ›':'Next ›','播放':'Play',
      '‹ 返回本批结果':'‹ Back to results','间隔':'Interval','播放间隔':'Playback interval',
      '2 秒':'2 sec','3 秒':'3 sec','5 秒':'5 sec','8 秒':'8 sec','掷骰子':'Roll dice','空格':'Space',
      '手动输入':'Manual entry','连续投掷':'Batch rolls','当前模式统计':'Stats for this mode',
      '投掷次数':'Rolls','水域':'Water','陆地':'Land','极地冰区':'Polar ice','命中人类':'Humans',
      '人口密集区命中次数，已计入陆地':'Hits in densely populated areas, included in land','关闭':'Close'
    };
    function bind(node,prop){
      const orig=node[prop],key=orig.trim();
      if(Object.hasOwn(words,key))changes.push(en=>{node[prop]=en?orig.replace(key,words[key]):orig;});
    }
    for(const el of document.querySelectorAll('.shell *, #close')){
      for(const child of el.childNodes)if(child.nodeType===3)bind(child,'nodeValue');
      for(const attr of ['aria-label','title'])if(el.hasAttribute(attr))bind(el.getAttributeNode(attr),'value');
    }
    return en=>{
      document.documentElement.lang=en?'en':'zh-CN';
      document.title=en?'Earth Dice · Where are the humans?':'地球掷骰 · 人类到底在哪里？';
      changes.forEach(change=>change(en));
      document.querySelector('#help .shortNav').textContent=en?'Rules':'玩法';
      for(const b of document.querySelectorAll('.language')){
        b.setAttribute('aria-label',en?'切换到中文':'Switch to English');
        b.title=b.getAttribute('aria-label');
      }
    };
  }
  return {shell,read,remember,location,portrait,batches,medal};
})();
