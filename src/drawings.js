'use strict';
const pictograms = {
  gridGlobe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19M5 5.9Q12 9 19 5.9M5 18.1Q12 15 19 18.1"/>',
  info:'<circle cx="12" cy="12" r="9.4"/><path d="M10 11h2v6m-2 0h4M12 7v.3" stroke-width="2.2"/>',
  world:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.5" ry="9"/><path d="M3 12H21"/>',
  dice:'<rect x="3" y="3" width="18" height="18" rx="4" transform="rotate(-12 12 12)"/><path stroke-width="3.2" d="M7.7 9h.01M12 12h.01M16.3 15h.01"/>',
  history:'<path d="M3 11a9 9 0 1 1 2.6 7.4M3 5v6h6M12 7v5l3 2"/>',
  book:'<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14"/>',
  help:'<circle cx="12" cy="12" r="9.3"/><path d="M9.5 9a2.7 2.7 0 1 1 4.3 2.2c-1 .7-1.8 1.1-1.8 2.5M12 17h.01"/>',
  mute:'<path d="M11 4 6 8H3v8h3l5 4zM16 10l5 5m0-5-5 5"/>',
  volume:'<path d="M11 4 6 8H3v8h3l5 4zM15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
  snow:'<path d="M12 2v20M3.34 7l17.32 10M3.34 17l17.32-10M9 4l3 3 3-3M9 20l3-3 3 3M4 11l3.8-1.6L7 5.5M17 18.5l-.8-3.9L20 13M4 13l3.8 1.6L7 18.5M17 5.5l-.8 3.9L20 11"/>',
  waves:'<path d="M2 6q2.5 3 5 0t5 0 5 0 5 0M2 12q2.5 3 5 0t5 0 5 0 5 0M2 18q2.5 3 5 0t5 0 5 0 5 0"/>',
  hill:'<path d="m2 20 8-16 4 8 3-5 6 13zM6.5 11.5 9 13l2-2 2.7 1"/>',
  people:'<circle cx="9" cy="8" r="3.2"/><path d="M2 20v-2c0-5 13-5 13 0v2M15 5a3 3 0 0 1 0 6m2 3c3 .4 5 2 5 6"/>',
  edit:'<path d="m14 5 5 5M4 20l1-5L17 3c2-2 6 2 4 4L9 19zM13 20h8"/>',
  double:'<path d="m4 5 7 7-7 7M13 5l7 7-7 7"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  target:'<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="2.2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',
  minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
  lon:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/>',
  lat:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',
  save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
};
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+pictograms[k]+'</svg>';}
// New regional field marks are drawn in the same 100-unit square as the original stamps.
function regionalArt(k){
  const ink='#173849', white='#fffbea', coral='#fb8641',gold='#ffc45c',ice='#b3dcd9';
  const path=(fill,d,s='')=>'<path fill="'+fill+'" d="'+d+'" '+s+'/>';
  const line=(d,w=3.4,tint=ink)=>path('none',d,'stroke-width="'+w+'" stroke="'+tint+'"');
  const patch=(fill,d)=>path(fill,d,'stroke="none"');
  const dot=(x,y,r,c=ink,b='none',w=2.5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>';
  const eye=(x,y,onDark=false)=>dot(x,y,onDark?5:3.7,onDark?white:ink)+dot(x+.8,y-.65,onDark?2.5:1.05,onDark?ink:white);
  const spots=(arr,c,b)=>arr.map(([x,y,r])=>dot(x,y,r,c,b)).join('');
  const feet=col=>path(col,'M43 76 45 84 54 87 52 91H31L34 86 37 80M66 76 68 83 80 87 77 91H58L60 84 60 77');
  if(k==='puffin'||k==='tufted'){
    const tuft=k==='tufted';
    return feet(coral)+path(tuft?'#25445c':'#385673','M24 69 8 77 26 78C39 88 72 88 75 65L72 45Q90 22 68 13C42 3 32 25 32 39Q22 49 24 69Z')+
      (tuft?'':patch(white,'M65 43Q86 83 52 82Q32 80 36 61L47 48Z'))+
      path(white,'M69 46Q48 54 42 34Q36 20 56 18Q70 14 77 31Z')+
      path(coral,'M70 26Q91 27 95 49Q82 51 64 42Z')+line('M77 30 72 44',4,gold)+
      (tuft?path(gold,'M62 19Q46 10 29 22L14 40 29 35 19 49Q38 41 47 29Z'):line('M49 24 59 29 54 38',2.4))+
      eye(56,30)+path(tuft?'#172f4c':'#62869b','M48 45Q63 56 25 70L17 69Q25 44 48 45Z')+line('M29 60 39 55',2.7,ice);
  }
  if(k==='booby')return path('#776457','M24 69 9 76 37 77 45 54 28 46Z')+
    path(white,'M27 58C24 46 45 47 45 32Q43 11 60 12Q79 11 76 30L66 36C81 53 75 74 56 76Q32 80 27 58Z')+
    path('#946e54','M48 24Q50 5 69 14L77 24Q64 21 57 28L46 39Z')+
    path('#739bab','M69 24 97 36 68 34Z')+eye(61,25)+path('#916e53','M49 45Q61 65 22 68L16 61Q24 44 49 45Z')+
    line('M38 53 25 61M46 55 34 63',2,white)+
    path('#38c5ef','M37 70 45 72 45 81 51 88 40 91 30 88 22 86 33 80ZM61 69 69 69 71 78 89 84 82 89 72 88 59 89 62 80Z');
  if(k==='albatross')return path(ink,'M55 48Q49 27 9 11Q10 30 36 60L10 68 21 76 46 68Z')+
    patch(white,'M54 47 21 22Q26 37 42 51Z')+
    path(white,'M24 58Q34 45 60 41Q75 22 84 34Q89 40 79 46L49 65 17 68Z')+
    path('#ffa996','M81 35Q99 34 98 45L92 48 89 43 80 43Z')+
    path(white,'M59 49Q37 39 4 49Q19 59 36 63L61 86 70 79 51 57')+
    patch(ink,'M4 49 24 46 29 56Z M48 74 68 78 61 87Z')+eye(75,36);
  if(k==='tern'||k==='tropic'){
    const tern=k==='tern';
    return (tern?path(white,'M38 51 7 41 18 57 4 74 45 61Z'):line('M45 53Q20 85 5 90M45 59Q32 83 19 94',7)+line('M45 53Q20 85 5 90M45 59Q32 83 19 94',3.5,white))+
      path(white,'M48 56Q29 30 33 7Q54 23 61 44Z')+patch(tern?'#638baa':ink,'M34 9 41 33 49 29Z')+
      path(white,'M26 57Q38 40 62 39Q77 20 86 37L78 44Q57 69 26 57Z')+
      path(tern?'#fb6240':gold,'M82 34 98 39 81 42Z')+
      (tern?patch(ink,'M62 40Q74 20 86 35Z'):line('M63 42 80 33',5))+
      eye(76,36,!tern)+path(tern?'#bfdadf':white,'M55 47Q37 34 5 28L26 47 48 57')+
      patch(ink,tern?'M5 28 23 34 21 42Z':'M16 31 36 42 28 50Z');
  }
  if(['harp','ringed','spotted','leopard','elephant'].includes(k)){
    const long=k==='leopard', big=k==='elephant', mask=k==='harp';
    const coat={harp:'#f1ecd9',ringed:'#657c91',spotted:'#a3c4cb',leopard:'#597887',elephant:'#ae7961'}[k];
    const body=big?'M11 49Q7 17 35 16C58 14 61 48 76 55L93 43Q100 56 88 65Q96 68 93 77L76 73Q15 95 11 49Z':
       long?'M6 44Q6 29 27 27C56 24 60 63 81 58L94 42Q100 57 90 64L95 76Q90 80 79 72Q39 83 28 57Q3 60 6 44Z':
       'M14 58Q8 18 36 17C65 14 54 59 80 55L92 43Q99 58 89 63Q97 68 91 77L74 71C44 82 18 73 14 58Z';
    let art=path(coat,body);
    if(mask)art+=patch('#324b61','M19 40C14 18 55 17 52 40Q49 56 32 54Q17 54 19 40Z M57 48Q61 63 81 59L74 68Q57 63 55 55Z');
    if(k==='ringed')art+=spots([[47,51,5],[60,62,4],[34,61,4],[74,64,3],[42,25,3]],'none','#e1ede6');
    if(k==='spotted')art+=spots([[26,26,2.6],[39,24,2.6],[48,28,2],[53,47,3.5],[46,55,2.5],[62,62,4],[70,58,2],[76,66,2],[31,59,3],[21,53,2]],'#426478');
    if(long)art+=patch('#f6efd4','M9 45Q23 51 37 42Q47 67 73 70Q49 79 29 55Q15 59 9 50Z')+
      spots([[33,49,2.1],[41,58,2.5],[48,64,2],[33,55,2],[54,67,2.5],[43,65,1.4]],'#456278')+
      line('M9 45Q24 50 34 42',2.8)+eye(26,36,true)+dot(9,41,3.3);
    else if(big)art+=patch('#865942','M11 45Q27 15 52 43Q36 74 14 54Z')+
      path('#d19874','M19 38Q7 40 6 57Q6 69 17 63L27 45')+line('M10 50 16 52M12 56 16 57',2.1)+eye(31,33)+line('M28 51 43 49M28 56 41 60',2.3,white);
    else art+=eye(24,35,mask||k==='ringed')+eye(42,35,mask||k==='ringed')+
      patch(white,'M21 46Q31 34 45 46Q43 57 33 53Q21 57 21 46Z')+
      line('M31 43h4l-2 1zM33 45v3M11 43l12 3M12 51l11-2M43 46l10-3M43 49l12 2',2.3);
    return art+path(coat,long?'M55 63Q66 74 55 81Q48 79 45 68':big?'M48 61Q62 74 54 81L39 69':'M42 63Q57 75 47 81L34 70')+
      line('M16 85H36M66 81H85',2.8,'#68acae');
  }
  if(['orca','narwhal','gray','humpback','beluga','sperm'].includes(k)){
    const shade={orca:'#20364b',narwhal:'#73a6bb',gray:'#8797a0',humpback:'#487797',beluga:'#fffdf0',sperm:'#776f97'}[k];
    const tall=k==='orca', tooth=k==='narwhal', square=k==='sperm', pale=k==='beluga';
    let back=tall?'M38 33Q43 15 58 6L60 35':k==='gray'?'M41 34 46 28 50 35 57 30 61 38 68 35 72 46':(square||k==='humpback'?'M44 33 57 22 64 44':'');
    const body=square?'M6 44Q4 28 20 26H36Q55 26 72 51L84 49V65Q65 86 19 71L9 64Z':pale?'M13 49Q12 23 32 24C57 26 61 61 85 52V66Q39 86 12 64Q0 60 13 49Z':
      tooth?'M25 45Q31 22 54 34L78 51 88 53 86 65Q52 86 25 61Z':'M5 53C8 20 45 21 66 44Q74 53 87 51L86 65Q54 89 15 68Q4 63 5 53Z';
    let art=(back?path(shade,back):'')+path(shade,body)+
      path(shade,'M74 53 78 48Q65 41 69 29Q78 26 84 37Q92 22 98 30Q99 42 88 49L89 61 80 69');
    if(k==='gray')art+=spots([[34,37,4],[43,46,3],[55,44,3],[13,49,2],[31,52,2.3],[67,58,3],[76,60,2]],'#ced9d7');
    if(tall)art+=patch(white,'M28 43Q30 32 47 35Q42 46 28 43Z');
    if(tooth)art+=path('#ffd988','M28 47 3 14 36 43Z')+line('M19 29 17 32M26 35 23 39',2.1)+spots([[48,42,2.7],[56,51,3],[65,51,2],[51,55,1.5]],ink);
    art+=patch(pale?'#a8d4d7':white,tooth?'M27 54Q49 68 78 66Q50 81 28 60Z':'M8 56Q44 68 60 55L55 65 80 64Q31 85 11 63Z')+
      eye(tooth?39:square?34:21,tooth?49:square?48:46,tall||square)+line(tooth?'M28 56l8 2':square?'M9 56h19':'M9 56q8 4 16 0',2.8);
    if(k==='humpback')art+=path('#e6faf5','M43 53Q85 85 69 89Q47 86 36 62')+line('M13 63 30 70M15 60 34 66',1.9,'#4b8aa6')+
      spots([[15,36,2.7],[22,32,2.7],[28,30,2.7]],'#92cdcf',ink);
    else art+=path(shade,tooth?'M56 57Q76 69 62 75L49 65':'M49 55Q65 70 54 74L39 65');
    if(square)art+=line('M15 19Q14 12 5 13M19 19 17 9',4,'#59abc4');
    if(pale)art+=line('M34 20Q38 8 48 12M31 19 26 11',3.8,'#60c4cf');
    return art;
  }
  if(k==='ray')return line('M49 65Q86 81 54 95',3.4)+path('#3c6481','M42 30Q28 6 28 31L32 40 4 26Q4 56 30 71Q50 85 70 71Q96 56 96 26L68 40 72 31Q72 6 58 30Z')+
     patch(ice,'M9 39Q20 67 50 59Q81 67 91 39Q59 107 9 39Z')+eye(36,45,true)+eye(64,45,true)+line('M45 51h10',3,white);
  if(k==='sun')return path('#80aab8','M40 36Q65 5 77 7L73 42 84 48 78 53 84 59 75 64Q85 96 72 94L45 68Z')+
     path('#a1c8cd','M72 35Q42 12 19 35L9 50 12 62Q35 85 68 69L74 55Z')+
     patch('#ffedb5','M14 56Q43 83 71 55L66 68Q38 81 14 61Z')+eye(28,43)+line('M10 51h8M40 45q8 3 1 12')+
     path('#428398','M47 50Q73 39 59 58L46 55Z')+spots([[46,35,3],[55,38,2],[34,57,2]],white);
  if(k==='fly')return path('#6aabbb','M28 50Q49 5 74 15L49 46')+path('#86d9e2','M7 56Q23 29 70 46L89 28 85 51 95 70 71 56Q26 77 7 56Z')+
    eye(23,47)+line('M10 56h8M6 79h17M34 84h14',3)+path('#f6ebb4','M39 51Q62 53 76 83Q41 82 34 56')+line('M46 60 62 75M43 66 48 73',2.4,'#e59c59');
  if(k==='roo')return path('#c48149','M42 64Q64 79 95 78Q83 91 40 79')+
    path('#d89b58','M20 36 12 28 27 22Q16 8 25 5Q39 12 38 22Q49 4 55 11Q55 24 42 29L49 45Q76 64 56 78L57 85 66 89 41 90 35 78Q23 68 31 37Z')+
    eye(31,28)+dot(14,30,3.5)+patch('#ffdda0','M31 43Q25 78 48 76L46 53Z')+
    path('#edb870','M51 58Q40 49 35 66L45 82M35 49 22 59 15 57 29 43')+line('M32 81 16 86h25');
  if(k==='capy')return path('#bb835a','M19 60Q11 35 27 26Q43 17 67 37Q92 36 94 66L90 78H22Z')+
    dot(54,26,8,'#ad714b',ink,3.4)+path('#d69c68','M16 39Q29 20 42 31L56 56 38 69 12 63Q2 56 16 39Z')+
    patch('#875848','M15 41Q33 46 27 66L10 61Q5 52 15 41Z')+line('M32 41h8M14 48l-2 1M25 56h-8M3 73h45m8 0h40M16 82h26m9 0h26',3.6)+
    path('#ff9638','M31 21Q28 9 42 10Q51 11 46 22Z')+line('M39 10 44 5',4,'#3f8b5e');
  if(k==='fennec')return path('#ffd584','M17 55Q0 43 6 6Q29 8 42 40H58Q71 8 94 6Q100 43 83 55L86 68Q65 88 50 90Q35 88 14 68Z')+
    patch('#e68e63','M16 17Q27 24 32 41L20 45Z M84 17Q73 24 68 41L80 45Z')+
    patch(white,'M17 64Q34 58 50 76Q66 58 83 64Q67 84 50 87Q33 84 17 64Z')+eye(33,55)+eye(67,55)+path(ink,'M45 71H55L50 76Z');
  return '';
}
function creature(k,look){
  const drawings={
    whale:'<path fill="#5687ac" d="M13 52Q10 20 40 23Q62 23 64 59Q82 59 82 43Q67 35 70 27Q82 27 85 35Q91 22 99 26Q100 39 88 44Q90 80 53 80Q15 79 13 52Z"/><path fill="#fff1cb" d="M14 55Q42 72 75 64Q56 90 24 72Z"/><path d="M30 40v3M42 17q7-11 14-8m-20 9q-5-8-10-5"/>',
    turtle:'<g fill="#aad287"><path d="M30 44Q2 27 8 54Q11 65 30 60M22 37L16 21Q38 17 44 36M30 65Q0 94 46 77M60 68Q65 92 83 85L76 65M69 45C80 25 102 38 92 55L71 62"/><ellipse cx="50" cy="51" rx="30" ry="23" fill="#479477"/><path d="M44 43 56 40 65 51 55 63 41 61 35 50ZM44 43l-5-12M63 50h16M35 50H20M55 63l3 9M85 45v2"/></g>',
    gull:'<path fill="#ffffed" d="M10 67Q23 77 53 71L77 45Q97 39 90 30Q75 16 59 41L28 12Q30 38 46 49Z"/><path fill="#f89c52" d="M89 33l11 6-12 2z"/><path d="M80 31v1M57 54Q27 41 6 34Q21 58 42 65" fill="#a8ced0"/>',
    seal:'<path fill="#85a7b5" d="M19 61Q19 20 43 16Q69 14 68 48Q72 65 93 53Q98 60 86 66Q94 73 89 77L68 71Q36 85 19 61Z"/><ellipse cx="39" cy="46" rx="14" ry="10" fill="#ffeac9"/><path d="M29 32v2M49 30v2M37 42h4M15 43l10 2M14 51l11-1M53 44l11-3M53 48l12 2M48 61q19 9 6 16"/>',
    penguin:'<path d="M22 55Q3 76 16 76L32 68M75 52Q98 61 87 70L69 67" fill="#243f52"/><path d="M31 80Q13 91 45 89L52 82Q86 94 70 79" fill="#ed8641"/><path d="M23 58Q22 12 50 12Q78 12 78 58C78 94 22 94 23 58Z" fill="#254455"/><path d="M33 50Q27 23 50 33Q71 22 67 49Q88 81 50 84Q13 82 33 50" fill="#fffbf0" stroke="none"/><path d="M40 40v1M60 40v1"/><path fill="#ea893c" d="M43 46h14l-7 6z"/>',
    fish:'<path d="M65 45 92 27V71L67 56C37 95 0 53 10 48Q31 12 65 45Z" fill="#f8a365"/><path d="M33 32Q47 53 30 67" fill="#ffdda4"/><circle cx="24" cy="45" r="3"/><path d="M45 52l12 3-10 6M11 34l1 1M19 19l2 2"/>',
    camel:'<path d="M16 65Q15 14 37 42Q44 14 57 44L66 19Q78 8 93 26L90 36 77 35 67 66V85H57L55 66H30L26 86H17Z" fill="#e8a858"/><path d="M74 24h1M71 17l-4-7M16 53l-9 12"/><path fill="#e67938" d="M31 45h26v15H31Z"/>',
    frog:'<path fill="#83bf73" d="M16 72Q12 55 18 48Q10 14 32 20Q49 18 48 32L55 31Q68 7 84 22Q93 33 82 50Q96 85 53 83Q24 83 16 72Z"/><path d="M26 56Q46 74 77 55" fill="#ffbe97"/><circle cx="31" cy="36" r="8" fill="white"/><circle cx="70" cy="36" r="8" fill="white"/><path d="M33 37v1M68 37v1"/>',
    human:'<path d="M15 89Q18 56 48 60Q81 57 85 89" fill="#eb8046"/><path d="M24 35Q25 8 55 17Q87 18 74 53Q66 80 35 64Q23 62 24 35Z" fill="#ffc58b"/><path d="M21 43Q7 15 33 13Q45 3 60 11Q85 6 80 38L63 25Q42 45 21 43Z" fill="#284a59"/><path d="M40 45v3M62 45v3M45 54q7 8 13 0"/><path d="M37 81h26" stroke="white"/>'
  };
  const ears=k==='bear'?'<circle cx="24" cy="28" r="13" fill="#fff9ea"/><circle cx="76" cy="28" r="13" fill="#fff9ea"/>':k==='deer'?'<path d="M38 38Q6 25 16 6M12 18L5 9M33 32 28 11M62 38Q94 25 84 6M87 18l8-9M67 32l5-21" stroke-width="5"/>':k==='goat'?'<path d="M22 46Q2 12 32 8Q26 27 46 41M78 46Q97 12 68 8Q74 27 54 41" fill="#bc824d"/>':'<path fill="#ec8240" d="M17 48 13 10Q35 19 43 34M83 48 87 10Q65 19 57 34"/>';
  const face=ears+'<path fill="'+(k==='bear'||k==='goat'?'#f9f0de':k==='deer'?'#bd8959':'#f59046')+'" d="M12 56Q12 31 50 28T88 56Q85 76 50 87Q15 77 12 56Z"/><path fill="#fff7dd" stroke="none" d="M18 61Q25 58 50 68Q75 58 82 61Q69 80 50 84Q29 80 18 61Z"/><path d="M33 49v4M67 49v4M45 65h10l-5 5z" fill="#153646"/>';
  return '<svg class="animal" viewBox="0 0 104 104" aria-hidden="true"><g transform="translate(2 2)" stroke="#173849" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none">'+((k==='human'&&Portraits.art(look))||drawings[k]||regionalArt(k)||face)+'</g></svg>';
}
