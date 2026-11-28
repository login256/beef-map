'use strict';

const defaultPreset=presets.find(p=>p.id==='steaks');
function fresh() {
  return {n:8,gap:false,half:false,xray:false,labels:true,outline:true,guide:true,cavity:true,
    showRanges:false,showDetails:true,step:5,preset:defaultPreset.id,focus:'eye',regionalLabel:'',nameMode:'steak',term:null,
    visible:new Set([...defaultPreset.boneIds,...ranges,...defaultPreset.ids]),manualBones:new Set()};
}
let state=fresh(), timer=null, mobileControlsOpen=false;
let tableView='quick', reading=null;
const switches=['xray','labels','outline','guide','cavity','showRanges','showDetails'];
const narrowLayout=window.matchMedia('(max-width:850px)');
const sourceLabels={
  cn:'国标 27643', cnCuts:'国标 17238', cnTerms:'国标 19480', fineCuts:'精细分割规范',
  ribeyeRoll:'整条眼肉', ukFillet:'英式菲力', auCutGuide:'澳美分割对照', onglet:'Onglet 用法', triSteak:'三角牛排别名',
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
function mapJumpText(id) {
  return P[id].jump===null ? '查看侧视图' : '查看 '+referencePosition(id);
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
function englishTermsList(terms) {
  return `<dl class="englishTerms">${terms.map(([name,meaning])=>
    `<div><dt lang="en">${esc(name)}</dt><dd>${esc(meaning)}</dd></div>`).join('')}</dl>`;
}
function publicNameFacts(id) {
  const c=cutNames[id];
  const same=c.place===c.cut && c.relation==='国标部位';
  const muscleLabel={eye:'眼心肌肉',chuck:'图中背肌',sirloin:'中心切肌肉',chuckShort:'主要肉层',short:'主要肉层',fat:'组织'}[id] || '主要肌肉';
  const facts=[[same?'部位与中式分割':'通俗部位',c.place],[muscleLabel,c.muscle]];
  if(!same && c.relation!=='潮汕叫法') {
    const cutLabel={'中文贸易名':'中文贸易名','粤港叫法':'粤港叫法','所属大块':'中式分割大块'}[c.relation] || '中式分割';
    facts.push([cutLabel,c.cut]);
  }
  const fields=facts.map(([label,value])=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`);
  const dishes=hotpotByPart[id];
  if(dishes.length) {
    const names=dishes.map(d=>`<a class="dishLink" href="${detailHash(null,d)}" data-read-term="${terms.indexOf(d)}">${esc(d.name)}</a>`+
      (id==='fat'?'':`<span class="dishScope">（${esc(d.cuts[id])}）</span>`));
    fields.push(`<div><dt>潮汕火锅</dt><dd>${names.join('、')}</dd></div>`);
  }
  return `<dl class="cutFacts">${fields.join('')}</dl>`;
}

function detailHash(id,entry) {
  return entry ? '#term-'+encodeURIComponent(entry.name) : '#part-'+id;
}
function termDetail(entry,headingId) {
  const targetMode=entry.kind==='潮汕火锅' && state.nameMode==='hotpot'?'place':state.nameMode;
  const targets=entry.ids.map(id=>`<button type="button" data-profile="${id}">${dot(id)}${esc(choiceName(id,targetMode))}</button>`).join('');
  const sources=entry.refs.length ? entry.refs : [...new Set(entry.ids.flatMap(partSources))];
  const aliases=entry.aliases?.length ? `<p class="detailSubtitle">${esc(entry.aliases.join(' · '))}</p>` : '';
  return `<div class="detailMast"><p class="detailKind">${esc(entry.kind)}</p>
      <button type="button" class="mapJump" data-term="${terms.indexOf(entry)}">${esc(entry.button)}</button></div>
    <h2 id="${headingId}" class="profileTitle" tabindex="-1">${esc(entry.name)}</h2>${aliases}
    <p class="detailLead">${esc(entry.desc)}</p>
    <div class="linkedParts"><h3>相关部位</h3>${targets}</div>
    <details class="termSources"><summary>参考资料</summary><div class="refLinks">${refs(sources)}</div></details>`;
}
function drawDetails() {
  const {id,entry}=reading || {id:state.focus,entry:state.term};
  const panel=$('details'), p=P[id];
  $('dictionary').hidden=panel.hidden=!state.showDetails;
  const identity=JSON.stringify([id,state.nameMode,entry?.name]);
  if(panel.hidden || panel.dataset.identity===identity) return;
  panel.dataset.identity=identity;
  markIndexEntry(detailHash(id,entry));
  panel.innerHTML=profileHTML(p,entry,'detailName');
}
function profileHTML(p,entry,headingId) {
  if(entry) return termDetail(entry,headingId);
  const c=cutNames[p.id], profile=cutProfiles[p.id];
  const region=regions.find(r=>r.ids.includes(p.id))?.name || p.scope;
  const title=state.nameMode==='hotpot'?choiceName(p.id,'hotpot'):partName(p.id,state.nameMode);
  const englishTitle=c && state.nameMode==='english';
  const primary=c ? `<span lang="en" data-english-main>${esc(c.english)}</span>` : `<span lang="en">${esc(p.en)}</span>`;
  const subtitle=englishTitle ? esc(c.steak) : (c && title!==c.steak ? esc(c.steak)+' · ' : '')+primary;
  const termsSection=profile?.terms.length ? `<section class="otherNames" aria-label="菜单与分割用名">
    <h3>菜单与分割用名</h3>${englishTermsList(profile.terms)}</section>` : '';
  const headline=englishTitle?primary:esc(title);
  const position=c ? `<details class="positionNote"><summary>图中位置与范围</summary>
    <p>${esc(p.desc)}</p><p class="mapRange">图示范围 · ${esc(sectionRange(p.id))}</p></details>` :
    `<span class="mapRange">图示范围 · ${esc(sectionRange(p.id))}</span>`;
  return `<div class="detailMast"><p class="detailKind">部位图鉴 <span aria-hidden="true">/</span> ${esc(region)}</p>
      <button type="button" class="mapJump" data-jump="${p.id}">${mapJumpText(p.id)}</button></div>
    <div class="detailLayout${termsSection?' hasTerms':''}"><div class="detailStory">
      <h2 id="${headingId}" class="profileTitle" tabindex="-1"${englishTitle?' lang="en"':''}>${dot(p.id)}${headline}</h2>
      <p class="detailSubtitle">${subtitle}${p.id==='fat'?' <small>英文释义</small>':''}</p>
      <p class="detailLead">${esc(profile?.intro || p.desc)}</p>${c?publicNameFacts(p.id):''}
    </div>${termsSection}</div>
    <div class="detailFoot">${position}<a class="sourceCredit" href="./about.html#ref-${p.id}">参考资料</a></div>`;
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
function focusPart(id) {
  state.focus=id; state.regionalLabel=''; state.term=null;
  render();
}
function showCurrentDetails() {
  readEntry(state.focus,state.term,{record:true,arrive:true});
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
  $('returnToLookup')?.focus({preventScroll:true});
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
function term(name,aliases,kind,desc,ids,n,button,region='',refs=[],keywords=[]) {
  return {name,aliases,kind,desc,ids,n,button,region,refs,keywords};
}
const terms=[
  term('肉眼',['肋眼','Ribeye'],'牛排','一片肉眼通常既有中央的眼心，也有沿外缘弯曲的眼盖。顺着两者之间的脂肪缝，就能找到分界。',['eye','cap'],8,'看眼心和眼盖'),
  term('沙朗',['Sirloin'],'地区用名','英澳菜单上的 Sirloin Steak 常指外脊切出的西冷。美式分割把 Sirloin 放在它后方，常见牛排是 Top Sirloin Steak。',['striploin','sirloin'],null,'对照两处位置','两种 Sirloin 的位置',['ukStrip','auStrip','stripSteak','topSirloin']),
  term('T 骨牛排',['T-Bone Steak'],'组合牛排','腰脊横切时留下 T 形的骨头，两侧分别带外脊和里脊。同一片牛排里就能尝到西冷与菲力。',['striploin','tender','spine'],16,'看 T 骨截面'),
  term('红屋牛排',['Porterhouse Steak'],'组合牛排','红屋和 T 骨都带外脊与里脊。红屋取靠近腰脊后端的一段，这里的里脊较粗，切下来的一侧菲力也更大。',['striploin','tender','spine'],17,'看腰脊后段'),
  term('战斧牛排',['Tomahawk Steak'],'带骨牛排','肉来自肋眼，长柄是保留下来的一段肋骨。绕着骨头可以找到眼心和眼盖。',['eye','cap','ribs'],8,'看带骨肋眼'),
  term('牛小排',['Short Ribs'],'肋部分割','前段的肩胛小排和靠后的胸腹小排都叫牛小排。图中两种常见规格分别取第 2–5 肋和第 6–8 肋。',['chuckShort','short','shortRange','ribs'],7,'对照两种小排','',['us']),
  term('牛仔骨',['Flanken-Style Short Ribs'],'带骨切法','带骨小排横着锯成薄片，一片里便能看到几段小骨头。牛仔骨常见的就是这种切法。',['chuckShort','short','ribs'],7,'看小排和肋骨','',['shortRibCut','flanken']),
  term('横膈膜',['横隔膜','隔膜'],'烧肉菜单','沿肋骨内侧的是外裙，又叫薄裙。靠近脊柱、较厚的膈脚可做吊挂牛排。另有一块内裙取自腹壁的腹横肌。',['skirt','hanger'],9,'对照膈肌两处','',['cfiaSpecs','tradeGuide','skirtGuide']),
  term('牛腩',[],'中式肉铺','肉铺的牛腩可以取肋部、胸腹或腹壁的多种肉，坑腩、崩沙腩等名称还涉及当地的取料和修割习惯。',['plate','flankzone'],null,'看常见取材区','牛腩 · 常见取材区',[],['坑腩','崩沙腩']),
  term('肥牛卷',['肥牛'],'薄切商品','肥牛卷是肥瘦相间的薄切产品。胸腹肉和上脑都可以切成肥牛卷，单凭商品名很难定位到一块肌肉。',['plate','chuck'],null,'看两种原料','肥牛 · 取材举例'),
  ...hotpotDishes,
  term('金钱腱',[],'中式肉铺','前腱还可按肌束细分，金钱腱就是其中一种取法。各地肉铺的修割习惯略有差异。',['shank','forelimb'],null,'看前肢位置','金钱腱 · 前肢区域参照',['fineCuts','cnCuts']),
  term('后腿肉的细分',[],'中式分割','牛霖以股四头肌为主，米龙含半膜肌。大黄瓜条以股二头肌为主，小黄瓜条以半腱肌为主。它们都出自大腿，各有各的位置。',['round'],null,'看大腿取材区','后腿分割 · 区域参照',[],['牛霖','米龙','大黄瓜条','小黄瓜条'])
];
const searchKey=value=>value.normalize('NFKC').toLowerCase().replace(/橫/g,'横').replace(/隔膜/g,'膈膜').replace(/[\s,，./／·‐‑–—()-]/g,'');
const columnNames={steak:'常用中文名',english:'英文主名',place:'通俗部位',muscle:'主要肌肉',cut:'中式分割',hotpot:'潮汕火锅'};
// Keep dictionary navigation independent of the layers and slice selected on the map.
const dictionaryGroups=[
  ...regions.map(r=>({name:r.name,items:r.ids.map(partIndexItem)})),
  {name:'菜单与肉铺叫法',items:terms.filter(t=>t.kind!=='潮汕火锅').map(termIndexItem)},
  {name:'潮汕牛肉火锅叫法',items:terms.filter(t=>t.kind==='潮汕火锅').map(termIndexItem)},
  {name:'骨骼与分割范围',items:[...bones,...ranges].map(partIndexItem)}
];
function termIndexItem(entry) {
  return {name:entry.name,entry,keys:[...entry.aliases,...(entry.keywords || []),entry.kind]};
}
function partIndexItem(id) {
  const c=cutNames[id], p=P[id];
  const keys=c ? [...nameKeys.map(k=>comparisonName(id,k)),...c.aliases,...cutProfiles[id].terms.map(([name])=>name),p.cn,p.en] : [p.en];
  return {id,name:c?.steak || p.cn,keys};
}
function renderIndex() {
  const query=searchKey($('indexSearch').value.trim());
  const groups=dictionaryGroups.map(group=>{
    const groupMatch=query && searchKey(group.name).includes(query);
    const links=group.items.map(({id,entry,name,keys})=>{
      const alias=query && !searchKey(name).includes(query) && keys.find(key=>searchKey(key).includes(query));
      if(query && !groupMatch && !alias && !searchKey(name).includes(query)) return '';
      const data=entry ? `data-read-term="${terms.indexOf(entry)}"` : `data-profile="${id}"`;
      const hint=alias ? `<span class="indexSecondary">${esc(alias)}</span>` : '';
      return `<a class="indexLink" href="${detailHash(id,entry)}" ${data}>${esc(name)}${hint}</a>`;
    }).join('');
    return links ? `<div class="indexGroup"><h3>${esc(group.name)}</h3>${links}</div>` : '';
  }).join('');
  const list=$('indexList');
  list.innerHTML=groups || '<p class="indexEmpty" role="status">没有找到词条，试试其他中英文名称。</p>';
  list.scrollTop=0;
  const {id,entry}=reading || {id:state.focus,entry:state.term};
  markIndexEntry(detailHash(id,entry),false);
}
function markIndexEntry(hash,reveal=true) {
  const list=$('indexList');
  const old=list.querySelector('[aria-current]');
  const next=list.querySelector(`a[href="${CSS.escape(hash)}"]`);
  if(old!==next) old?.removeAttribute('aria-current');
  if(!next) return;
  next.setAttribute('aria-current','page');
  if(!reveal || !list.clientHeight) return;
  const box=next.getBoundingClientRect(), bounds=list.getBoundingClientRect();
  if(box.top<bounds.top) list.scrollTop+=box.top-bounds.top;
  else if(box.bottom>bounds.bottom) list.scrollTop+=box.bottom-bounds.bottom;
}
function readEntry(id,entry,{record=false,arrive=false,focus=false}={}) {
  const hash=detailHash(id,entry);
  if(record && location.hash!==hash) history.pushState(null,'',hash);
  reading={id,entry};
  state.showDetails=true;
  $('showDetails').checked=true;
  drawDetails();
  const title=$('detailName');
  if(focus || arrive) title.focus({preventScroll:true});
  const top=title.getBoundingClientRect().top;
  const header=$('dictionary').querySelector('.dictionaryHead');
  if(arrive || (focus && (top<header.offsetHeight || top>innerHeight-55))) {
    $('dictionary').scrollIntoView({block:'start',behavior:'instant'});
  }
}
const indexMedia=window.matchMedia('(max-width:760px)');
function dockIndex() {
  const dialog=$('indexDialog');
  if(!indexMedia.matches && dialog.open) dialog.close();
  $(indexMedia.matches?'sheetIndexDock':'indexDock').append($('entryIndex'));
}
dockIndex();
indexMedia.addEventListener('change',dockIndex);
$('indexSearch').addEventListener('input',renderIndex);
$('indexToggle').onclick=()=>{
  $('indexDialog').showModal();
  const current=$('indexList').querySelector('[aria-current]');
  if(current) markIndexEntry(current.getAttribute('href'));
};
$('indexClose').onclick=()=>$('indexDialog').close();
$('indexDialog').addEventListener('keydown',e=>{
  if(e.key==='Escape' && !e.isComposing) {
    e.preventDefault();
    e.currentTarget.close();
  }
});
$('indexDialog').onclick=e=>{
  if(e.target!==e.currentTarget) return;
  const rect=e.currentTarget.getBoundingClientRect();
  if(e.clientY<rect.top || e.clientY>rect.bottom || e.clientX<rect.left || e.clientX>rect.right) e.currentTarget.close();
};
function nameCell(id,key,query) {
  const name=comparisonName(id,key);
  if(key==='english') {
    const variants=cutProfiles[id].terms;
    const match=query && !searchKey(name).includes(query) && (variants.find(([term])=>searchKey(term).includes(query)) ||
      (/[a-z]/.test(query) && variants.find(([,meaning])=>searchKey(meaning).includes(query))));
    let sub=id==='fat'?'<small>英文释义</small>':'';
    if(tableView==='full' && variants.length) {
      sub+=`<details class="tableVariants"${match?' open':''}><summary>别名与切法</summary>${englishTermsList(variants)}</details>`;
    } else if(match) {
      sub+=`<small class="matchedName"><span lang="en">${esc(match[0])}</span> · ${esc(match[1])}</small>`;
    }
    return `<span lang="en" class="primaryEnglish" title="${esc(comparisonNote(id,'english'))}">${esc(name)}</span>${sub}`;
  }
  if(key==='hotpot' && !hotpotByPart[id].length) return '<span class="noEquivalent" aria-label="未收录专名" title="未收录专名">—</span>';
  const note=comparisonNote(id,key);
  return esc(name)+(note && note!=='国标部位'?`<small>${esc(note)}</small>`:'');
}
function comparisonRow(id,columns,query) {
  const item=cutNames[id];
  const cells=columns.map(key=>{
    const classes=[key===state.nameMode?'currentName':'',key+'Cell'].filter(Boolean).join(' ');
    if(key==='steak') {
      const alias=query && !searchKey(item.steak).includes(query) && item.aliases.find(value=>/[\u3400-\u9fff]/.test(value) && searchKey(value).includes(query));
      return `<th scope="row" class="${classes}"><a class="partLink" aria-expanded="false" href="#part-${id}" data-profile="${id}" aria-label="查看${esc(item.steak)}详情">${dot(id)}${esc(item.steak)}</a>${alias?`<small>${esc(alias)}</small>`:''}</th>`;
    }
    return `<td data-label="${columnNames[key]}" class="${classes}">${nameCell(id,key,query)}</td>`;
  }).join('');
  return `<tr data-profile="${id}">${cells}<td class="jumpCell"><button type="button" data-jump="${id}" aria-label="在${referencePosition(id)}定位${esc(item.steak)}">${referencePosition(id)}</button></td></tr>`;
}
function termCard(entry) {
  const i=terms.indexOf(entry);
  return `<article class="entry"><h3><a class="entryName" aria-expanded="false" href="${detailHash(null,entry)}" data-read-term="${i}">${esc(entry.name)}</a></h3>
    ${entry.aliases.length?`<span class="entryAlias">${esc(entry.aliases.join(' · '))}</span>`:''}
    <p>${esc(entry.desc)}</p><button type="button" class="mapText" data-term="${i}">${esc(entry.button)}</button></article>`;
}
let preview=null, mapReturn=null;

function restorePosition(element,top) {
  if(element.isConnected) window.scrollBy({top:element.getBoundingClientRect().top-top,behavior:'instant'});
}
function clearMapReturn() {
  $('returnToLookup')?.remove();
  mapReturn=null;
}
function rememberMapReturn(trigger,n) {
  clearMapReturn();
  const fromDictionary=trigger.closest('#dictionary');
  if(!fromDictionary && !trigger.closest('.glossary')) return;
  mapReturn={trigger,top:trigger.getBoundingClientRect().top,
    article:fromDictionary ? (reading || {id:state.focus,entry:state.term}) : null};
  const button=document.createElement('button');
  button.type='button';
  button.id='returnToLookup';
  button.textContent=fromDictionary?'返回词条':'返回对照表';
  button.onclick=()=>{
    const {trigger,top,article}=mapReturn;
    clearMapReturn();
    if(article) readEntry(article.id,article.entry);
    const target=trigger.isConnected ? trigger : $('details').querySelector('.mapJump');
    target.focus({preventScroll:true});
    restorePosition(target,top);
  };
  $(n===null?'sidePanel':'crossPanel').prepend(button);
}
function closePreview(restore=false) {
  if(!preview) return;
  const {wrapper,host,opener,top}=preview;
  if(mapReturn && wrapper.contains(mapReturn.trigger)) clearMapReturn();
  preview=null;
  wrapper.remove();
  host.classList.remove('reading');
  opener.setAttribute('aria-expanded','false');
  opener.removeAttribute('aria-controls');
  if(restore) {
    opener.focus({preventScroll:true});
    restorePosition(host,top);
  }
}
function renderPreview(focus=false) {
  const {panel,trail}=preview;
  const {id,entry}=trail[trail.length-1];
  const previous=trail[trail.length-2];
  const back=previous ? `<button type="button" class="inlineBack">← 返回${esc(previous.entry?.name || partName(previous.id,state.nameMode))}</button>` : '';
  if(mapReturn && panel.contains(mapReturn.trigger)) clearMapReturn();
  panel.innerHTML=profileHTML(P[id],entry,'inlineDetailName');
  const mast=panel.querySelector('.detailMast');
  const actions=document.createElement('div');
  actions.className='readerActions';
  actions.append(mast.querySelector('.mapJump'));
  actions.insertAdjacentHTML('beforeend','<button type="button" class="inlineClose" aria-label="收起词条">收起</button>');
  mast.append(actions);
  if(back) panel.insertAdjacentHTML('afterbegin',back);
  panel.insertAdjacentHTML('beforeend',`<a class="shareProfile" href="${detailHash(id,entry)}" target="_blank" rel="noopener" title="在新标签页打开词条">词条链接 ↗</a>`);
  const source=panel.querySelector('.sourceCredit');
  if(source) { source.target='_blank'; source.rel='noopener'; }
  if(focus) $('inlineDetailName').focus({preventScroll:true});
}
function openPreview(host,id,entry) {
  if(host===preview?.host) { closePreview(true); return; }
  const top=host.getBoundingClientRect().top;
  closePreview();
  const opener=host.querySelector('.partLink,.entryName');
  const panel=document.createElement('section');
  panel.id='inlineDetails'; panel.className='details inlineReader';
  panel.setAttribute('aria-labelledby','inlineDetailName');
  let wrapper=panel;
  if(host.matches('tr')) {
    wrapper=document.createElement('tr');
    wrapper.className='inlineRow';
    const cell=wrapper.insertCell();
    cell.colSpan=host.cells.length;
    cell.append(panel);
    host.after(wrapper);
  } else {
    host.append(panel);
  }
  preview={host,opener,wrapper,panel,top,trail:[{id,entry}]};
  opener.setAttribute('aria-expanded','true');
  opener.setAttribute('aria-controls',panel.id);
  host.classList.add('reading');
  opener.focus({preventScroll:true});
  renderPreview();
  restorePosition(host,top);
  const hiddenTop=panel.getBoundingClientRect().top-window.innerHeight;
  if(hiddenTop>-48) window.scrollBy({top:hiddenTop+Math.min(125,window.innerHeight/4),behavior:'instant'});
}

function glossary(searchChanged=false) {
  closePreview();
  clearMapReturn();
  const query=searchKey($('search').value.trim());
  const matches=values=>values.some(value=>searchKey(value).includes(query));
  const namesOf=t=>[t.name,...t.aliases,...(t.keywords || [])];
  const related=new Set(terms.filter(t=>query && matches(namesOf(t))).flatMap(t=>t.ids));
  const columns=tableView==='full'?nameKeys:['steak','english',['muscle','cut','hotpot'].includes(state.nameMode)?state.nameMode:'place'];
  const groups=regions.map(r=>({name:r.name,ids:r.ids.filter(id=>{
    const c=cutNames[id],p=P[id];
    return related.has(id) || matches([...nameKeys.map(k=>comparisonName(id,k)),...c.aliases,...cutProfiles[id].terms.map(([name])=>name),p.cn,p.en,r.name]);
  })})).filter(r=>r.ids.length);
  const count=groups.reduce((sum,r)=>sum+r.ids.length,0);
  const table=$('nameTable');
  table.classList.toggle('fullTable',tableView==='full');
  const compactKey=$('compactTableKey');
  compactKey.hidden=tableView==='full';
  compactKey.lastElementChild.textContent='图中位置 · '+columnNames[columns[2]];
  for(const button of $('directoryViews').children) button.setAttribute('aria-pressed',String(button.dataset.view===tableView));
  const headers=columns.map(k=>`<th scope="col" class="${k}Head">${k==='place' && tableView==='quick'?'图中部位':columnNames[k]}</th>`).join('');
  table.innerHTML=`<thead><tr>${headers}<th scope="col" class="jumpHead">图中位置</th></tr></thead>`+groups.map(r=>
    `<tbody><tr class="regionRow"><th colspan="${columns.length+1}" scope="rowgroup">${esc(r.name)}</th></tr>${r.ids.map(id=>comparisonRow(id,columns,query)).join('')}</tbody>`).join('');
  $('nameTableWrap').hidden=!count;
  const foundTerms=terms.filter(t=>matches([...namesOf(t),t.kind,t.desc]));
  const landmarks=[...bones,...ranges].map(id=>P[id]).filter(p=>matches([p.cn,p.en,p.desc]));
  const lists=[
    ['termPanel','termCount','glossgrid',foundTerms.filter(t=>t.kind!=='潮汕火锅')],
    ['hotpotPanel','hotpotCount','hotpotList',foundTerms.filter(t=>t.kind==='潮汕火锅')]
  ];
  for(const [panel,counter,list,entries] of lists) {
    $(list).innerHTML=entries.map(termCard).join('');
    $(panel).hidden=!entries.length;
    $(counter).textContent=entries.length;
    if(searchChanged) $(panel).open=!!query && entries.some(t=>matches(namesOf(t)) || !count);
  }
  $('landmarkList').innerHTML=landmarks.map(p=>`<article class="entry"><h3><button type="button" class="entryName" aria-expanded="false" data-profile="${p.id}">${dot(p.id)}${esc(p.cn)}</button></h3>
    <p>${esc(p.desc)}</p><button type="button" class="mapText" data-jump="${p.id}">${mapJumpText(p.id)}</button></article>`).join('');
  $('landmarkPanel').hidden=!landmarks.length;
  $('landmarkCount').textContent=landmarks.length;
  if(searchChanged) $('landmarkPanel').open=!!query && landmarks.some(p=>matches([p.cn,p.en]) || (!count && !foundTerms.length));
  const extra=foundTerms.length+landmarks.length;
  $('matchCount').textContent=query && extra ? `${count} 个部位 · ${extra} 个相关词条` : `${count} 个部位`;
  $('noMatches').hidden=!!count || !!extra;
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
$('directoryViews').addEventListener('click',e=>{
  const button=e.target.closest('[data-view]');
  if(button && tableView!==button.dataset.view) {
    tableView=button.dataset.view;
    glossary();
  }
});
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
  if(e.target.closest('.tableVariants')) return;
  if(e.target.closest('.inlineClose')) { closePreview(true); return; }
  if(e.target.closest('.inlineBack')) {
    preview.trail.pop();
    renderPreview(true);
    return;
  }
  const element=e.target.closest('[data-read-term],[data-preset],[data-mode],[data-cross-toggle],[data-n],[data-slice],[data-p],[data-part],[data-jump],[data-profile],[data-term],[data-dish]');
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
  if(d.jump) { rememberMapReturn(element,P[d.jump].jump); return locatePart(d.jump); }
  if(d.profile || d.readTerm!==undefined) {
    if(element.matches('a') && (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button!==0)) return;
    e.preventDefault();
    const entry=d.readTerm===undefined ? null : terms[Number(d.readTerm)];
    const id=d.profile || entry.ids[0];
    if(element.closest('#inlineDetails')) {
      const current=preview.trail[preview.trail.length-1];
      if(current.id!==id || current.entry!==entry) {
        preview.trail.push({id,entry});
        renderPreview(true);
      }
      return;
    }
    const host=element.closest('.glossary tr[data-profile],.glossary .entry');
    if(host) {openPreview(host,id,entry);return;}
    const fromIndex=element.classList.contains('indexLink');
    const sheetOpen=$('indexDialog').open;
    if(sheetOpen) $('indexDialog').close();
    readEntry(id,entry,{record:true,focus:sheetOpen || !fromIndex});
    return;
  }
  if(d.dish) {
    const dish=hotpotDishes.find(item=>item.name===d.dish);
    state.focus=dish.ids[0]; state.term=dish; state.regionalLabel=dish.region;
    render(); showCurrentDetails();
    return;
  }
  if(d.term!==undefined) {const t=terms[Number(d.term)];rememberMapReturn(element,t.n);return locate(t.ids,t.n,false,t.region,t);}
  focusPart(d.p||d.part);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && preview && (preview.panel.contains(e.target) || preview.opener===e.target)) {
    e.preventDefault(); closePreview(true); return;
  }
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
function readDetailHash() {
  const hash=location.hash;
  const entry=terms.find(t=>detailHash(null,t)===hash);
  const id=entry ? entry.ids[0] : hash.startsWith('#part-') ? hash.slice(6) : '';
  if(id && Object.hasOwn(P,id)) {
    readEntry(id,entry || null,{arrive:true});
  } else {
    reading=null;
    drawDetails();
  }
}
window.addEventListener('hashchange',readDetailHash);
renderIndex(); updateNames(); render(); compareLayout();
readDetailHash();
