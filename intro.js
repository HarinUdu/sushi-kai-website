/* User-supplied canvas animation, adapted to the existing Sushi Kai homepage. */
(() => {
  const h = document.getElementById('cover');
  const c = document.getElementById('entrance-canvas');
  if (!h || !c) return;
  const x = c.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const T = new Image(), W = new Image();
  const lines = [0,1,2].map(i => document.getElementById('entrance-l'+i));
  const cl = v => Math.max(0, Math.min(1, v));
  const ease = v => (v=cl(v), v*v*(3-2*v));
  const mix = (a,b,k) => a+(b-a)*k;
  let P=[], H=0, V=0, s=0, sm=0, t0, raf=0, loaded=false;
  function visibility() {
    const rect=h.getBoundingClientRect();
    const visible=rect.bottom>Math.min(window.innerHeight, V||window.innerHeight)*.7 && rect.top<window.innerHeight;
    document.body.classList.toggle('entrance-visible',visible);
    return rect.bottom>0 && rect.top<window.innerHeight;
  }
  function size() {
    const d=Math.min(devicePixelRatio||1,2);
    H=c.clientWidth; V=c.clientHeight;
    c.width=Math.round(H*d); c.height=Math.round(V*d);
    x.setTransform(d,0,0,d,0,0);
    s=Math.min(H*.85,V*.7,720)/900;
  }
  function sample() {
    const o=document.createElement('canvas');
    o.width=900; o.height=690;
    const g=o.getContext('2d',{willReadFrequently:true});
    g.drawImage(T,0,0);
    const D=g.getImageData(0,0,900,690).data;
    const step=innerWidth<700?7:5,cx=345,cy=315;
    P=[];
    for(let y=0;y<690;y+=step)for(let X=0;X<900;X+=step){
      const i=(y*900+X)*4;if(D[i+3]<90)continue;
      const a=Math.atan2(y-cy,X-cx)*180/Math.PI;
      const u=((a-15+720)%360)/360,v=Math.hypot(X-cx,y-cy)-200;
      P.push({X:X-450,Y:y-345,u,v,r:Math.random(),col:`rgb(${D[i]&240},${D[i+1]&240},${D[i+2]&240})`,z:step*1.25});
    }
    P.sort((a,b)=>a.col<b.col?-1:a.col>b.col?1:0);
  }
  // Supplied swimming spine: u=0 tail, u=1 head.
  function spine(u,p,t){
    const q=(p-.12)/.6,head=mix(-.15,1.15,q),pos=head-(1-u)*.75;
    return[H/2+Math.sin(pos*9+t*.6)*H*.3,pos*V+Math.sin(pos*17-t*2)*V*.025];
  }
  function frame(now){
    raf=0;
    if(!loaded || !visibility() || document.hidden)return;
    const still=motion.matches;
    t0=t0||now;
    const t=(now-t0)/1000;
    const distance=Math.max(1,h.offsetHeight-V);
    const target=still?0:cl(-h.getBoundingClientRect().top/distance);
    sm+=(target-sm)*.09;
    if(Math.abs(target-sm)<.0005)sm=target;
    const p=sm;
    x.clearRect(0,0,H,V);
    const intro=still?1:ease(t/2.2),out=ease((p-.04)/.18),back=ease((p-.72)/.2),m=out*(1-back);
    const solid=still?1:cl(ease((t-1.8)/.8)*(1-cl((p-.02)/.06))+cl((p-.93)/.05));
    const ox=H/2,oy=V*.46,sc=s*(1+.08*back);
    if(solid<1){
      x.globalAlpha=1-solid;let last;
      for(const q of P){
        let px=ox+q.X*sc,py=oy+q.Y*sc;
        if(intro<1){
          const k=ease(t/2.2*1.7-q.u*.7),ang=(1-k)*4,dx=px-ox,dy=py-oy,f=1+(1-k)*1.6;
          if(k<=0)continue;
          px=ox+(dx*Math.cos(ang)-dy*Math.sin(ang))*f;
          py=oy+(dx*Math.sin(ang)+dy*Math.cos(ang))*f;
        }
        if(m>0){
          const A=spine(q.u,p,t),B=spine(q.u+.01,p,t),nx=-(B[1]-A[1]),ny=B[0]-A[0],n=Math.hypot(nx,ny)||1;
          const w=q.v*s*(.35+.9*Math.sin(Math.PI*cl(q.u*.9+.05))+(q.u>.88?.5:0));
          const k=cl(m*1.5-q.r*.5);
          px=mix(px,A[0]+nx/n*w,ease(k));
          py=mix(py,A[1]+ny/n*w,ease(k));
        }
        if(q.col!==last)x.fillStyle=last=q.col;
        const z=q.z*sc;x.fillRect(px,py,z,z);
      }
    }
    if(solid>0){x.globalAlpha=solid;x.drawImage(T,ox-450*sc,oy-345*sc,900*sc,690*sc);}
    // Lettering brushes in from left to right, lifts, then returns.
    const write=still?1:ease((t-1.6)/1.4),txt=1-ease((p-.02)/.12)*(1-ease((p-.86)/.1));
    if(write>0&&txt>0){
      x.globalAlpha=txt;x.save();x.beginPath();x.rect(ox-450*sc,0,900*sc*write,V);x.clip();
      x.drawImage(W,ox-450*sc,oy-345*sc-(1-txt)*V*.12,900*sc,690*sc);x.restore();
    }
    x.globalAlpha=1;
    const show=(i,a,b)=>{lines[i].style.opacity=ease((p-a)/.06)*(1-ease((p-b)/.06));};
    lines[0].style.opacity=still?1:ease(t-2.8)*(1-cl(p/.03));
    show(1,.2,.4);show(2,.48,.68);
    h.style.setProperty('--intro-progress',p);
    // Stop redrawing static frames and never animate below the entrance.
    if(!still && (t<4 || Math.abs(target-sm)>.0005 || m>0))schedule();
  }
  function schedule(){if(!raf && loaded && !document.hidden)raf=requestAnimationFrame(frame);}
  function updateMotion(){
    h.classList.toggle('is-animated',!motion.matches && !!x);
    sm=0;
    if(loaded){size();schedule();}
    visibility();
  }
  if(!x)return;
  updateMotion();
  window.addEventListener('scroll',()=>{if(visibility())schedule();},{passive:true});
  window.addEventListener('resize',()=>{if(loaded){size();sample();schedule();}visibility();},{passive:true});
  window.addEventListener('pageshow',schedule);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule();});
  if(motion.addEventListener)motion.addEventListener('change',updateMotion);
  T.src='assets/entrance/dragon.png';
  W.src='assets/entrance/wordmark.png';
  Promise.all([T.decode(),W.decode()]).then(()=>{
    size();sample();loaded=true;h.classList.add('is-ready');schedule();
  }).catch(()=>{
    h.classList.remove('is-animated','is-ready');
    visibility();
  });
})();
