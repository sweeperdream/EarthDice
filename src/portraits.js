// Original 100-unit stamps. A look stores only palette indices, never CSS or markup.
// Keep these tables in save order. Historical portraits never depend on a new roll.
'use strict';
const Portraits=(()=>{
  const skins=[
    ['浅瓷色','#ffdec2','#efa27f'],['浅杏色','#ffcc97','#e6915d'],
    ['小麦色','#edaf71','#c27248'],['蜜棕色','#cd8854','#9e5039'],
    ['栗棕色','#a96141','#753b30'],['深棕色','#76412f','#4f2924']
  ];
  const natural=[
    ['乌黑','#2b303b'],['黑棕','#402e2c'],['深栗棕','#603a2d'],['巧克力棕','#764b35'],
    ['榛棕','#97613d'],['浅棕','#b58155'],['亚麻棕','#aa9175'],['赤褐','#923e26'],
    ['铜红','#cc5934'],['深金','#c79245'],['蜂蜜金','#f4ba59'],['浅金','#f9df97'],
    ['银灰','#a4acb5'],['霜白','#fff8e6']
  ];
  const dyes=[
    ['浅紫','#b191f5'],['薄荷绿','#52d5b0'],['樱花粉','#ff8dac'],['海洋蓝','#469ee9'],
    ['彩虹','url(#rainbowHair)']
  ];
  const hair=[...natural,...dyes];
  // Three ink strengths per colour keep the same two pen strokes legible at stamp size.
  const irises=[
    ['深褐','#422723','#381c18','#200e0d'],['栗棕','#733b27','#51271c','#2c100c'],
    ['浅棕','#925126','#633418','#381b0d'],['琥珀','#ad610c','#7c4007','#4c2506'],
    ['榛绿','#71681f','#4b440e','#322705'],['橄榄绿','#407234','#27501e','#0f291a'],
    ['灰绿','#277468','#135046','#082b26'],['蓝灰','#466786','#254666','#132039'],
    ['海蓝','#1d66a0','#07467d','#071f4d'],['银灰','#666773','#3d414c','#252331']
  ];
  const styles=['短发','寸头','中分','齐刘海','长直发','卷发','爆炸头','马尾','丸子头','双辫','光头'];
  const frames=['','圆框眼镜','方框眼镜','墨镜'];
  // [skin, hairstyle, hair colour, iris, accessory]. Bald portraits have no hair colour.
  const index=(n,a)=>Number.isInteger(n)&&n>=0&&n<a.length;
  function valid(a){
    if(!Array.isArray(a)||a.length!==5)return false;
    const [s,h,c,e,g]=a;
    return index(s,skins)&&index(h,styles)&&(h===10?c===-1:index(c,hair))&&index(e,irises)&&index(g,frames);
  }
  const dyed=a=>valid(a)&&a[2]>=natural.length;
  // Stable palette indices 1–6 are the six brown shades, from 黑棕 to 亚麻棕.
  function brownCurlsWithSquareGlasses(look){
    if(!valid(look))return false;
    const [,style,colour,,glasses]=look;
    return style===5&&colour>=1&&colour<=6&&glasses===2;
  }
  // Called only after the original six-shade test succeeds. Every choice
  // produces a portrait, never a second chance to lose the encounter.
  function visitorColours(look,random=Math.random){
    const pick=choices=>choices[Math.floor(random()*choices.length)];
    const skin=pick([0,1,2]);   // 浅瓷色、浅杏色、小麦色
    const hair=pick([2,3,4]);   // 深栗棕、巧克力棕、榛棕
    const iris=pick([0,1,2]);   // 深褐、栗棕、浅棕
    return [skin,look[1],hair,iris,look[4]];
  }
  function roll(random=Math.random){
    const pick=n=>Math.floor(random()*n);
    // One rarity draw per encounter. 0.2% rainbow, 4 × 1.2% solid dyes, 3% bald.
    const p=pick(1000),g=pick(100);
    const style=p>=970?10:pick(10);
    const colour=style===10?-1:p<2?natural.length+4:p<50?natural.length+pick(4):pick(natural.length);
    return [pick(skins.length),style,colour,pick(irises.length),g<8?1:g<15?2:g<18?3:0];
  }
  function describe(a){
    if(!valid(a))return '经典造型';
    const [s,h,c,e,g]=a;
    return [(c<0?'':hair[c][0])+styles[h],irises[e][0]+'色眼睛',skins[s][0]+'皮肤',frames[g]].filter(Boolean).join(' · ');
  }
  const ink='#173849',cream='#fffbee',shadow='#321d24';
  const path=(d,fill='none',stroke=ink,width=3.25)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
  const patch=(d,colour,alpha=1)=>'<path d="'+d+'" fill="'+colour+'" stroke="none" opacity="'+alpha+'"/>';
  const line=(d,colour=ink,w=2.7)=>path(d,'none',colour,w);
  const glow=(d,w=3)=>'<g opacity=".33">'+line(d,cream,w)+'</g>';
  const shade=(d,w=2.6)=>'<g opacity=".27">'+line(d,shadow,w)+'</g>';
  const dot=(x,y,r,c,stroke='none',w=1.6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const mirror=svg=>svg+'<g transform="translate(100 0) scale(-1 1)">'+svg+'</g>';
  function glasses(g){
    if(!g)return '';
    const rim=g===3?'#142c3d':'#243443';
    const lens=g===1?dot(38,50,9.4,'none',rim,2.45):
      path('M27 46Q27 42 31 42H43Q48 42 48 46L47 53Q46 58 42 58H33Q28 58 28 53Z',g===3?rim:'none',rim,2.65);
    return line('M22 46L28 48M78 46L72 48M47 49Q50 47 53 49',rim,2.7)+
      mirror(lens+(g===3?line('M30 51L35 46M34 55L42 47','#648796',2.6):''));
  }
  function hairLayers(h,c){
    const fill=d=>path(d,c);
    const part=fill('M21 48Q10 26 26 15Q39 5 50 12Q68 4 78 21Q86 31 79 48Q60 42 50 23Q44 39 21 48Z')+
      line('M50 13Q48 18 50 23',ink,2.5)+glow('M26 27Q31 18 41 17M59 17Q67 18 71 25');
    let back='',front='';
    switch(h){
      case 0: // Windswept crop.
        front=fill('M22 47Q14 37 18 28L12 29Q15 17 31 15L26 10Q39 5 51 10Q72 3 78 23Q87 28 79 47Q68 42 65 28Q53 39 38 39L43 33Q31 42 22 41Z')+
          glow('M27 25Q36 17 48 18M55 16L60 16')+shade('M67 19Q72 22 72 26');
        break;
      case 1:
        front=fill('M21 44Q15 16 38 12Q50 9 62 12Q85 16 79 44L73 39L71 31Q50 26 29 31L27 39Z')+
          glow('M30 23L33 20M39 20L41 18M48 19L49 17',2.5)+shade('M59 21L61 20M67 24L69 23',2.3);
        break;
      case 2: front=part;break;
      case 3: // Bob with blunt fringe.
        back=fill('M18 40Q17 23 32 17H69Q80 22 82 41L86 68Q80 74 61 72H36Q22 74 14 68Z');
        front=fill('M18 55L16 38Q16 7 50 7Q84 7 84 38L82 55L76 61L73 34H53L50 27L49 34H35L34 28L32 34H27L24 61Z')+
          glow('M26 26Q31 17 39 16M46 15H50')+shade('M60 21L62 30M70 23L72 29');
        break;
      case 4:
        back=fill('M16 38Q16 15 41 12H60Q83 14 84 38L89 85Q85 91 70 90L58 79H42L30 90Q14 91 11 85Z')+
          mirror(glow('M20 58L18 77',2.4)+shade('M26 61L24 78'));
        front=fill('M16 48L16 36Q16 6 50 7Q85 6 84 37L84 49Q69 43 62 24Q44 41 16 48Z')+
          glow('M25 31Q31 18 45 16M51 15L55 15')+shade('M66 19Q73 24 75 32');
        break;
      case 5: // Short curls.
        front=fill('M22 49C11 49 8 37 15 31C7 22 18 12 26 15Q30 3 43 10C50 1 64 5 65 12Q81 9 80 22C91 24 92 38 83 40Q84 49 76 49L73 35Q64 37 61 30Q52 42 42 32Q31 40 27 34Z')+
          shade('M24 25Q31 28 33 21M48 23Q56 26 58 19M70 22Q69 27 74 28')+
          glow('M20 22Q21 20 24 21M34 16Q36 14 39 16M48 13Q52 10 55 13');
        break;
      case 6:{ // Large round curls.
        back=fill('M19 65C3 65 2 53 8 47C-1 41 3 28 12 27Q8 15 22 15Q25 4 36 9Q48 -3 60 8Q75 3 79 16Q94 14 91 31C100 36 99 47 92 50C99 62 85 71 77 66L70 72H30Z')+
          glow('M14 36Q15 32 20 32M22 22Q25 19 28 21M35 15L38 14');
        const fringe='M17 49Q12 39 23 35Q27 26 37 33Q43 23 52 31Q61 23 66 33Q77 28 78 38Q88 40 84 49';
        front=patch(fringe+'L84 29Q72 9 50 10Q28 10 15 32Z',c)+line(fringe,ink,3.25)+
          shade('M33 24Q36 19 40 23M53 17Q56 13 61 17M71 23Q73 20 76 23');
        break;
      }
      case 7: // High side ponytail and elastic.
        back=fill('M65 22Q89 2 93 29Q92 47 98 55Q85 63 77 51Z')+
          glow('M84 23Q89 27 88 37')+dot(75,24,7,'#e76049',ink,2.5);
        front=fill('M21 48Q9 11 46 9Q85 5 79 47Q68 41 56 25Q39 37 25 38Z')+
          glow('M27 26Q31 19 41 17')+shade('M62 18Q69 21 72 28M35 27L47 20');
        break;
      case 8:
        back=path('M34 24C23 16 31 2 46 4C60 -1 76 13 64 24Z',c)+glow('M38 12Q42 9 46 10')+
          path('M33 18Q50 12 67 18L62 27H38Z','#4eb5b1');
        front=fill('M21 48Q12 19 44 20Q77 14 79 47Q62 41 55 30Q40 42 26 40Z')+
          glow('M28 31Q32 26 41 26')+shade('M61 25L71 33');
        break;
      case 9:{
        const braid=fill('M22 55Q8 55 13 66Q5 70 11 77Q4 84 11 87L7 95L21 92L18 86Q27 80 21 75Q30 70 25 65L31 58Z')+
          line('M13 66L20 69M11 77L16 75',ink,2.2)+line('M11 86L18 86','#e85740',4);
        back=mirror(braid);front=part;break;
      }
    }
    return [back,front];
  }
  function art(a){
    if(!valid(a))return '';
    const [s,h,c,e,g]=a,[,skin,accent]=skins[s];
    const [back,front]=hairLayers(h,h===10?null:hair[c][1]);
    const shirt=path('M18 93Q20 69 42 69H58Q80 69 82 93Z','#ee7940')+
      path('M38 70Q50 88 62 70L58 63H42Z',skin)+line('M38 86H62',cream,4.5);
    const ears=mirror(dot(21,51,7.5,skin,ink,3.1)+dot(21,52,3,accent));
    const head=path('M21 43C21 24 34 13 50 13S79 24 79 43L78 51Q76 73 50 74Q24 73 22 51Z',skin)+
      patch('M26 55Q35 70 52 69Q70 68 76 54Q72 71 50 72Q30 71 26 55',accent,.59);
    const pen=irises[e][s<3?1:s===3?2:3];
    const expression=line('M38 48.5v3M62 48.5v3',pen,5.6)+glasses(g)+
      line('M44 60Q50 68 56 60',s>=4?'#301b1e':ink,3.2);
    return back+shirt+ears+head+front+expression;
  }
  return {roll,valid,dyed,describe,art,brownCurlsWithSquareGlasses,visitorColours};
})();
