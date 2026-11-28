'use strict';

const nameModes = {steak:'牛排常用名', english:'牛排部位英文名', place:'通俗部位名', muscle:'专业肌肉名', cut:'中式分割名', hotpot:'潮汕牛肉火锅叫法'};
const nameKeys = Object.keys(nameModes);

// "cut" may identify a parent cut or a regional/trade name. Keep that qualification
// with the name wherever the vocabularies are compared.
function names(steak, english, place, muscle, cut, relation, note, aliases, refs) {
  return {steak, english, place, muscle, cut, relation, note, aliases, refs};
}
const cutNames = {
  chuck: names('上脑','Chuck Eye Steak','肩颈背肉','胸最长肌','上脑','国标部位',
    '美式 Chuck Roll 是整块肩胛肉卷，Chuck Eye Roll 是靠背脊的一部分。图中着色的是这部分的眼肌。零售常见的 Chuck Eye Steak（Delmonico 切法）取眼肉卷靠近肋眼的一端。采购时还需看规格，USDA 的同名条目 1116H 单取 M. complexus。',
    ['上脑牛排','肩胛眼肉','肩胛眼肉卷','Chuck Roll','Chuck Eye Roll','Delmonico Steak','IMPS 116D','1116D','1116H'],['chuckEyeRoll','chuckEyeSteak','us','cn','muscles']),
  eye: names('肉眼','Ribeye Steak','眼肉心','胸最长肌','眼肉','整块中的眼心',
    '肉眼也叫肋眼。整片 Ribeye Steak 常同时带眼心和上盖。图中红色标眼心，上盖另有图层。单取眼心切成的牛排也可称 Ribeye Filet。',
    ['肋眼','肋眼牛排','肉眼牛排','眼肉牛排','Rib Eye','Ribeye Center','Ribeye Filet'],['ribeyeFilet','cap','cn','muscles']),
  cap: names('肉眼盖','Ribeye Cap Steak','眼肉上盖','背棘肌','眼肉盖','眼肉的细分',
    '肉眼边缘沿脂肪缝围成的一圈，剥离后能单独做牛排。菜单上也叫老饕肉。',
    ['Cap of Ribeye','Ribeye Cap Roll','老饕牛排','老饕肉','上盖肉','肋眼盖','spinalis dorsi'],['capSteak','cap','uyCuts','muscles']),
  striploin: names('西冷','New York Strip','外脊','胸腰最长肌','外脊','国标部位',
    '西冷与纽约客通常都从外脊（Strip Loin）横切。美式菜单写 Strip Steak 或 New York Strip，英澳菜单常写 Sirloin Steak。在美式分割里，Top Sirloin 则来自更靠后的臀腰部。',
    ['西冷牛排','纽约客','纽约克','New York Strip Steak','NY Strip Steak','N.Y. Strip','Strip Steak','Strip Loin','Sirloin Steak (UK)','Sirloin Steak (Australia)','英式西冷','澳式西冷','英式沙朗','英式 Sirloin','澳式 Sirloin','longissimus lumborum','腰最长肌'],['stripSteak','twStrip','ukStrip','auStrip','cnTerms','cn','muscles']),
  tender: names('菲力','Filet Mignon','里脊','腰大肌','里脊','国标部位',
    '整条里脊又叫牛柳，以腰大肌为主。菲力是从中切出的牛排。',
    ['菲力牛排','牛柳','牛里脊','Tenderloin Steak','Tenderloin tip','里脊细端','Beef Tenderloin','Fillet Steak','fillet'],['filet','cn','muscles']),
  blade: names('板腱','Top Blade Steak','肩胛板腱','冈下肌','板腱','国标部位',
    '整块板腱是肩胛骨外侧的冈下肌。横切时中间保留一道硬筋，称 Top Blade Steak。沿筋膜把肌肉分开、修去中筋，再分切得到 Flat Iron Steak（熨斗牛排）。',
    ['板腱牛排','熨斗牛排','平铁牛排','嫩肩板腱','Flat Iron Steak','Oyster Blade'],['topBlade','flatIron','cnCuts','shoulder','muscles']),
  chuckShort: names('肩胛牛小排','Chuck Short Ribs','前肋小排','腹侧锯肌','牛小排（前肋）','牛小排的一种切法',
    '本图采用美式 130，取第 2–5 肋。带骨切块含肋骨和肋间肉，蓝色标出贴在骨外的主要肉层。',
    ['牛仔骨','肩胛小排','前胸牛小排','IMPS 130','chuck short ribs'],['us','cnCuts','shortRibCut']),
  short: names('胸腹牛小排','Plate Short Ribs','胸腹小排','腹侧锯肌','牛小排（胸肋）','牛小排的一种切法',
    '本图采用美式 123A，取第 6–8 肋。与肩胛牛小排同属小排，两者取的肋段不同。',
    ['牛仔骨','肋小排','腹肋牛小排','IMPS 123A','plate short ribs'],['us','cnCuts','shortRibCut']),
  inter: names('肋条','Rib Fingers','肋间肉','肋间肌','肋条肉','国标部位',
    '从两根肋骨之间剔下的条状肉称肋条。美式背肋条 124A 与胸腹肋条 124B 都取肋间内肌。GB/T 19480 将牛肋条肉译作 beef short rib。美式采购里另有带骨的 Short Ribs，本表用 Rib Fingers 指剔出的肋间肉。选择肋间隙可看到图中的肋间肌层。',
    ['牛肋条','肋条牛排','肋间内肌','肋间外肌','IMPS 124A','IMPS 124B','rib finger meat'],['us','cnTerms','cnCuts','fineCuts']),
  brisket: names('牛胸肉','Brisket','前胸肉','胸深肌与胸浅肌','胸肉','国标部位',
    'Brisket 是前胸的大块分割。顺肌肉间的脂肪缝可分出以胸深肌为主的 Flat 和以胸浅肌为主的 Point。潮汕菜单上的胸口朥另外标出。',
    ['牛胸口肉','牛胸腩','Brisket Flat','Brisket Point'],['brisketCut','cn','muscles']),
  fat: names('胸口朥','Front chest fat','胸口油','前胸脂肪','胸口朥','潮汕叫法',
    '胸口朥也叫胸口油，取前胸黄白色的脂肪。这里的英文只描述取材位置，侧图以点圈标出该区域。',
    ['胸口捞','胸口油','胸口脂肪','anterior chest fat'],['chao','fat']),
  skirt: names('横膈膜（外裙）','Outside Skirt Steak','外裙肉','膈肌肋部','薄裙肉','中文贸易名',
    '烧肉菜单上的横膈膜可指膈肌的不同部分。这一项取贴在肋骨内侧的薄裙，即外裙肉（Outside Skirt）。靠近脊柱的厚裙另列为屠夫牛排。',
    ['隔膜','横隔膜','外裙边','外裙边牛排','裙肉牛排','薄裙','outside skirt','thin skirt','IMPS 121C'],['skirtGuide','cfiaSpecs','uyCuts']),
  insideSkirt: names('内裙牛排','Inside Skirt Steak','内裙肉','腹横肌','内裙肉','中文贸易名',
    '内裙和外裙都从胸腹区域分出。按 121D 规格，内裙取腹壁的腹横肌。外裙取膈肌。',
    ['内裙边牛排','内裙边','inside skirt','IMPS 121D'],['cfiaSpecs','skirtGuide']),
  hanger: names('屠夫牛排','Hanger Steak','厚裙肉','膈脚','封门柳','粤港叫法',
    '也叫吊挂牛排。它取靠近腰椎的厚裙肉，菜单上见到「横膈膜」时，可用厚裙或外裙来区分。',
    ['吊挂牛排','厚裙牛排','横膈膜柱','横隔膜柱','吊牛柳','牛挂柳','hanging tender','thick skirt','onglet','IMPS 140'],['hangerMenu','uyCuts','us']),
  flank: names('腹肉牛排','Flank Steak','后腹肉','腹直肌','牛腩（后腹）','所属大块',
    'Flank Steak 取后腹的腹直肌。中文牛腩的取材范围更大，可包含多块腹壁肌肉。',
    ['腹胁牛排','牛腹部肉','后腹牛排','IMPS 193','rectus abdominis'],['us','cnTerms','fineCuts','muscles']),
  sirloin: names('上后腰脊牛排','Top Sirloin Steak','臀腰肉','臀中肌','臀肉','所属大块',
    '美式 Top Sirloin Steak 取后腰脊的上部。图中只画中央的臀中肌，对应中心切（Center-Cut，IMPS 1184B）。中式可在臀肉（尾龙扒）中找，西冷的位置更靠前。',
    ['臀腰牛排','臀腰肉心','尾龙扒','Top Sirloin Butt','Top Sirloin Steak, Center Cut','IMPS 1184B','美式沙朗','gluteus medius'],['topSirloin','centerSirloin','us','cn','muscles']),
  tri: names('三角牛排','Tri-Tip Steak','臀腰三角肉','阔筋膜张肌','三角肉','部位对照',
    'Tri-Tip 取美式下后腰脊的阔筋膜张肌，位于大腿上端前外侧。整块叫 Tri-Tip，切片叫 Tri-Tip Steak。GB/T 19480 将牛小腹肉也称为三角肉。',
    ['三尖牛排','下后腰脊角尖肉','牛小腹肉','Tri-Tip Roast','Tri-Tip','Triangle Steak','IMPS 185C'],['uyCuts','cnTerms','us','muscles']),
  round: names('后腿肉','Round','大腿肉','大腿肌群','后腿部肉','包含多个分割',
    '牛霖以股四头肌为主，米龙包含半膜肌。大黄瓜条与小黄瓜条也分别取自不同肌肉。侧图标出共同的大腿范围。',
    ['米龙','针扒','牛霖','膝圆','大黄瓜条','小黄瓜条','和尚头','半膜肌','半腱肌','股四头肌'],['cn','cnCuts','fineCuts','usRetail','muscles']),
  shank: names('牛前腱','Foreshank','前小腿肉','前臂肌群','牛前腱','国标部位',
    '前腱包在前臂骨周围，有多条屈肌和伸肌。这里给出整段前腱的范围。',
    ['前牛展','前腱子','前腿腱','fore shank','IMPS 117'],['us','cnCuts','cnTerms']),
  hindShank: names('牛后腱','Hindshank','后小腿肉','小腿肌群','牛后腱','国标部位',
    '后腱在后膝下方，包含腓肠肌等。图中的整段后腱还可按肌束细分。',
    ['后牛展','后腱子','后腿腱','腓肠肌','hind shank','IMPS 157'],['us','cnCuts','cnTerms'])
};

// A dish can draw on several cuts. Landmarks guide navigation without giving a bone
// or a neighbouring muscle the dish's name.
function hotpotDish(name, aliases, cuts, landmarks, area, desc, extraRefs=[]) {
  return {name, aliases, cuts, ids:[...Object.keys(cuts),...landmarks], n:null, kind:'潮汕火锅',
    region:name+' · '+area, button:'看'+area, desc, refs:['chaoLocal',...extraRefs]};
}
const hotpotDishes = [
  hotpotDish('脖仁',['雪花肉','雪花'],{chuck:'后颈邻区'},[],'后颈',
    '也叫雪花肉，取牛后颈带细密脂纹的一小块。侧图以上脑前方作定位参照。'),
  hotpotDish('吊龙',[],{eye:'肋背取材区',striploin:'腰背取材区',tender:'潮州地方标准用名'},[],'背腰部',
    '潮州地方标准将吊龙称作牛里脊。官塘餐饮也用吊龙称沿背脊取下的长条肉。图中把横突下方的里脊与上方的背肉分别标出。',['chaoVisit','hotpotGuide']),
  hotpotDish('吊龙伴',[],{cap:'背脊带脂边肉参照'},[],'肋背外缘',
    '吊龙旁边连脂的边肉称为吊龙伴。肋背段用肉眼盖示意这条肥边的位置，实际修割宽度随门店而异。',['chaoVisit','hotpotGuide']),
  hotpotDish('匙仁',['匙皮'],{blade:'肩部方位参照'},['scapula'],'前肩上部',
    '也叫匙皮，在脖仁下方、靠近肋骨，肉里有细筋。侧图标出它在匙柄上方的位置，板腱和肩胛骨帮助辨认方向。'),
  hotpotDish('匙柄',[],{blade:'肩部方位参照'},['scapula'],'前肩下部',
    '取自匙仁下方、前腿上端附近。切片中央的筋纹较粗，常可见分叉。侧图给出取材方位，截面可用肩胛骨定位。',['chaoVisit','hotpotGuide']),
  hotpotDish('胸口朥',['胸口油','胸口捞'],{fat:'前胸脂肪'},[],'前胸脂肪区',
    '前胸取下的黄白色脂肪，火锅菜单也写胸口油。侧图用点圈表示，旁边的牛胸肉另有图层。',['hotpotGuide']),
  hotpotDish('肥胼',['肥拼'],{flank:'腹壁邻区'},['plate','flankzone'],'胸腹与后腹',
    '肥胼取牛腹部肥瘦相间的夹层肉。图中用腹壁和胸腹分割范围定位，单独着色的腹直肌只是相邻的肌肉。',['hotpotGuide']),
  hotpotDish('嫩肉',[],{sirloin:'腰臀取材区',round:'大腿近臀处'},[],'腰臀部',
    '火锅菜单上的嫩肉多取腰臀一带的瘦肉。图上用臀腰和大腿上缘定位，具体切取范围随门店而异。',['chaoVisit']),
  hotpotDish('三花趾',['三花腱','牛展'],{shank:'前腱中的腱芯'},[],'前腱',
    '取前小腿腱子中心带筋的小块。潮州地方标准也用「牛展」称三花趾，一般肉类分割中的牛展可泛指腱子肉。侧图着色的是整段前腱。',['chaoVisit','cn']),
  hotpotDish('五花趾',['五花腱','正五花'],{hindShank:'后腱内侧精选'},[],'后腱',
    '取后腿内侧筋肉交织的一部分，也叫五花腱。侧图着色的是整段后腱，取材在它的内侧。',['chaoVisit','hotpotGuide'])
];
const hotpotByPart = Object.fromEntries(meats.map(id=>[id,hotpotDishes.filter(d=>id in d.cuts)]));
const hotpotName = id => (hotpotByPart[id] || []).map(d=>d.name).join('、');
const noHotpotName = '未收录专名';
function comparisonName(id,mode) {
  return mode==='hotpot' ? hotpotName(id) || noHotpotName : cutNames[id][mode];
}
const englishNotes = {
  chuck:'牛排取自 Chuck Eye Roll 的近肋端',
  eye:'整片通常带眼心与上盖',
  cap:'取自剥离的 Ribeye Cap',
  striploin:'整条叫 Strip Loin，英澳菜单常写 Sirloin Steak',
  tender:'取自整条 Tenderloin',
  blade:'带中筋横切，去中筋的切法叫 Flat Iron',
  chuckShort:'前肋小排，本图采用 IMPS 130',
  short:'胸腹小排，本图采用 IMPS 123A',
  inter:'剔出的肋间肉，124A 与 124B 分属背肋和胸腹肋',
  brisket:'前胸大块，可分 Flat 与 Point',
  skirt:'外裙，取膈肌肋部',
  insideSkirt:'内裙，取腹壁的腹横肌',
  hanger:'分割名 Hanging Tender，取膈脚',
  flank:'后腹的腹直肌，IMPS 193',
  sirloin:'美式后腰脊，图中为中心肉',
  tri:'取自下后腰脊的 Tri-Tip',
  round:'后腿大块分割',
  shank:'整段前腱，IMPS 117',
  hindShank:'整段后腱，IMPS 157',
  fat:'前胸脂肪的英文描述'
};
function comparisonNote(id,mode) {
  if(mode==='english') return englishNotes[id] || '';
  if(mode==='muscle' && id==='fat') return '脂肪组织';
  if(mode==='muscle' && (id==='short' || id==='chuckShort')) return '小排的主要肉层';
  if(mode==='cut') return cutNames[id].relation;
  if(mode==='hotpot') return [...new Set(hotpotByPart[id].map(d=>d.cuts[id]))].join('、');
  return '';
}
function partName(id, mode='steak', section=0) {
  if (section && id==='sternum' && section>8) return '肋软骨';
  if (section && id==='striploin') {
    if (mode==='muscle') return section<=13 ? '胸最长肌' : '腰最长肌';
    if (section>=18) return mode==='english' ? 'Loin transition' : '腰背过渡区';
  }
  if(mode==='hotpot' && cutNames[id]) {
    const name=hotpotName(id);
    // These regional references do not identify a specific sliced muscle.
    if(!name || (section && ['chuck','blade','flank'].includes(id))) return cutNames[id].place;
    return id==='fat' || id==='tender' ? name : '≈'+name;
  }
  return cutNames[id]?.[mode] ?? P[id].cn;
}
// These layers show part of a retail cut or the larger region from which a steak is taken.
function illustratedName(id,mode,section=0) {
  if(mode==='english') {
    if(id==='chuck') return 'Chuck Eye Roll';
    if(id==='eye') return 'Ribeye Center';
    if(id==='tender' && section===13) return 'Tenderloin tip';
  }
  return partName(id,mode,section);
}
function partSources(id) {
  const regional=(hotpotByPart[id] || []).flatMap(d=>d.refs);
  return [...new Set([...(cutNames[id]?.refs || []), ...regional, ...P[id].refs])];
}
function choiceName(id, mode, section=0) {
  const label=section?illustratedName(id,mode,section):partName(id,mode);
  if(mode==='hotpot' && hotpotName(id) && label!=='腰背过渡区' && label!==cutNames[id].place) {
    const segment={eye:'肋背',striploin:'腰背',tender:'里脊',sirloin:'腰臀',round:'臀腿'}[id];
    if(segment) return label+'（'+segment+'）';
  }
  if(mode!=='muscle') return label;
  const location={chuck:'上脑段',eye:'眼肉心',chuckShort:'前肋',short:'胸肋'}[id];
  return location ? label+'（'+location+'）' : label;
}
