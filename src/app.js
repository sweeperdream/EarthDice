'use strict';
(() => {
  const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const lang=EarthLanguage,localizeShell=lang.shell();
  let en=lang.read(), D, absence, labels, env, displayed=null, recalled=0;
  const tr=(zh,eng)=>en?eng:zh;
  const countOf=(n,word)=>n.toLocaleString('en-US')+' '+word+(n===1?'':'s');
  const region=r=>en?lang.location(r):r;
  const portrait=look=>en?lang.portrait(look):Portraits.describe(look);
  const batchName=o=>en?lang.batches[o.need][0]:o.label;
  function setLanguage(){
    D=en?{...DiceEarth,...EnglishBook}:DiceEarth;
    absence=D.quotes['gold.absence'];
    labels=en?{water:'Water',land:'Land',ice:'Polar ice'}:{water:'水域',land:'陆地',ice:'极地冰区'};
    env=en?['No clear settlement','Scattered homes','Settlement nearby','Dense settlement','Dense town or city']:
      ['无明显聚落','零散聚居','附近有聚落','密集聚居','密集城镇'];
    localizeShell(en);
  }
  setLanguage();
  const storageKey='earth-dice:1';
  const L=FieldLedger,empty=L.empty;
  let save=L.fresh(),snapshot=null,saveIssue='',review=null;
  const state=()=>save[save.mode], dialog=$('#modal');
  const warnings={
    invalid:'原存档无法完整读取，已保留原件。',
    version:'原存档来自其他版本，已保留原件。',
    blocked:'浏览器暂时无法保存。',
    conflict:'其他窗口刚刚修改了存档，已保留那份记录。'
  };
  const englishWarnings={
    invalid:'The save could not be read. The original is intact.',
    version:'This save is from a different version. The original is intact.',
    blocked:'Browser storage is unavailable.',
    conflict:'Another window updated this save. Its changes were kept.'
  };
  const saveWarning=()=>en?englishWarnings[saveIssue]+' New progress is temporary and will be lost if you reload or close this page.':
    warnings[saveIssue]+'本页新进度仅暂存，刷新或关闭后会丢失。';
  function refreshSave(initial=false){
    if(saveIssue)return false;
    let text;
    try{text=localStorage.getItem(storageKey);}catch{saveIssue='blocked';return false;}
    if(text===snapshot)return false;
    const loaded=L.read(text);
    if(loaded.issue){
      if(initial)save=loaded.save;
      saveIssue=loaded.issue;return false;
    }
    // The active mode belongs to this tab. Re-read both counters before editing.
    if(!initial)loaded.save.mode=save.mode;
    snapshot=text;save=loaded.save;
    if(!initial)soundUI();
    return true;
  }
  function persist(){
    if(!saveIssue){
      try{
        if(localStorage.getItem(storageKey)!==snapshot)saveIssue='conflict';
        else{
          const text=L.write(save);
          localStorage.setItem(storageKey,text);snapshot=text;
        }
      }catch{saveIssue='blocked';}
    }
    if(saveIssue)notify(saveWarning(),5500);
  }
  // Serialize the read/modify/write step when available. Animation is never
  // awaited under the lock. A denied lock still gets the snapshot check above.
  async function editSave(change){
    let entered=false;
    function run(){entered=true;change(refreshSave());}
    try{
      if(!saveIssue&&navigator.locks){
        await navigator.locks.request(storageKey,run);
        return;
      }
    }catch(e){if(entered)throw e;}
    run();
  }
  refreshSave(true);
  const last=()=>state().history[0]?L.replay(save.mode,state().history[0]):null;
  function notify(s,ms=3000){
    const t=$('#toast');t.textContent=s;t.hidden=false;
    clearTimeout(t.timer);t.timer=setTimeout(()=>{t.hidden=true;},ms);
  }
  function fillIcons(where=document){
    where.querySelectorAll('i[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));
  }
  fillIcons();
  function button(name,fn,cls=''){
    const b=document.createElement('button');b.className=cls;b.textContent=name;b.onclick=fn;return b;
  }
  let readerBack=null;
  function modal(title,html){
    readerBack=null;pauseReview();
    $('.modalhead .language')?.remove();
    dialog.classList.remove('album','guide','origins','about','batch','batchMenu','medalView','methodsPage','inquiryPage');
    $('#dialogTitle').textContent=title;$('#body').innerHTML=html;fillIcons($('#body'));
    if(!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    return $('#body');
  }
  function dismiss(){if(readerBack)readerBack();else dialog.close();}
  $('#close').onclick=dismiss;
  dialog.addEventListener('cancel',e=>{if(readerBack){e.preventDefault();readerBack();}});
  dialog.addEventListener('click',e=>{
    if(e.target===dialog){
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss();
    }
  });
  let audio;
  // Create or resume Web Audio during the user's gesture, before the save lock.
  // Loading the page and opening the guide never start an audio context.
  function prepareAudio(){
    if(!save.sound)return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{audio=null;}
  }
  function chime(notes,length=.105){
    if(!save.sound||!audio)return;
    try{
      notes.forEach((hz,i)=>{
        const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+length*i*.75;
        osc.type='sine';osc.frequency.value=hz;
        g.gain.setValueAtTime(.01,t);g.gain.linearRampToValueAtTime(.12,t+.008);g.gain.exponentialRampToValueAtTime(.001,t+length);
        osc.connect(g);g.connect(audio.destination);osc.start(t);osc.stop(t+length+.01);
      });
    }catch{ /* A temporary audio failure must not change the saved preference. */ }
  }
  function soundUI(){
    if(!save.sound&&audio){
      // Stop any notes already scheduled for the landing.
      audio.close().catch(()=>{});audio=null;
    }
    const b=$('#sound'),speaker=b.querySelector('i');
    speaker.dataset.i=save.sound?'volume':'mute';
    speaker.innerHTML=icon(speaker.dataset.i);
    b.title=save.sound?tr('关闭音效','Mute sound'):tr('开启音效',"Enable sound");b.setAttribute('aria-label',b.title);
    b.setAttribute('aria-pressed',String(!!save.sound));
  }
  $('#sound').onclick=()=>{
    const enabled=!save.sound;
    save.sound=enabled;soundUI();
    if(enabled){prepareAudio();chime([440,660]);}
    editSave(()=>{
      // A second tab may have written to the save while this click was queued.
      if(save.sound!==enabled){save.sound=enabled;soundUI();}
      persist();
    });
  };
  soundUI();
  const layouts=[[],[5],[1,9],[1,5,9],[1,3,7,9],[1,3,5,7,9],[1,3,4,6,7,9]];
  function face(n){
    return '<div class="die" aria-hidden="true">'+layouts[n].map(i=>'<i style="grid-area:'+(Math.floor((i-1)/3)+1)+' / '+((i-1)%3+1)+'"></i>').join('')+'</div>';
  }
  function showDice(d,spinning=false){
    let view=$('#dice');
    if(!d)d=save.mode==='polar'?[2,4,1,5,3]:[2,5,1,4,3,6,4,1,6,3,5,2];
    const label=save.mode==='polar'?tr('半球、纬度带、纬度格、经度带、经度格',"Hemisphere, latitude band and cell, longitude band and cell"):tr('经度在前，纬度在后',"Longitude first, then latitude");
    const row=(list,title,i)=>'<div class="dieRow'+(!title?' old':'')+'">'+(title?'<label><i>'+icon(i)+'</i>'+title+'</label>':'')+list.map(face).join('')+'</div>';
    view.innerHTML=d.length===5?row(d)+tr('<div class="oldKey">半球　／　纬度带与格　／　经度带与格</div>',"<div class=\"oldKey\">Hemisphere / Latitude / Longitude</div>"):
      row(d.slice(0,6),tr('经度',"Lon"),'lon')+row(d.slice(6),tr('纬度',"Lat"),'lat');
    view.setAttribute('role','img');view.setAttribute('aria-label',label+tr('。',". ")+d.join(' '));
    view.classList.toggle('rolling',spinning);
  }
  function facts(r){
    const surface=r.kind==='land'?tr('已上岸',"On land"):r.kind==='ice'?tr('冰区单列',"On ice"):tr('未上岸',"In water");
    const suitability=r.win?tr('高',"High"):r.kind==='water'||r.kind==='ice'?tr('极低',"Very low"):r.density>=2?tr('一般',"Fair"):r.form==='camel'||r.form==='goat'||r.form==='deer'?tr('较低',"Low"):tr('偏低',"Limited");
    return [surface,r.kind==='land'?env[r.density]:'',suitability];
  }
  function locationText(r){
    const {area,place}=region(r);
    if(!place||area===place)return area;
    return area+tr('（',' (')+place+tr('）',')');
  }
  function ticketLines(r){
    const main=D.quotes[r.qid];
    if(r.bonus===absence.id)return [absence,main];
    return r.egg&&r.bonus?[main,D.quotes[r.bonus]]:[main];
  }
  // Travel between reading pages without replaying a roll or moving the globe.
  function bookmark(redraw,focus){
    const pos=readingPosition();
    return ()=>{
      redraw();restoreReading(pos);
      const target=$(focus);
      target?.focus({preventScroll:true});
      target?.scrollIntoView({block:'nearest'});
    };
  }
  function showMethods(back=null){
    const study={part:save.mode==='fair'?1:0};
    function redraw(){
      const box=modal(tr('落点是怎么算的？','How landings work'),
        (back?'<button class="albumBack" id="fromStudy">‹ '+tr('返回上一页','Back')+'</button>':'')+'<div class="notebook"></div>');
      dialog.classList.add('methodsPage');
      readerBack=back;
      if(back)$('#fromStudy').onclick=back;
      guideHeader(box,'methodLanguage',redraw);
      EarthExplore.mount(box.querySelector('.notebook'),study,en,(section,focus)=>{
        showAbout(bookmark(redraw,'#'+focus),section);
      });
      $('#close').focus({preventScroll:true});
    }
    redraw();
  }
  function reportBadge(open,count=1){
    return button(tr('✦ 调查报告','✦ Inquiry report')+(count>1?' × '+count:''),open,'investigate');
  }
  function openInquiry(entries,back=null){
    let index=0;
    function redraw(){
      const {v,n}=entries[index];
      const box=modal(tr('调查报告','Inquiry report'),(back?'<button class="albumBack" id="fromInquiry">‹ '+
        tr('返回上一页','Back')+'</button>':'')+'<div class="fileIndex"></div>'+EarthExplore.inquiry(en,v));
      dialog.classList.add('inquiryPage');
      readerBack=back;
      if(back)$('#fromInquiry').onclick=back;
      guideHeader(box,'inquiryLanguage',redraw);
      const file=box.querySelector('.fileIndex');
      if(n)file.textContent=tr('第 '+n+' 轮','Roll '+n);
      if(entries.length>1){
        const nav=document.createElement('div');nav.className='fileSteps';
        const step=i=>{index+=i;redraw();};
        const prev=button(tr('‹ 上一份','‹ Previous'),()=>step(-1));
        const next=button(tr('下一份 ›','Next ›'),()=>step(1));
        prev.disabled=!index;next.disabled=index===entries.length-1;
        nav.append(prev,(index+1)+' / '+entries.length,next);file.append(nav);
      }
      $('#close').focus({preventScroll:true});
    }
    redraw();
  }
  function paperNote(r){
    if(!D.paperPoint(r))return '';
    return '<details class="paperNote"><summary>'+tr('✦ 骰子与论文撞了坐标','✦ The dice matched a paper')+'</summary>'+
      '<p>'+tr('Palmer 等人在 2010 年的论文中，用 81°15′N、15°00′W 标示这座独立冰帽的位置。换成十进制度，恰好就是这次的落点。这个坐标只作位置参考，不能据此划定冰帽边界。',
      'Palmer et al. (2010) give 81°15′N, 15°00′W as the reference position of this separate ice cap. In decimal degrees, that is exactly where you landed. A reference point does not define the ice cap’s boundary.')+
      '</p><p>'+tr('系统备注　骰子与作者事先并未串通。','System note: The dice deny prior contact with the authors.')+
      '</p><span>DOI <code>10.1029/2010JF001686</code></span></details>';
  }
  function report(r){
    const el=$('#report');el.classList.toggle('winner',!!r?.win);
    if(!r){
      const start=$('#welcome').content.cloneNode(true);
      if(en){
        start.querySelector('h1').innerHTML='Where are<br>the humans<em>?</em>';
        start.querySelector('.brief').innerHTML='Roll <span class="diceCount"></span> dice. Land anywhere.<br>Find a <b>crowd</b> to win!';
        start.querySelector('img').alt='A cloud in headphones reading code';
      }
      start.querySelector('.diceCount').textContent=D.modes[save.mode].n;
      el.replaceChildren(start);return;
    }
    const [surface,pop,fit]=facts(r),f=D.forms[r.form];
    const {area,place:meta}=region(r),n=String(state().total).padStart(3,'0');
    el.innerHTML='<div class="reportmeta"><strong>'+tr('第 '+n+' 轮','Roll '+n)+'</strong><span>'+meta+'</span></div>'+
      '<h2 class="'+(area.length>(en?18:7)?'long':'')+'">'+area+'</h2><div class="coords">'+D.format(r)+'</div>'+
      '<div class="subfact">'+(r.win?tr('<b>命中！</b>','<b>Hit!</b>'):surface)+(pop?' · '+pop:'')+
      ' · <span title="'+tr('人类适配度，仅作游戏评价','Suitability for humans, a game rating')+'">'+tr('适配度','Fit')+' <b>'+fit+'</b></span></div>'+
      '<button class="stamp" aria-label="'+tr('查看形态','View character')+' · '+f[0]+'">'+creature(r.form,r.look)+'<small><b>'+f[0]+'</b></small></button>'+
      ticketLines(r).map(q=>'<button class="quote'+(q.gold?' golden':'')+'" data-line="'+q.id+
        '" title="'+(q.story?tr('查看最初的试玩记录',"View original test rolls"):q.anecdote?tr('查看彩蛋的来历',"Read the story"):tr('查看这条吐槽',"View this quip"))+'">'+(q.gold?tr('<b>✦ 彩蛋</b>',"<b>✦ Secret</b>"):'')+
        '<span>'+q.text+'</span>'+(q.story||q.anecdote?'<i aria-hidden="true">›</i>':'')+'</button>').join('')+paperNote(r);
    if(EarthExplore.unknown(r))el.append(reportBadge(()=>{if(!busy)openInquiry([{v:r}]);}));
    const stamp=el.querySelector('.stamp');
    if(r.look){
      stamp.title=portrait(r.look);
      stamp.setAttribute('aria-label',tr('查看普通人类 · ',"View human · ")+stamp.title);
    }
    stamp.onclick=()=>{if(!busy)showSpecies(r.form,null,0,r.look);};
    el.querySelectorAll('.quote').forEach(b=>{
      b.onclick=()=>{if(!busy)showLine(b.dataset.line);};
    });
  }
  const capacity=L.historyLimit.toLocaleString('en-US');
  function historyNotice(mode){
    const used=save[mode].history.length,remaining=L.historyLimit-used;
    const n=used.toLocaleString('en-US'),full=remaining===0;
    const note=document.createElement('aside');
    note.className='historyCapacity'+(full?' isFull':remaining<1000?' isNear':'');
    const headline=document.createElement('strong');
    headline.textContent=full?tr('历史记录已达上限','History full'):tr('本模式记录','Mode history');
    const count=document.createElement('span');
    count.textContent=n+' / '+capacity;
    const info=document.createElement('div');
    info.textContent=full?tr('继续掷骰子，每新增一条记录就会替换最早的一条。','Each new roll will replace the oldest entry in this mode.'):
      tr('记录满后，每次投掷会替换本模式最早的一条记录。','Once full, each roll replaces the oldest entry in this mode.');
    note.append(headline,count,info);
    return note;
  }
  function totals(){
    const s=state();
    ['total','hit','water','land','ice'].forEach(key=>$('#'+key).textContent=s[key]>=10000?(en?Intl.NumberFormat('en',{notation:'compact'}).format(s[key]):(s[key]/10000).toFixed(1)+'万'):s[key].toLocaleString('en-US'));
    $('#newBadge').hidden=!save.unseen;
    const log=$('#log'),full=s.history.length>=L.historyLimit;
    log.title=full?tr('历史记录已达上限，继续投掷会替换最早的记录。','History full. New rolls replace the oldest entries.'):tr('落点记录','Landing history');
    if(full){
      log.dataset.full=tr('已满','Full');
      log.setAttribute('aria-label',tr('记录。','History. ')+log.title);
    }else{
      delete log.dataset.full;
      log.removeAttribute('aria-label');
    }
    const link=$('#freefall');
    link.querySelector('b').textContent=landingCounts[save.mode].toLocaleString('en-US');
    link.querySelector('span').textContent=tr('种自由落体方式','ways to fall');
    link.title=tr('查看本模式的骰点组合和落点原理','See the numbers and how this mode works');
    all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===save.mode)));
  }
  function paint(r){
    displayed=r;recalled=0;
    showDice(r?.dice);report(r);totals();
    $('#roll span').textContent=r?.win?tr('再掷一次',"Roll again"):tr('掷骰子',"Roll dice");
  }
  function celebrate(){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const box=$('#confetti');box.replaceChildren();
    for(let i=0;i<63;i++){
      const p=document.createElement('i');
      p.style.cssText='left:'+Math.random()*100+'%;animation-delay:'+Math.random()*.6+'s;background:'+['#ee8243','#9de1be','#ffd886','#82cdd9'][i%4];
      box.appendChild(p);setTimeout(()=>p.remove(),2820);
    }
  }
  paint(last());
  const globe=createGlobe($('#globe'),$('#pointer'),$('#stars'));
  if(last())globe.fly(last(),()=>{},true);
  let busy=false;
  function lock(v){
    busy=v;all('#language,#roll,#multi,#manual,[data-mode],#gallery,#log,#help,#methods,#freefall,#about,#report button').forEach(b=>b.disabled=v);
  }
  function choose(mode){
    if(busy||review||save.mode===mode)return;
    save.mode=mode;const r=last();paint(r);globe.reset();globe.fly(r);
    editSave(changed=>{persist();if(changed&&!busy)showLatest();});
  }
  all('[data-mode]').forEach(b=>b.onclick=()=>choose(b.dataset.mode));
  function play(option=null,fixed=null){
    if(busy||review)return;
    prepareAudio();
    if(dialog.open)dialog.close();$('#toast').hidden=true;lock(true);
    editSave(()=>{
      // A reset in a second tab can change the unlocks after the menu opens.
      if(option&&!L.allowed(save,option)){
        lock(false);showLatest();batchMenu(tr('图鉴进度已更新，请重新选择。',"Your guidebook changed. Please choose again."));return;
      }
      rollNow(option,fixed);
    });
  }
  function rollNow(option,fixed){
    const mode=save.mode,s=state(),result=[],prev=s.total,first=s.first;
    const count=option?.count??1,before=L.animalCount(save);
    let previous=s.history[0]?.q;
    const inBatch=new Set();
    const seen=id=>inBatch.has(id)||L.has(save,'lines',id);
    try{
      for(let i=0;i<count;i++){
        const v=L.prepare(D.play(mode,fixed||D.roll(mode),fixed?{}:{seen,previous}));
        result.push(v);inBatch.add(v.qid);previous=v.qid;
        if(v.bonus)inBatch.add(v.bonus);
        if(v.win&&option?.untilWin)break;
      }
    }catch(e){lock(false);notify(tr('骰子没有掷出，请重试或手动输入。',"Could not roll. Try again or use Manual entry."));return;}
    const end=result.at(-1);
    const rows=result.map((v,i)=>({v,index:i+1,...L.add(save,mode,v,!!fixed)}));
    const after=L.animalCount(save);
    const unlocked=L.batches.filter(x=>before<x.need&&after>=x.need);
    const completed=before<L.animals.length&&after===L.animals.length;
    if(option)L.keepBatch(save,mode,before,rows);
    L.remember(s,rows);
    persist();
    $('#roll span').textContent=tr('降落中…',"Landing…");chime([315,441,324,490,338],.076);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const spinning=()=>showDice(Array.from({length:D.modes[mode].n},()=>Math.floor(Math.random()*6)+1),true);
    if(!reduce)spinning();
    const timer=reduce?null:setInterval(spinning,110);
    globe.reset();globe.fly(end,()=>{
      clearInterval(timer);lock(false);paint(end);
      if(end.win){chime([440,554,660,880,1108],.19);celebrate();}
      else chime(end.kind==='water'?[393,261]:[392,523],.16);
      if(option){
        batchSummary(mode,rows,before);
      }else if(completed){
        showMedal(()=>dialog.close(),tr('回到落点',"Back to landing"));
      }else if(unlocked.length)notify(tr('连续投掷已解锁 · ',"Batch unlocked · ")+batchName(unlocked[0]),3000);
      else if(end.bonus===absence.id)notify(tr('✦ 彩蛋 · ',"✦ Secret · ")+absence.title,2300);
      else if(end.qid==='gold.visitor')notify(tr('✦ 彩蛋 · ',"✦ Secret · ")+D.quotes[end.qid].title,2300);
      else if(end.win)notify(!first?tr('第 '+(prev+1)+' 轮，终于找到人类！','Human found on roll '+(prev+1)+'!'):tr('又一次落进了人堆！','Back among humans!'));
      else if(rows[0].newGold)notify(tr('✦ 彩蛋入册 · ',"✦ New secret · ")+D.quotes[end.qid].title,2300);
      else if(rows[0].freshForm)notify(tr('新形态 · ',"New character · ")+D.forms[end.form][0],1750);
      else if(rows[0].newLines)notify(tr('新吐槽已收录',"New quip collected"),1200);
      if(saveIssue)notify(saveWarning(),5500);
      // Storage events arriving during the flight were deliberately deferred.
      // A batch dialog stays on its snapshot until the player closes it.
      checkOtherTabs();
    });
  }
  // A review owns a fixed playlist and a way back to the exact result
  // sheet. It never calls play(), register() or any random source.
  function playbackUI(){
    if(!review)return;
    const {items,at,playing}=review;
    const ended=at===items.length-1;
    $('#prevSlide').disabled=at===0;
    $('#nextSlide').disabled=ended;
    const toggle=$('#autoSlide');
    toggle.disabled=items.length<2;
    toggle.setAttribute('aria-pressed',String(playing));
    toggle.innerHTML='<span aria-hidden="true">'+(playing?'Ⅱ':'▶')+'</span>'+(playing?tr('暂停',"Pause"):ended&&items.length>1?tr('重播',"Replay"):tr('播放',"Play"));
  }
  function pauseReview(){
    if(!review?.playing)return;
    clearTimeout(review.timer);
    review.playing=false;
    playbackUI();
  }
  function scheduleSlide(){
    const session=review;
    if(!session?.playing)return;
    clearTimeout(session.timer);
    if(session.at===session.items.length-1||dialog.open||document.hidden){
      pauseReview();return;
    }
    session.timer=setTimeout(()=>{
      if(review!==session||!session.playing)return;
      if(document.hidden||dialog.open){pauseReview();return;}
      renderSlide(session.at+1);
    },Number($('#slideDelay').value)*1000);
  }
  function renderSlide(at,keepView=false){
    const {items,name,total}=review;
    if(at<0||at>=items.length)return;
    review.at=at;
    const {v,t,index}=items[at];
    paint(v);
    $('#report strong').textContent=tr('回看 #',"Replay #")+t.n;
    const track=en?{'动物':'Animals','人类':'Humans','隐藏彩蛋':'Secrets','精选吐槽':'Quips','全部落点':'All rolls'}[name]:name;
    $('#reviewGroup').textContent=name==='全部落点'?D.modes[save.mode].name+' · '+track:track+'　'+(at+1)+' / '+items.length;
    const size=total.toLocaleString('en-US');
    $('#reviewIndex').textContent=tr('本批第 '+index+' 次，共 '+size+' 次','Roll '+index+' of '+size);
    $('#prevSlide').textContent=en?'‹ Previous':name==='全部落点'?'‹ 上一轮':'‹ 上一张';
    $('#nextSlide').textContent=en?'Next ›':name==='全部落点'?'下一轮 ›':'下一张 ›';
    $('#reviewProgress').max=items.length;
    $('#reviewProgress').value=at+1;
    playbackUI();
    if(!keepView){globe.reset();globe.fly(v);}
    scheduleSlide();
  }
  function startReview(name,items,at,total,back,playNow=false){
    review={name,items,total,back,at,playing:playNow&&items.length>1};
    dialog.close();
    $('.ticket').classList.add('reviewing');
    $('#review').hidden=false;
    $('#log').disabled=true;
    $('#toast').hidden=true;
    renderSlide(at);
    $('#review').tabIndex=-1;$('#review').focus({preventScroll:true});
    if(matchMedia('(max-width:900px)').matches)$('main').scrollIntoView({block:'start'});
  }
  function leaveReview(){
    if(!review)return;
    pauseReview();
    const {back,at}=review;
    review=null;
    $('.ticket').classList.remove('reviewing');
    $('#review').hidden=true;
    $('#log').disabled=false;
    globe.reset();showLatest();
    back(at);
  }
  function stepSlide(delta){
    if(!review)return;
    pauseReview();renderSlide(review.at+delta);
  }
  function toggleSlides(){
    if(!review||review.items.length<2)return;
    if(review.playing){pauseReview();return;}
    review.playing=true;
    if(review.at===review.items.length-1)renderSlide(0);
    else{playbackUI();scheduleSlide();}
  }
  $('#prevSlide').onclick=()=>stepSlide(-1);
  $('#nextSlide').onclick=()=>stepSlide(1);
  $('#autoSlide').onclick=toggleSlides;
  $('#backToBatch').onclick=leaveReview;
  $('#slideDelay').onchange=scheduleSlide;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseReview();});
  window.addEventListener('pagehide',pauseReview);
  for(const event of ['pointerdown','wheel','keydown']){
    $('.space').addEventListener(event,pauseReview,{passive:true});
  }
  document.addEventListener('keydown',e=>{
    if(!review||dialog.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){e.preventDefault();leaveReview();return;}
    if(e.target.closest('select,canvas,input,textarea'))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();stepSlide(e.key==='ArrowRight'?1:-1);
    }else if(e.code==='Space'&&!e.target.closest('button')){
      e.preventDefault();if(!e.repeat)toggleSlides();
    }
  });
  function batchSummary(mode,rows,before,reopened=false){
    const {wins,firstHit,newForms,newLines,newGold,newAnimals,encountered,featured,gold}=L.summarize(rows);
    const sum=kind=>rows.filter(r=>r.v.kind===kind).length;
    const after=before+newAnimals.length;
    const unlocked=L.batches.filter(x=>before<x.need&&after>=x.need);
    const completed=before<L.animals.length&&after===L.animals.length&&L.animalCount(save)===after;
    const sheetEnglish=en;
    const title=reopened?tr('上次连掷结果','Last batch results'):tr('本次连掷结果','Batch results');
    const summaryEn='<section class="batchTop"><header><strong>'+D.modes[mode].name+' · '+countOf(rows.length,'roll')+'</strong>'+
      '<span>Humans found · '+wins+'</span></header>'+
      '<div class="surfaces"><span>Water <b>'+sum('water')+'</b></span><span>Land <b>'+sum('land')+'</b></span><span>Polar ice <b>'+sum('ice')+'</b></span></div>'+
      '<small>'+(firstHit?'First human on roll '+firstHit.index+' in '+locationText(firstHit.v)+'.':'No densely populated areas hit.')+'</small></section>'+
      '<p class="batchFound">New · '+countOf(newForms,'character')+' · '+countOf(newLines,'quip')+(newGold?'<span> including '+countOf(newGold,'secret')+'</span>':'')+'</p>';
    const box=modal(title,en?summaryEn:'<section class="batchTop"><header><strong>'+D.modes[mode].name+' · '+rows.length.toLocaleString('en-US')+' 次</strong>'+
      '<span>遇见人类 '+wins+' 次</span></header>'+
      '<div class="surfaces"><span>水域 <b>'+sum('water')+'</b></span><span>陆地 <b>'+sum('land')+'</b></span><span>极地冰区 <b>'+sum('ice')+'</b></span></div>'+
      '<small>'+(firstHit?'第 '+firstHit.index+' 次投掷在'+locationText(firstHit.v)+'首次遇见人类。':'本批未命中人口密集区。')+'</small></section>'+
      '<p class="batchFound">新增 '+newForms+' 种形态 · '+newLines+' 条吐槽'+(newGold?'<span>，含 '+newGold+' 条彩蛋</span>':'')+'</p>');
    dialog.classList.add('batch');
    if(save[mode].history.length===L.historyLimit)box.append(historyNotice(mode));
    // A back link restores the actual batch, including expanded sections,
    // focus and scroll positions. Replaying a result never changes the ledger.
    function returnLink(){
      const nodes=[...box.children],top=dialog.scrollTop,focus=document.activeElement;
      const tray=box.querySelector('.portraits'),offset=tray?.scrollTop;
      const expanded=!!box.querySelector('.batchAnimals.expanded'),open=box.querySelector('.encounters')?.open;
      return ()=>{
        // A language switch on the globe invalidates the old text, never the rolls.
        if(en!==sheetEnglish){
          batchSummary(mode,rows,before,reopened);
          if(expanded)box.querySelector('.expandAnimals')?.click();
          const group=box.querySelector('.encounters');
          if(group)group.open=open;
          if(tray)box.querySelector('.portraits').scrollTop=offset;
          dialog.scrollTop=top;
          return;
        }
        modal(title,'');dialog.classList.add('batch');box.replaceChildren(...nodes);
        if(tray)tray.scrollTop=offset;
        dialog.scrollTop=top;
        if(focus?.isConnected)focus.focus({preventScroll:true});
      };
    }
    function link(b,name,items,at,controls){
      controls.push(b);
      b.onclick=()=>{
        const restore=returnLink();
        const back=selected=>{
          restore();
          const selector={'动物':'.animalPick','隐藏彩蛋':'.foil','精选吐槽':'.highlight','人类':'.encounter'}[name];
          const current=en===sheetEnglish?controls[selected]:box.querySelectorAll(selector)[selected];
          if(!current)return;
          if(!current.getClientRects().length)box.querySelector('.expandAnimals')?.click();
          current.classList.remove('reviewSpot');
          void current.offsetWidth;
          current.classList.add('reviewSpot');
          current.focus({preventScroll:true});
          if(selected!==at||en!==sheetEnglish)current.scrollIntoView({block:'nearest'});
        };
        const open=()=>startReview(name,items,at,rows.length,back);
        showRecord(mode,items[at].t,()=>back(at),['返回连掷结果','Back to results'],open);
      };
    }
    const inquiries=rows.filter(row=>EarthExplore.unknown(row.v)).map(({v,t})=>({v,n:t.n}));
    if(inquiries.length)box.append(reportBadge(()=>openInquiry(inquiries,returnLink()),inquiries.length));
    const animals=[],quotes=[],eggs=[],faces=[];
    const goldRows=gold.map(x=>x.row),humans=rows.filter(row=>row.t.look);
    function section(name,hint){
      const part=document.createElement('section');part.className='batchPart';
      part.innerHTML='<header><b>'+name+'</b><small>'+hint+'</small></header>';box.append(part);
      return part;
    }
    if(unlocked.length){
      const p=document.createElement('p');p.className='batchUnlock';
      p.textContent=(reopened?tr('当时解锁　',"Unlocked in that batch · "):tr('已解锁　',"Unlocked · "))+unlocked.map(batchName).join(' · ');box.append(p);
    }
    if(completed){
      const medal=progressButton(L.animals.length,null);
      medal.onclick=()=>showMedal(returnLink(),tr('返回连掷结果',"Back to results"));
      box.append(medal);
    }
    // Once the collection fills up there should still be animals to see.
    const samples=newAnimals.length?newAnimals:encountered;
    if(samples.length){
      const part=section((newAnimals.length?tr('本次新发现的动物','New animals'):tr('本次遇见的动物','Animals met'))+' · '+samples.length+tr(' 种',''),tr('点动物回看落点','Tap to revisit'));
      const strip=document.createElement('div');strip.className='batchAnimals';part.append(strip);
      for(const [i,row] of samples.entries()){
        const b=button('',null,'badge animalPick');
        link(b,'动物',samples,i,animals);
        b.innerHTML=creature(row.v.form)+'<b>'+D.forms[row.v.form][0]+'</b>';
        b.title=tr('本批第 '+row.index+' 次','Roll '+row.index)+' · '+locationText(row.v);
        strip.append(b);
      }
      if(samples.length>6){
        const expandLabel=tr('展开其余 '+(samples.length-6)+' 种','Show '+(samples.length-6)+' more');
        const more=button(expandLabel,()=>{
          const expanded=strip.classList.toggle('expanded');
          more.setAttribute('aria-expanded',String(expanded));
          more.textContent=expanded?tr('收起动物','Show fewer'):expandLabel;
        },'expandAnimals');
        more.setAttribute('aria-expanded','false');part.append(more);
      }
    }
    function line(part,row,q,label,cls=''){
      const b=button('',null,'lineCard '+cls);
      if(q.gold)link(b,'隐藏彩蛋',goldRows,eggs.length,eggs);
      else link(b,'精选吐槽',featured,quotes.length,quotes);
      b.innerHTML=creature(row.v.form,row.v.look)+'<span><small><span>'+label+'</span>　<span>'+tr('本批第 '+row.index+' 次','Roll '+row.index)+
        (q.gold?' · '+D.forms[row.v.form][0]:'')+'</span></small><span>'+q.text+'</span></span><i aria-hidden="true">›</i>';
      part.append(b);
    }
    if(featured.length){
      const part=section(tr('本次精选吐槽',"Featured quips"),tr('优先展示新收录的句子',"New quips first"));
      for(const row of featured)line(part,row,D.quotes[row.v.qid],D.forms[row.v.form][0]+(row.freshLine?tr(' · 新收录'," · New"):''),'highlight');
    }
    if(gold.length){
      const part=section(tr('隐藏彩蛋',"Secrets"),tr('点卡片回看这一轮',"Tap to revisit"));
      for(const {row,q,count} of gold){
        const entry=D.quotes[q.id];
        line(part,row,entry,'✦ '+entry.title+(count>1?' × '+count:''),'foil'+(entry===absence?' absence':''));
      }
    }
    if(wins){
      const group=document.createElement('details');group.className='encounters';group.open=true;
      group.innerHTML='<summary>'+tr('本次遇见的人类 · '+wins+' 位','Humans · '+wins)+'<small>'+tr('点头像回看这一轮','Tap a face to revisit')+'</small></summary><div class="portraits"></div>';
      const tray=group.lastChild,first=firstOf('portrait');
      for(const [i,row] of humans.entries()){
        const {t}=row;
        const pinned=first?.mode===mode&&first.n===t.n;
        const b=button('',null,'encounter'+(Portraits.dyed(t.look)?' dyed':''));
        link(b,'人类',humans,i,faces);
        b.title=(pinned?tr('图鉴里的第一位 · ',"First in guidebook · "):'')+portrait(t.look);
        b.setAttribute('aria-label',tr('第 '+t.n+' 轮','Roll '+t.n)+' · '+b.title);
        b.innerHTML=creature('human',t.look)+'<small>#'+t.n+'</small>';
        if(t.q==='gold.visitor'){
          b.classList.add('visitor');
          b.setAttribute('aria-label',b.getAttribute('aria-label')+tr(' · 隐藏彩蛋'," · Secret"));
        }
        tray.append(b);
      }
      box.append(group);
    }
    const note=document.createElement('p');note.className='foot';note.textContent=tr('点卡片后选「在地球上看」可按类别回顾。打开「本批记录」可按投掷顺序播放。',"Choose “View on globe” on a card to replay its category. Open “All rolls” for the full sequence.");
    const actions=document.createElement('div');actions.className='actions';
    actions.append(button(tr('查看图鉴',"Guidebook"),()=>album()),button(tr('本批记录',"All rolls"),()=>batchRecords(mode,rows,returnLink())),button(tr('继续游戏',"Continue"),()=>dialog.close(),'primary'));
    box.append(note,actions);
  }
  // This list is chronological and independent of the rolling per-mode
  // records. A later manual roll must not appear in last night's batch.
  function batchRecords(mode,rows,back,shown=30){
    const wasEnglish=en;
    const box=modal(tr('本批全部落点','All rolls in this batch'),'<p>'+D.modes[mode].name+' · '+tr(rows.length+' 次，按投掷顺序排列',countOf(rows.length,'roll')+' in order')+'</p><div class="actions"></div>');
    const playFrom=(i,auto=false)=>startReview('全部落点',rows,i,rows.length,back,auto);
    box.lastChild.append(button(tr('返回本批结果',"Back to results"),back),button(rows.length>1?tr('从头播放',"Play from start"):tr('在地球上看',"View on globe"),()=>playFrom(0,true),'primary'));
    const list=document.createElement('div');
    box.append(list);
    const more=button(tr('显示更多',"Show more"),append,'moreLines');
    let next=0;
    function append(){
      more.remove();
      const end=Math.min(rows.length,next+30);
      while(next<end){
        const i=next++,{v,t}=rows[i];
        const b=button('',()=>{
          const top=dialog.scrollTop,parts=[...box.children];
          const restore=()=>{
            if(en!==wasEnglish)batchRecords(mode,rows,back,next);
            else{modal(tr('本批全部落点',"All rolls in this batch"),'');box.replaceChildren(...parts);}
            dialog.scrollTop=top;box.querySelectorAll('.record')[i]?.focus({preventScroll:true});
          };
          showRecord(mode,t,restore,['返回本批记录','Back to all rolls'],()=>playFrom(i));
        },'record');
        b.innerHTML=creature(v.form,v.look)+'<div>'+tr('第 '+(i+1)+' 次　','#'+(i+1)+' · ')+region(v).area+'<small class="recordPlace">'+D.forms[v.form][0]+
          tr(' · 第 '+t.n+' 轮',' · Roll '+t.n)+'</small></div><span>'+(v.egg||t.absence?tr('<b>✦ 彩蛋</b>','<b>✦ Secret</b>'):labels[v.kind])+' ›</span>';
        list.append(b);
      }
      if(next<rows.length)box.append(more);
    }
    do{append();}while(next<shown&&next<rows.length);
  }
  $('#roll').onclick=()=>play();
  document.addEventListener('keydown',e=>{
    if(review||e.code!=='Space'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||dialog.open)return;
    if(e.target.closest('button,input,textarea')&&e.target!==$('#roll'))return;
    e.preventDefault();if(!busy)play();
  });
  $('#manual').onclick=()=>{
    const mode=save.mode,n=D.modes[mode].n,sample=mode==='fair'?'151165 442343':'1 3 1 2 5';
    const help=en?'Enter '+n+' values from 1 to 6. Spaces are optional. '+(n===12?'The first six set longitude, the last six set latitude.':'Use this order: hemisphere, latitude band, latitude cell, longitude band, longitude cell.'):
      '请输入 '+n+' 个 1 到 6 的点数，可用空格分隔。'+(n===12?'前六颗决定经度，后六颗决定纬度。':'依次是半球、纬度带、纬度格、经度带、经度格。');
    const box=modal(tr('手动输入骰点','Manual entry'),'<p>'+D.modes[mode].name+' · '+help+'</p>'+
      '<input id="raw" inputmode="numeric" autocomplete="off" aria-label="'+tr('骰点','Dice values')+'" placeholder="'+sample+'" maxlength="64"><div id="feedback" role="status"></div>'+
      '<div class="actions"><button id="example">'+tr('填入示例','Use example')+'</button><button class="primary" id="commit">'+tr('用这组骰子降落','Land here')+'</button></div><p class="foot">'+
      tr('手动投掷计入统计和图鉴，在记录中单独标记。连续未命中次数保持不变。','Manual rolls count toward stats and the guidebook. History marks them as manual. Your miss streak stays the same.')+'</p>');
    const input=$('#raw');
    function read(){
      const d=D.parseDice(mode,input.value);
      const feedback=$('#feedback');
      feedback.classList.toggle('ready',!!d);
      feedback.textContent=!input.value?'':d?
        tr('骰点已齐，可以降落。','Dice ready to roll.') :
        tr('需要 '+n+' 个点数，每个都在 1 到 6 之间。','Enter '+n+' numbers from 1 to 6.');
      return d;
    }
    $('#example').onclick=()=>{input.value=sample;read();input.focus();};
    $('#commit').onclick=()=>{const d=read();if(d)play(null,d);else{$('#feedback').textContent=tr('请完整输入 '+n+' 个 1 到 6 的数字。','Enter all '+n+' numbers from 1 to 6.');input.focus();}};
    input.oninput=read;input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(!e.repeat)$('#commit').click();}};input.focus();
  };
  const badgeMark='<svg class="medalMark" viewBox="0 0 52 59" aria-hidden="true">'+
    '<path fill="#247b75" stroke="#185658" stroke-width="2" d="M13 30 5 56l10-4 6 5 6-23 6 23 6-5 9 4-9-27z"/>'+
    '<circle cx="26" cy="23" r="21" fill="#ffdb80" stroke="#8c541c" stroke-width="2.5"/>'+
    '<circle cx="26" cy="23" r="16.5" fill="#fff0bb" stroke="#e09031" stroke-width="1.5"/>'+
    '<path fill="#a85218" d="M26 10q2 11 13 13-11 2-13 13-2-11-13-13 11-2 13-13"/></svg>';
  function progressButton(found,back,compact=false){
    const complete=found===L.animals.length;
    const b=button('',complete?()=>showMedal(back,compact?tr('返回图鉴',"Back to guidebook"):tr('返回连续投掷',"Back to batch rolls")):back,'medalLink'+(complete?' earned':'')+(compact?' compact':''));
    const next=L.batches.find(x=>x.need>found);
    const hint=en?(next?countOf(next.need-found,'more animal')+' to unlock “'+batchName(next)+'”':countOf(L.animals.length-found,'more animal')+' for the medal'):
      next?'再收集 '+(next.need-found)+' 种解锁「'+next.label+'」':'再收集 '+(L.animals.length-found)+' 种获得纪念章';
    b.innerHTML=badgeMark+'<span><b>'+(compact?tr('动物 ',"Animals ")+found+' / '+L.animals.length:tr('全员到齐',"Everyone’s Here"))+'</b><small>'+
      (complete?(compact?tr('全员到齐 · 查看纪念章',"Everyone’s Here · View medal"):tr('已集齐 35 种动物，查看纪念章',"All 35 animals collected · View medal")):compact?hint:tr('集齐 35 种动物可获得纪念章',"Collect all 35 animals to earn a medal"))+
      '</small></span>'+(complete||compact?'<i aria-hidden="true">›</i>':'');
    b.disabled=!complete&&(!compact||!!review);
    return b;
  }
  function batchMenu(message=''){
    const found=L.animalCount(save),max=L.animals.length;
    const m=modal(tr('连续投掷',"Batch rolls"),'<section class="animalProgress"><div><strong>'+tr('动物图鉴','Animals')+'</strong><b>'+found+' / '+max+
      '</b></div><progress value="'+found+'" max="'+max+'" aria-label="'+tr('收集动物进度','Animals collected')+'"></progress>'+
      tr('<small>两种玩法共用进度。同一种动物只算一次，人类单独统计。</small></section>',"<small>Both modes count. Each animal counts once. Humans are counted separately.</small></section>")+
      (message?'<p role="status">'+message+'</p>':''));
    dialog.classList.add('batchMenu');
    m.append(historyNotice(save.mode));
    for(const option of L.batches){
      const open=L.allowed(save,option);
      const b=button('',()=>play(option),'menuopt');
      b.disabled=!open;
      b.innerHTML='<div><b>'+batchName(option)+'</b><span>'+(en?lang.batches[option.need][1]:option.desc)+'</span></div>'+
        (open?'<strong aria-hidden="true">→</strong>':en?'<small>'+(option.need-found)+' more<br>Unlock at '+option.need+'</small>':'<small>还差 '+(option.need-found)+' 种<br>集齐 '+option.need+' 种解锁</small>');
      m.append(b);
    }
    m.append(progressButton(found,()=>batchMenu()));
    const batch=state().batch;
    if(batch){
      const rows=batch.rows,n=rows.length;
      const fresh=rows.filter(r=>r.freshForm&&!r.t.look).length,hits=rows.filter(r=>r.t.look).length;
      const b=button('',()=>batchSummary(save.mode,L.batchRows(save.mode,batch),batch.before,true),'lastBatch');
      const desc=en?countOf(n,'roll')+' · '+countOf(fresh,'new animal')+' · '+countOf(hits,'human'):
        n.toLocaleString('en-US')+' 次 · 新发现 '+fresh+' 种动物 · 遇见人类 '+hits+' 次';
      b.innerHTML='<i>'+icon('history')+'</i><span><b>'+tr('上次连掷结果','Last batch results')+'</b><small>'+D.modes[save.mode].name+' · '+desc+'</small></span><strong aria-hidden="true">›</strong>';
      m.append(b);
    }
    const p=document.createElement('p');p.className='foot';
    p.textContent=D.modes[save.mode].name+tr(' · 每轮独立投掷，全部计入当前模式。'," · Each roll is independent and counts toward this mode.");m.append(p);
  }
  $('#multi').onclick=()=>batchMenu();
  function showMedal(back,label,scroll=0){
    const box=modal(tr('动物图鉴 · 纪念章',"Guidebook · Medal"),'<header class="medalHead">'+badgeMark+
      '<div><small>35 / 35　'+tr('动物图鉴','Animals')+'</small><h3>'+(en?lang.medal:L.medal).title+'</h3></div></header>'+
      '<div class="groupPhoto" aria-label="'+tr('35 种动物的合影','Group photo of all 35 animals')+'"></div>'+
      '<blockquote class="medalText">'+(en?lang.medal:L.medal).lines.map(line=>'<span>'+line+'</span>').join('')+'</blockquote>'+
      '<div class="actions"></div>');
    dialog.classList.add('medalView');
    const grid=box.querySelector('.groupPhoto');
    for(const form of L.animals){
      const b=button('',()=>{
        const y=dialog.scrollTop;
        showSpecies(form,()=>showMedal(back,label,y),0,null,tr('返回纪念章',"Back to medal"));
      },'photoAnimal');
      b.innerHTML=creature(form);b.title=D.forms[form][0];b.setAttribute('aria-label',b.title);
      grid.append(b);
    }
    box.lastChild.append(button(label,back,'primary'));
    dialog.scrollTop=scroll;
  }
  const allForms=Object.keys(D.forms),allLines=Object.keys(D.quotes);
  const totalOf=k=>(save.fair.found[k]||0)+(save.polar.found[k]||0);
  const copies=id=>(save.fair.lines[id]?.count||0)+(save.polar.lines[id]?.count||0);
  const firstOf=(field,key)=>L.first(save,field,key);
  const orderOf=(field,key)=>firstOf(field,key)?.order||0;
  const number=n=>String(n).padStart(3,'0');
  function discovery(t){
    if(!t)return tr('<p class="foot">这次发现已计入图鉴，没有可回看的骰点。</p>',"<p class=\"foot\">This discovery counts toward your collection. Its dice values are unavailable.</p>");
    const pos=D.coords(t.mode,D.parseDice(t.mode,t.d));
    const region={...pos,...D.lookup(pos.lat,pos.lon,false,!t.inland)};
    return '<div class="discovery"><span>'+tr('你的首次收录 · ','First discovery · ')+''+D.modes[t.mode].name+'　#'+t.n+
      '</span><strong>'+locationText(region)+'</strong><b>'+D.format(pos)+'</b><small>'+tr('骰点　','Dice · ')+''+t.d.split('').join(' ')+'</small></div>';
  }
  function page(title,body){
    const box=modal(title,body);dialog.classList.add('album');
    if(save.unseen){
      save.unseen=false;totals();
      editSave(changed=>{if(!changed)persist();else totals();});
    }
    return box;
  }
  function addBack(box,back,label=tr('返回图鉴',"Back to guidebook")){
    const b=button('‹ '+label,back,'albumBack');
    box.prepend(b);
  }
  function storyDice({mode,dice}){
    return mode==='polar'?dice.split('').join(' '):dice.slice(0,6)+' '+dice.slice(6);
  }
  function lockedHint(q){
    if(!q.story)return q.hint;
    const lead=q.hint.replace(/^(.*?」)(.+)$/, '<span>$1</span><span>$2</span>');
    return '<span class="storyLead">'+lead+'</span>'+
      '<span class="storyRoll"><span>'+tr('骰点　','Dice · ')+'<code>'+storyDice(q.story)+'</code></span>'+
      '<span class="storyNote">'+tr('可在「手动输入」里填入','Use “Manual entry” to try these dice')+'</span></span>';
  }
  function lineButton(id,back){
    const q=D.quotes[id],n=copies(id),t=firstOf('lines',id);
    const b=button('',()=>showLine(id,back),'lineCard'+(q.gold?' foil':'')+(n?'':' waiting'));
    const k=q.source||t?.form;
    const name=q.gold?(n?'✦ '+q.title+(q.story?tr(' · 试玩故事'," · Test roll"):q.anecdote?tr(' · 开发趣事'," · Behind the scenes"):''):tr('✦ 隐藏彩蛋',"✦ Easter egg")):n?D.forms[k][0]:D.species[k].group;
    b.innerHTML=(q.gold?'<i class="spark" aria-hidden="true">✦</i>':creature(k,t?.look))+
      '<span><small>No. '+number(q.number)+'　'+name+(n?'　× '+n:'')+'</small>'+
      '<span>'+(n?q.text:q.gold?lockedHint(q):tr('尚未收录 · ',"Undiscovered · ")+D.forms[k][1])+'</span></span><i aria-hidden="true">›</i>';
    return b;
  }
  function anecdoteCard(note){
    return '<article class="archiveCard anecdote"><header><b>'+tr('彩蛋的来历','How this secret came about')+'</b><span>'+note.place+'</span></header>'+
      '<figure>'+creature('human',note.look)+'<figcaption>'+tr('测试时的头像','Original test portrait')+'</figcaption></figure>'+
      note.paragraphs.map(text=>'<p>'+text+'</p>').join('')+
      '<footer><b>'+tr('系统备注','System note')+'</b><span>'+note.systemNote+'</span></footer></article>';
  }
  function showLine(id,back){
    const q=D.quotes[id],n=copies(id),t=firstOf('lines',id),k=q.source||t?.form;
    const title=q.gold?(n?q.title:tr('彩蛋线索',"Secret clue")):(n?D.forms[k][0]:D.species[k].group);
    const copy=n?q.text:q.gold?lockedHint(q):en?'Look for this character in the following area — '+D.species[k].range+'.':'试试在「'+D.species[k].range+'」附近寻找该形态。';
    const box=page(tr('吐槽集 · ',"Quips · ")+number(q.number),'<div class="specimen'+(n?'':' silhouette')+(q.gold?' special':'')+'">'+
      (k?creature(k,t?.look):'<i class="spark">✦</i>')+'<div><small>'+(q.gold?tr('✦ 隐藏彩蛋',"✦ Easter egg"):tr('野外记录',"Field note"))+
      '</small><h3>'+title+'</h3><span>'+(n?tr('累计收录 '+n+' 次','Collected '+countOf(n,'time')):tr('尚未收录',"Undiscovered"))+'</span></div></div>'+
      '<blockquote>'+copy+'</blockquote>'+
      (q.story?(n?archiveCard(q):tr('<p class="rule">线索写的是作者试玩时的轮次。选对模式，掷出相同的骰点，你的第一轮也能触发。</p>',"<p class=\"rule\">The roll number is from the original playtest. Match the mode and dice to unlock this on any roll, even your first.</p>")):'')+
      (n&&q.anecdote?anecdoteCard(q.anecdote):'')+
      (q.gold&&n?'<p class="rule">'+tr('触发条件　','Trigger · ')+''+q.rule+'</p>':'')+
      (n?discovery(t):''));
    addBack(box,back||(()=>album('lines',q.gold?'彩蛋':'全部',n&&!q.gold?'已收录':'全部')),back?tr('返回上页',"Back"):tr('返回吐槽集',"Back to quips"));
    if(n&&k&&!back)box.append(button(tr('查看形态 · ',"View character · ")+D.forms[k][0],()=>showSpecies(k,()=>showLine(id)),'primary'));
  }
  function lookDetails(look){
    return '<span class="features">'+portrait(look).split(' · ').map(part=>'<span>'+part+'</span>').join('')+'</span>';
  }
  function portraitInfo(f,discovered){
    if(!f)return '';
    const title=discovered&&discovered.order!==f.order?tr('图鉴收录的第一张人类头像',"First human portrait in the guidebook"):tr('图鉴里的第一位',"First human in the guidebook");
    return '<section class="firstPortrait"><b>'+title+'</b><small>'+D.modes[f.mode].name+tr(' · 第 '+f.n+' 轮',' · Roll '+f.n)+'</small>'+
      lookDetails(f.look)+'</section>';
  }
  function showSpecies(k,back,scroll=0,currentLook,label=tr('返回图鉴',"Back to guidebook")){
    const s=D.species[k],n=totalOf(k),t=firstOf('specimens',k);
    const photo=k==='human'?firstOf('portrait'):null;
    const another=currentLook&&photo&&currentLook.some((n,i)=>n!==photo.look[i]);
    const box=page(tr('形态图鉴 · ',"Characters · ")+number(allForms.indexOf(k)+1),
      '<div class="specimen'+(n?'':' silhouette')+'">'+creature(k,photo?.look)+'<div><small>'+s.group+
      '</small><h3>'+(n?s.name:tr('未发现',"Unknown"))+'</h3><span>'+s.range+'</span></div></div>'+
      portraitInfo(photo,t)+
      (another?'<aside class="otherPortrait">'+creature(k,currentLook)+'<div><b>'+tr('小票上的这位','Human on this ticket')+'</b>'+lookDetails(currentLook)+'</div></aside>':'')+
      (n?'<p>'+s.desc+'</p><p class="counts">'+D.modes.fair.name+' '+(save.fair.found[k]||0)+tr(' 次　·　',' · ')+D.modes.polar.name+' '+(save.polar.found[k]||0)+tr(' 次','')+'</p>'+
       discovery(t)+'<h3>'+tr('随身吐槽　','Quips · ')+s.ids.filter(copies).length+' / '+s.ids.length+'</h3>':
       en?'<p>Search area · '+s.range+'. Collect this character to see its markings and read its quips.</p>':
       '<p>在「'+s.range+'」寻找这道剪影。收录后可以查看它的外形特征和随身吐槽。</p>'));
    addBack(box,back||(()=>album()),label);
    if(n){
      for(const id of [...s.ids].sort((a,b)=>orderOf('lines',b)-orderOf('lines',a))){
        let here=0;const b=lineButton(id,()=>showSpecies(k,back,here,currentLook,label));
        const open=b.onclick;
        b.onclick=()=>{here=dialog.scrollTop;open();};
        box.append(b);
      }
    }
    dialog.scrollTop=scroll;
  }
  function album(tab='forms',group='全部',filter='全部',scroll=0){
    const isForms=tab==='forms',foundForms=allForms.filter(totalOf).length;
    const got=allLines.filter(copies),gold=got.filter(id=>D.quotes[id].gold).length;
    const box=page(tr('地球图鉴',"Guidebook"),'<div class="bookTabs"></div><div class="bookFilters"></div>'+
      '<div class="bookInfo"></div><div class="'+(isForms?'deck':'lineList')+'"></div>');
    const tabs=box.children[0],bar=box.children[1],info=box.children[2],list=box.children[3];
    const select=(label,items,value,change)=>{
      const field=document.createElement('select');field.setAttribute('aria-label',en?(label==='按类别筛选'?'Filter by group':'Filter by status'):label);
      for(const item of items){
        const name=item==='全部'?(label==='按类别筛选'?tr('全部类别','All groups'):tr('全部状态','All statuses')):
          en?({'已收录':'Collected','未收录':'Missing','彩蛋':'Secrets'}[item]||item):item;
        field.add(new Option(name,item,false,item===value));
      }
      field.onchange=()=>change(field.value);bar.append(field);
    };
    for(const [key,name,n,max] of [['forms',tr('形态图鉴',"Characters"),foundForms,allForms.length],['lines',tr('吐槽集',"Quips"),got.length,allLines.length]]){
      const b=button('',()=>album(key,'全部',key==='lines'&&got.length?'已收录':'全部'),'bookTab');
      b.setAttribute('aria-pressed',String(tab===key));
      b.innerHTML='<span>'+name+'</span><small>'+n+' / '+max+'</small><i style="width:'+100*n/max+'%"></i>';
      tabs.append(b);
    }
    select('按类别筛选',['全部',...D.groups,...(isForms?[]:['彩蛋'])],group,x=>album(tab,x,filter));
    select('按收录状态筛选',['全部','已收录','未收录'],filter,x=>album(tab,group,x));
    const foil=button(tr('✦ 彩蛋 ',"✦ Secrets ")+gold+'/'+D.secrets.length,()=>group==='彩蛋'?album('lines'):album('lines','彩蛋'),'secretFilter');
    foil.setAttribute('aria-pressed',String(group==='彩蛋'));bar.append(foil);
    if(isForms){
      const n=L.animalCount(save);
      const backToBook=()=>album(tab,group,filter,scroll);
      bar.after(progressButton(n,n===L.animals.length?backToBook:()=>batchMenu(),true));
    }
    const field=isForms?'specimens':'lines';
    const hits=isForms?totalOf:copies;
    const keys=(isForms?allForms:allLines).filter(key=>{
      const q=isForms?null:D.quotes[key],s=D.species[isForms?key:q.source];
      if(group!=='全部'&&(group==='彩蛋'?!q?.gold:s?.group!==group))return false;
      return filter==='全部'||(filter==='已收录')===!!hits(key);
    });
    const order=new Map(keys.map(k=>[k,orderOf(field,k)]));
    keys.sort((a,b)=>Number(!!hits(b))-Number(!!hits(a))||order.get(b)-order.get(a));
    info.innerHTML='<span>'+(group==='彩蛋'?tr('点开查看线索',"Tap for clues"):isForms?tr('点开卡片查看出没地点',"Tap a card to see its range"):tr('先显示最近收录的句子',"Newest finds first"))+'</span><b>'+keys.length+' '+(en?'':isForms?'种':'条')+'</b>';
    if(!keys.length){
      list.className='nothing';
      list.textContent=filter==='已收录'?tr('这页还没有记录，等一组骰子来填。',"Nothing here yet. A roll might help."):tr('这一页已经集齐了。',"This page is complete.");
      list.append(button(tr('显示全部',"Show all"),()=>album(tab,group)));
    }
    let top=scroll;
    const back=()=>album(tab,group,filter,top);
    // The compact line view is paginated to avoid hundreds of SVGs on a phone.
    let cursor=0;const more=button(tr('显示更多',"Show more"),append,'moreLines');
    function append(){
      more.remove();
      const end=Math.min(keys.length,cursor+(isForms?allForms.length:24));
      for(;cursor<end;cursor++){
        const key=keys[cursor],n=hits(key);let b;
        if(isForms){
          const [name,range]=D.forms[key];
          b=button('',()=>showSpecies(key,back),'badge '+(n?'':'locked'));
          b.innerHTML='<small class="folio">'+number(allForms.indexOf(key)+1)+(n?' · ×'+n:'')+'</small>'+
           creature(key,key==='human'?firstOf('portrait')?.look:null)+'<b>'+(n?name:tr('未发现',"Unknown"))+'</b><small>'+range+'</small>';
        }else b=lineButton(key,back);
        const open=b.onclick;b.onclick=()=>{top=dialog.scrollTop;open();};
        list.append(b);
      }
      if(cursor<keys.length)list.append(more);
    }
    append();
    while(scroll>0&&cursor<keys.length&&dialog.scrollHeight-dialog.clientHeight<scroll+80)append();
    dialog.scrollTop=scroll;
  }
  $('#gallery').onclick=()=>album();
  function showRecord(mode,item,back,label,onGlobe){
    const v=L.replay(mode,item),f=D.forms[v.form],z=facts(v);
    const original=v.egg?.story?D.quotes[v.qid]:D.quotes[v.bonus];
    const sub=modal(tr('第 '+item.n+' 轮','Roll '+item.n)+' · '+region(v).area,
      '<div class="replayStamp">'+creature(v.form,v.look)+'</div>'+
      (v.look?'<div class="lookCaption">'+lookDetails(v.look)+'</div>':'')+
      '<b>'+D.format(v)+'</b><p>'+tr('大致区域　','Region · ')+''+locationText(v)+'<br>'+z[0]+(z[1]?' · '+z[1]:'')+
      tr(' · 人类适配度 '," · Human fit · ")+z[2]+tr('<br>推荐形态　',"<br>Character · ")+f[0]+tr('（'," (")+f[1]+tr('）</p>',")</p>")+
      ticketLines(v).map(q=>'<p class="quote'+(q.gold?' golden':'')+'">'+q.text+'</p>').join('')+
      paperNote(v)+(original?.story?archiveCard(original):'')+'<p>'+(item.manual?tr('手动',"Manual"):tr('随机',"Random"))+tr('骰点　'," dice · ")+v.dice.join(' ')+'</p><div class="actions"></div>');
    if(EarthExplore.unknown(v)){
      sub.lastChild.before(reportBadge(()=>{
        const resume=bookmark(()=>showRecord(mode,item,back,label,onGlobe),'#body .investigate');
        openInquiry([{v,n:item.n}],resume);
      }));
    }
    sub.lastChild.append(button(tr(...label),back),button(tr('在地球上看',"View on globe"),onGlobe||(()=>{
      dialog.close();lock(true);paint(v);
      recalled=item.n;replayLabel();
      globe.reset();globe.fly(v,()=>{lock(false);checkOtherTabs();});
    }),'primary'));
  }
  function history(onlyWins=false,loaded=0){
    const mode=save.mode,s=state(),h=s.history;
    const summary=en?'<b>'+D.modes[mode].name+' · '+countOf(s.total,'roll')+'</b><p>'+countOf(s.manual,'manual roll')+' · '+countOf(s.hit,'hit')+' in total. '+(s.first?'First hit on roll '+s.first+'.':'No densely populated areas hit yet.')+'</p>':
      '<b>'+D.modes[mode].name+' · '+s.total+' 轮</b><p>手动 '+s.manual+' 轮。所有投掷共命中 '+s.hit+' 次。'+(s.first?'首次命中在第 '+s.first+' 轮。':'还没有命中人口密集区。')+'</p>';
    const box=modal(tr('落点记录','Landing history'),summary);
    box.append(historyNotice(mode));
    if(saveIssue){
      const warning=document.createElement('p');
      warning.className='foot';warning.textContent=saveWarning();box.append(warning);
    }
    if(!h.length){box.append(tr('投出第一组骰子，这里就会留下足迹。',"Roll the dice to leave your first mark."));return;}
    const opts=document.createElement('div');opts.className='actions';box.append(opts);
    opts.append(button(onlyWins?tr('显示全部',"Show all"):tr('只看命中',"Hits only"),()=>history(!onlyWins)),button(tr('重置本模式',"Reset mode"),()=>{
      const confirmed=JSON.stringify(s);
      const el=modal(tr('确认重置？',"Reset this mode?"),en?'<p>This clears stats, history, the last batch, characters, quips and secrets in '+D.modes[mode].name+'. Its misses will be removed from your streak. Batch options and the medal depend on the remaining animals. The other mode keeps its records.</p><div class="actions"></div>':'<p>将清除「'+D.modes[mode].name+'」的统计、记录、上次连掷结果和本模式收录的形态、吐槽和彩蛋。连续未命中次数会扣除本模式的部分，连掷权限和纪念章将按剩余动物种数重新计算。另一个模式的记录会保留。</p><div class="actions"></div>');
      el.lastChild.append(button(tr('取消',"Cancel"),()=>history(onlyWins)),button(tr('确认重置',"Confirm reset"),()=>{
        editSave(()=>{
          if(JSON.stringify(save[mode])!==confirmed){
            dialog.close();showLatest();notify(tr('其他窗口更新了记录，已取消重置。',"Another window updated your records. Reset canceled."),4500);return;
          }
          save[mode]=empty();save.unseen=false;persist();dialog.close();paint(null);globe.reset();globe.fly(null);
        });
      },'danger'));
    },'danger'));
    const note=document.createElement('p');note.className='foot';
    note.textContent=(saveIssue?'':tr('记录保存在当前浏览器。',"Saved in this browser. "))+tr('替换明细不影响累计统计和图鉴。点记录可回看，地名为大致范围。',"Replaced entries still count towards stats and the guidebook. Tap to replay. Locations are approximate.");box.append(note);
    const more=button(tr('显示更多',"Show more"),append);let cursor=0;
    function append(){
      more.remove();let shown=0;
      while(cursor<h.length&&shown<20){
        const item=h[cursor++],v=L.replay(mode,item);
        if(onlyWins&&!v.win)continue;
        const b=button('',()=>{
          const top=dialog.scrollTop,at=[...box.querySelectorAll('.record')].indexOf(b);
          showRecord(mode,item,()=>{
            history(onlyWins,cursor);
            dialog.scrollTop=top;
            box.querySelectorAll('.record')[at]?.focus({preventScroll:true});
          },['返回记录','Back to history']);
        },'record');
        b.innerHTML=creature(v.form,v.look)+'<div>#'+item.n+'　'+region(v).area+(item.manual?tr(' · 手动'," · Manual"):'')+'<small class="recordPlace">'+region(v).place+'</small><small>'+D.format(v)+'</small></div><span>'+(v.win?tr('<b>命中</b>',"<b>Hit</b>"):labels[v.kind])+' ›</span>';
        if(v.look)b.title=portrait(v.look);
        if(Portraits.dyed(v.look))b.classList.add('dyed');
        if(v.qid==='gold.visitor'||item.absence)b.querySelector('span').innerHTML=tr('<b>✦ 彩蛋</b> ›',"<b>✦ Secret</b> ›");
        box.append(b);shown++;
      }
      // Only offer another page if a matching ticket remains.
      if(onlyWins)while(cursor<h.length&&!L.replay(mode,h[cursor]).win)cursor++;
      if(cursor<h.length)box.append(more);
      if(!shown&&onlyWins&&box.querySelectorAll('.record').length===0)box.append(tr('最近的记录里还没有命中。',"No hits in recent history."));
    }
    append();
    while(cursor<loaded&&cursor<h.length)append();
  }
  $('#log').onclick=()=>history();
  // The guide is independent of both games. Reading it must never add a roll or unlock a card.
  const introKey='earth-dice:intro-seen';
  function rememberGuide(){
    for(const name of ['localStorage','sessionStorage']){
      try{window[name].setItem(introKey,'1');return;}catch(e){/* Try session-only storage. */}
    }
  }
  function needsGuide(){
    if(save.fair.total||save.polar.total)return false;
    for(const name of ['localStorage','sessionStorage']){
      try{if(window[name].getItem(introKey)==='1')return false;}catch(e){/* Storage is optional. */}
    }
    return true;
  }
  function archiveCard(q,withDice=false){
    const {mode,round,place,text}=q.story;
    return '<article class="archiveCard" data-round="'+round+'">'+
      '<header><b>'+D.modes[mode].name+tr(' · 作者试玩第 '+round+' 轮',' · Original roll '+round)+'</b><span>'+place+'</span></header>'+
      text.split('\n').map(part=>'<p>'+part+'</p>').join('')+(withDice?'<div class="oldRoll">'+tr('试玩骰点　','Test dice · ')+'<code>'+storyDice(q.story)+'</code></div>':'')+'</article>';
  }
  function gameOrigins(back){
    const list=Object.values(D.quotes).filter(q=>q.story);
    const box=modal(tr('游戏的来历',"The story of Earth Dice"),
      (en?"<div class=\"originLead\">“With so many people on Earth, how many times would I have to stick a pin in a globe with my eyes closed before I hit a crowd?”</div>"+
        "<p>It began with ChatGPT and me rolling dice and checking the map after every throw. We tried two sets of rules over 205 rolls and kept the results in two Word documents.</p>"+
        "<h3>Polar Portal · 5 dice, 105 rolls</h3><p>Roll 3 took us inland in Antarctica. Roll 4 moved us another 2.5° south. That was when we noticed what steps of 2.5° latitude and 10° longitude meant. Each cell was equally likely, but the cells got smaller toward the poles. That gave high latitudes more chances per square kilometer. We named it Polar Portal.</p>"+
        "<h3>Fair Earth · 12 dice, 100 rolls</h3><p>More dice gave us a finer grid. Fairness took one more change. We used the sine of latitude to make all the cells equal in area. We checked another 100 rolls against the map. We hit water 58 times. On roll 77 we nearly made land in Haizhou Bay, but the tip of the pin was still in the Yellow Sea. So even a very close call counts as water. We issue appropriate fins.</p>"+
        "<p class=\"originNote\">Three gold secrets come from those two playtests. The numbers on these tickets belong to the original rolls. You can revisit them at any time. We judged the map by eye back then. The game now uses settlement data to make the call, so the verdict can differ.</p>"+
        "<details class=\"originList\"><summary>View three tickets from the playtests (includes secret rolls)</summary>":
      '<div class="originLead">“地球上有这么多人，闭眼往地球仪上扎一针，要扎几次才能扎进人堆？”</div>'+
      '<p>最早，我和 ChatGPT 一边掷骰子，一边对着地图查落点。我们先后试了两套规则，共 205 轮，留下了两份 Word 记录。</p>'+
      '<h3>极地传送门 · 五颗骰子，试玩 105 轮</h3><p>第 3 轮到了南极内陆，第 4 轮又往南挪了 2.5°。我们这才发现，旧规则每隔 2.5° 纬度、10° 经度划一格。每格被抽中的机会相同，可越靠近两极，格子面积越小。按单位面积算，高纬地区更容易被抽中。「极地传送门」由此得名。</p>'+
      '<h3>公平地球 · 十二颗骰子，试玩 100 轮</h3><p>多用几颗骰子能把格子分得更细。要让机会公平，还得让每格的面积相等。我们改了纬度的算法，再对着地图数了 100 轮。这次有 58 次落水。第 77 轮就扎在海州湾附近，离岸很近，可针尖还在黄海里。于是我们保留了“擦岸也算落水”的规矩，顺便给落水的人发一副合适的鳍。</p>'+
      '<p class="originNote">有三条金色彩蛋取材于这两份试玩记录。小票上标的是当时的轮次，你随时都能重现这些落点。试玩时靠看地图判断，游戏现在用聚落数据判断，命中结果可能有差别。</p>'+
      '<details class="originList"><summary>翻看三张试玩小票（含彩蛋骰点）</summary>')+
      list.map(q=>archiveCard(q,true)).join('')+
      tr('<p class="foot">看小票不会增加轮次或解锁彩蛋。选对应模式，手动输入或随机掷出同一组骰点，都能触发。</p></details>',"<p class=\"foot\">Reading the tickets adds no rolls or secrets. Match the dice in the right mode, by chance or by manual entry, to unlock each one.</p></details>")+
      '<button id="backToAbout" class="albumBack">‹ '+tr('返回关于','Back to About')+'</button>');
    dialog.classList.add('origins');
    guideHeader(box,'originLanguage',()=>gameOrigins(back));
    readerBack=back;
    box.querySelector('#backToAbout').onclick=back;
    $('#close').focus({preventScroll:true});
  }

  function englishGuide(){
    return '<div class="guideBanner"><div><small>Your mission</small><strong>Find humans</strong><p>Land in a densely populated area to win.</p></div></div>'+
      '<ol class="guideSteps">'+
      '<li><i data-i="dice" aria-hidden="true"></i><div><b>Roll the dice</b><p>Tap “Roll dice” or press Space.</p>'+
      '<div class="guideTools"><small>Below the main button</small>'+
      '<p><i data-i="edit" aria-hidden="true"></i><strong>Manual entry</strong> · Enter dice values to revisit a landing.</p>'+
      '<p><i data-i="double" aria-hidden="true"></i><strong>Batch rolls</strong> · Unlock in stages starting at 10 different animals. Up to 1,000 rolls.</p></div></div></li>'+
      '<li><i data-i="world" aria-hidden="true"></i><div><b>Choose a mode</b><p>Fair Earth uses 12 dice and equal areas. Polar Portal uses 5 dice and equal angles, favoring the poles.</p></div></li>'+
      '<li><i data-i="book" aria-hidden="true"></i><div><b>Open the guidebook</b><p>Tap a character or quip. Three gold secrets tell our playtest story.</p></div></li></ol>'+
      '<div class="guideActions"><button id="studyLink">How it works</button><button id="startGame">'+
      (save.fair.total||save.polar.total?'Continue':'Start game')+'</button></div>';
  }
  const rulesEn='<details class="moreRules"><summary>Manual rolls, the guidebook and stats</summary>'+
    '<p>Use Manual entry to play with real dice. The same dice give the same location and basic quip. Human faces can change and may unlock an extra secret. Manual rolls count toward stats. Replays add no rolls. Both modes share a streak of consecutive misses. Only random rolls count. Finding a human on a random roll resets the streak. Resetting a mode removes its share of the current streak.</p>'+
    '<p>Each human gets a random face, independent of location. The guidebook keeps your first portrait. See History for the others. In Batch results, tap an animal, quip, secret or face, then choose “View on globe” to browse or play that category. Open “All rolls” to play the full sequence.</p>'+
    '<p>Collect 10 different animals to roll until you find a human (up to 1,000 rolls), 15 for batches of 100 and 25 for batches of 1,000. Collect all 35 for a medal. Both modes and manual entries count. Each animal counts once. Humans are counted separately.</p>'+
    '<p>Each mode keeps one batch. Open “Last batch results” under Batch rolls. Single rolls and manual entries leave it intact. Your next batch in that mode replaces it.</p>'+
    '<p>Each mode has its own stats. Both share one guidebook with '+Object.keys(D.forms).length+' characters and '+Object.keys(D.quotes).length+' quips, including '+D.secrets.length+' gold secrets. Random rolls favor unread lines. Dice patterns take priority over geographic secrets. Portrait and streak secrets can share a roll with another secret. Characters are fictional encounters. Simplified zones can cross real habitat boundaries. A Gulf of Mexico roll can even give you a Blue-footed Booby.</p>'+
    '<p>Water, land and polar ice count separately. Hits count as land. If the pin lands in water, even by a hair, you are wet. Drag to rotate, use + and − to zoom and tap the target to return.</p></details>'+
    '<details><summary>Where is my progress saved?</summary><p>This browser saves your progress locally. Use the same file and browser to continue playing. Each mode keeps the latest 30,000 rolls and the last batch. Once full, history replaces the oldest entry with each new roll. Your totals and guidebook stay intact. Clearing site data can erase progress.</p></details>';
  function guideHeader(box,id,redraw){
    const switcher=$('#language').cloneNode(true);
    switcher.id=id;
    switcher.onclick=()=>switchLanguage(redraw);
    $('#close').before(switcher);
    if(!box.querySelector('.guideBanner'))return;
    const cloud=$('#welcome').content.querySelector('img').cloneNode();
    cloud.className='guideCloud';cloud.alt='';
    box.querySelector('.guideBanner').append(cloud);
  }
  // Both languages have the same sections. Keep reading positions out of the save.
  function readingPosition(){
    return {
      opened:all('#body details').map(d=>d.open),
      scroll:dialog.scrollTop,
      atEnd:dialog.scrollTop>0&&dialog.scrollHeight-dialog.clientHeight-dialog.scrollTop<2,
      texts:all('#body pre').map(el=>el.scrollTop)
    };
  }
  function restoreReading(pos){
    all('#body details').forEach((el,i)=>el.open=pos.opened[i]);
    all('#body pre').forEach((el,i)=>el.scrollTop=pos.texts[i]);
    dialog.scrollTop=pos.atEnd?dialog.scrollHeight:pos.scroll;
  }
  function showAbout(back=null,section=null){
    const box=modal(tr('关于本游戏','About'),EarthAbout.page(en));
    dialog.classList.add('about');
    const reload=()=>showAbout(back,section);
    guideHeader(box,'aboutLanguage',reload);
    EarthAbout.fillLicenses(box);
    const previous=$('#backFromAbout');
    if(back){
      if(section){
        previous.textContent=tr('‹ 返回落点原理','‹ Back to how it works');
        readerBack=back;
      }
      previous.onclick=back;
    }else previous.remove();
    $('#originsLink').onclick=()=>gameOrigins(bookmark(reload,'#originsLink'));
    if(section){
      const details=box.querySelector('#'+section);
      details.open=true;
      details.querySelector('summary').focus({preventScroll:true});
      details.scrollIntoView({block:'start'});
    }else (back?previous:$('#close')).focus({preventScroll:true});
  }
  function guide(auto){
    const intro=en?englishGuide():
      '<div class="guideBanner"><div><small>本次任务</small><strong>找到人类</strong><p>落进人口密集区就赢了。</p></div></div>'+
      '<ol class="guideSteps">'+
      '<li><i data-i="dice" aria-hidden="true"></i><div><b>掷出骰子</b><p>点「掷骰子」或按空格，看看你会落在哪里。</p>'+
      '<div class="guideTools"><small>主按钮下方还有</small>'+
      '<p><i data-i="edit" aria-hidden="true"></i><strong>手动输入</strong>　填入骰点，重现落点。</p>'+
      '<p><i data-i="double" aria-hidden="true"></i><strong>连续投掷</strong>　收集 10 种动物后逐步解锁，最多可连掷 1,000 次。</p></div></div></li>'+
      '<li><i data-i="world" aria-hidden="true"></i><div><b>选择游戏模式</b><p>「公平地球」用 12 颗骰子，每格面积相等。<br>「极地传送门」用 5 颗，按经纬度等间隔分格，偏向高纬地区。</p></div></li>'+
      '<li><i data-i="book" aria-hidden="true"></i><div><b>翻开图鉴</b><p>点小票上的形态或吐槽看详情。有三条金色彩蛋藏着最初试玩的故事。</p></div></li></ol>'+
      '<div class="guideActions"><button id="studyLink">落点原理</button><button id="startGame">'+
      (save.fair.total||save.polar.total?'继续游戏':'开始游戏')+'</button></div>';
    const aside='<div class="languageNote"><p>'+tr('在右上角切换语言，同一条吐槽可能会有不同的笑点。部分谐音梗未能通过海关。','Switch languages in the top right to discover different punchlines. Some jokes didn’t make it through customs.')+'</p>'+
      '<small>'+tr('本游戏不设外语教学环节。','This game offers no foreign language instruction.')+'</small></div>';
    const rules=en?rulesEn:
      '<details class="moreRules"><summary>手动掷骰、图鉴和统计</summary>'+
      '<p>点「手动输入」可以用自己的骰子玩。相同骰点的落点和基础评语固定，遇见的人不同，还可能触发额外的彩蛋。手动投掷会计入统计，回看不会增加轮次。两种模式共用连续未命中次数。只计算随机投掷，随机遇到人类时归零。手动输入和回看都不会打断计数。重置某个模式时，会扣除该模式在当前连续记录中的未命中次数。</p>'+
      '<p>每次找到人类，都会随机遇见一张面孔。外貌与地点无关。图鉴记住你最先遇见的那位，点「记录」可回看其他人。点连掷结果中的动物、吐槽、彩蛋或人类头像，选「在地球上看」就能在同一类卡片中翻页或播放。在「本批记录」中可以按投掷顺序播放全部落点。</p>'+
      '<p>收集 10 种动物可连掷到首次找到人类，最多掷 1,000 次。15 种解锁掷 100 次，25 种解锁掷 1,000 次。集齐 35 种动物获得纪念章。两种玩法合并计算，手动输入也算。每种动物只计一次，人类单独统计。</p>'+
      '<p>每种模式单独保留上次连掷结果，单掷和手动输入不会覆盖。点「连续投掷」底部的「上次连掷结果」可重新打开。新一批连掷会替换本模式的上一批。</p>'+
      '<p>两种模式分别统计，共用图鉴。随机投掷优先抽取该形态没读过的句子。一共有 '+Object.keys(D.forms).length+' 种形态和 '+Object.keys(D.quotes).length+' 条吐槽，其中 '+D.secrets.length+' 条是金色彩蛋。骰点和地理条件同时满足时，优先触发骰点彩蛋。人物外貌和连续未命中也有各自的彩蛋，可以和落点彩蛋在同一轮收录。形态是按简化分区推荐的虚构角色，可能跨越真实海域或栖息地。例如，墨西哥湾也可能抽到蓝脚鲣鸟。</p>'+
      '<p>水域、陆地和极地冰区分别统计，命中人口密集区的轮次也计入陆地。针尖在水里就算落水，离岸再近也一样。拖动地球可以旋转，按加减号缩放，点准星回到落点。</p></details>'+
      '<details><summary>进度保存在哪里？</summary><p>游戏进度保存在当前浏览器中。请用同一浏览器打开原文件继续游戏。每种模式各保留最近 30,000 条记录和上次连掷结果。记录满后，每多掷一次就会替换最早的一条，累计统计和图鉴不受影响。清除网站数据可能丢失进度。</p></details>';
    const box=modal(tr('怎么玩','How to play'),intro+aside+rules+EarthAbout.worldNote(en)+EarthAbout.entry(en));
    dialog.classList.add('guide');
    const reload=()=>guide(false);
    guideHeader(box,'guideLanguage',reload);
    $('#aboutLink').onclick=()=>showAbout(bookmark(reload,'#aboutLink'));
    $('#studyLink').onclick=()=>showMethods(bookmark(reload,'#studyLink'));
    const start=box.querySelector('#startGame');
    start.onclick=()=>{dialog.close();$('#roll').focus({preventScroll:true});};
    if(auto)start.focus({preventScroll:true});
    else $('#close').focus({preventScroll:true});
  }
  function replayLabel(){
    $('#report strong').textContent=tr('回看 #','Replay #')+recalled;
    $('#roll span').textContent=tr('继续掷骰','Keep rolling');
  }
  function switchLanguage(redraw=null){
    if(busy)return;
    const reading=redraw?readingPosition():null;
    en=!en;lang.remember(en);setLanguage();soundUI();
    $('#toast').hidden=true;
    if(review)renderSlide(review.at,true);
    else{
      const previous=recalled;
      paint(displayed);
      if(previous){recalled=previous;replayLabel();}
    }
    if(redraw){
      redraw();
      restoreReading(reading);
      $('.modalhead .language').focus({preventScroll:true});
    }
    if(saveIssue)notify(saveWarning(),5500);
  }
  $('#language').onclick=()=>switchLanguage();
  $('#help').onclick=()=>guide(false);
  $('#freefall').onclick=$('#methods').onclick=()=>showMethods();
  $('#about').onclick=()=>showAbout();
  if(needsGuide())guide(true);
  rememberGuide();
  function showLatest(){
    const r=last();paint(r);globe.fly(r,()=>{},true);
  }
  function checkOtherTabs(){
    const updateMenu=dialog.open&&dialog.classList.contains('batchMenu');
    if(busy||review||(dialog.open&&!updateMenu)||saveIssue)return;
    const previous=L.animalCount(save),previousTotal=state().total,lastBatchRound=state().batch?.rows.at(-1).t.n;
    // A mute or a new roll elsewhere must not dismiss a historical ticket.
    // Reset, replacement and eviction can invalidate the selected row.
    const selected=()=>recalled&&state().history.find(t=>t.n===recalled);
    const original=selected();
    if(refreshSave()){
      const current=selected();
      if(original&&current&&original.d===current.d&&original.q===current.q&&
         original.manual===current.manual&&!!original.legacy===!!current.legacy&&
         original.inland===current.inland&&original.absence===current.absence&&
         JSON.stringify(original.look)===JSON.stringify(current.look))totals();
      else showLatest();
      if(updateMenu&&(previousTotal!==state().total||previous!==L.animalCount(save)||lastBatchRound!==state().batch?.rows.at(-1).t.n))batchMenu();
    }
    if(saveIssue)notify(saveWarning(),5500);
  }
  window.addEventListener('storage',e=>{
    if(e.key===storageKey||e.key===null)checkOtherTabs();
  });
  window.addEventListener('focus',checkOtherTabs);
  dialog.addEventListener('close',checkOtherTabs);
  if(saveIssue)notify(saveWarning(),5500);
  document.body.dataset.ready='true';
})();
