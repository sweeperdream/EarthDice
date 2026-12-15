// Collections belong to the mode where a discovery was made. The random
// miss streak runs across both modes in the order the rolls were saved.
'use strict';
const FieldLedger=(()=>{
  const D=DiceEarth;
  const modes=Object.keys(D.modes);
  const historyLimit=30000;
  // A retained history window can be shorter than the running total.
  const oldLimit=1000;
  const empty=()=>({water:0,land:0,ice:0,hit:0,total:0,first:0,manual:0,misses:0,
    history:[],batch:null,found:{},specimens:{},lines:{},portrait:null});
  const fresh=()=>({version:5,mode:'fair',fair:empty(),polar:empty(),sound:true,unseen:false,seq:0});
  const pos=n=>Number.isSafeInteger(n)&&n>0;
  const has=(save,field,key)=>modes.some(mode=>!!save[mode][field][key]);
  // Derive unlocks from both collections, including after a reset or a change in another tab.
  const animals=Object.keys(D.forms).filter(key=>key!=='human');
  const animalCount=save=>animals.filter(key=>has(save,'found',key)).length;
  const batches=[
    {need:10,count:1000,untilWin:true,label:'直到找到人类',desc:'首次命中就停，最多 1,000 轮'},
    {need:15,count:100,label:'掷 100 次',desc:'做一次百轮落点实验'},
    {need:25,count:1000,label:'掷 1,000 次',desc:'观察水域、陆地与冰区的分布'}
  ];
  const allowed=(save,option)=>batches.includes(option)&&animalCount(save)>=option.need;
  const medal={
    title:'全员到齐',
    lines:['本图鉴已收录 35 种动物。','应人类本人要求，人类单独统计。','生物学界对此保留意见。']
  };
  // Keep references to the actual slips, never roll new faces or quotes for a summary.
  function summarize(rows){
    const byForm=new Map(),newAnimals=[],ordinary=[],gold=[],grouped=new Map();
    let wins=0,firstHit,newForms=0,newLines=0,newGold=0;
    for(const row of rows){
      const {v,freshForm}=row;
      newForms+=Number(freshForm);newLines+=row.newLines;newGold+=row.newGold;
      if(v.win){
        wins++;firstHit??=row;
      }else{
        if(!byForm.has(v.form))byForm.set(v.form,{first:row,count:0});
        byForm.get(v.form).count++;
        if(freshForm)newAnimals.push(row);
        if(!D.quotes[v.qid].gold)ordinary.push(row);
      }
      for(const id of [v.qid,v.bonus]){
        const q=D.quotes[id];
        if(!q?.gold)continue;
        // A streak can be reached several times in a batch. Link each one.
        // Identical dice eggs can appear hundreds of times, so group those.
        if(grouped.has(id)){grouped.get(id).count++;continue;}
        const entry={q,row,count:1};
        gold.push(entry);
        if(id!==absence.id)grouped.set(id,entry);
      }
    }
    // Prioritize unread lines and animals seen least often in this batch.
    // A given animal can have at most one of the three featured lines.
    const frequency=({v})=>byForm.get(v.form).count;
    ordinary.sort((a,b)=>Number(b.freshLine)-Number(a.freshLine)||frequency(a)-frequency(b));
    const featured=[];
    for(const row of ordinary){
      if(!featured.some(r=>r.v.form===row.v.form))featured.push(row);
      if(featured.length===3)break;
    }
    const encountered=[...byForm.values()].map(e=>e.first).sort((a,b)=>frequency(a)-frequency(b));
    return {wins,firstHit,newForms,newLines,newGold,newAnimals,encountered,featured,gold};
  }
  const visitor=D.quotes['gold.visitor'];
  const absence=D.quotes['gold.absence'];
  // Track contributions separately only so resetting one mode never erases
  // the other's rolls. A random human ends the entire run on both sides.
  const streak=save=>save.fair.misses+save.polar.misses;
  function countRandom(save,mode,v){
    if(v.win){
      save.fair.misses=save.polar.misses=0;
      return;
    }
    save[mode].misses++;
    // Keep the underlying animal line (or dice egg) intact, including on replay.
    if(streak(save)===absence.limit)v.bonus=absence.id;
  }
  function setPortrait(v,look,allowEgg){
    v.look=look;
    if(allowEgg&&Portraits.brownCurlsWithSquareGlasses(look)){
      // The original dice egg can always be recovered from the same dice.
      v.bonus=v.egg?v.qid:'';
      v.qid=visitor.id;v.egg=visitor;v.quip=visitor.text;
    }
  }
  function prepare(v){
    // Resolve the portrait before choosing subsequent lines in a batch.
    if(v.win&&!v.look){
      setPortrait(v,Portraits.roll(),true);
      // Apply the palette once, before saving. Replay uses the stored colours.
      if(v.qid===visitor.id)v.look=Portraits.visitorColours(v.look);
    }
    return v;
  }
  function replay(mode,t){
    const v=D.play(mode,D.parseDice(mode,t.d),{legacy:!!t.legacy,quote:t.q,oldWater:!t.inland});
    if(t.absence)v.bonus=absence.id;
    // Replay the saved face and line together.
    if(v.win&&Portraits.valid(t.look))setPortrait(v,t.look,t.q===visitor.id);
    return v;
  }
  function register(save,mode,t,v,migrating=false){
    const s=save[mode],freshForm=!has(save,'found',v.form);
    const mark={n:t.n,d:t.d,order:++save.seq};
    if(t.inland)mark.inland=true;
    if(!s.specimens[v.form])s.specimens[v.form]=mark;
    // Preserve the first new portrait even when the earliest hit predates portraits
    // or its detailed record has already rolled out of history.
    if(t.look){
      if(!s.portrait){s.portrait={...mark,look:t.look};save.unseen=true;}
    }
    const freshLine=!has(save,'lines',v.qid);
    let newLines=0,newGold=0;
    if(!migrating)s.found[v.form]=(s.found[v.form]||0)+1;
    for(const id of [v.qid,v.bonus]){
      if(!id)continue;
      if(!has(save,'lines',id)){
        newLines++;
        if(D.quotes[id].gold)newGold++;
      }
      if(!s.lines[id])s.lines[id]={...mark,form:v.form,count:0,look:t.look};
      s.lines[id].count++;
    }
    if(freshForm||newLines)save.unseen=true;
    return {freshForm,freshLine,newLines,newGold};
  }
  function add(save,mode,v,manual){
    const s=save[mode];
    s.total++;s[v.kind]++;
    if(v.win){s.hit++;if(!s.first)s.first=s.total;}
    if(manual)s.manual++;
    if(!manual)countRandom(save,mode,v);
    prepare(v);
    const t={d:v.dice.join(''),n:s.total,manual,q:v.qid};
    if(v.inland)t.inland=true;
    if(v.bonus===absence.id)t.absence=true;
    if(v.win)t.look=v.look;
    return {t,...register(save,mode,t,v)};
  }
  // Keep a compact snapshot separate from the rolling history. In particular,
  // a "new" discovery means new on that roll, even after a later mode reset.
  function keepBatch(save,mode,before,rows){
    save[mode].batch={before,rows:rows.map(({t,freshForm,freshLine,newLines,newGold})=>
      ({t,freshForm,freshLine,newLines,newGold}))};
  }
  function remember(s,rows){
    s.history=rows.map(r=>r.t).reverse().concat(s.history);
    if(s.history.length>historyLimit)s.history.length=historyLimit;
  }
  // Store long windows as tuples. The roll number is implicit in the order,
  // and each mode carries its own quote IDs, independent of translation order.
  // Keep the in-memory tickets and last batch independent of this encoding.
  function write(save){
    const disk={...save};
    for(const mode of modes){
      const s=save[mode],h=s.history;
      if(h.length<=oldLimit)continue;
      const ids=Object.keys(s.lines),index=new Map(ids.map((id,i)=>[id,i]));
      const rows=h.map(t=>{
        const flags=+t.manual|(t.legacy?2:0)|(t.inland?4:0)|(t.absence?8:0);
        const row=[Number(t.d),index.get(t.q),flags];
        if(t.look)row.push(t.look);
        return row;
      });
      disk.version=6;
      disk[mode]={...s,history:{oldest:h.at(-1).n,ids,rows}};
    }
    return JSON.stringify(disk);
  }
  function expand(raw){
    let packed=false;
    for(const mode of modes){
      const s=raw[mode],h=s?.history;
      if(Array.isArray(h)){
        if(h.length>oldLimit)return false;
        continue;
      }
      if(!h||!Array.isArray(h.rows)||!Array.isArray(h.ids)||!pos(s.total)||
         h.rows.length<=oldLimit||h.rows.length>historyLimit||!pos(h.oldest)||
         h.oldest!==s.total-h.rows.length+1||h.ids.length>Object.keys(D.quotes).length||
         h.ids.some(id=>typeof id!=='string'||!Object.hasOwn(D.quotes,id)))return false;
      packed=true;
      const history=[];
      for(const row of h.rows){
        if(!Array.isArray(row)||row.length<3||row.length>4)return false;
        const [dice,id,flags,look]=row;
        if(!pos(dice)||!Number.isInteger(id)||id<0||id>=h.ids.length||
           !Number.isInteger(flags)||flags<0||flags>15||
           (row.length===4&&!Portraits.valid(look)))return false;
        const t={n:s.total-history.length,d:String(dice),q:h.ids[id],manual:!!(flags&1)};
        if(flags&2)t.legacy=true;
        if(flags&4)t.inland=true;
        if(flags&8)t.absence=true;
        if(look)t.look=look;
        history.push(t);
      }
      s.history=history;
    }
    raw.version=5;
    return packed;
  }
  function batchRows(mode,batch){
    return batch.rows.map((r,i)=>({...r,index:i+1,v:replay(mode,r.t)}));
  }
  function readBatch(mode,s,data,valid){
    if(!data||!Array.isArray(data.rows)||!data.rows.length||data.rows.length>1000||
       !pos(data.before)||data.before<batches[0].need||data.before>animals.length)return null;
    const rows=[],forms=new Set();
    let previous=0;
    for(const row of data.rows){
      if(!row)return null;
      const {t,freshForm,freshLine,newLines,newGold}=row;
      if(!valid(t)||t.manual!==false||t.legacy||(previous&&t.n!==previous+1)||
         typeof t.q!=='string'||!Object.hasOwn(D.quotes,t.q)||!s.lines[t.q]||
         (t.look!==undefined&&!Portraits.valid(t.look))||
         (t.absence!==undefined&&t.absence!==true)||
         typeof freshForm!=='boolean'||typeof freshLine!=='boolean'||
         !Number.isInteger(newLines)||!Number.isInteger(newGold)||newGold<0||newGold>newLines)return null;
      const v=replay(mode,t);
      if(v.inland!==t.inland||v.qid!==t.q||v.win!==!!t.look||v.win&&t.absence||!s.found[v.form]||
         (v.bonus&&!s.lines[v.bonus])||newLines<Number(freshLine)||
         newLines>Number(freshLine)+Number(!!v.bonus)||
         newGold!==newLines-Number(freshLine&&!v.egg))return null;
      if(freshForm&&!v.win){
        if(forms.has(v.form))return null;
        forms.add(v.form);
      }
      const slip={d:t.d,n:t.n,q:t.q,manual:false};
      if(t.inland)slip.inland=true;
      if(t.look)slip.look=t.look;
      if(t.absence)slip.absence=true;
      rows.push({t:slip,freshForm,freshLine,newLines,newGold});
      previous=t.n;
    }
    return data.before+forms.size<=animals.length?{before:data.before,rows}:null;
  }
  function decode(a){
    if(!a||!modes.includes(a.mode))return fresh();
    const indexed=[2,3,4,5].includes(a.version);
    const save=fresh();
    save.mode=a.mode;save.unseen=!!a.unseen;
    // A missing preference uses the new default. Preserve an existing mute.
    if(typeof a.sound==='boolean')save.sound=a.sound;
    if(indexed&&pos(a.seq))save.seq=a.seq;
    for(const mode of modes){
      const raw=a[mode],s=save[mode];
      if(!raw||!Array.isArray(raw.history)||!raw.found)continue;
      const valid=t=>t&&pos(t.n)&&t.n<=s.total&&typeof t.d==='string'&&
        t.d.length===D.modes[mode].n&&/^[1-6]+$/.test(t.d);
      const nums=['total','water','ice','land','first','hit','manual'];
      if(nums.some(p=>!Number.isSafeInteger(raw[p])||raw[p]<0)||
         raw.total!==raw.water+raw.ice+raw.land||raw.hit>raw.land||raw.first>raw.total||raw.manual>raw.total)continue;
      for(const p of nums)s[p]=raw[p];
      for(const [key,n] of Object.entries(raw.found)){
        if(Object.hasOwn(D.forms,key)&&pos(n))s.found[key]=n;
      }
      if(a.version>=4&&Number.isSafeInteger(raw.misses)&&raw.misses>=0&&raw.misses<=s.total-s.manual)
        s.misses=raw.misses;
      const portrait=t=>a.version>=3&&Portraits.valid(t.look)?{look:t.look}:{};
      const inland=t=>a.version===5&&t.inland===true?{inland:true}:{};
      const rebuild=!indexed||!raw.specimens||!raw.lines;
      s.history=raw.history.filter(valid).slice(0,historyLimit).map(t=>({
        n:t.n,d:t.d,manual:!!t.manual,legacy:!indexed||!!t.legacy,...portrait(t),...inland(t),
        ...(a.version>=4&&t.absence===true?{absence:true}:{}),
        q:typeof t.q==='string'&&Object.hasOwn(D.quotes,t.q)?t.q:undefined
      }));
      if(rebuild){
        // Avoid counting a roll twice when rebuilding the totals.
        for(const t of [...s.history].reverse()){
          const v=replay(mode,t);
          t.q=v.qid;register(save,mode,t,v,true);
        }
        continue;
      }
      const p=raw.portrait;
      if(a.version>=3&&valid(p)&&pos(p.order)&&Portraits.valid(p.look)){
        s.portrait={d:p.d,n:p.n,order:p.order,look:p.look};
      }
      for(const [key,t] of Object.entries(raw.specimens)){
        if(valid(t)&&Object.hasOwn(D.forms,key)&&pos(t.order))s.specimens[key]={d:t.d,n:t.n,order:t.order,...inland(t)};
      }
      for(const [id,t] of Object.entries(raw.lines)){
        if(valid(t)&&Object.hasOwn(D.quotes,id)&&typeof t.form==='string'&&Object.hasOwn(D.forms,t.form)&&pos(t.count)&&pos(t.order)){
          s.lines[id]={n:t.n,d:t.d,form:t.form,count:t.count,order:t.order,...portrait(t),...inland(t)};
        }
      }
      if(a.version===5&&raw.batch!=null)s.batch=readBatch(mode,s,raw.batch,valid);
    }
    return save;
  }
  // Validate the retained window against the same deterministic rules used
  // by replay. Totals may include rolls outside the history window.
  function consistent(mode,input,s,indexed){
    const size=s.history.length,older=s.total-size;
    // A collection can have counts without matching history entries.
    // The other mode's sequence must never invalidate this mode's history.
    if(size<Math.min(oldLimit,s.total)){
      const early=s.total>oldLimit&&older>=oldLimit&&
        (!indexed||[...Object.values(s.specimens),...Object.values(s.lines)].every(t=>t.n>older));
      if(!early)return false;
    }
    let possibleMisses=older;
    const count={land:0,ice:0,water:0,hit:0,manual:0},forms={},lines={};
    function note(map,id,t,v){
      const entry=map[id]??={n:t.n,d:t.d,form:v.form,count:0,look:t.look,inland:t.inland};
      entry.count++;
    }
    const sameLook=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
    for(let i=size-1;i>=0;i--){
      const t=s.history[i],raw=input.history[i];
      if(t.n!==s.total-i||typeof raw.manual!=='boolean'||
         (raw.legacy!==undefined&&raw.legacy!==t.legacy)||
         (indexed&&(typeof t.q!=='string'||raw.inland!==t.inland)))return false;
      const v=replay(mode,t);
      if(indexed&&(v.qid!==t.q||v.inland!==t.inland))return false;
      count[v.kind]++;if(t.manual)count.manual++;
      if(!t.manual)possibleMisses=v.win?0:possibleMisses+1;
      if(v.win){
        if(!s.first||t.n<s.first||(!t.look&&s.portrait&&t.n>=s.portrait.n))return false;
        count.hit++;
      }else if(t.n===s.first)return false;
      note(forms,v.form,t,v);note(lines,v.qid,t,v);
      if(v.bonus)note(lines,v.bonus,t,v);
    }
    for(const [key,n] of Object.entries(count))if(n>s[key]||s[key]-n>older)return false;
    if(s.misses>possibleMisses)return false;
    if((s.found.human||0)!==s.hit||s.hit&&s.first>s.total-s.hit+1)return false;
    for(const [id,row] of Object.entries(forms))if(!(s.found[id]>=row.count))return false;
    if(!indexed)return true;
    for(const [id,row] of Object.entries(forms)){
      const first=s.specimens[id];
      if(!first||first.n>row.n||first.n>older&&(first.d!==row.d||first.n!==row.n||first.inland!==row.inland))return false;
    }
    for(const [id,row] of Object.entries(lines)){
      const first=s.lines[id];
      if(!first||first.n>row.n||first.count<row.count||
         first.n>older&&(first.n!==row.n||first.d!==row.d||first.form!==row.form||first.inland!==row.inland||
                       first.count!==row.count||!sameLook(first.look,row.look)))return false;
    }
    for(const [id,t] of Object.entries(s.specimens))if(!s.found[id]||t.n>older&&!forms[id])return false;
    for(const [id,t] of Object.entries(s.lines))if(!s.found[t.form]||t.n>older&&!lines[id])return false;
    if(s.batch)for(const {t} of s.batch.rows){
      const h=s.history[s.total-t.n];
      if(h&&(h.d!==t.d||h.q!==t.q||h.manual||h.legacy||h.inland!==t.inland||
             h.absence!==t.absence||!sameLook(h.look,t.look)))return false;
    }
    return true;
  }
  // Decoding may recover only part of a save. Only a complete, understood
  // record can safely be replaced. A missing key and invalid JSON differ.
  function read(text){
    if(text===null)return {save:fresh()};
    const invalid=(save=fresh())=>({save,issue:'invalid'});
    let raw;
    try{raw=JSON.parse(text);}catch{return invalid();}
    if(!raw||!modes.includes(raw.mode))return invalid();
    if(raw.version===6&&!expand(raw))return invalid();
    if(raw.version!==undefined&&![1,2,3,4,5].includes(raw.version))
      return {save:fresh(),issue:'version'};
    const current=[2,3,4,5].includes(raw.version),record=a=>!!a&&typeof a==='object'&&!Array.isArray(a);
    const save=decode(raw);
    if(current&&(!Number.isSafeInteger(raw.seq)||raw.seq<0))return invalid(save);
    if(raw.sound!==undefined&&typeof raw.sound!=='boolean')return invalid(save);
    for(const mode of modes){
      const input=raw[mode],s=save[mode];
      if(!record(input)||!Array.isArray(input.history)||!record(input.found)||
         input.history.length!==s.history.length||input.total!==s.total||
         ['water','ice','land','hit','first','manual'].some(k=>input[k]!==s[k])||
         Boolean(s.first)!==Boolean(s.hit)||
         Object.keys(input.found).length!==Object.keys(s.found).length||
         Object.values(s.found).reduce((a,b)=>a+b,0)!==s.total)return invalid(save);
      if(!consistent(mode,input,s,current))return invalid(save);
      if(!current){
        // Early ledgers can have empty collection placeholders.
        for(const value of [input.lines,input.specimens]){
          if(value!==undefined&&(!record(value)||Object.keys(value).length))return invalid(save);
        }
        continue;
      }
      if(raw.version===5&&input.batch!=null&&!s.batch)return invalid(save);
      if(s.history.some((t,i)=>t.q!==input.history[i].q))return invalid(save);
      for(const field of ['specimens','lines']){
        if(!record(input[field])||Object.keys(s[field]).length!==Object.keys(input[field]).length||
           Object.entries(s[field]).some(([id,t])=>{
             if(t.order>save.seq||t.count>s.total)return true;
             if(raw.version!==5)return false;
             if(input[field][id].inland!==t.inland)return true;
             // Validate the stored discovery using its water classification.
             const form=field==='specimens'?id:t.form;
             if(!t.inland&&form!=='fish')return false;
             const v=replay(mode,t);
             return v.inland!==t.inland||v.form!==form;
           }))return invalid(save);
      }
      const validVisitor=t=>Portraits.brownCurlsWithSquareGlasses(t.look);
      const entry=s.lines[visitor.id];
      if((entry&&(entry.form!=='human'||!validVisitor(entry)))||
         s.history.some(t=>t.q===visitor.id&&(!entry||!validVisitor(t))))return invalid(save);
      // History stores the original line in q. The streak is an extra
      // discovery stamped only on the exact roll that completed it.
      const stamp=s.lines[absence.id];
      if(raw.version>=4&&input.misses!==s.misses)return invalid(save);
      if(stamp&&(raw.version<4||stamp.form==='human'||replay(mode,stamp).form!==stamp.form))return invalid(save);
      if(s.history.some((t,i)=>t.q===absence.id||t.absence!==input.history[i].absence||
          (t.absence&&(!stamp||t.manual||t.legacy||t.n<stamp.n||replay(mode,t).win))))return invalid(save);
      if(raw.version>=3){
        const p=s.portrait;
        if((input.portrait!=null&&!p)||(p&&(!s.hit||p.n<s.first||p.order>save.seq||!replay(mode,p).win)))return invalid(save);
        const badLook=t=>{
          if(t.look===undefined)return p&&t.n===p.n;
          if(!p||!Portraits.valid(t.look)||t.n<p.n||!replay(mode,t).win)return true;
          return t.n===p.n&&(t.d!==p.d||t.look.some((v,i)=>v!==p.look[i]));
        };
        if(input.history.some(badLook)||Object.keys(s.lines).some(id=>badLook(input.lines[id])))return invalid(save);
      }
    }
    return {save};
  }
  function first(save,field,key){
    const matches=[];
    for(const mode of modes){
      const t=key===undefined?save[mode][field]:save[mode][field][key];
      if(t)matches.push({...t,mode});
    }
    return matches.sort((a,b)=>a.order-b.order)[0];
  }
  return {fresh,empty,decode,read,write,remember,historyLimit,prepare,add,replay,has,first,streak,animals,animalCount,batches,allowed,medal,summarize,keepBatch,batchRows};
})();
