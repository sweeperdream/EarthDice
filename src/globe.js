'use strict';
// Relief and ocean shading are drawn procedurally. They never participate in scoring.
function globeTexture(){
  const D=DiceEarth, w=2880,h=1440, N=w*h;
  const mask=D.land.raster(w,h), zones=D.geo.grid.raster(w,h);
  const data=new Uint32Array(N), heights=new Float32Array(N), coast=new Uint8Array(N);
  const kinds=GEO_DATA.geo[1].map(r=>r[1]);
  let rand=453546;
  function noise(){rand=(Math.imul(rand,1664525)+1013904223)>>>0;return rand/4294967296;}
  function fbm(){
    const map=new Float32Array(N);
    for(const [step,gain] of [[96,.38],[48,.26],[24,.18],[12,.12],[6,.09],[3,.07],[1,.042]]){
      const cols=Math.ceil(w/step),rows=Math.ceil(h/step)+1;
      const v=Float32Array.from({length:cols*rows},()=>noise()-.5);
      for(let y=0,i=0;y<h;y++){
        const o=Math.floor(y/step)*cols,sy=y%step/step,b=sy*sy*(3-2*sy);
        for(let p=0;p<cols;p++){
          const k=o+p,j=o+(p+1)%cols;
          const l=v[k]*(1-b)+v[k+cols]*b,r=v[j]*(1-b)+v[j+cols]*b;
          for(let a=0;a<step&&p*step+a<w;a++,i++){
            const u=a/step;map[i]+=gain*(l+(r-l)*u*u*(3-2*u));
          }
        }
      }
    }
    return map;
  }
  const clouds=fbm(), terrain=fbm();
  // Feather the small cartographic areas. Region polygons are labels, not exact land cover.
  const dryness=new Float32Array(N), tmp=new Float32Array(N);
  for(let i=0;i<N;i++){
    const m=kinds[zones[i]];
    dryness[i]=m==='Desert'||m==='Depression'?1:0;
  }
  function soften(src,dst,columns,rows,dx,dy){
    const radius=17;
    for(let j=0;j<rows;j++){
      const base=j*dy;let sum=0;
      for(let x=0;x<=radius;x++)sum+=src[base+x*dx];
      for(let i=0;i<columns;i++){
        dst[base+i*dx]=sum/(2*radius+1);
        const lo=i-radius,hi=i+radius+1;
        if(lo>=0)sum-=src[base+lo*dx];
        if(hi<columns)sum+=src[base+hi*dx];
      }
    }
  }
  for(let i=0;i<2;i++){soften(dryness,tmp,w,h,1,w);soften(tmp,dryness,h,w,w,1);}
  for(let i=0;i<N;i++){
    coast[i]=mask[i]===1||mask[i]===3?0:80;
    const m=kinds[zones[i]];
    const amp=m==='Range/mtn'||m==='Plateau'||m==='Foothills'?2.1:1;
    heights[i]=amp*Math.abs(terrain[i]*.8+clouds[i]*.27);
  }
  // Two-pass approximate distance to the nearest shoreline for painted shelves.
  for(let i=w+1;i<N;i++)if(coast[i])
    coast[i]=Math.min(coast[i],coast[i-1]+2,coast[i-w]+2,coast[i-w-1]+3,coast[i-w+1]+3);
  for(let i=N-w-2;i>=0;i--)if(coast[i])
    coast[i]=Math.min(coast[i],coast[i+1]+2,coast[i+w]+2,coast[i+w+1]+3,coast[i+w-1]+3);
  const cap=x=>x<0?0:x>1?1:x;
  const byte=x=>x<0?0:x>255?255:x|0;
  // Paint once per texture cell. Where a cell spans multiple surfaces,
  // store a small palette and select by the exact underlying grid at draw time.
  const black=0xff000000, bits=D.land.surfaceBits(w,h);
  let mixed=0, next=0;
  for(let i=0;i<N;i++)if(bits[i]&(bits[i]-1))mixed++;
  const palettes=new Uint32Array(mixed*4);
  for(let y=0,i=0;y<h;y++){
    const lat=(h/2-y-.5)/8,ab=Math.abs(lat),ice=cap((ab-70)/15);
    for(let x=0;x<w;x++,i++){
      const t=terrain[i],c=clouds[i],ridge=heights[i],d=coast[i],lon=(x+.5)/8-180;
      const speckle=(noise()+noise()-1)*14;
      const variants=bits[i], multi=variants&(variants-1);
      if(multi){data[i]=next;next+=4;}
      for(let rest=variants;rest;rest&=rest-1){
        const s=31-Math.clz32(rest&-rest);
        let R,G,B;
        if(s===0||s===2){
          const shelf=d<=2?1:d<8?.70:d<18?.44:d<34?.22:d<57?.10:0;
          const q=cap(.42+c*1.55+t*.9+(.4-ab/100)*.4);
          R=24+q*11+shelf*59+ice*87;
          G=76+q*46+shelf*78+ice*80;
          B=125+q*32+shelf*38+ice*48;
          if(s===2){R=46;G=147;B=169;}
          if(d<=2){R+=53;G+=21;B+=10;}
        }else if(s===3){
          R=219+c*92;G=235+c*38;B=224+c*30;
        }else{
          const dry=cap(.12+dryness[i]*.77+t*1.38+c*.74+Math.exp(-(((ab-26)/10)**2))*.25+
              .46*Math.exp(-(((lon-86)/39)**2+((lat-42)/8)**2))+
              .36*Math.exp(-(((lon-134)/17)**2+((lat+26)/8)**2)));

          const snow=cap((ab-61)/16+ridge*1.38+c*.54);
          const slope=((heights[i-1]||0)+(heights[i-w]||0)-2*ridge)*160;
          const lift=slope+ridge*90+(Math.floor((c+.5)*7)/7-.5)*45;
          R=60+dry*152+lift; G=143+dry*42+lift*.7;B=101+dry*16+lift*.54;
          R+=(235-R)*snow;G+=(235-G)*snow;B+=(215-B)*snow;
          if(coast[i+1]||coast[i+w]){R+=24;G+=17;B+=2;}
        }
        // Thin broken cloud swirls made from periodic value noise.
        const corr=Math.round(7*Math.sin((x/28+t*5)+y/26)+c*53);
        const v=clouds[Math.min(h-1,Math.max(0,y+corr))*w+x];
        const cloud=cap((v*.7+c*.4+t*.32-.146)*6)*.60;
        R+=(244-R)*cloud;G+=(246-G)*cloud;B+=(236-B)*cloud;
        const grid=((x%120<2||y%120<2)?(y===720?.19:.115):0);
        R+=(221-R)*grid;G+=(252-G)*grid;B+=(242-B)*grid;
        const rgba=black|byte(R+speckle)|(byte(G+speckle)<<8)|(byte(B+speckle)<<16);
        if(multi)palettes[data[i]+s]=rgba;
        else data[i]=rgba;
      }
    }
  }
  return {data,w,h,palettes,dx:D.land.w/w,dy:D.land.h/h};
}
function createGlobe(canvas,marker,stars){
  const {wrap,clamp}=DiceEarth,tex=globeTexture(), ctx=canvas.getContext('2d');
  const unit=Math.PI/180;
  let lat=22,lon=112,zoom=1,point=null,turn=0,active=false,frame=0,cache=null;
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

  function sky(){
    const w=stars.width=innerWidth,h=stars.height=innerHeight,g=stars.getContext('2d');
    let seed=149;
    function r(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    for(let j=0;j<w*h/2650;j++){
      const x=r()*w,y=r()*h,s=r();
      g.fillStyle='rgba(204,233,232,'+(.17+s*.52)+')';g.beginPath();g.arc(x,y,s**5*1.06+.29,0,7);g.fill();
      if(s>.963){
        g.fillStyle='rgba(255,235,194,.72)';
        g.beginPath();g.moveTo(x,y-4);g.lineTo(x+.75,y-.6);g.lineTo(x+3.5,y);g.lineTo(x+.75,y+.6);
        g.lineTo(x,y+4);g.lineTo(x-.75,y+.6);g.lineTo(x-3.5,y);g.lineTo(x-.75,y-.6);g.fill();
      }
    }
  }
  function geometry(size){
    const a=new Float32Array(size*size*4);let k=0;
    for(let j=0;j<size;j++)for(let i=0;i<size;i++,k+=4){
      const u=(2*(i+.5)/size-1)/zoom,v=(1-2*(j+.5)/size)/zoom,z=1-u*u-v*v;
      if(z<=0){a[k+2]=-1;continue;}
      const h=Math.sqrt(z);a[k]=u;a[k+1]=v;a[k+2]=h;
      a[k+3]=Math.min(1.18,.53+.73*Math.max(0,h*.72-u*.56+v*.42)+.15*h);
    }
    const buf=ctx.createImageData(size,size);
    return {size,a,buf,px:new Uint32Array(buf.data.buffer),zoom};
  }
  function draw(moving=false){
    const size=moving?Math.min(410,canvas.clientWidth||360):Math.min(1120,Math.ceil((canvas.clientWidth||480)*Math.max(1.45,devicePixelRatio)));
    if(!cache||cache.size!==size||cache.zoom!==zoom){
      canvas.width=size;canvas.height=size;cache=geometry(size);
    }
    const {a,px,buf}=cache,kx=Math.sin(lat*unit),ky=Math.cos(lat*unit);
    const lon0=(lon+180)/360*tex.w,scale=tex.w/(2*Math.PI);
    const w=tex.w,h=tex.h,byte=x=>x>255?255:x|0;
    for(let i=0,t=0;i<px.length;i++,t+=4){
      const z=a[t+2];if(z<0)continue;
      const u=a[t],v=a[t+1],L=a[t+3];
      let x=lon0+Math.atan2(u,z*ky-v*kx)*scale;
      if(x<0)x+=w;if(x>=w)x-=w;
      const y=h/2-Math.asin(clamp(v*ky+z*kx,-1,1))*scale;
      const paint=tex.data[Math.min(h-1,y|0)*w+(x|0)];
      // Opaque colours start at 0xff000000. Lower values are palette offsets.
      const col=paint>=0xff000000?paint:tex.palettes[paint+DiceEarth.land.sample(x*tex.dx,y*tex.dy)];
      const edge=(1-z)*(1-z)*(1-z),atmos=edge*(.76+.24*L);
      px[i]=0xff000000|byte((col&255)*L+atmos*82)|(byte((col>>>8&255)*L+atmos*164+.5)<<8)|(byte((col>>>16&255)*(.28+L*.77)+atmos*183+2)<<16);
    }
    ctx.putImageData(buf,0,0);
    if(point){
      const phi=point.lat*unit,ag=(point.lon-lon)*unit,cs=Math.cos(phi);
      const x=cs*Math.sin(ag),y=ky*Math.sin(phi)-kx*cs*Math.cos(ag),zz=kx*Math.sin(phi)+ky*cs*Math.cos(ag);
      marker.hidden=zz<0||(x*x+y*y)*zoom*zoom>.999;
      marker.style.left=(50+x*50*zoom)+'%';marker.style.top=(50-y*50*zoom)+'%';
    }else marker.hidden=true;
    document.querySelector('#minus').disabled=zoom<=1;
    document.querySelector('#plus').disabled=zoom>=3;
  }
  function fly(target,finish=()=>{},instant=false) {
    cancelAnimationFrame(frame);cancelAnimationFrame(turn);active=true;point=null;marker.hidden=true;
    const start=performance.now(),x0=lon,y0=lat,dx=wrap((target?.lon??112)-x0),dy=(target?.lat??22)-y0;
    const duration=reduced()||instant?0:880;
    function step(t){
      const p=duration?clamp((t-start)/duration,0,1):1,v=p*p*(3-2*p);
      lon=wrap(x0+v*dx);lat=y0+v*dy;
      if(p<1){draw(true);turn=requestAnimationFrame(step);return;}
      active=false;point=target;
      if(target)marker.classList.toggle('winpin',target.win);
      draw();finish();
    }
    step(start);
  }
  let drag=null;
  function refresh(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>draw(!!drag));}
  canvas.addEventListener('pointerdown',e=>{
    if(active||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,a:lon,b:lat}; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||active||!canvas.hasPointerCapture(e.pointerId))return;
    const speed=150/(canvas.clientWidth*zoom);
    lon=wrap(drag.a-(e.clientX-drag.x)*speed);lat=clamp(drag.b+(e.clientY-drag.y)*speed,-90,90);refresh();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;if(!active)refresh();});
  canvas.addEventListener('keydown',e=>{
    if(active||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();lon=wrap(lon+(e.key==='ArrowLeft'?-12:e.key==='ArrowRight'?12:0));lat=clamp(lat+(e.key==='ArrowUp'?8:e.key==='ArrowDown'?-8:0),-90,90);refresh();
  });
  function adjust(n){if(!active){zoom=clamp(zoom+n,1,3);refresh();}}
  canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&e.deltaY){e.preventDefault();adjust(e.deltaY<0?.25:-.25);}},{passive:false});
  document.querySelector('#plus').onclick=()=>adjust(.5);
  document.querySelector('#minus').onclick=()=>adjust(-.5);
  document.querySelector('#center').onclick=()=>{if(!active){zoom=1;fly(point);}};
  window.addEventListener('resize',()=>{sky();if(!active)refresh();});
  sky();draw();
  return {fly,reset(){zoom=1;},get active(){return active;}};
}
