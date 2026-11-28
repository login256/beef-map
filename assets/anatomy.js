'use strict';

// All landmark numbers use one axis: 1–13 are thoracic, 14–19 are lumbar.
// Half positions denote interspaces. Endpoints of retail cuts refer to the
// chosen cutting convention. Muscle ranges are representative drawing windows.
const sources = {
  cn: ['GB/T 27643—2011《牛胴体及鲜肉分割》附录 C', 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=3CC321ABE5EC8F9969D9A06FAC0F4B9F'],
  cnCuts: ['GB/T 17238—2022《鲜、冻分割牛肉》第 4 章及附录 B', 'https://std.samr.gov.cn/gb/search/gbDetailedCNF?id=DD3D95E5C0D771EBE05397BE0A0AF33F'],
  cnTerms: ['GB/T 19480—2025《肉与肉制品术语》§3.2.2', 'https://openstd.samr.gov.cn/bzgk/std/newGbInfo?hcno=E515715BD8B0F7E70917029D9794D476'],
  fineCuts: ['安徽省食品科学技术学会 · T/AHFS 007—2024《牛肉分割操作规范》附录 A', 'https://shenchengkeji.com/uploads/20241204/2024-AHFS-007%E7%89%9B%E8%82%89%E5%88%86%E5%89%B2%E6%93%8D%E4%BD%9C%E8%A7%84%E8%8C%83.pdf'],
  muscles: ['Common Names for Beef Muscles · 部位与肌肉名称', 'https://paffa.org/system/ckeditor_assets/attachments/1146/66020_Beef_Muscle_Common_Names.pdf'],
  usRetail: ['Beef. It’s What’s For Dinner. · 美国餐饮牛肉分割图', 'https://www.beefitswhatsfordinner.com/food-professionals/foodservice/beef-cuts-chart-for-foodservice'],
  chuckEyeRoll: ['美国牛肉行业分割指南 · Chuck Eye Roll 的取材范围', 'https://www.beefitswhatsfordinner.com/cuts/cut/2752/chuck-eye-roll'],
  chuckEyeSteak: ['美国牛肉行业分割指南 · Chuck Eye Steak（Delmonico）取材于近肋端', 'https://www.beefitswhatsfordinner.com/cuts/cut/2451/chuck-eye-steak-delmonico'],
  ribeyeRoll: ['美国牛肉行业分割指南 · Ribeye Roll 与肋眼牛排', 'https://www.beefitswhatsfordinner.com/cuts/cut/2786/ribeye-roll-lip-on'],
  ukFillet: ['英国 AHDB · Fillet Steak', 'https://ahdb.org.uk/fillet-steak-standard'],
  auCutGuide: ['澳大利亚肉类及畜牧业协会 · 澳美分割名称对照', 'https://www.foodservice.aussiebeefandlamb.com/siteassets/cuts-charts-pdfs/aussie-beef-cut-guide.pdf'],
  onglet: ['剑桥词典 · Onglet 的菜单用法', 'https://dictionary.cambridge.org/dictionary/english/onglet'],
  triSteak: ['美国牛肉行业分割指南 · Tri-Tip Steak', 'https://www.beefitswhatsfordinner.com/cuts/cut/2465/tri-tip-steak'],
  ribeyeFilet: ['美国牛肉行业分割指南 · 单取眼心的 Ribeye Filet', 'https://www.beefitswhatsfordinner.com/cuts/cut/2473/ribeye-filet'],
  capSteak: ['美国牛肉行业分割指南 · Ribeye Cap Steak 与背棘肌', 'https://www.beefitswhatsfordinner.com/cuts/cut/2855/ribeye-cap-steak'],
  stripSteak: ['美国牛肉行业分割指南 · Strip Steak / New York Strip Steak', 'https://www.beefitswhatsfordinner.com/cuts/cut/2882/strip-steak-boneless'],
  twStrip: ['Certified Angus Beef 台湾 · Strip Steak 的中文菜单名「纽约客」', 'https://certifiedangusbeef.tw/product/strip-steak-紐約客牛排/'],
  ukStrip: ['英国农业与园艺发展委员会 AHDB · Sirloin 分割中的 Striploin', 'https://ahdb.org.uk/striploin'],
  auStrip: ['澳大利亚 Teys · 当地 Sirloin Steak 与 New York Strip 的用法', 'https://au.teysgroup.com/food-info/sirloin-steak/'],
  filet: ['美国牛肉行业分割指南 · Tenderloin Steak / Filet Mignon', 'https://www.beefitswhatsfordinner.com/cuts/cut/2470/tenderloin-steak-filet-mignon'],
  topBlade: ['美国牛肉行业分割指南 · 保留中央筋膜的 Top Blade Steak', 'https://www.beefitswhatsfordinner.com/cuts/cut/2758/top-blade-steak'],
  flatIron: ['美国牛肉行业分割指南 · 去中筋的 Flat Iron Steak', 'https://www.beefitswhatsfordinner.com/cuts/cut/2502/flat-iron-steak'],
  centerSirloin: ['美国牛肉行业分割指南 · Top Sirloin Steak, Center Cut', 'https://www.beefitswhatsfordinner.com/cuts/cut/44495/top-sirloin-steak-center-cut'],
  flanken: ['美国牛肉行业分割指南 · Flanken-Style 横切小排', 'https://www.beefitswhatsfordinner.com/cuts/cut/44478/flanken-style-short-ribs'],
  shortRibCut: ['加拿大牛肉国际协会 · 牛仔骨及横切规格', 'https://www.canadabeef.cn/gateway/126.html'],
  brisketCut: ['得州农工大学肉品科学 · Brisket 的 Flat 与 Point', 'https://meat.tamu.edu/120-beef-brisket-deckle-off-boneless/'],
  cfiaSpecs: ['加拿大食品检验局 · 批发分割规格 121C、121D、123A', 'https://inspection.canada.ca/en/food-labels/labelling/industry/meat-and-poultry-products/wholesale-meat/beef'],
  uyCuts: ['乌拉圭国家肉类协会 · 中英分割手册', 'https://uruguaymeats.uy/wp-content/uploads/2024/05/Manual-Cortes-de-Carne_-CHING-DIGITAL-2023-12-18-1.pdf'],
  skirtGuide: ['澳洲红肉课堂 · 内裙、外裙与厚裙', 'https://www.aussiebeefandlamb.cn/4/news-and-events/mla2022/'],
  tradeGuide: ['美国肉类出口协会 · 胸腹肉与膈肌分割图', 'https://www.usmef.org.cn/uploadfiles/2018/07/201807032038533853.pdf'],
  hangerMenu: ['Certified Angus Beef 香港 · Hanger Steak / 封门柳扒', 'https://certifiedangusbeef.hk/product/hanger-steak-封門柳扒/'],
  topSirloin: ['Certified Angus Beef · 上后腰脊牛排', 'https://certifiedangusbeef.tw/product/top-sirloin-steak-上後腰脊牛排/'],
  ca: ['加拿大食品检验局 · 牛肉分割手册', 'https://inspection.canada.ca/en/food-labels/labelling/industry/meat-and-poultry-products/meat-cuts/beef'],
  us: ['USDA · IMPS 100 鲜牛肉采购规格', 'https://www.ams.usda.gov/sites/default/files/media/IMPS_100_Fresh_Beef%5B1%5D.pdf'],
  un: ['联合国欧洲经济委员会 · 牛半胴体骨骼图 §5.2', 'https://unece.org/fileadmin/DAM/trade/agr/standard/meat/e/Bovine_326Rev2E_2016.pdf'],
  atlas: ['内布拉斯加大学 · 牛肉实物切面图集', 'https://bovine.unl.edu/cross-sections'],
  shoulder: ['得州农工大学 · 牛肩实物切面（第 2 页）', 'https://meat.tamu.edu/wp-content/uploads/2024/07/SALE-2021-MS-Skillathon-Retail-Cut-Muscle-ID-012821.pdf#page=2'],
  dyce: ['Dyce 等《兽医解剖学》第 27 章，图 27-6', 'https://shop.elsevier.com/books/textbook-of-veterinary-anatomy/dyce/978-1-4160-6607-1'],
  thorax: ['《Guide to Ruminant Anatomy》· 胸廓和膈肌', 'https://ndl.ethernet.edu.et/bitstream/123456789/56794/1/10.pdf'],
  loin: ['P. D. Warriss · Meat Science，第 3 章腰大肌', 'https://ibf.iuh.edu.vn/wp-content/uploads/2020/04/P.-D.-Warriss-Meat-Science_-An-Introductory-Text-CABI-2000.pdf'],
  cap: ['Beef Innovations Group · 眼肉与眼肉盖分割图', 'https://beefinnovationsgroup.com/CMDocs/BIG/BeefRibEyeCuttingGuide.pdf'],
  skirt: ['Cargill · 外裙肉取材示例', 'https://fooddistribution.cargill.com/product/beef-outside-skirt-peeled-boneless-usda-choice/'],
  chao: ['潮州市烹调协会 · 潮州牛肉火锅 §4.1.1、图 1', 'https://ttbz.foodmate.net/mobile/group_standard/show.php?itemid=7233'],
  chaoLocal: ['潮州市地方标准 DB4451/T 9—2024 · 表 2、图 A.19', 'https://dbba.sacinfo.org.cn/portal/download/ea30bd60105310be4692353bc73953f12080202fca4e64bf5a5ebe83f2de97d5'],
  chaoVisit: ['南方日报 · 潮州官塘牛肉火锅店家的部位叫法', 'https://static.nfnews.com/content/202012/24/c4493796.html?enterColumnId=3765'],
  hotpotGuide: ['吃货研究所 · 潮汕牛肉火锅部位与切片图解', 'https://m.thepaper.cn/baijiahao_11335632'],
  fat: ['吃货研究所 · 潮汕牛肉火锅的胸口朥', 'https://www.thepaper.cn/newsDetail_forward_11335632']
};

const landmarks = {
  chuckRib: 5.5,
  ribLoin: 12.5,
  chuckShort: [1.5, 5.5],
  plateShort: [5.5, 8.5],
  generalShort: [5.5, 10.5]
};
const sideOnly = '仅侧图';
const regional = '区域定位';
const axial = '骨性标志';
const commercial = '分割规格';
const representative = '代表切面';

function part(id, cn, en, color, scope, window, jump, desc, refs) {
  return {id, cn, en, color, scope, window, jump, desc, refs};
}
const parts = [
  part('chuck', '上脑 · 背肌主体', 'Chuck eye roll · longissimus region', '#b47866', commercial, [0.5, landmarks.chuckRib], 3,
    '在肩颈交界后方，紧靠前几节胸椎的棘突。本图在第 5 与第 6 肋之间由上脑换成肉眼。', ['cn','us']),
  part('eye', '眼肉心', 'Ribeye center · longissimus thoracis', '#b95551', commercial, [landmarks.chuckRib, landmarks.ribLoin], 8,
    '位于第 6–12 肋的背端、胸椎棘突两旁。沿背脊往前看，它和上脑相连。截面上，眼心和上盖之间有一道脂肪缝。', ['ca','cn','cap']),
  part('cap', '眼肉盖／老饕肉', 'Ribeye cap · spinalis', '#844752', commercial, [landmarks.chuckRib, landmarks.ribLoin], 7,
    '在眼肉心的背外侧呈弧形，靠肩的一端通常较厚，向腰侧逐渐变薄。', ['cap','atlas']),
  part('striploin', '西冷／外脊 · 背肌主体', 'Strip loin · longissimus', '#d68a73', commercial, [landmarks.ribLoin,19.5], 16,
    '从末肋沿腰椎背侧延伸。横突上方的外脊与下方的里脊可在同一截面看到。靠近髋骨时图上标出腰背过渡区，商品切线随髋骨位置和修割而定。', ['cn','ca','us']),
  part('tender', '里脊／菲力', 'Tenderloin · psoas major', '#669c7d', representative, [12.6,19.5], 16,
    '贴在腰椎横突下方，细端朝末肋，粗端朝骨盆。完整侧视图上，末肋会遮住与它重叠的细端。移到 L3，可以对照横突上下的西冷与菲力。', ['cn','ca','loin','atlas']),
  part('inter', '肋条肉／肋间肌', 'Intercostals · rib fingers', '#d49b52', representative, null, 8,
    '在胸壁上填满相邻肋骨之间的空隙。沿肋投影能看到肋骨，切到相邻肋间隙，就能看到两根肋骨之间的肉层。', ['us','thorax']),
  part('chuckShort', '肩胛小排 · 130', 'Chuck short ribs · IMPS 130', '#477e99', commercial, landmarks.chuckShort, 4,
    '在肩胛骨下方、前段肋骨的外侧。看 T4 时，蓝色的小排肉层贴近肋骨，紫色板腱则贴近肩胛骨。', ['us','shoulder']),
  part('short', '胸腹小排 · 123A', 'Plate short ribs · IMPS 123A', '#79a7bd', commercial, landmarks.plateShort, 7,
    '位于肋背段下方、前胸之后。看 T7 时，沿肋骨向外可找到这片肉层，向内可对照胸壁内面的外裙肉。', ['us']),
  part('brisket', '牛胸肉', 'Brisket · pectoral muscles', '#b77a59', commercial, [0.5,landmarks.chuckRib], 3,
    '在前胸下方、胸骨两侧。移到 T3，可沿肋软骨向下看到左右胸肌靠近胸骨的位置。', ['cn','ca','us']),
  part('fat', '胸口油／胸口朥', 'Front chest fat', '#d8b85f', regional, null, null,
    '位于前胸。侧图点圈标出常见取材区，各肋位的厚度和筋膜间隙尚无足够资料定位。', ['chao','fat']),
  part('skirt', '外裙肉／横膈膜肋部', 'Outside skirt · costal diaphragm', '#a281ac', representative, [5.5,12.5], 9,
    '沿胸腹肉内面斜行，靠近肋骨内侧。本图选取第 6–12 肋附近，只画膈肌与胸壁相连的一段。', ['us','skirt','thorax']),
  part('insideSkirt', '内裙肉／腹横肌', 'Inside skirt · transversus abdominis', '#b49d69', representative, [6.5,12.5], 10,
    '贴在腹壁深面。本图截取与外裙肉相邻的一段，两者可以分别开关，观察各自位于体壁的哪一层。', ['us','atlas']),
  part('hanger', '横膈膜柱肉／膈脚', 'Hanger steak · crura of diaphragm', '#817298', representative, [11.7,15.6], 14,
    '位于胸腰交界附近的脊柱腹侧。膈脚从腰椎向膈的中心腱延伸，和位于更外侧的里脊相邻。位置作区域示意。', ['us','thorax']),
  part('flank', '腹肉牛排／腹直肌', 'Flank steak · rectus abdominis', '#a8955e', representative, [13.6,19.5], 16,
    '沿腹底、腹白线两旁走行。腰部截面上，它在腹壁下缘，距离背侧的外脊和里脊都很远。', ['us','atlas']),
  part('blade', '板腱', 'Top blade · infraspinatus', '#9d7189', representative, [1.5,5.5], 4,
    '贴在肩胛骨朝体表的一面，位于肩胛冈后方。看 T4 时，紫色板腱贴着金色肩胛骨，蓝色肩胛小排更靠近肋骨。', ['shoulder','us','un']),
  part('sirloin', '上后腰脊／臀中肌', 'Top sirloin · gluteus medius', '#ba9168', representative, [17.7,19.5], 19,
    '位于髋部上方。在 L5、L6 靠近髋骨的截面，可同时找到臀中肌前端和腰最长肌。', ['ca','us','atlas']),
  part('tri', '三角肉', 'Tri-tip · tensor fasciae latae', '#ba987e', sideOnly, null, null,
    '位于髋部前外侧、大腿上端前缘。侧图可用骨盆和股骨作定位参照。', ['us','atlas']),
  part('round', '后腿肉', 'Round · thigh muscle group', '#a97366', sideOnly, null, null,
    '围绕股骨，整体在髋关节下方、后腱上方。侧图标出大腿取材范围。', ['cn','us','atlas']),
  part('shank', '前腱', 'Foreshank', '#ab826a', sideOnly, null, null,
    '前肢的肘关节至腕关节之间，肌肉环绕桡骨和尺骨。', ['cn','ca','un']),
  part('hindShank', '后腱', 'Hindshank', '#99705a', sideOnly, null, null,
    '后肢的膝关节至跗关节之间，沿胫骨分布，处在大腿肉下方。', ['cn','ca','un']),
  part('spine', '脊柱／棘突／横突', 'Thoracic and lumbar vertebrae', '#deccb0', axial, [0.5,19.5], 8,
    '典型牛有 13 节胸椎和 6 节腰椎。棘突伸向背侧正中，腰椎横突向两侧伸出。肋间投影保留脊柱作为背侧参照。', ['un','cn','thorax']),
  part('ribs', '肋骨', 'Ribs 1–13', '#e7d5ba', axial, [0.5,13.5], 8,
    '每对肋骨与胸椎相接。前 8 对经各自的肋软骨连胸骨，后方肋软骨构成肋弓。胸段画沿肋投影，腰段没有肋骨。', ['thorax','un']),
  part('sternum', '胸骨／肋软骨', 'Sternum and costal cartilage', '#c7b79c', axial, [0.5,13.5], 4,
    '胸骨在前胸腹侧正中。前 8 对肋软骨各自连胸骨；后方示肋弓方向，截面不再画一块胸骨。', ['thorax','un']),
  part('scapula', '肩胛骨', 'Scapula', '#e9b866', axial, [1,6], 4,
    '肩胛骨贴在前胸廓的背外侧，肩关节在前下方。侧面看见扁骨的宽面，截面上左右各见一段薄片。图中用 T1–T6 附近的代表位置示意它向后收窄的过程。T4 可对照肩胛小排和肋骨。', ['shoulder','dyce','un']),
  part('forelimb', '前肢骨', 'Humerus, radius and ulna', '#d7c5a9', sideOnly, null, null,
    '从肩关节沿肱骨向后下到肘，再沿桡骨、尺骨向下到腕。前腱围绕桡骨和尺骨。', ['un','cn']),
  part('pelvis', '骨盆', 'Pelvis', '#d7c5a9', sideOnly, null, null,
    '骨盆连接脊柱与后肢。臀中肌覆盖髋骨，股骨在髋关节与骨盆相接。', ['un','atlas']),
  part('hindlimb', '后肢骨', 'Femur and tibia', '#d7c5a9', sideOnly, null, null,
    '股骨从髋关节伸到膝，大腿肉围绕股骨。胫骨自膝向下到跗关节，后腱沿胫骨分布。', ['un','cn']),
  part('plate', '胸腹肉分割范围', 'Short plate', '#657995', commercial, [landmarks.chuckRib,landmarks.ribLoin], 8,
    '在肋脊下方、前胸之后。胸腹肉可进一步取小排和裙肉，前后界沿相邻肋间，商品区以虚线描边。', ['ca','us']),
  part('flankzone', '后腹部分割范围', 'Flank', '#897b48', commercial, [landmarks.ribLoin,19.5], 16,
    '后腹部在腰脊腹侧，自第 12、13 肋间与前方胸腹肉分开，向后延至大腿前方。牛腩是范围更宽的中式叫法。', ['ca','cn']),
  part('backribs', '背肋排范围', 'Back ribs · IMPS 124', '#846c53', commercial, [landmarks.chuckRib,landmarks.ribLoin], 8,
    '去掉背侧眼肉后留下的第 6–12 肋背段和肋间肉。看肋间隙时，仍在整扇背肋的范围内。', ['us','ca']),
  part('shortRange', '其他牛小排可选范围', 'Short ribs · IMPS 123', '#567d88', commercial, landmarks.generalShort, 9,
    'IMPS 123 允许在第 6–10 肋中选 2–5 根。虚线圈出允许取材的区段，一份小排的实际宽度与根数按订货规格确定。', ['us'])
];
const P = Object.fromEntries(parts.map(p => [p.id,p]));
const regions = [
  {id:'back',name:'背腰部',ids:['chuck','eye','cap','striploin','tender'],desc:'沿背脊从上脑、眼肉看到外脊，再对照腰椎下方的里脊。'},
  {id:'chest',name:'肩胸部',ids:['blade','chuckShort','short','inter','brisket','fat'],desc:'从肩胛上的板腱，看到胸壁的小排与肋条，以及前胸的牛胸肉和胸口朥。'},
  {id:'belly',name:'腹部',ids:['flank','insideSkirt','skirt','hanger'],desc:'对照腹壁的腹肉、内裙肉，以及膈肌的外裙肉和膈脚。'},
  {id:'limb',name:'臀腿部',ids:['sirloin','tri','round','shank','hindShank'],desc:'看臀部的臀中肌和三角肉、大腿的后腿肉，以及前后肢的牛腱。'}
];
// Each bone is shared by the cuts that use it as an anatomical reference.
const cutsByBone = {
  spine: ['chuck','eye','cap','striploin','tender','hanger','inter','sirloin'],
  ribs: ['chuck','eye','cap','chuckShort','short','inter','insideSkirt','skirt'],
  sternum: ['brisket','fat'],
  scapula: ['blade','chuckShort'],
  forelimb: ['shank'],
  pelvis: ['sirloin','tri','round'],
  hindlimb: ['tri','round','hindShank']
};
const bones = Object.keys(cutsByBone);
const defaultBones = ['spine','ribs'];
const ranges = ['plate','flankzone','backribs','shortRange'];
const meats = regions.flatMap(region => region.ids);
const station = (n, gap) => n + (gap && n < 13 ? 0.5 : 0);
const presets = [
  {id:'steaks',name:'常见牛排',ids:['striploin','eye','cap','chuck','tender','chuckShort','short','inter','skirt'],boneIds:defaultBones,desc:'菲力、西冷、肉眼、上脑、牛小排、肋条和横膈膜。肋条可在相邻肋间隙查看。'},
  {id:'all',name:'全部部位',ids:meats,desc:'显示全部已收录的肌肉、肉块和地方取材区。'},
  ...regions,
  {id:'trunk',name:'截面可见牛排',ids:meats.filter(appearsInAnySection),boneIds:bones.filter(appearsInAnySection),desc:'选中各截面能显示的牛排和其他肉块，包括前肩的板腱、肋间的肋条和腰部的里脊。滑动可逐层对照。'},
  {id:'none',name:'不显示牛肉',ids:[],desc:'隐藏全部牛肉部位，保留当前骨骼供对照。'},
  {id:'custom',name:'自定义',ids:null,desc:'在精细部位中单独勾选，可自由组合。'}
];
function setVisible(state,id,enabled) {
  if(enabled) state.visible.add(id);
  else state.visible.delete(id);
}
function setManualBone(state,id,enabled) {
  state.manualBones.add(id);
  setVisible(state,id,enabled);
}
function syncCutBones(state,changedCuts=null) {
  for(const [bone,cuts] of Object.entries(cutsByBone)) {
    if(state.manualBones.has(bone)) continue;
    if(changedCuts && !cuts.some(cut=>changedCuts.includes(cut))) continue;
    setVisible(state,bone,cuts.some(cut=>state.visible.has(cut)));
  }
}
function changeCuts(state,ids,enabled) {
  const firstCut = !meats.some(id=>state.visible.has(id));
  for(const id of ids) setVisible(state,id,enabled);
  state.preset='custom';
  syncCutBones(state,firstCut ? null : ids);
}
function applyPresetLayers(state,preset) {
  state.preset=preset.id;
  if(preset.ids===null) return;
  for(const id of meats) setVisible(state,id,preset.ids.includes(id));
  if(!preset.ids.length) return; // Allow inspection of the current skeleton alone.
  state.manualBones.clear();
  if(preset.boneIds) {
    for(const id of bones) setVisible(state,id,preset.boneIds.includes(id));
  } else syncCutBones(state);
}
const depths = [
  ['仅轮廓','侧面保留方向和截面位置。'],
  ['深层组织','看腰椎腹侧的里脊与胸腹壁内面的膈肌。'],
  ['脊柱参照','加入椎体、棘突和腰椎横突。'],
  ['骨架与体壁','加入肋骨、四肢骨与胸腹壁。受遮挡的深部结构改用虚线投影。'],
  ['背肌与胸腹肉','加入背最长肌、胸肌和小排，再看髋腿各肌群。'],
  ['完整叠层','加入眼肉盖与胸口朥区域。点开透视可观察遮挡下的实形。']
];
const depthFor = {tender:1,hanger:1,skirt:1,insideSkirt:1,spine:2,ribs:3,sternum:3,scapula:3,forelimb:3,pelvis:3,hindlimb:3,inter:3,flank:3,chuckShort:4,short:4,brisket:4,blade:4,chuck:4,eye:4,striploin:4,sirloin:4,tri:4,round:4,shank:4,hindShank:4,cap:5,fat:5};
const tag = n => n <= 13 ? 'T' + n : 'L' + (n-13);
function inSection(id, n, gap) {
  const q = station(n,gap);
  if (id === 'inter') return gap && n < 13;
  if (id === 'ribs') return n <= 13 && !gap;
  if (id === 'sternum') return n <= 13 && (!gap || q < 8);
  const bounds = P[id].window;
  if (!bounds) return false;
  if (id === 'scapula' || id === 'chuck' || id === 'eye' || id === 'striploin') return q >= bounds[0] && q <= bounds[1];
  return q > bounds[0] && q < bounds[1];
}

function appearsInAnySection(id) {
  for (let n = 1; n <= 19; n++) {
    if (inSection(id, n, false) || (n < 13 && inSection(id, n, true))) return true;
  }
  return false;
}
