'use strict';

const $ = id => document.getElementById(id);
const boneFill = '#e6d4b9', boneEdge = '#9f876a', cartilage = '#bdb397', scapulaEdge = '#815525';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const path = (d,fill,stroke='#875f51',width=1.3,attrs='') =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${attrs}/>`;
const line = (d,stroke,width=1,attrs='') => path(d,'none',stroke,width,attrs);
const ellipse = (cx,cy,rx,ry,fill,stroke) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="1.3"/>`;
const txt = (x,y,t,size=13,cls='hint',anchor='middle') =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" class="${cls}">${esc(t)}</text>`;
// Fit the illustrated cut to its label space while keeping the full name on the focus target.
function diagramName(id, section=0) {
  const name=illustratedName(id,state.nameMode,section);
  if(id==='skirt' && state.nameMode==='steak') return '外裙';
  if(state.nameMode!=='english') return name;
  if(id==='fat') return 'Chest Fat';
  if(name==='New York Strip') return 'NY Strip';
  return name.replace(/ Steak$/,'');
}
function cutText(id,x,y,label,size=13,anchor='middle') {
  if(state.nameMode!=='english' || !cutNames[id]) return txt(x,y,label,size,'svglabel',anchor);
  const lines=label.split('\n');
  const content=lines.length===1 ? esc(label) : lines.map((part,i)=>
    `<tspan x="${x}" dy="${i?'1.08em':'-.48em'}">${esc(part)}</tspan>`).join('');
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" lang="en" class="svglabel englishCut">${content}</text>`;
}
const boneLine = (d,width) => line(d,boneEdge,width)+line(d,boneFill,width-2.5);
function group(id,shape,view,outer=false,label=illustratedName(id,state.nameMode,view==='cross'?state.n:0)) {
  if (!state.visible.has(id) || (ranges.includes(id) && !state.showRanges)) return '';
  if (view==='side' && depthFor[id]>state.step) return '';
  const opacity = view==='side' && outer && state.xray ? 0.36 : 1;
  return `<g data-part="${id}" role="button" tabindex="0" aria-label="${esc(label)}" class="part${state.focus===id?' active':''}" opacity="${opacity}"><title>${esc(label)}</title>${shape}</g>`;
}
const regionAttrs = 'stroke-dasharray="5 4"';
const midX = n => 134+(n-1)*22;
const dorsalY = 106;

// The slant of the selected rib is shared by the marker and all rib-based
// side boundaries. The rib fan is schematic and does not encode dimensions.
function sideRibAt(n,t) {
  const endY = n<=8 ? 238+24*Math.sin((n-1)/7*Math.PI/2) : 262-(n-8)*13;
  const shift = 7+2.35*n;
  return [midX(n)+t*(8+shift*t), dorsalY+(endY-dorsalY)*t];
}
const coords = p => p.map(v => Number(v.toFixed(2))).join(' ');
function curvePoints(fn,start,end,count=20) {
  return Array.from({length:count+1},(_,i)=>fn(start+(end-start)*i/count));
}
const poly = (pts,close=false) => 'M'+pts.map(coords).join(' L')+(close?' Z':'');
const ribCurve = (n,a=0,b=1) => poly(curvePoints(t=>sideRibAt(n,t),a,b));
function ribPatch(left,right,upper,lower) {
  return poly([...curvePoints(t=>sideRibAt(left,t),upper,lower),
               ...curvePoints(t=>sideRibAt(right,t),lower,upper)],true);
}
const tissue = (id,d) => path(d,P[id].color,'#805f54',1.2);
const cutOutline = (id,d) => path(d,'none',P[id].color,2,regionAttrs);
const bodySide = 'M32 114 Q47 98 66 86 Q91 65 122 57 Q164 40 199 47 Q258 56 320 56 Q423 54 493 52 Q536 44 572 48 Q622 44 651 65 Q681 89 680 138 Q677 179 655 212 L640 249 L651 283 Q647 288 621 288 L595 247 L560 222 Q546 214 536 222 Q479 250 411 263 Q348 276 281 269 Q252 266 232 254 L214 289 L180 289 L179 251 Q145 252 110 243 Q73 233 58 208 Q42 176 32 114Z';
function sideSkeleton() {
  let spine = boneLine('M51 137 Q89 127 126 106',11);
  for (let i=1;i<=19;i++) {
    const x=midX(i), h=i<=5?56-(i-1)*2:i<=13?48-(i-5)*2:29;
    const lean=i<10?5:1;
    spine+=path(`M${x-6} 102 L${x-4+lean} ${103-h} Q${x+lean} ${100-h} ${x+3+lean} ${102-h} L${x+7} 102Z`,boneFill,boneEdge,1);
    spine+=`<rect x="${x-10}" y="98" width="20" height="16" rx="4" fill="${boneFill}" stroke="${boneEdge}" />`;
    if(i>13) spine+=ellipse(x+5,110,10,4,boneFill,boneEdge);
  }
  spine+=boneLine('M542 104 Q581 96 618 109',12);
  let ribBones='', ribTargets='', joins='';
  for(let n=1;n<=13;n++) {
    const rdata=`data-slice="${n}" class="ribclick"`;
    const shaft=ribCurve(n,0,.86);
    ribBones+=`<g ${rdata}>${boneLine(shaft,9.5)}</g>`;
    ribTargets+=line(shaft,'transparent',16,rdata);
    const bottom=sideRibAt(n,1);
    const target=n<=8?[bottom[0]-10,249+Math.min(n,7)*2.6]:sideRibAt(n-1,.98);
    joins+=line(ribCurve(n,.86,1),cartilage,5.3);
    joins+=line(`M${coords(bottom)} Q${bottom[0]-2} ${bottom[1]+4} ${coords(target)}`,cartilage,4.6);
  }
  const sternum=boneLine('M112 237 Q153 255 218 264 Q268 273 309 267',8)+joins;
  const scapula=path('M160 71 Q192 58 226 63 L246 75 Q226 103 197 126 L144 166 Q129 177 113 168 Q111 156 117 145Z',P.scapula.color,scapulaEdge,1.6)
    +line('M210 74 Q167 120 128 160',scapulaEdge,3);
  const fore=boneLine('M127 165 Q154 183 187 207 L213 222',13)+boneLine('M211 221 L197 279',12)
    +boneLine('M222 207 L213 226 L202 264',6);
  const pelvis=path('M529 77 Q550 62 578 72 L615 88 L646 100 L639 119 Q618 119 601 131 Q577 141 564 121Z',boneFill,boneEdge)
    +ellipse(610,108,12,6,'#f1efe5',boneEdge);
  const hind=boneLine('M588 123 Q576 151 557 201',17)+boneLine('M557 201 Q594 237 633 279',15);
  return {spine,ribs:ribBones,ribTargets,sternum,scapula,forelimb:fore,pelvis,hindlimb:hind};
}
const sideLabels = {
  chuck:[125,93], eye:[302,93], cap:[306,66], striploin:[455,88],
  tender:[477,138], hanger:[409,156], skirt:[356,200], insideSkirt:[375,245],
  chuckShort:[209,178], short:[285,218], brisket:[145,231], blade:[181,125],
  sirloin:[588,87], tri:[546,176], round:[632,172], shank:[194,274],
  hindShank:[614,259], flank:[489,239], inter:[341,153]
};
// English labels around the ribs need more horizontal room than the Chinese labels.
const englishSideLabels={tender:[473,114], hanger:[425,162], inter:[326,152], skirt:[347,194]};
function drawSide() {
  const stack=[];
  if(state.outline) stack.push(path(bodySide,'#f1f0e8','#bfc7b7',1.5));
  stack.push(txt(20,24,'头侧',13,'hint','start'),txt(710,24,'尾侧',13,'hint','end'));
  const add=(id,svg,outer=false)=>stack.push(group(id,svg,'side',outer));
  if(state.regionalLabel) stack.push(txt(375,20,state.regionalLabel,15,'svglabel'));
  const skeleton=sideSkeleton();
  // The extra touch margin around a rib is available only on empty background.
  if(state.visible.has('ribs') && state.step>=depthFor.ribs)
    stack.push(`<g class="part" aria-hidden="true">${skeleton.ribTargets}</g>`);

  const hiddenDeep=state.step>=3 && !state.xray;
  // A 25% green tint on the body or page, premixed so nearer muscles hide deeper outlines.
  const projectionFill=state.outline ? '#cedbcd' : '#d9e6db';
  const deep=(id,d)=>add(id,hiddenDeep
    ? path(d,projectionFill,P[id].color,2.2,'stroke-dasharray="3.5 3.5"')
    : tissue(id,d));

  deep('hanger','M378 136 Q400 122 423 119 L446 123 Q435 130 417 138 Q404 148 394 153 L383 151Z');
  deep('tender','M391 121 Q425 117 459 114 Q494 110 529 111 Q550 111 569 123 Q580 132 575 140 Q569 149 549 147 Q514 144 484 134 Q444 126 405 125Z');
  deep('skirt','M251 250 Q285 241 322 219 Q359 195 385 152 L398 153 Q387 184 359 212 Q314 246 257 259Z');
  deep('insideSkirt','M281 240 Q326 234 361 218 Q376 212 394 202 L405 216 Q370 240 343 248 Q313 258 283 259Z');
  let wall='';
  for(let i=1;i<13;i++) wall+=path(ribPatch(i,i+1,.07,.88),P.inter.color,'#b0824d',.65);
  add('inter',wall,true);
  add('flank',tissue('flank','M419 246 Q479 230 527 213 L543 217 Q534 232 511 242 Q460 261 418 260Z'),true);

  add('spine',skeleton.spine,true); add('ribs',skeleton.ribs,true); add('sternum',skeleton.sternum,true);
  add('chuckShort',tissue('chuckShort',ribPatch(...landmarks.chuckShort,.33,.69)),true);
  add('short',tissue('short',ribPatch(...landmarks.plateShort,.54,.84)),true);
  const front=midX(landmarks.chuckRib), rear=midX(landmarks.ribLoin);
  add('brisket',tissue('brisket','M74 194 Q120 194 161 207 Q189 217 241 227 L254 255 Q190 256 134 242 Q96 235 77 221Z'),true);
  add('chuck',tissue('chuck',`M111 80 Q160 62 200 70 L${front} 72 L${front} 105 Q178 113 116 102Z`),true);
  add('eye',tissue('eye',`M${front} 72 Q293 65 344 70 L${rear} 73 L${rear} 105 Q310 113 ${front} 105Z`),true);
  add('cap',tissue('cap',`M${front} 66 Q274 55 330 64 Q362 68 ${rear} 71 L${rear} 74 Q312 66 ${front} 82Z`),true);
  add('striploin',tissue('striploin',`M${rear} 73 Q456 67 509 72 Q531 74 552 83 L555 100 Q493 111 ${rear} 105Z`),true);
  // The scapula rides outside the cranial ribs. The infraspinatus lies
  // superficial to its caudal fossa, so the scapula overlays the chuck here.
  const limbBones=['scapula','forelimb','pelvis','hindlimb'].filter(id=>state.visible.has(id) && depthFor[id]<=state.step);
  for(const id of limbBones) add(id,`<g id="side-bone-${id}">${skeleton[id]}</g>`,true);
  const cover=[];
  const limbMeat=(id,d)=>{
    add(id,tissue(id,d),true);
    if(state.visible.has(id) && depthFor[id]<=state.step) cover.push(path(d,'black','none',0));
  };
  limbMeat('blade','M213 75 Q229 68 243 75 Q225 106 192 129 Q161 154 139 164 L128 162 Q152 132 177 109Z');
  limbMeat('sirloin','M516 73 Q541 58 580 64 Q616 65 635 85 L624 109 Q596 122 567 113 Q541 102 516 80Z');
  limbMeat('round','M598 108 Q628 98 654 112 Q677 137 660 178 Q650 200 621 225 Q592 227 560 202 Q562 156 598 108Z');
  limbMeat('tri','M549 120 Q572 120 588 136 L567 191 Q557 203 542 209 Q533 186 538 158Z');
  limbMeat('shank','M207 217 Q221 218 229 229 Q225 254 208 283 L184 283 Q183 250 192 229Z');
  limbMeat('hindShank','M565 205 Q595 206 621 232 L643 280 L625 284 Q596 250 574 233Z');
  // Trace only the bone hidden by a selected muscle. Uncovered bone remains solid.
  if(!state.xray && limbBones.length && cover.length) {
    const traces=limbBones.map(id=>`<use href="#side-bone-${id}"/>`).join('');
    stack.push(`<defs><clipPath id="side-muscle-cover">${cover.join('')}</clipPath></defs>`,
      `<g clip-path="url(#side-muscle-cover)" opacity=".63" pointer-events="none" aria-hidden="true">${traces}</g>`);
  }
  add('fat','<ellipse cx="122" cy="226" rx="19" ry="9" fill="#f1e3ba" fill-opacity=".45" stroke="#997320" stroke-width="2" stroke-dasharray="2 3"/>');
  add('plate',cutOutline('plate',ribPatch(landmarks.chuckRib,landmarks.ribLoin,.50,.99)));
  const flankFront=sideRibAt(landmarks.ribLoin,.52), flankBase=sideRibAt(landmarks.ribLoin,1);
  add('flankzone',cutOutline('flankzone',`M${coords(flankFront)} Q478 170 539 159 L542 216 Q477 252 416 260 L${coords(flankBase)}Z`));
  add('backribs',cutOutline('backribs',ribPatch(landmarks.chuckRib,landmarks.ribLoin,.04,.48)));
  add('shortRange',cutOutline('shortRange',ribPatch(...landmarks.generalShort,.48,.83)));
  if(state.guide) {
    const q=station(state.n,state.gap), x=midX(q);
    const guide=q<=13 ? `M${x} 41 L${x} ${dorsalY} `+ribCurve(q).replace(/^M/,'L') : `M${x} 41 V261`;
    stack.push(`<g class="guide">${line(guide,'#47775f',9,'opacity=".13"')}${line(guide,'#356955',1.8,'stroke-dasharray="4 4"')}${txt(x,37,state.gap?tag(state.n)+'–'+tag(state.n+1):tag(state.n),13,'svglabel')}</g>`);
  }
  if(state.labels) {
    for(const [id,position] of Object.entries(sideLabels)) {
      const [a,b]=(state.nameMode==='english' && englishSideLabels[id]) || position;
      if(!state.visible.has(id)||depthFor[id]>state.step) continue;
      if(state.nameMode==='hotpot' && ['chuck','blade','flank'].includes(id)) continue;
      // Deep labels stay explicitly qualified even where the near body wall is omitted.
      const name=diagramName(id);
      const label=id==='tender' && hiddenDeep ? name+(state.nameMode==='english'?' (deep)':'（深）') : name;
      stack.push(cutText(id,a,b,label,14));
    }
    // Label these sampling areas separately from the boundaries of the selected muscle.
    const dishLabel=(id,dish,x,y,endX,endY,align)=>{
      if(state.nameMode!=='hotpot') return;
      if(!state.visible.has(id) || depthFor[id]>state.step) return;
      const line=`<line x1="${x}" y1="${y}" x2="${endX}" y2="${endY}" stroke="#657b68" stroke-dasharray="2 2" class="guide"/>`;
      stack.push(`<g data-dish="${esc(dish)}" class="dishMarker" tabindex="0" role="button" aria-label="查看${esc(dish)}的取材位置">${line}${txt(endX+(align==='end'?-3:3),endY+3,'≈'+dish,13,'svglabel',align)}</g>`);
    };
    dishLabel('chuck','脖仁',114,79,99,71,'end');
    dishLabel('blade','匙仁',158,109,113,113,'end');
    dishLabel('blade','匙柄',137,151,109,170,'end');
    dishLabel('flank','肥胼',454,230,467,212,'start');
    const sideCallout=(id,anchor,end,label,align='end')=>{
      if(!state.visible.has(id) || depthFor[id]>state.step || (ranges.includes(id)&&!state.showRanges)) return;
      stack.push(line(poly([anchor,end]),'#857d65',1.1,'class="guide"'),
        cutText(id,end[0]+(align==='end'?-3:3),end[1]+3,label,12,align));
    };
    sideCallout('spine',[138,50],[110,40],'棘突');
    sideCallout('ribs',sideRibAt(11,.49),[397,182],'肋骨','start');
    sideCallout('sternum',[273,268],[275,284],'胸骨');
    sideCallout('scapula',[151,124],[100,145],'肩胛骨');
    sideCallout('forelimb',[190,208],[159,199],'前肢骨');
    sideCallout('pelvis',[600,88],[627,62],'骨盆','start');
    sideCallout('hindlimb',[568,169],[574,150],'股骨');
    sideCallout('fat',[111,230],[85,247],diagramName('fat'));
    sideCallout('backribs',sideRibAt(10.5,.27),[370,138],'背肋排','start');
    sideCallout('plate',sideRibAt(10.2,.98),[349,277],'胸腹区','start');
    sideCallout('flankzone',[505,234],[466,272],'后腹区','start');
    sideCallout('shortRange',sideRibAt(10.5,.7),[412,205],'123 可选区','start');
  }
  let index='';
  for(let i=1;i<=19;i++){
    const x=midX(i);
    index+=`<g data-slice="${i}" tabindex="0" role="button" aria-label="${tag(i)} 截面" class="slice${i===state.n?' active':''}"><rect x="${x-10}" y="302" width="20" height="22" rx="4" class="marker"/><text x="${x}" y="317" text-anchor="middle">${i<=13?i:tag(i)}</text></g>`;
  }
  stack.push(`<g class="sideSliceIndex">${index}${line('M124 332 H409 M412 332 H541','#a9afa1')}${txt(266,348,'胸椎 T1–T13',13)}${txt(477,348,'腰椎 L1–L6',13)}</g>`);
  $('side').innerHTML=stack.join('');
}

function sectionWall(n) {
  const width=n<=13 ? 131+17*Math.sin((n-1)/12*Math.PI) : 138;
  const floor=n<=13 ? 295+26*Math.sin((n-1)/12*Math.PI) : 310;
  const endX=n<=8?12:12+(n-8)*14;
  const endY=floor-Math.max(0,n-8)*9;
  function point(t) {
    if(t<=.5) {
      const u=t*2,v=1-u;
      return [22*v**3+3*width*.63*v*v*u+3*width*v*u*u+width*u**3,
        110*v**3+3*109*v*v*u+3*146*v*u*u+207*u**3];
    }
    const u=(t-.5)*2,v=1-u;
    return [width*v*v+2*width*.98*u*v+endX*u*u,207*v*v+2*(endY-24)*v*u+endY*u*u];
  }
  function offset(t,d) {
    const [px,py]=point(t);
    const a=point(Math.max(0,t-.001)),b=point(Math.min(1,t+.001));
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
    return [px+d*dy/length,py-d*dx/length];
  }
  function band(a,b,inside,outside) {
    return poly([...curvePoints(t=>offset(t,inside),a,b),...curvePoints(t=>offset(t,outside),b,a)],true);
  }
  return {width,floor,point,offset,band};
}

// Teaching profiles in the right half of the atlas, T1 through the dorsal tip at T6.
// Each row gives two points on the blade and the projection of the scapular spine.
const scapulaProfiles = [
  [132,119,149,179,2],
  [116,86,159,176,7],
  [99,65,162,169,11],
  [94,60,160,155,12],
  [94,55,143,117,5],
  [100,61,112,76,0]
];
function scapulaSection(q) {
  const lower=Math.floor(q), fraction=q-lower;
  const a=scapulaProfiles[lower-1], b=scapulaProfiles[Math.ceil(q)-1];
  const [x0,y0,x1,y1,ridge]=a.map((v,i)=>v+(b[i]-v)*fraction);
  const dx=x1-x0, dy=y1-y0, length=Math.hypot(dx,dy);
  const thickness=Math.min(3.4,length*.07);
  function point(t,offset=0) {
    const bow=length*.065*4*t*(1-t);
    return [x0+t*dx+(offset+bow)*dy/length, y0+t*dy-(offset+bow)*dx/length];
  }
  const p=(t,d)=>coords(point(t,d));
  const shape=`M${p(0,0)} Q${p(0,thickness)} ${p(.08,thickness)}
    Q${p(.25,thickness+1)} ${p(.42,thickness)}
    Q${p(.45,thickness)} ${p(.46,thickness+ridge)}
    Q${p(.49,thickness+ridge)} ${p(.51,thickness)}
    Q${p(.77,thickness)} ${p(.96,thickness*.6)} Q${p(1.05,0)} ${p(.96,-thickness*.6)}
    Q${p(.51,-thickness-1)} ${p(.08,-thickness)} Q${p(0,-thickness)} ${p(0,0)}Z`;
  return {shape:path(shape,P.scapula.color,scapulaEdge,1.5),anchor:point(.43),point,thickness};
}
function bladeSection(q,bone) {
  // Follow the lateral face beyond the scapular spine, tapering towards both ends.
  const start=.64-.04*(q-2), end=.97;
  const width=8+8*Math.sin((q-2)*Math.PI/3);
  const point=(u,d)=>bone.point(start+u*(end-start),bone.thickness+.7+d);
  const p=(u,d)=>coords(point(u,d));
  const shape=`M${p(0,1)} Q${p(.38,-.25)} ${p(.91,.5)}
    Q${p(1.08,1)} ${p(.98,width*.41)} Q${p(.74,width*1.16)} ${p(.36,width)}
    Q${p(.02,width*.8)} ${p(0,1)}Z`;
  return {shape:tissue('blade',shape),anchor:point(.52,width*.49)};
}
function drawCross() {
  const n=state.n, gap=state.gap, q=station(n,gap), thor=n<=13;
  const wall=sectionWall(q), W=wall.width, floor=wall.floor, cx=240;
  const stack=[], labels=[];
  const seen=id=>state.visible.has(id)&&inSection(id,n,gap);
  const mirror=html=>(state.half?[1]:[-1,1]).map(k=>`<g transform="translate(${cx} 0) scale(${k} 1)">${html}</g>`).join('');
  const name=id=>diagramName(id,n);
  const add=(id,html,label)=>{if(seen(id)) stack.push(group(id,mirror(html),'cross',false,label));};
  const annotate=(id,x,y,size=13,title=name(id),anchor='middle')=>{
    if (state.labels && seen(id)) labels.push(cutText(id,cx+x,y,title,size,anchor));
  };
  // Leave the medial edge unstroked where the two filled halves meet.
  const shoulder=q<=6 ? 7*Math.sin((q-1)*Math.PI/5) : 0;
  const bg=path(`M0 26 Q${W*.65} 20 ${W+14+shoulder} 89 Q${W+40+shoulder} 143 ${W+34} 221 Q${W+29} ${floor-9} 60 ${floor+21} Q25 ${floor+31} 0 ${floor+31}`,'#f1f0e8','#bac3b5',1.2);
  const cavity=path(`M0 143 L18 137 Q${W*.76} 125 ${W-13} 201 Q${W-9} 265 72 ${floor-10} Q45 ${floor+2} 0 ${floor+2}`,'#e1eae4','#c3d2c7',.9);
  if(state.outline) stack.push(mirror(bg));
  if(state.cavity) stack.push(mirror(cavity));

  if(seen('tender')){
    const size = thor?6:11+2.4*(n-14);
    const pos = thor?32:40+(n-14)*1.9;
    const y=thor?138:143;
    const d=`M${pos-size*.87} ${y-size*.4} Q${pos-size*.8} ${y-size} ${pos+size*.36} ${y-size*.87} Q${pos+size*1.38} ${y-size*.73} ${pos+size*1.19} ${y+size*.2} Q${pos+size*.92} ${y+size} ${pos} ${y+size*.85} Q${pos-size*1.02} ${y+size*.63} ${pos-size*.87} ${y-size*.4}Z`;
    add('tender',tissue('tender',d));
    if(thor && state.labels) {
      labels.push(line(`M${cx+pos+5} ${y+3} l18 46 h6`,'#648573',1,'class="guide"'),cutText('tender',cx+pos+32,y+53,state.nameMode==='english'?name('tender'):name('tender')+'细端',12,'start'));
    } else annotate('tender',pos,y+4,12);
  }
  add('hanger',tissue('hanger','M8 145 Q14 135 24 137 L31 146 Q25 162 14 169 L9 160Z'));
  annotate('hanger',18,state.nameMode==='english'?169:162,11);
  const skirtCenter=.86-(Math.min(12,Math.max(6,q))-6)*.061;
  add('skirt',tissue('skirt',wall.band(skirtCenter-.075,skirtCenter+.065,-18,-9)));
  const skirtLabel=wall.offset(skirtCenter,-17);
  const skirtAnchor=state.nameMode==='steak' && seen('short') ? 'end' : 'middle';
  annotate('skirt',skirtLabel[0]-9,skirtLabel[1]-1,12,name('skirt'),skirtAnchor);
  add('insideSkirt',tissue('insideSkirt',wall.band(.77,.94,-8,-2)));
  const innerLabel=wall.offset(.87,-6);
  annotate('insideSkirt',innerLabel[0]+3,innerLabel[1]+4,11);
  add('flank',tissue('flank',`M4 ${floor+2} Q34 ${floor-1} 70 ${floor-10} L78 ${floor+3} Q44 ${floor+16} 4 ${floor+18}Z`));
  annotate('flank',39,floor+12,12);

  if(thor) {
    add('ribs',boneLine(poly(curvePoints(wall.point,0,.84)),10));
    add('inter',tissue('inter',wall.band(.06,.88,-5,5)));
    if(!gap) add('sternum',line(poly(curvePoints(wall.point,.84,1)),cartilage,6));
    if(q<=8 && seen('sternum')) {
      const e=wall.point(1);
      if(!gap) add('sternum',line(`M${coords(e)} L5 ${floor+5}`,cartilage,6));
      stack.push(group('sternum',ellipse(cx,floor+4,14,6.5,'#d4c9ad',boneEdge),'cross'));
    }
    const rp=wall.point(.36);
    annotate(gap?'inter':'ribs',rp[0],rp[1]+1,11);
  }
  if(seen('spine')) {
    const tp=thor?33:94+(n-14)*2;
    const spine=path(`M${cx-4} 33 Q${cx} 29 ${cx+4} 33 L${cx+8} 78 L${cx+21} 96 L${cx+tp} 101 L${cx+tp+2} 109 L${cx+22} 106 L${cx+21} 124 Q${cx+18} 138 ${cx} 138 Q${cx-18} 138 ${cx-21} 124 L${cx-22} 106 L${cx-tp-2} 109 L${cx-tp} 101 L${cx-21} 96 L${cx-8} 78Z`,boneFill,boneEdge)
      +ellipse(cx,98,7.7,8,'#a4ab9e',boneEdge);
    stack.push(group('spine',spine,'cross'));
    if(state.labels) labels.push(txt(cx-6,30,'棘突',11,'svglabel','end'));
    if(!thor) annotate('spine',tp-4,120,11,'横突');
  }
  add('chuckShort',tissue('chuckShort',wall.band(.32,.68,7,23)));
  add('short',tissue('short',wall.band(.54,.84,7,23)));
  for (const [id,t] of [['chuckShort',.51],['short',.69]]) {
    const p=wall.offset(t,17);
    if(state.nameMode==='english' && id==='short') annotate(id,p[0],p[1]+3,12,'Plate Short\nRibs','start');
    else annotate(id,p[0],p[1]+3,12);
  }
  add('brisket',tissue('brisket',`M4 ${floor+14} Q${W*.45} ${floor+8} ${W*.70} ${floor-35} L${W*.82} ${floor-22} Q${W*.63} ${floor+20} 5 ${floor+27}Z`));
  annotate('brisket',W*.49,floor+7,12);
  if(seen('scapula') || seen('blade')) {
    const bone=scapulaSection(q);
    const shoulderPart=(id,profile,labelY,edge)=>{
      add(id,profile.shape);
      if(!state.labels || !seen(id)) return;
      const [x,y]=profile.anchor;
      labels.push(line(`M${coords([cx+x,y])} L411 ${labelY} H420`,edge,1.15,'class="guide"'),
        cutText(id,474,labelY+4,name(id),13,'end'));
    };
    shoulderPart('scapula',bone,Math.max(48,bone.anchor[1]-23),scapulaEdge);
    if(seen('blade')) {
      const blade=bladeSection(q,bone);
      shoulderPart('blade',blade,blade.anchor[1]+5,P.blade.color);
    }
  }

  // A boundary view exposes one continuous muscle with two adjacent retail names.
  const longIds=['chuck','eye','striploin'].filter(seen);
  const longWidth=thor ? (n<=5?66+n*2:77+(Math.min(n,12)-6)*3) : 99;
  const longD=`M14 72 Q22 49 46 47 Q${longWidth*.89} 41 ${longWidth+4} 58 Q${longWidth+23} 80 ${longWidth+5} 94 Q${longWidth-8} 104 40 103 Q21 104 15 91Z`;
  if(longIds.length) {
    const primary=longIds.includes(state.focus)?state.focus:longIds[0];
    const both=longIds.length===2;
    const paint=both?`url(#join-${longIds[0]})`:P[primary].color;
    const english=state.nameMode==='english';
    const title=[...new Set(longIds.map(id=>illustratedName(id,state.nameMode,n)))].join(english?' / ':'／');
    const label=[...new Set(longIds.map(name))].join(english?' /\n':'／');
    add(primary,path(longD,paint,'#955b51'),title);
    annotate(primary,longWidth*.58,81,13,label);
  }
  if(seen('cap')) {
    const thickness=15-(q-6)*1.6;
    const endX=longWidth*(.83-(q-6)*.032);
    add('cap',tissue('cap',`M10 76 Q11 ${50-thickness*.52} 44 ${45-thickness} Q${endX-3} ${42-thickness*.85} ${endX+7} 47 Q${endX-4} 42 46 46 Q23 49 15 74Z`));
    annotate('cap',45,46-thickness*.48,11);
  }
  add('sirloin',tissue('sirloin',`M69 42 Q94 30 118 46 Q142 63 143 84 Q126 87 112 70 Q95 50 69 46Z`));
  annotate('sirloin',110,56,11);
  add('plate',cutOutline('plate',wall.band(.49,.98,-3,27)));
  add('backribs',cutOutline('backribs',wall.band(.04,.48,-8,8)));
  add('shortRange',cutOutline('shortRange',wall.band(.46,.85,3,28)));
  add('flankzone',cutOutline('flankzone',`M${W+8} 171 Q${W+31} 255 86 ${floor+8} Q58 ${floor+23} 5 ${floor+25} L6 ${floor-1} Q${W-10} 284 ${W-11} 182Z`));

  const definitions=`<defs><clipPath id="right-half"><rect x="${cx}" y="20" width="${cx}" height="329"/></clipPath>
    <linearGradient id="join-chuck"><stop offset="0" stop-color="${P.chuck.color}"/><stop offset="1" stop-color="${P.eye.color}"/></linearGradient>
    <linearGradient id="join-eye"><stop offset="0" stop-color="${P.eye.color}"/><stop offset="1" stop-color="${P.striploin.color}"/></linearGradient></defs>`;
  const diagram=state.half?`<g clip-path="url(#right-half)">${stack.join('')}</g>${line(`M${cx} 29 V${floor+29}`,'#a6b2a4',1,'stroke-dasharray="3 5"')}`:stack.join('');
  const cavityX=state.half ? (state.nameMode==='english'?32:61) : 0;
  if(state.cavity) labels.push(txt(cx+cavityX,231,!thor?'腹腔':q>=8.5?'胸腹交界':'胸腔',15,'cavityLabel'));
  const orientation=txt(cx,16,'背侧 ↑',13)+txt(cx,362,'腹侧 ↓',13)
    +txt(12,29,state.half?'正中线分半':'牛左',12,'hint','start')+txt(468,29,'牛右',12,'hint','end');
  $('cross').innerHTML=definitions+diagram+labels.join('')+orientation;
}
