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
    '图中画的是上脑靠背的眼肌。整块上脑还含邻近肌肉，向后接肉眼。',
    ['上脑牛排','肩胛眼肉','chuck eye steak','chuck roll'],['cn','muscles']),
  eye: names('肉眼','Ribeye Steak','眼肉心','胸最长肌','眼肉','整块中的眼心',
    '点肉眼牛排时，一块肉常同时带眼心和上盖。本行的色块只画中间的眼心，上盖可单独选择。',
    ['肋眼','肋眼牛排','肉眼牛排','眼肉牛排','ribeye steak','rib eye'],['cn','muscles','cap']),
  cap: names('肉眼盖','Ribeye Cap Steak','眼肉上盖','背棘肌','眼肉盖','眼肉的细分',
    '肉眼边缘沿脂肪缝围成的一圈，剥离后能单独做牛排。菜单上也叫老饕肉。',
    ['Cap of Ribeye','老饕牛排','老饕肉','上盖肉','肋眼盖','spinalis dorsi'],['cap','uyCuts','muscles']),
  striploin: names('西冷','New York Strip','外脊','胸腰最长肌','外脊','国标部位',
    '纽约客也取外脊。本图的西冷对应 Strip Loin，美式 Top Sirloin 另列在臀腰部。',
    ['西冷牛排','纽约客','纽约克','New York Strip Steak','NY Strip Steak','N.Y. Strip','Strip Steak','Strip Loin','longissimus lumborum','腰最长肌'],['cn','muscles']),
  tender: names('菲力','Filet Mignon','里脊','腰大肌','里脊','国标部位',
    '整条里脊又叫牛柳，以腰大肌为主。菲力是从中切出的牛排。',
    ['菲力牛排','牛柳','牛里脊','Tenderloin Steak','Beef Tenderloin','Fillet Steak','fillet'],['cn','muscles']),
  blade: names('板腱','Top Blade Steak','肩胛板腱','冈下肌','板腱','国标部位',
    '板腱中间有一道筋膜。沿它剖开并修掉硬筋，得到熨斗牛排（Flat Iron）。相邻的辣椒条取冈上肌。',
    ['板腱牛排','熨斗牛排','嫩肩板腱','flat iron','top blade steak'],['cnCuts','shoulder','muscles']),
  chuckShort: names('肩胛牛小排','Chuck Short Ribs','前肋小排','腹侧锯肌','牛小排（前肋）','牛小排的一种切法',
    '本图采用美式 130，取第 2–5 肋。带骨切块含肋骨和肋间肉，蓝色标出贴在骨外的主要肉层。',
    ['牛仔骨','肩胛小排','前胸牛小排','IMPS 130','chuck short ribs'],['cnCuts','us']),
  short: names('胸腹牛小排','Plate Short Ribs','胸腹小排','腹侧锯肌','牛小排（胸肋）','牛小排的一种切法',
    '本图采用美式 123A，取第 6–8 肋。与肩胛牛小排同属小排，两者取的肋段不同。',
    ['牛仔骨','肋小排','腹肋牛小排','IMPS 123A','plate short ribs'],['cnCuts','us']),
  inter: names('肋条','Rib Fingers','肋间肉','肋间肌','肋条肉','国标部位',
    '沿肋骨间隙剔出的是肋条。美式背肋条 124A 取肋间内肌。看它的截面时请选择肋间隙。',
    ['牛肋条','肋条牛排','肋间内肌','肋间外肌','IMPS 124A','rib fingers'],['cnCuts','us']),
  brisket: names('牛胸肉','Brisket','前胸肉','胸深肌与胸浅肌','胸肉','国标部位',
    '牛胸肉可分出不同厚度的胸肌。同在前胸的胸口朥是脂肪，在图中另列。',
    ['牛胸口肉','牛胸腩','brisket'],['cn','muscles']),
  fat: names('胸口朥','Front Chest Fat','胸口油','前胸脂肪','胸口朥','潮汕叫法',
    '潮汕牛肉火锅的取材名，指前胸脂肪。英文按位置描述，侧图以点圈标出取材区域。',
    ['胸口捞','胸口油','胸口脂肪','anterior chest fat'],['chao','fat']),
  skirt: names('横膈膜','Outside Skirt Steak','外裙肉','膈肌肋部','薄裙肉','中文贸易名',
    '烧肉菜单上的横膈膜可指贴在肋骨内侧的外裙肉。薄裙取膈肌肋部，厚裙取靠近脊柱的膈脚。',
    ['隔膜','横隔膜','外裙边','外裙边牛排','裙肉牛排','薄裙','outside skirt','thin skirt','IMPS 121C'],['skirtGuide','cfiaSpecs','uyCuts']),
  insideSkirt: names('内裙牛排','Inside Skirt Steak','内裙肉','腹横肌','内裙肉','中文贸易名',
    '内裙和外裙都从胸腹区域分出。按 121D 规格，内裙取腹壁的腹横肌。外裙取膈肌。',
    ['内裙边牛排','内裙边','inside skirt','IMPS 121D'],['cfiaSpecs','skirtGuide']),
  hanger: names('屠夫牛排','Hanger Steak','厚裙肉','膈脚','封门柳','粤港叫法',
    '也叫吊挂牛排。它取靠近腰椎的厚裙肉，菜单上见到「横膈膜」时，可用厚裙或外裙来区分。',
    ['吊挂牛排','厚裙牛排','横膈膜柱','横隔膜柱','吊牛柳','牛挂柳','hanger steak','hanging tender','onglet','IMPS 140'],['us','tradeGuide','hangerMenu']),
  flank: names('腹肉牛排','Flank Steak','后腹肉','腹直肌','牛腩（后腹）','所属大块',
    'Flank Steak 取后腹的腹直肌。中文牛腩的取材范围更大，可包含多块腹壁肌肉。',
    ['腹胁牛排','牛腹部肉','后腹牛排','flank steak','rectus abdominis'],['cnTerms','us','muscles']),
  sirloin: names('上后腰脊牛排','Top Sirloin Steak','臀腰肉','臀中肌','臀肉','所属大块',
    '这里画上后腰脊中央的臀中肌，中式可在臀肉中找。臀肉又称尾龙扒，两种分割的边界随修割而异。',
    ['臀腰牛排','臀腰肉心','尾龙扒','top sirloin steak','gluteus medius'],['cn','muscles','topSirloin']),
  tri: names('三角牛排','Tri-Tip Steak','臀腰三角肉','阔筋膜张肌','三角肉','部位对照',
    'Tri-tip 在大腿上端前外侧。中文切割图也写牛三角肉，识别它可看位置和阔筋膜张肌。',
    ['三尖牛排','下后腰脊角尖肉','牛小腹肉','tri-tip','triangle steak'],['cnTerms','uyCuts','muscles']),
  round: names('后腿肉','Round','大腿肉','大腿肌群','后腿部肉','包含多个分割',
    '牛霖以股四头肌为主，米龙包含半膜肌。大黄瓜条与小黄瓜条也分别取自不同肌肉。侧图标出共同的大腿范围。',
    ['米龙','针扒','牛霖','膝圆','大黄瓜条','小黄瓜条','和尚头','半膜肌','半腱肌','股四头肌'],['cn','cnCuts','muscles']),
  shank: names('牛前腱','Foreshank','前小腿肉','前臂肌群','牛前腱','国标部位',
    '前腱包在前臂骨周围，有多条屈肌和伸肌。这里给出整段前腱的范围。',
    ['前牛展','前腱子','前腿腱','fore shank','foreshank'],['cnCuts','cnTerms']),
  hindShank: names('牛后腱','Hindshank','后小腿肉','小腿肌群','牛后腱','国标部位',
    '后腱在后膝下方，包含腓肠肌等。图中的整段后腱还可按肌束细分。',
    ['后牛展','后腱子','后腿腱','腓肠肌','hind shank','hindshank'],['cnCuts','cnTerms'])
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
    '取前小腿腱子中心带筋的小块。侧图着色的是整段前腱，三花趾只取其中的腱芯。',['chaoVisit']),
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
  striploin:'也叫 Strip Steak，取自 Strip Loin',
  tender:'取自整条 Tenderloin',
  blade:'去中筋的切法叫 Flat Iron',
  hanger:'分割名 Hanging Tender',
  round:'后腿大块分割',
  fat:'取材位置描述'
};
function comparisonNote(id,mode) {
  if(mode==='english') return englishNotes[id] || '';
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
function partSources(id) {
  const regional=(hotpotByPart[id] || []).flatMap(d=>d.refs);
  return [...new Set([...(cutNames[id]?.refs || []), ...(cutNames[id] && id!=='fat' ? ['usRetail'] : []), ...regional, ...P[id].refs])];
}
function choiceName(id, mode, section=0) {
  const label=partName(id,mode,section);
  if(mode==='hotpot' && hotpotName(id) && label!=='腰背过渡区' && label!==cutNames[id].place) {
    const segment={eye:'肋背',striploin:'腰背',tender:'里脊',sirloin:'腰臀',round:'臀腿'}[id];
    if(segment) return label+'（'+segment+'）';
  }
  if(mode!=='muscle') return label;
  const location={chuck:'上脑段',eye:'眼肉心',chuckShort:'前肋',short:'胸肋'}[id];
  return location ? label+'（'+location+'）' : label;
}
