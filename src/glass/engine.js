/*
 * PERIODICUM Optical Glass Engine
 * Original implementation combining rounded-box SDF geometry, Snell-style
 * edge normals, SVG displacement fields and live backdrop compositing.
 * No external glass library and no blur-based material.
 */
let sequence=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smoothstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const chromiumBackdrop=()=>{
  const ua=navigator.userAgent;
  const webkitMobile=/iPhone|iPad|iPod/i.test(ua);
  return !webkitMobile&&CSS.supports('backdrop-filter','url("#glass-filter")')&&/(Chrome|Chromium|Edg|OPR|Brave)/i.test(ua);
};
function roundedBoxDistance(x,y,hx,hy,r){
  const qx=Math.abs(x)-hx+r,qy=Math.abs(y)-hy+r;
  return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r;
}
function makeDisplacementMap(width,height,radius,bezel,depth,ior,filterScale){
  const canvas=document.createElement('canvas'),size=256;
  canvas.width=size;canvas.height=size;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const image=ctx.createImageData(size,size),data=image.data;
  const sx=width/size,sy=height/size,halfW=width/2,halfH=height/2;
  const r=clamp(typeof radius==='number'?radius:Math.min(width,height)*.28,0,Math.min(width,height)/2);
  const band=Math.max(5,Math.min(bezel,Math.min(width,height)*.22));
  for(let py=0;py<size;py++)for(let px=0;px<size;px++){
    const x=(px+.5)*sx-halfW,y=(py+.5)*sy-halfH;
    const d=roundedBoxDistance(x,y,halfW,halfH,r);
    const inside=Math.max(0,-d);
    const t=1-smoothstep(0,band,inside);
    const edge=smoothstep(.02,.34,t)*(1-smoothstep(.78,1,t)*.22);
    const nx=Math.sign(x)*Math.max(0,Math.abs(x)-halfW+r),ny=Math.sign(y)*Math.max(0,Math.abs(y)-halfH+r);
    const corner=Math.hypot(nx,ny);
    let normalX,normalY;
    if(corner>.001){normalX=nx/corner;normalY=ny/corner}
    else if(Math.abs(x)/halfW>Math.abs(y)/halfH){normalX=Math.sign(x);normalY=0}
    else{normalX=0;normalY=Math.sign(y)}
    // The dome is optically flat in the centre; refraction concentrates at its rim.
    const slope=edge*1.65;
    const normalZ=1/Math.sqrt(1+slope*slope);
    const surfaceX=normalX*slope*normalZ,surfaceY=normalY*slope*normalZ;
    const eta=1/ior,cosIncident=normalZ;
    const discriminant=Math.max(0,1-eta*eta*(1-cosIncident*cosIncident));
    const refractFactor=eta*cosIncident-Math.sqrt(discriminant);
    const rayX=refractFactor*surfaceX,rayY=refractFactor*surfaceY;
    const rayZ=-eta+refractFactor*normalZ;
    const travel=Math.max(.15,-rayZ);
    const shiftX=depth*rayX/travel,shiftY=depth*rayY/travel;
    const index=(py*size+px)*4;
    data[index]=clamp(128+shiftX*127/(filterScale/2),0,255);
    data[index+1]=clamp(128+shiftY*127/(filterScale/2),0,255);
    data[index+2]=128;
    data[index+3]=255;
  }
  ctx.putImageData(image,0,0);
  return canvas.toDataURL('image/png');
}
function createFilter(dataUrl,id,scale,dispersion){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('aria-hidden','true');svg.setAttribute('width','0');svg.setAttribute('height','0');
  svg.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  const defs=document.createElementNS(ns,'defs'),filter=document.createElementNS(ns,'filter');
  filter.id=id;filter.setAttribute('x','-12%');filter.setAttribute('y','-12%');filter.setAttribute('width','124%');filter.setAttribute('height','124%');filter.setAttribute('color-interpolation-filters','sRGB');
  const map=document.createElementNS(ns,'feImage');map.setAttribute('href',dataUrl);map.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',dataUrl);map.setAttribute('x','0');map.setAttribute('y','0');map.setAttribute('width','100%');map.setAttribute('height','100%');map.setAttribute('preserveAspectRatio','none');map.setAttribute('result','lens-map');
  const makeDisplacement=(suffix,factor)=>{const node=document.createElementNS(ns,'feDisplacementMap');node.setAttribute('in','SourceGraphic');node.setAttribute('in2','lens-map');node.setAttribute('scale',String(scale*factor));node.setAttribute('xChannelSelector','R');node.setAttribute('yChannelSelector','G');node.setAttribute('result',suffix+'-shift');return node};
  const isolate=(suffix,channel)=>{const matrix=document.createElementNS(ns,'feColorMatrix');matrix.setAttribute('in',suffix+'-shift');matrix.setAttribute('type','matrix');const rows={r:'1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0',g:'0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0',b:'0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'};matrix.setAttribute('values',rows[channel]);matrix.setAttribute('result',suffix+'-channel');return matrix};
  const red=makeDisplacement('red',1+dispersion),green=makeDisplacement('green',1),blue=makeDisplacement('blue',1-dispersion);
  const redOnly=isolate('red','r'),greenOnly=isolate('green','g'),blueOnly=isolate('blue','b');
  const blendRG=document.createElementNS(ns,'feBlend');blendRG.setAttribute('in','red-channel');blendRG.setAttribute('in2','green-channel');blendRG.setAttribute('mode','screen');blendRG.setAttribute('result','rg');
  const blendRGB=document.createElementNS(ns,'feBlend');blendRGB.setAttribute('in','rg');blendRGB.setAttribute('in2','blue-channel');blendRGB.setAttribute('mode','screen');blendRGB.setAttribute('result','refracted');
  const color=document.createElementNS(ns,'feColorMatrix');color.setAttribute('in','refracted');color.setAttribute('type','saturate');color.setAttribute('values','1.18');
  filter.append(map,red,green,blue,redOnly,greenOnly,blueOnly,blendRG,blendRGB,color);defs.append(filter);svg.append(defs);document.body.append(svg);
  return{svg,filter,map};
}
export function createLiquidGlass(element,options={}){
  const id=`periodicum-glass-${++sequence}`;
  const previous={position:element.style.position,backdrop:element.style.backdropFilter,webkit:element.style.webkitBackdropFilter};
  const subtle=!!options.subtle;
  const engine=chromiumBackdrop()?'svg-live':'clear-fallback';
  const handle={backend:engine,destroy(){observer?.disconnect();if(scheduleResize)window.removeEventListener('resize',scheduleResize);clearTimeout(timer);svg?.svg.remove();element.classList.remove('pg-liquid-glass');element.style.backdropFilter=previous.backdrop;element.style.webkitBackdropFilter=previous.webkit;element.style.removeProperty('--pg-glass-id');}};
  let svg=null,observer=null,timer=0,scheduleResize=null;
  element.classList.add('pg-liquid-glass');
  element.dataset.glassEngine=engine;
  element.style.setProperty('--pg-glass-id',id);
  if(engine==='svg-live'){
    const render=()=>{
      const rect=element.getBoundingClientRect();
      if(rect.width<2||rect.height<2)return;
      const radius=options.cornerRadius==='auto'?parseFloat(getComputedStyle(element).borderTopLeftRadius)||20:options.cornerRadius;
      const filterScale=subtle?22:38;
      const data=makeDisplacementMap(rect.width,rect.height,radius,options.bezel??22,options.depth??16,options.ior??1.48,filterScale);
      if(!svg)svg=createFilter(data,id,filterScale,options.dispersion??.12);
      else svg.map.setAttribute('href',data),svg.map.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',data);
      element.style.setProperty("backdrop-filter",`url("#${id}")`,"important");
      element.style.setProperty("-webkit-backdrop-filter",`url("#${id}")`,"important");
    };
    scheduleResize=()=>{clearTimeout(timer);timer=setTimeout(render,80)};
    observer=new ResizeObserver(scheduleResize);observer.observe(element);window.addEventListener('resize',scheduleResize,{passive:true});render();
  }else{
    // Never fake refraction with blur: unsupported compositors receive clear,
    // lightly tinted glass and a crisp optical rim instead.
    element.style.setProperty('backdrop-filter','none','important');element.style.setProperty('-webkit-backdrop-filter','none','important');
  }
  return handle;
}
