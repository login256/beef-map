'use strict';

const defaultPreset=presets.find(p=>p.id==='steaks');
function fresh() {
  return {n:8,gap:false,half:false,xray:false,labels:true,outline:true,guide:true,cavity:true,
    showRanges:false,showDetails:true,step:5,preset:defaultPreset.id,focus:'eye',regionalLabel:'',nameMode:'steak',term:null,
    visible:new Set([...defaultPreset.boneIds,...ranges,...defaultPreset.ids]),manualBones:new Set()};
}
let state=fresh(), timer=null, mobileControlsOpen=false;
const switches=['xray','labels','outline','guide','cavity','showRanges','showDetails'];
const narrowLayout=window.matchMedia('(max-width:850px)');
const sourceLabels={
  cn:'国标 27643', cnCuts:'国标 17238', cnTerms:'国标 19480', fineCuts:'精细分割规范',
  chuckEyeRoll:'上脑眼肉卷', chuckEyeSteak:'近肋端牛排', ribeyeFilet:'肋眼心', capSteak:'肋眼盖',
  stripSteak:'美式 Strip Steak', twStrip:'纽约客商品名', ukStrip:'英式 Sirloin', auStrip:'澳式 Sirloin',
  filet:'菲力牛排', topBlade:'带筋板腱', flatIron:'去筋熨斗牛排', centerSirloin:'中心切规格',
  flanken:'美式横切小排', shortRibCut:'牛仔骨切法', brisketCut:'前胸两块胸肌', usRetail:'美国餐饮分割图', muscles:'肌肉名称对照', cfiaSpecs:'CFIA 采购规格', uyCuts:'中英分割手册',
  skirtGuide:'澳洲红肉课堂', tradeGuide:'膈肌分割图', hangerMenu:'香港封门柳商品名', topSirloin:'上后腰脊商品名',
  ca:'CFIA 分割手册', us:'USDA IMPS', un:'UNECE 骨骼图', atlas:'实物切面', shoulder:'牛肩实物切面',
  dyce:'兽医解剖学', thorax:'反刍动物解剖', loin:'腰大肌定位', cap:'眼肉分割图', skirt:'外裙肉规格',
  chao:'潮州团体标准', chaoLocal:'潮州地方标准 · 表 2、图 A.19',
  chaoVisit:'官塘店家访谈', hotpotGuide:'火锅部位图解', fat:'前胸取材说明'
};
const refs=ids=>ids.map(id=>`<a href="${esc(sources[id][1])}" title="${esc(sources[id][0])}" target="_blank" rel="noopener noreferrer">${esc(sourceLabels[id])}</a>`).join('');
const dot=id=>`<span class="dot" aria-hidden="true" style="background:${P[id].color}"></span>`;
function titleForSection() {
  const n=state.n;
  if(state.gap) return `${tag(n)}–${tag(n+1)} · 第 ${n} 肋间隙`;
  return n<=13?`${tag(n)} · 第 ${n} 肋`:`${tag(n)} · 第 ${n-13} 腰椎`;
}
function sectionDescription() {
  const q=station(state.n,state.gap);
  const name=id=>{
    const label=illustratedName(id,state.nameMode,state.n);
    return state.nameMode==='english'?' '+label+' ':label;
  };
  if(state.nameMode==='hotpot') {
    if(q<landmarks.chuckRib) return '前肩靠近后颈的脖仁。匙仁位于脖仁下方，匙柄又在匙仁下方。侧视图标出两处方位，截面按实际画出的组织标名。';
    if(q<=landmarks.ribLoin) return '吊龙沿背脊取材，旁边带脂的部分叫吊龙伴。图中用肋背的眼肉心和上盖帮助辨认这两个位置。';
    return '腰背的外脊在上，深层的里脊在下。潮州地方标准称里脊为吊龙，餐饮中也用吊龙指背脊长条肉。';
  }
  if(q===landmarks.chuckRib) {
    const pair=state.nameMode==='english' ? 'Chuck Eye Roll 与 Ribeye ' : '上脑与眼肉';
    return pair+'在这里交界。两边的背最长肌相连，开关两个部位可看同一块肌肉如何换商品名称。';
  }
  if(q===landmarks.ribLoin) {
    const pair=state.nameMode==='english' ? ' Ribeye 与 Strip Loin ' : '眼肉和外脊';
    return '这里是'+pair+'的分割线。背最长肌从胸段继续向腰段延伸，下方也是胸腹肉与后腹区的交界。';
  }
  if(q<landmarks.chuckRib) return q<1.5?`前胸。背侧可以找到${name('chuck')}，胸骨两旁是${name('brisket')}。`:`前胸。${name('chuck')}靠背侧，${name('chuckShort')}贴在肋骨外侧，${name('brisket')}更靠近胸骨。`;
  if(q<landmarks.ribLoin) {
    const short=q<8.5?`肋骨外侧还可见${name('short')}的取材位置。`:q<10.5?'此处已越过胸腹小排 123A，仍在通用小排 123 的可选范围。':'此处已越过本图两种小排的取材肋段。';
    return `${name('eye')}在棘突旁，${name('cap')}沿它的背侧包覆。`+short;
  }
  if(state.n===13) {
    const tip=state.nameMode==='english' ? name('tender') : name('tender')+'的细端';
    return `最后一对肋骨。北美前腰脊包括第 13 肋，${tip}位于末肋内侧。`;
  }
  if(state.n>=18) return `临近髋骨。臀中肌前端与腰最长肌可在同一层位出现，${name('tender')}位于横突下方。前腰脊和后腰脊的实际切线以髋骨为参照。`;
  return `腰椎横突上方是${name('striploin')}，下方靠近脊柱的是${name('tender')}。带骨横切时，两者可同在一块 T 骨牛排中。`;
}
function referencePosition(id) {
  const n=P[id].jump;
  if(n===null) return '侧视图';
  return id==='inter' ? tag(n)+'–'+tag(n+1)+' 肋间' : tag(n)+' 截面';
}
function sectionRange(id) {
  if(P[id].jump===null) return '仅侧视图';
  if(id==='inter') return '第 1 至第 12 肋间隙';
  const levels=[];
  for(let n=1;n<=19;n++) {
    if(inSection(id,n,false)) levels.push(tag(n));
    if(n<13 && inSection(id,n,true)) levels.push(tag(n)+'/'+tag(n+1)+' 肋间');
  }
  return levels[0]+' 至 '+levels[levels.length-1];
}
function drawDetails() {
  const panel=$('details'), p=P[state.focus], entry=state.term;
  panel.hidden=!state.showDetails;
  const identity=JSON.stringify([p.id,state.nameMode,entry?.name,state.regionalLabel]);
  if(panel.hidden || panel.dataset.identity===identity) return;
  panel.dataset.identity=identity;
  if(entry) {
    const targetMode=entry.kind==='潮汕火锅' && state.nameMode==='hotpot'?'place':state.nameMode;
    const targets=entry.ids.map(id=>`<button type="button" data-profile="${id}">${dot(id)}${esc(choiceName(id,targetMode))}</button>`).join('');
    const sources=entry.refs.length?entry.refs:[...new Set(entry.ids.flatMap(partSources))];
    panel.innerHTML=`<div class="detailHead"><div><span class="detailKind">${esc(entry.kind)} · 部位详情</span>
      <h2 id="detailName" tabindex="-1">${esc(entry.name)}</h2>${entry.aliases?.length?`<small>也叫${esc(entry.aliases.join('、'))}</small>`:''}</div></div>
      <p>${esc(entry.desc)}</p><div class="linkedParts" aria-label="相关部位">${targets}</div>
      <details class="detailRefs"><summary>核对依据</summary><div class="refLinks">${refs(sources)}</div></details>`;
    return;
  }
  const mapping=cutNames[p.id];
  const region=regions.find(r=>r.ids.includes(p.id))?.name || p.scope;
  const comparisons=mapping ? `<dl class="detailNames">${nameKeys.map(key=>`<div${key===state.nameMode?' class="currentName"':''}><dt>${nameModes[key]}</dt>
    <dd>${nameCell(p.id,key)}</dd></div>`).join('')}</dl>` : '';
  const title=state.nameMode==='hotpot'?choiceName(p.id,'hotpot'):partName(p.id,state.nameMode);
  const englishHeading=state.nameMode==='english' && mapping;
  const subtitle=englishHeading ? `<small>${esc(mapping.steak)}</small>` : `<small lang="en">${esc(p.en)}</small>`;
  const hotpotNotes=state.nameMode==='hotpot' && mapping ? hotpotByPart[p.id].map(d=>
    `<p><strong>${esc(d.name)}</strong>${esc(d.desc)}</p>`).join('') : '';
  panel.innerHTML=`<div class="detailHead"><div><span class="detailKind">${esc(region)} · 部位详情</span>
    <h2 id="detailName" tabindex="-1"${englishHeading?' lang="en"':''}>${dot(p.id)}${esc(title)}</h2>${subtitle}</div>
    <button data-jump="${p.id}">定位到${referencePosition(p.id)}</button></div>${comparisons}
    ${hotpotNotes}
    ${mapping?`<p><strong>名称对应</strong>${esc(mapping.note)}</p>`:''}
    <p><strong>图中位置</strong>${esc(p.desc)}</p>
    <p><strong>图示范围</strong>${esc(sectionRange(p.id))}</p>
    <details class="detailRefs"><summary>核对依据</summary><div class="refLinks">${refs(partSources(p.id))}</div></details>`;
}
function render() {
  drawSide(); drawCross();
  const n=state.n, title=titleForSection();
  $('sliceTitle').textContent=title; $('sliceSelect').value=n; $('sliceSlider').value=n;
  $('sliceSlider').setAttribute('aria-valuetext',title);
  $('prevSlice').disabled=n===1; $('nextSlice').disabled=n===19;
  $('gap').checked=state.gap; $('gap').disabled=n>=13;
  $('halfBtn').setAttribute('aria-pressed',String(state.half));
  $('halfBtn').textContent=state.half?'看完整截面':'只看右半';
  $('crossTitle').textContent=title;
  $('crossHeading').textContent=n>13?'腰椎横截面':state.gap?'胸段截面 · 肋间投影':'胸段截面 · 沿肋投影';
  $('crossSubtitle').textContent=n>13?'腰椎横断 · 从尾向头看':state.gap?'肋间投影 · 从尾向头看':'沿肋投影 · 从尾向头看';
  const seeScapula=state.visible.has('scapula') && inSection('scapula',n,state.gap);
  const seeBlade=state.visible.has('blade') && inSection('blade',n,state.gap);
  $('crossDesc').textContent=sectionDescription()+(seeScapula?' 胸廓外上方的金色薄片是肩胛骨。':'')+
    (seeBlade?` 紫色的「${partName('blade',state.nameMode,n)}」贴在肩胛骨朝体表的一面。`:'');
  $('crossNote').textContent=n>13?'腰椎、外脊和里脊的相对位置用于定位。左右肌肉作对称简化，截面积为示意。':
    state.gap?'肋间投影展开所选两肋之间的胸壁，便于看肋间肌。脊柱保留作方位参照。':
    '胸段沿同一根斜行肋骨展开，能同时比较背端、外侧和内侧的肉。实际横切一刀只会截到肋骨的一部分。';
  for(const b of $('strip').children) b.setAttribute('aria-pressed',String(Number(b.dataset.n)===n));
  const active=$('strip').querySelector('[aria-pressed=true]');
  if(active && $('strip').clientWidth && $('strip').scrollWidth>$('strip').clientWidth)
    $('strip').scrollLeft=Math.max(0,active.offsetLeft-$('strip').offsetLeft-$('strip').clientWidth/2+active.offsetWidth/2);
  const available=parts.filter(p=>inSection(p.id,n,state.gap) && (!ranges.includes(p.id)||state.showRanges));
  $('crossParts').innerHTML=available.map(p=>{
    const name=choiceName(p.id,state.nameMode,n);
    return `<button type="button" class="chip" data-cross-toggle="${p.id}" aria-pressed="${state.visible.has(p.id)}">${dot(p.id)}${esc(name)}</button>`;
  }).join('');
  for(const id of [...meats,...bones]) {
    $('check-'+id).checked=state.visible.has(id);
    $('row-'+id).classList.toggle('focused',state.focus===id);
    $('row-'+id).classList.toggle('dim',state.visible.has(id)&&depthFor[id]>state.step);
  }
  for(const id of ranges) $('range-'+id).checked=state.visible.has(id);
  $('rangeOptions').hidden=!state.showRanges;
  $('stepSlider').value=state.step;
  $('stepCount').textContent=`${state.step} / 5 · ${depths[state.step][0]}`;
  $('stepSlider').setAttribute('aria-valuetext',depths[state.step][0]);
  $('stepText').textContent=depths[state.step][1];
  const projected=state.step>=3 && !state.xray && meats.some(id=>depthFor[id]===1 && state.visible.has(id));
  const sideHint=projected?'淡绿色和虚线标出深层肌肉。与肋骨或外层肌肉重叠时，只显示靠近体表的部位。':'侧面深度 · '+depths[state.step][0];
  $('sideDepthHint').textContent=state.regionalLabel?`${state.regionalLabel} · ${sideHint}`:sideHint;
  $('prevStep').disabled=state.step===0; $('nextStep').disabled=state.step===5;
  $('meatCount').textContent=`${meats.filter(id=>state.visible.has(id)).length} / ${meats.length}`;
  const selectedBones=bones.filter(id=>state.visible.has(id)).length;
  $('boneCount').textContent=selectedBones ? `已选 ${selectedBones} / ${bones.length}` : '未显示';
  $('presetDesc').textContent=presets.find(p=>p.id===state.preset).desc;
  for(const b of $('presets').querySelectorAll('button')) b.setAttribute('aria-pressed',String(b.dataset.preset===state.preset));
  for(const b of $('nameSwitch').children) b.setAttribute('aria-pressed',String(b.dataset.mode===state.nameMode));
  for(const id of switches) $(id).checked=state[id];
  $('selectionDetail').textContent='查看「'+(state.term?.name || choiceName(state.focus,state.nameMode))+'」详情';
  drawDetails();
}
function compareLayout() {
  document.querySelector('.workspace').classList.toggle('controls-open',mobileControlsOpen);
  $('mobileControlsToggle').setAttribute('aria-expanded',String(mobileControlsOpen));
  $('mobileControlsToggle').innerHTML=(mobileControlsOpen?'收起控制':'更多控制')+' <span aria-hidden="true">'+(mobileControlsOpen?'⌃':'⌄')+'</span>';
  $('side').setAttribute('viewBox',narrowLayout.matches&&!mobileControlsOpen?'0 0 740 296':'0 0 740 355');
}
function applyPreset(id) {
  const preset = presets.find(p => p.id === id);
  applyPresetLayers(state,preset);
  state.regionalLabel=''; state.term=null;
  if (preset.ids !== null) {
    if (!preset.ids.includes(state.focus)) state.focus = preset.ids[0] ?? bones.find(bone=>state.visible.has(bone)) ?? 'spine';
    // Leave an already useful comparison in place when choosing a region.
    const landmark = id==='chest' ? 'blade' : id==='limb' ? 'sirloin' : null;
    if(landmark && !inSection(landmark,state.n,state.gap))
      setSlicePosition(P[landmark].jump,false);
  }
  render();
}
function setSlicePosition(n, gap) {
  state.n = Math.max(1, Math.min(n, 19));
  state.gap = state.n < 13 && gap;
}
function selectSlice(n,gap=state.gap) {
  setSlicePosition(n, gap);
  state.regionalLabel=''; state.term=null;
  render();
}
function togglePart(id,enabled) {
  if(meats.includes(id)) changeCuts(state,[id],enabled);
  else if(bones.includes(id)) setManualBone(state,id,enabled);
  else setVisible(state,id,enabled);
  state.focus=id; state.regionalLabel=''; state.term=null;
  render();
}
function focusPart(id,openDetails=false) {
  state.focus=id; state.regionalLabel=''; state.term=null;
  render();
  if(openDetails) showCurrentDetails();
}
function showCurrentDetails() {
  state.showDetails=true;
  $('showDetails').checked=true;
  drawDetails();
  $('detailName').focus({preventScroll:true});
  $('details').scrollIntoView({block:'center'});
}
function locate(ids,n,gap=false,region='',entry=null) {
  stopPlay();
  state.focus=ids[0]; state.regionalLabel=region; state.term=entry;
  const cuts=ids.filter(id=>meats.includes(id));
  if(cuts.length) changeCuts(state,cuts,true);
  for(const id of ids) {
    if(!meats.includes(id)) state.visible.add(id);
    if(ranges.includes(id)) state.showRanges=true;
    if(depthFor[id]>state.step) state.step=depthFor[id];
  }
  if(n!==null) setSlicePosition(n,gap);
  render();
  const target=n===null?$('sidePanel'):$('crossPanel');
  target.scrollIntoView({block:'start'});
}
function locatePart(id) {
  const p=P[id];
  locate([id],p.jump,id==='inter',p.scope===regional?'前胸取材区域':'');
}
function stopPlay() {
  if(timer!==null) clearInterval(timer);
  timer=null; $('play').textContent='自动播放';
}
function setStep(k) { state.step=Math.max(0,Math.min(5,k)); render(); }

// Named dishes and retail products can refer to several layers at once.
// A regional link opens an area without asserting an exact muscle synonym.
const term=(name,kind,desc,ids,n,button,region='',refs=[])=>({name,kind,desc,ids,n,button,region,refs});
const terms=[
  term('肉眼／肋眼／Ribeye','牛排商品','同一肋背段可同时切到眼肉心和眼肉盖。',['eye','cap'],8,'看眼肉心和盖'),
  term('Sirloin／沙朗','地区用名','英澳菜单上的 Sirloin Steak 常指外脊切出的西冷。美国分割里的 Sirloin 在它后方，常见牛排是 Top Sirloin Steak。',['striploin','sirloin'],null,'对照外脊和后腰脊','两种 Sirloin 的位置',['ukStrip','auStrip','stripSteak','topSirloin']),
  term('T 骨／T骨／T-bone','组合牛排','同一腰脊横切面内，带骨的外脊与里脊分居腰椎横突上下。',['striploin','tender','spine'],16,'看 L3 代表切面'),
  term('红屋／Porterhouse','组合牛排','来自前腰脊更靠后的一段，里脊截面一般比普通 T 骨大。',['striploin','tender','spine'],17,'看靠后的腰脊切面'),
  term('战斧／Tomahawk','带骨牛排','带长肋骨的眼肉牛排。可同时观察眼肉心、眼肉盖与肋骨。',['eye','cap','ribs'],8,'看带骨眼肉'),
  term('牛小排／Short Ribs','分割规格','肩胛小排 130 取第 2–5 肋，胸腹小排 123A 取第 6–8 肋。通用 123 允许在第 6–10 肋中选取。',['chuckShort','short','shortRange','ribs'],7,'对照两种小排','',['us']),
  term('牛仔骨／Flanken-Style Short Ribs','带骨切法','牛仔骨常见的切法是将带骨牛小排横着锯成薄片，一片里能看到几小段骨头。美式菜单称这种横切法为 Flanken-Style。',['chuckShort','short','ribs'],7,'看牛小排和肋骨','',['shortRibCut','flanken']),
  term('横膈膜／横隔膜／隔膜','烧肉菜单','外裙是沿肋骨的薄裙，吊挂牛排取靠脊柱的厚裙。点到内裙时，对应的肌肉是腹横肌。',['skirt','hanger'],9,'对照膈肌两处','',['cfiaSpecs','tradeGuide','skirtGuide']),
  term('牛腩／坑腩／崩沙腩','中式餐饮名称','牛腩可泛指适于焖炖的多种胸腹、肋部或腹壁肉。不同取料和刀法可有不同叫法。',['plate','flankzone'],null,'看胸腹和后腹区','牛腩 · 常见取材区'),
  term('肥牛／肥牛卷','商品名称','指肥瘦相间的薄切产品，胸腹肉和上脑都是可能的原料。',['plate','chuck'],null,'看原料举例','肥牛 · 取材举例'),
  ...hotpotDishes,
  term('金钱腱','中式分割','国内精细分割可从前腱另取金钱腱。图中定位前肢作为参照，各地零售修割有差异。',['shank','forelimb'],null,'看前肢区域','金钱腱 · 前肢区域参照',['fineCuts','cnCuts']),
  term('牛霖／米龙／大黄瓜条／小黄瓜条','中式分割','牛霖以股四头肌为主，米龙含半膜肌等，大、小黄瓜条分别以股二头肌、半腱肌为主。图中给出共同的大腿区域。',['round'],null,'看后腿区域','后腿分割 · 区域参照')
];
const searchKey=value=>value.normalize('NFKC').toLowerCase().replace(/橫/g,'横').replace(/隔膜/g,'膈膜').replace(/[\s./／·‐‑–—()-]/g,'');
function nameCell(id,key) {
  const note=comparisonNote(id,key);
  const label=esc(comparisonName(id,key));
  return (key==='english'?`<span lang="en">${label}</span>`:label)+(note?`<small>${esc(note)}</small>`:'');
}
function comparisonRow(id) {
  const item=cutNames[id];
  const cells=nameKeys.map(key=>{
    const classes=[key===state.nameMode?'currentName':'', key==='english'?'englishCell':''].filter(Boolean).join(' ');
    const active=classes?` class="${classes}"`:'';
    if(key==='steak') return `<th scope="row"${active}><button class="partLink" data-profile="${id}" aria-label="查看${esc(item.steak)}详情">${dot(id)}${esc(item.steak)}</button></th>`;
    return `<td data-label="${nameModes[key]}"${active}>${nameCell(id,key)}</td>`;
  }).join('');
  return `<tr data-profile="${id}">${cells}<td class="jumpCell"><button data-jump="${id}" aria-label="在${referencePosition(id)}定位${esc(item.steak)}">${referencePosition(id)}</button></td></tr>`;
}
function glossary(searchChanged=false) {
  const query=searchKey($('search').value);
  const matches=values=>values.some(value=>searchKey(value).includes(query));
  const foundTerms=terms.filter(t=>matches([t.name,...(t.aliases || []),t.kind,t.desc]));
  const related=new Set(terms.filter(t=>query && matches([t.name,...(t.aliases || [])])).flatMap(t=>t.ids));
  const groups=regions.map(r=>{
    const ids=r.ids.filter(id=>{
      const c=cutNames[id],p=P[id];
      return related.has(id) || matches([...nameKeys.map(k=>comparisonName(id,k)),...c.aliases,p.cn,p.en,r.name]);
    });
    return ids.length?`<tbody><tr class="regionRow"><th colspan="${nameKeys.length+1}" scope="rowgroup">${esc(r.name)}</th></tr>${ids.map(comparisonRow).join('')}</tbody>`:'';
  }).join('');
  const headers=nameKeys.map(k=>`<th scope="col"${k===state.nameMode?' class="currentName"':''}>${nameModes[k]}</th>`).join('');
  $('nameTable').innerHTML=`<thead><tr>${headers}<th scope="col">图中位置</th></tr></thead>${groups}`;
  $('nameTableWrap').hidden=!groups;
  const landmarks=[...bones,...ranges].map(id=>P[id]).filter(p=>matches([p.cn,p.en,p.desc]));
  $('glossgrid').innerHTML=foundTerms.map(t=>`<article class="entry"><h3>${esc([t.name,...(t.aliases || [])].join('／'))}</h3><small>${esc(t.kind)}</small>
    <p>${esc(t.desc)}</p><button data-term="${terms.indexOf(t)}">${esc(t.button)}</button></article>`).join('');
  $('landmarkList').innerHTML=landmarks.map(p=>`<article class="entry"><h3>${dot(p.id)}${esc(p.cn)}</h3>
    <p>${esc(p.desc)}</p><button data-jump="${p.id}">定位到${referencePosition(p.id)}</button></article>`).join('');
  for(const [panel,count,total] of [['termPanel','termCount',foundTerms.length],['landmarkPanel','landmarkCount',landmarks.length]]) {
    $(panel).hidden=!total;
    $(count).textContent=total+' 项';
    if(searchChanged) $(panel).open=!!query && total>0;
  }
  $('noMatches').hidden=!!groups||!!foundTerms.length||!!landmarks.length;
}
function row(id) {
  const name=choiceName(id,state.nameMode);
  return `<div class="layer" id="row-${id}"><label><input type="checkbox" id="check-${id}" data-toggle="${id}" aria-label="显示${esc(name)}">${dot(id)}</label><button data-p="${id}">${esc(name)}</button></div>`;
}
function updateNames() {
  $('hotpotHint').hidden=state.nameMode!=='hotpot';
  $('englishHint').hidden=state.nameMode!=='english';
  $('groups').innerHTML=regions.map(({name,ids})=>`<div class="group"><div class="group-title">${esc(name)}</div>${ids.map(row).join('')}</div>`).join('');
  glossary();
}
$('nameSwitch').innerHTML=nameKeys.map(key=>`<button type="button" data-mode="${key}" aria-pressed="false">${nameModes[key]}</button>`).join('');
$('boneGroups').innerHTML=bones.map(row).join('');
$('rangeOptions').innerHTML=ranges.map(id=>`<label><input type="checkbox" id="range-${id}" data-toggle="${id}">${dot(id)}${esc(P[id].cn)}</label>`).join('');
function presetButton(p) {
  return `<button type="button" data-preset="${p.id}" aria-pressed="false">${esc(p.name)}</button>`;
}
$('presets').innerHTML=presets.map(presetButton).join('');
$('sliceSelect').innerHTML=Array.from({length:19},(_,i)=>`<option value="${i+1}">${tag(i+1)} · ${i<13?'第 '+(i+1)+' 肋':'第 '+(i-12)+' 腰椎'}</option>`).join('');
$('strip').innerHTML=Array.from({length:19},(_,i)=>`<button data-n="${i+1}" aria-pressed="false">${tag(i+1)}</button>`).join('');
$('search').addEventListener('input',()=>glossary(true));
$('selectionDetail').onclick=showCurrentDetails;
$('sideReset').onclick=()=>{stopPlay();state=fresh();$('boneOptions').open=false;updateNames();render();};
$('prevSlice').onclick=()=>selectSlice(state.n-1); $('nextSlice').onclick=()=>selectSlice(state.n+1);
$('sliceSelect').onchange=e=>selectSlice(Number(e.target.value));
$('sliceSlider').oninput=e=>selectSlice(Number(e.target.value));
$('gap').onchange=e=>selectSlice(state.n,e.target.checked);
$('halfBtn').onclick=()=>{state.half=!state.half;render();};
$('prevStep').onclick=()=>{stopPlay();setStep(state.step-1);};
$('nextStep').onclick=()=>{stopPlay();setStep(state.step+1);};
$('stepSlider').oninput=e=>{stopPlay();setStep(Number(e.target.value));};
$('bonesOnly').onclick=()=>{bones.forEach(id=>setManualBone(state,id,true));render();};
$('hideBones').onclick=()=>{bones.forEach(id=>setManualBone(state,id,false));render();};
$('play').onclick=()=>{
  if(timer!==null){stopPlay();return;}
  if(state.step===5) setStep(0);
  $('play').textContent='暂停';
  timer=setInterval(()=>{setStep(state.step+1);if(state.step===5) stopPlay();},900);
};
for(const id of switches) $(id).onchange=e=>{state[id]=e.target.checked;render();};
document.addEventListener('change',e=>{
  const id=e.target.dataset.toggle;
  if(id) togglePart(id,e.target.checked);
});
document.addEventListener('click',e=>{
  const element=e.target.closest('[data-preset],[data-mode],[data-cross-toggle],[data-n],[data-slice],[data-p],[data-part],[data-jump],[data-profile],[data-term],[data-dish]');
  if(!element) return;
  const d=element.dataset;
  if(d.mode) {
    state.nameMode=d.mode;
    updateNames(); render();
    return;
  }
  if(d.preset) return applyPreset(d.preset);
  if(d.crossToggle) {
    togglePart(d.crossToggle,!state.visible.has(d.crossToggle));
    $('crossParts').querySelector(`[data-cross-toggle="${d.crossToggle}"]`)?.focus({preventScroll:true});
    return;
  }
  if(d.n||d.slice) return selectSlice(Number(d.n||d.slice),false);
  if(d.jump) return locatePart(d.jump);
  if(d.profile) return focusPart(d.profile,true);
  if(d.dish) {
    const dish=hotpotDishes.find(item=>item.name===d.dish);
    state.focus=dish.ids[0]; state.term=dish; state.regionalLabel=dish.region;
    render(); showCurrentDetails();
    return;
  }
  if(d.term!==undefined) {const t=terms[Number(d.term)];return locate(t.ids,t.n,false,t.region,t);}
  focusPart(d.p||d.part);
});
document.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.matches('svg [tabindex]')){
    e.preventDefault();
    const svg=e.target.ownerSVGElement, data=e.target.dataset;
    e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    if(data.dish) return; // The regional callout moves focus to its detail heading.
    const selector=data.slice?`[data-slice="${data.slice}"][tabindex]`:`[data-part="${data.part}"]`;
    svg.querySelector(selector)?.focus({preventScroll:true});
  }
});
$('mobileControlsToggle').onclick=()=>{mobileControlsOpen=!mobileControlsOpen;compareLayout();};
if(narrowLayout.addEventListener) narrowLayout.addEventListener('change',compareLayout);
else narrowLayout.addListener(compareLayout);
updateNames(); render(); compareLayout();
