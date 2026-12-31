// What the public site shows in place of works whose images cannot be published.
// Used by build.mjs. The private archive is only read, never written.
import {createHash} from 'node:crypto';
const t = (en, zh) => ({en, zh});
const CHECKED = '2026-12-30';

// Commons builds image addresses from the file name
const enc = n => encodeURIComponent(n).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
function commons(name, width, height, pdfPage) {
  const n = name.replace(/ /g, '_'), h = createHash('md5').update(n).digest('hex'), dir = `${h[0]}/${h.slice(0, 2)}/${enc(n)}`;
  const page = `https://commons.wikimedia.org/wiki/File:${enc(n)}`;
  const thumb = w => `https://thumb.wikimedia.org/wikipedia/commons/thumb/${dir}/${pdfPage ? `page${pdfPage}-` : ''}${w}px-${enc(n)}${pdfPage ? '.jpg' : ''}`;
  const full = `https://upload.wikimedia.org/wikipedia/commons/${dir}`;
  if (pdfPage) return {src: thumb(960), large: thumb(1920), width, height, fallback: thumb(1280), page: `${page}?page=${pdfPage}`};
  return {src: width > 960 ? thumb(960) : full, large: width > 1920 ? thumb(1920) : full, width, height, fallback: `https://commons.wikimedia.org/wiki/Special:FilePath/${enc(n)}?width=960`, page};
}
const PD = t('Public domain', '公有领域'), PDUS = t('Public domain in the United States', '在美国属公有领域');
const cc = (code, v) => ({licence: t(`CC ${code} ${v}`, `CC ${code} ${v}`), licenceUrl: `https://creativecommons.org/licenses/${code.toLowerCase()}/${v}/`});

// Why the work itself, and not only the photograph of it, may be shown
const BASIS = {
  artist: 'Released under this licence by the artist',
  ticket: 'Released under this licence; permission confirmed with Wikimedia Commons',
  federal: 'Work of the United States government',
  loc: 'Competition design made public in 1981 without a copyright notice; drawings and photograph are in the Library of Congress with no known restrictions',
  notice: 'United States work, first published there without the copyright notice then required',
  building: 'United States building finished before 1 December 1990, when copyright first covered buildings',
  graffiti: 'Photograph is a work of the United States government; graffiti in public view in 1973–74 without a copyright notice, writers unrecorded',
};
const work = (id, o) => {
  const {file, basis, licence = PD, licenceUrl, credit = '', src, inst = 'Wikimedia Commons', facts, notice, title, creator, ...rest} = o;
  const image = {...commons(...file), credit, licence, ...(licenceUrl ? {licenceUrl} : {})}, open = !!licenceUrl;
  const status = ['artist', 'ticket'].includes(basis) ? 'open-licence' : 'public-domain';
  return {id, title, creator, ...rest, image, source: {url: src || image.page, institution: inst},
    ...(facts ? {analysis: {facts, notice}} : {}),
    rights: {status, image: {status: open ? 'open-licence' : 'public-domain', licence: licence.en, attribution: open ? 'required' : 'not-required', record: image.page}, artwork: {status, basis: BASIS[basis]}, checked: CHECKED}};
};
const S = {mu: 'muralism', pop: 'pop-art', min: 'minimalism', op: 'op-art', its: 'international-typographic-style', mem: 'memphis-postmodern-design', neo: 'neo-expressionism', gra: 'graffiti-street-art', afro: 'afrofuturism-visual-case-studies'};
const OROZCO = {creator: t('José Clemente Orozco', '何塞·克莱门特·奥罗斯科'), artists: ['jose-clemente-orozco'], date: '1930', year: 1930, medium: 'painting', material: t('Fresco', '湿壁画'), regions: ['north-america', 'americas'], styles: [S.mu], basis: 'notice', licence: PDUS, src: 'https://www.pomona.edu/museum/node/1814', inst: 'Benton Museum of Art at Pomona College'};
const GILL = {creator: t('James Francis Gill', '詹姆斯·弗朗西斯·吉尔'), artists: ['james-francis-gill'], regions: ['north-america'], styles: [S.pop], basis: 'ticket', credit: 'James Francis Gill'};
const YOURI = {creator: t('Youri Messen-Jaschin', '尤里·梅森-雅申'), artists: ['youri-messen-jaschin'], medium: 'painting', regions: ['europe'], styles: [S.op], basis: 'artist', credit: 'Youri Messen-Jaschin', ...cc('BY', '4.0')};
const WEXLER = {creator: t('Jacob Wexler', '雅各布·韦克斯勒'), artists: ['jacob-wexler'], medium: 'painting', material: t('Acrylic', '丙烯'), regions: ['west-asia'], styles: [S.op], basis: 'ticket', credit: 'Iawexler', ...cc('BY-SA', '4.0')};
const NASA = {creator: t('Danne & Blackburn, for NASA', 'Danne & Blackburn，为美国宇航局设计'), artists: ['danne-blackburn'], date: '1975', year: 1975, medium: 'editorial', regions: ['north-america'], styles: [S.its], basis: 'federal', src: 'https://www.nasa.gov/image-article/nasa-graphics-standards-manual/', inst: 'NASA'};
const nasa = page => ['NASA Graphics Standards Manual.pdf', 1920, page < 30 ? 2663 : 2694, page];
const RYAB = {creator: t('Vasiliy Ryabchenko', '瓦西里·里亚布琴科'), artists: ['vasiliy-ryabchenko'], medium: 'painting', material: t('Oil on canvas', '布面油画'), regions: ['europe'], styles: [S.neo], basis: 'ticket', credit: 'Vasiliy Ryabchenko (Art of Odessa)', ...cc('BY-SA', '4.0')};
const EPA = {medium: 'painting', material: t('Spray paint and marker', '喷漆与马克笔'), regions: ['north-america'], styles: [S.gra], basis: 'graffiti', inst: 'US National Archives, DOCUMERICA'};
const calonius = {creator: t('Writers unrecorded; photo Erik Calonius', '涂鸦者未记录；摄影：埃里克·卡洛尼厄斯'), date: '1973', year: 1973};
const nara = id => `https://catalog.archives.gov/id/${id}`;

export const works = [
  // 40 Muralism
  work('orozco-prometheus', {...OROZCO, title: t('Prometheus', '《普罗米修斯》'), languages: ['hierarchical-scale'], file: ['Prometheus (1930) de José Clemente Orozco en Pomona College.jpg', 2528, 1679],
    facts: t('Painted for the dining hall of Pomona College, California. The college’s museum calls it the first mural in the United States by a Mexican muralist.', '为加州波莫纳学院食堂绘制。学院美术馆称它是墨西哥壁画家在美国完成的第一幅壁画。'),
    notice: t(['One giant body fills the arch and pushes against its edge.', 'The crowd on both sides divides: some reach out, some turn away.', 'Red earth and black hold the wall together from across the hall.'], ['一个巨人占满拱形，并顶住它的边缘。', '两侧人群分成两半：有人伸手，有人转身。', '土红与黑让整面墙在大厅另一端仍然成立。'])}),
  work('orozco-prometheus-left', {...OROZCO, title: t('Prometheus, left panel', '《普罗米修斯》左侧面板'), languages: ['sequential-registers'], file: ['Prometheus (Orozco) left side panel.jpg', 800, 1200]}),
  work('orozco-prometheus-right', {...OROZCO, title: t('Prometheus, right panel', '《普罗米修斯》右侧面板'), languages: ['sequential-registers'], file: ['Prometheus (Orozco) right side panel.jpg', 800, 1200]}),
  work('orozco-prometheus-overhead', {...OROZCO, title: t('Prometheus, overhead panel', '《普罗米修斯》顶部面板'), languages: ['hierarchical-scale'], file: ['Prometheus (Orozco) overhead panel.jpg', 1200, 800]}),
  work('mose-power', {title: t('Power, mural in progress', '《动力》，绘制中的壁画'), creator: t('Eric Mose, WPA Federal Art Project', '埃里克·莫斯，美国联邦艺术计划'), artists: ['eric-mose'], date: '1936', year: 1936, medium: 'painting', regions: ['north-america'], styles: [S.mu], languages: ['sequential-registers'], basis: 'federal', file: ['WPA-Mural-Power-Eric-Mose-2.jpg', 3850, 2340]}),
  work('bloch-cycle', {title: t('The Cycle of a Woman’s Life, mural in progress', '《女性一生的循环》，绘制中的壁画'), creator: t('Lucienne Bloch, WPA Federal Art Project', '吕西安娜·布洛克，美国联邦艺术计划'), artists: ['lucienne-bloch'], date: 'ca. 1938', dateZh: '约1938年', year: 1938, medium: 'painting', regions: ['north-america'], styles: [S.mu], basis: 'federal', inst: 'Archives of American Art', file: ['Archives of American Art - Lucienne Bloch painting The cycle of a woman\'s life - 1979.jpg', 4050, 5063]}),
  // 42 Pop Art
  work('gill-mm-mass-iconology', {...GILL, title: t('MM, a Critique of Mass Iconology', '《MM：大众图像批判》'), date: '2013', year: 2013, medium: 'print', material: t('Screenprint on handmade paper', '手工纸丝网印刷'), languages: ['hierarchical-scale', 'quotation'], ...cc('BY-SA', '3.0'), file: ['GILL, James, 504 MM a Critique of Mass Iconology, Seriegrafie auf Büttenpapier (2013).jpeg', 5235, 3699], src: 'https://www.moma.org/collection/works/78680', inst: 'MoMA (Gill’s Marilyn, 1962)',
    facts: t('Gill is a Pop artist of the first generation; his three-panel Marilyn of 1962 is in MoMA. This print returns to the same face fifty years later.', '吉尔是第一代波普艺术家，他1962年的三联画《玛丽莲》藏于纽约现代艺术博物馆。这幅版画在五十年后回到同一张脸。'),
    notice: t(['The face is cropped until it stops being a portrait and becomes a poster.', 'Blue, red and yellow sit in flat patches that ignore the skin.', 'The eyes and lips stay sharp: the parts advertising already taught us to read.'], ['脸被裁到不再是肖像，而成了海报。', '蓝、红、黄以平涂色块出现，不理会皮肤。', '眼睛与嘴唇保持清晰：正是广告早已教会我们辨认的部分。'])}),
  work('gill-grace-kelly', {...GILL, title: t('Grace Kelly in Sun', '《阳光中的格蕾丝·凯利》'), date: '2013', year: 2013, medium: 'painting', languages: ['quotation'], ...cc('BY-SA', '3.0'), file: ['GILL, James, 591 Grace Kelly in Sun (2013).jpg', 1865, 2449]}),
  work('gill-pink-marilyn', {...GILL, title: t('Pink Marilyn', '《粉色玛丽莲》'), date: '2008', year: 2008, medium: 'painting', languages: ['quotation'], ...cc('BY', '3.0'), file: ['GILL, James, 519 Pink Marilyn (2008).jpg', 1863, 2766]}),
  work('gill-marilyn-in-the-sky', {...GILL, title: t('Marilyn in the Sky', '《天空中的玛丽莲》'), date: '1999', year: 1999, medium: 'painting', languages: ['quotation'], ...cc('BY-SA', '3.0'), file: ['GILL, James, 176 Marilyn in the Sky (1999).JPG', 3350, 2046]}),
  work('brainard-c-comics', {title: t('C Comics No. 2, cover', '《C Comics》第2期封面'), creator: t('Joe Brainard', '乔·布雷纳德'), artists: ['joe-brainard'], date: '1965', year: 1965, medium: 'editorial', regions: ['north-america'], styles: [S.pop], languages: ['letter-as-form', 'quotation'], basis: 'notice', licence: PDUS, file: ['C Comics No. 2 (cover).jpg', 2306, 3282]}),
  // 43 Minimalism
  work('smith-wandering-rocks', {title: t('Wandering Rocks', '《流浪的岩石》'), creator: t('Tony Smith', '托尼·史密斯'), artists: ['tony-smith'], date: '1967', year: 1967, medium: 'sculpture', material: t('Steel, painted black', '钢，涂黑漆'), regions: ['north-america'], styles: [S.min], languages: ['active-void', 'modular-repetition'], basis: 'notice', credit: 'Gabrielle DuCharme', ...cc('BY-SA', '2.0'), file: ['Wandering Rocks1967.JPG', 4608, 3456], src: 'https://www.nga.gov/visit/sculpture-garden-self-guided-tour', inst: 'National Gallery of Art',
    facts: t('Five separate steel forms, made as an edition of five. They can be placed differently at every site, as long as they stay together as a group.', '五个独立的钢制形体，共制作五套。每到一处都可以重新摆放，只要它们仍成一组。'),
    notice: t(['Each form is built from flat triangles, and no two match.', 'There is no base: the grass is the floor of the work.', 'The gaps between the five pieces do as much as the pieces.'], ['每个形体都由平面三角构成，没有两个相同。', '没有底座：草地就是作品的地面。', '五件之间的空隙与形体本身同样重要。'])}),
  work('smith-wandering-rocks-otterlo', {title: t('Wandering Rocks, Otterlo', '《流浪的岩石》，奥特洛'), creator: t('Tony Smith', '托尼·史密斯'), artists: ['tony-smith'], date: '1967', year: 1967, medium: 'sculpture', material: t('Steel, painted black', '钢，涂黑漆'), regions: ['europe'], styles: [S.min], languages: ['active-void'], basis: 'notice', licence: PDUS, file: ['KMM Smith, Tony.JPG', 2816, 2112]}),
  work('lin-vietnam-memorial', {title: t('Vietnam Veterans Memorial', '越战纪念碑'), creator: t('Maya Lin; photo Carol M. Highsmith', '林璎；摄影：卡罗尔·海史密斯'), artists: ['maya-lin'], date: '1982', year: 1982, medium: 'architecture', material: t('Black granite', '黑色花岗岩'), regions: ['north-america'], styles: [S.min], languages: ['active-void', 'truth-to-material'], basis: 'loc', inst: 'Library of Congress', src: 'https://www.loc.gov/exhibits/treasures/trm022.html', file: ['Winter Shot of the Vietnam Veterans Memorial Wall (cb00b301-25de-4d23-b5c6-3949133d82f1).jpg', 1536, 1024]}),
  work('lin-vietnam-memorial-boards', {title: t('Vietnam Veterans Memorial, competition board', '越战纪念碑竞赛图板'), creator: t('Maya Lin', '林璎'), artists: ['maya-lin'], date: '1981', year: 1981, medium: 'work-on-paper', regions: ['north-america'], styles: [S.min], languages: ['active-void'], basis: 'loc', inst: 'Library of Congress', file: ['MayaLinsubmission.jpg', 2255, 3000]}),
  // 44 Op Art
  work('messen-jaschin-spiral', {...YOURI, title: t('Spiral', '《螺旋》'), date: '2012', year: 2012, material: t('Oil on wood', '木板油画'), languages: ['optical-vibration', 'modular-repetition'], file: ['Spiral 2012.jpg', 4620, 4656], src: 'https://en.wikipedia.org/wiki/Youri_Messen-Jaschin', inst: 'Wikipedia',
    facts: t('A Swiss artist who has worked in Op Art for decades. The painting is in the POPA museum of optical art in Porrentruy.', '作者是长期从事欧普艺术的瑞士艺术家。作品藏于波朗特吕的 POPA 视错觉艺术博物馆。'),
    notice: t(['One spiral repeats in a strict grid.', 'Red and blue grounds alternate like a chessboard, so the spirals seem to advance and retreat.', 'Look at one spiral and the ones beside it begin to turn.'], ['同一个螺旋在严格的网格里重复。', '红底与蓝底像棋盘一样交替，螺旋因此忽前忽后。', '盯住一个螺旋，旁边的就开始转动。'])}),
  work('messen-jaschin-quantique', {...YOURI, title: t('Quantique', '《量子》'), date: '2022', year: 2022, medium: 'print', material: t('Screenprint', '丝网印刷'), languages: ['optical-vibration'], file: ['Quantique.jpg', 1944, 2300]}),
  work('messen-jaschin-dance-line', {...YOURI, title: t('Dance Line', '《舞线》'), date: '2001', year: 2001, material: t('Oil on linen', '亚麻布油画'), languages: ['implied-motion', 'modular-repetition'], file: ['Dance Line.jpg', 1541, 1470]}),
  work('wexler-wheels', {...WEXLER, title: t('Wheels', '《轮》'), date: '1968', year: 1968, languages: ['implied-motion'], file: ['1968 Wheels.jpg', 1417, 2018]}),
  work('wexler-second-day', {...WEXLER, title: t('The Second Day', '《第二日》'), date: '1974', year: 1974, languages: ['implied-motion'], file: ['1974 The Second Day.jpg', 2268, 2268]}),
  // 45 International Typographic Style
  work('nasa-manual-logotype', {...NASA, title: t('NASA Graphics Standards Manual: logotype sizes', '《NASA 图形标准手册》：标志尺寸页'), languages: ['geometric-reduction', 'typographic-hierarchy'], file: nasa(14),
    facts: t('The manual took effect on 1 January 1976. It carries Swiss method, sans-serif type and a fixed grid, into a government agency.', '手册于1976年1月1日生效，把瑞士式的方法——无衬线字体与固定网格——带进政府机构。'),
    notice: t(['Each letter keeps one even stroke; the A loses its crossbar.', 'The same mark steps down in size and never changes shape.', 'White space at the top belongs to the grid, not to decoration.'], ['每个字母只用一种均匀的笔画，A 省去了横杠。', '同一标志逐级缩小，形状始终不变。', '顶部的留白属于网格，不是装饰。'])}),
  work('nasa-manual-type', {...NASA, title: t('NASA Graphics Standards Manual: Helvetica', '《NASA 图形标准手册》：Helvetica 字体页'), languages: ['typographic-hierarchy'], file: nasa(27)}),
  work('nasa-manual-grid', {...NASA, title: t('NASA Graphics Standards Manual: publication grid', '《NASA 图形标准手册》：出版物网格页'), languages: ['grid-structure'], file: nasa(38)}),
  work('nasa-manual-covers', {...NASA, title: t('NASA Graphics Standards Manual: covers', '《NASA 图形标准手册》：封面页'), languages: ['geometric-reduction', 'grid-structure'], file: nasa(36)}),
  work('nps-unigrid-brochures', {title: t('Unigrid brochures', 'Unigrid 国家公园手册'), creator: t('Massimo Vignelli and the National Park Service', '马西莫·维涅利与美国国家公园管理局'), artists: [], date: 'from 1977', dateZh: '1977年起', year: 1977, medium: 'editorial', regions: ['north-america'], styles: [S.its], languages: ['grid-structure', 'typographic-hierarchy'], basis: 'federal', file: ['National park service brochures.JPG', 1470, 1140]}),
  // 46 Memphis / Postmodern
  work('piazza-ditalia-1990', {title: t('Piazza d’Italia, New Orleans', '新奥尔良意大利广场'), creator: t('Charles Moore', '查尔斯·摩尔'), artists: ['charles-moore'], date: '1978', year: 1978, medium: 'architecture', regions: ['north-america'], styles: [S.mem], languages: ['quotation'], basis: 'building', credit: 'Colros', ...cc('BY', '2.0'), file: ['PiazzaDItalia1990.jpg', 1024, 601]}),
  work('vanna-venturi-house', {title: t('Vanna Venturi House', '母亲住宅（文丘里住宅）'), creator: t('Robert Venturi; photo Carol M. Highsmith', '罗伯特·文丘里；摄影：卡罗尔·海史密斯'), artists: ['robert-venturi'], date: '1964', year: 1964, medium: 'architecture', regions: ['north-america'], styles: [S.mem], languages: ['quotation', 'geometric-reduction'], basis: 'building', inst: 'Library of Congress', src: 'https://www.loc.gov/item/2011631388/', file: ['Vanna Venturi House in Chestnut Hill, Philadelphia, Pennsylvania LCCN2011631388.jpg', 6088, 4759]}),
  work('att-building', {title: t('AT&T Building (550 Madison Avenue)', 'AT&T 大厦（麦迪逊大道550号）'), creator: t('Philip Johnson and John Burgee', '菲利普·约翰逊与约翰·伯吉'), artists: ['philip-johnson'], date: '1984', year: 1984, medium: 'architecture', regions: ['north-america'], styles: [S.mem], languages: ['quotation'], basis: 'building', credit: 'roryrory', ...cc('BY-SA', '2.0'), file: ['AT&T(Sony)building-NY-1.jpg', 1200, 900]}),
  work('portland-building-base', {title: t('Portland Building, blue tile base', '波特兰大厦，蓝色瓷砖基座'), creator: t('Michael Graves', '迈克尔·格雷夫斯'), artists: ['michael-graves'], date: '1982', year: 1982, medium: 'architecture', regions: ['north-america'], styles: [S.mem], languages: ['geometric-reduction', 'surface-ornament'], basis: 'building', credit: 'Steve Morgan', ...cc('BY-SA', '4.0'), file: ['Portland Building - corner detail with original blue tile, August 2017.jpg', 4820, 3192]}),
  // 47 Neo-Expressionism
  work('ryabchenko-red-room', {...RYAB, title: t('Red Room I', '《红色房间 I》'), date: '1989', year: 1989, languages: ['visible-mark', 'symbolic-object'], file: ['Vasiliy Ryabchenko. "Red room I", 200 x 200 cm, oil on canvas, 1989.jpg', 1000, 1000], src: 'https://en.wikipedia.org/wiki/Vasiliy_Ryabchenko', inst: 'Wikipedia',
    facts: t('Ryabchenko belongs to the Ukrainian New Wave in Odesa, where painters of the late 1980s took up the ideas of the Italian Transavantgarde.', '里亚布琴科属于敖德萨的“乌克兰新浪潮”。1980年代末，那里的画家接过了意大利“超前卫”的思路。'),
    notice: t(['Red covers floor, wall and air, so the figures have nowhere to stand.', 'Bodies are drawn with scraped black line and left unfinished.', 'Human and animal shapes mix like fragments of a lost myth.'], ['红色盖住地面、墙与空气，人物无处可站。', '身体以刮擦般的黑线画出，停在未完成处。', '人与动物的形状混在一起，像遗失神话的碎片。'])}),
  work('ryabchenko-snake-woman', {...RYAB, title: t('Snake Woman', '《蛇女》'), date: '1988', year: 1988, languages: ['distortion'], file: ['Vasiliy Ryabchenko. "Snake woman", 140 х 160 cm, oil on canvas, 1988.jpg', 1293, 1000]}),
  work('ryabchenko-deterrence', {...RYAB, title: t('Deterrence', '《威慑》'), date: '1989', year: 1989, languages: ['symbolic-object'], file: ['Vasiliy Ryabchenko. "Deterrence", 140 х 170 cm, oil on canvas, 1989.jpg', 1228, 1000]}),
  work('ryabchenko-grace-refusal', {...RYAB, title: t('Grace Refusal', '《拒绝恩典》'), date: '1989', year: 1989, languages: ['distortion'], file: ['Vasiliy Ryabchenko. "Grace refusal", 200 х 300 сm, oil on canvas, 1989.jpg', 1500, 991]}),
  work('kamienski-matisse-le-patron', {title: t('Matisse le Patron', '《Matisse le Patron》'), creator: t('Marek Kamieński', '马雷克·卡明斯基'), artists: ['marek-kamienski'], date: 'mid-1980s', dateZh: '1980年代中期', year: 1985, medium: 'painting', regions: ['europe'], styles: [S.neo], languages: ['visible-mark'], basis: 'ticket', credit: 'Marek Kamieński / Haarec', ...cc('BY-SA', '4.0'), src: 'https://galeriawinda.pl/wystawy/matisse-le-patron-painting-exhibition/', inst: 'Galeria Winda', file: ['Marek Kamieński, Matisse le Patron.jpg', 1354, 1058]}),
  // 48 Graffiti
  work('subway-graffiti-times-square', {...EPA, ...calonius, title: t('Subway car at Times Square', '时报广场站的地铁车厢'), languages: ['letter-as-form', 'contour-line'], src: nara(548253), file: ['TIMES SQUARE SUBWAY STATION AND SUBWAY GRAFFITI - NARA - 548253.jpg', 3000, 2028],
    facts: t('Photographed in May 1973 for a federal program that recorded daily life and the environment. It shows New York writing in its first years.', '1973年5月，为一项记录日常生活与环境的联邦摄影计划拍摄，留下了纽约涂鸦最初几年的样子。'),
    notice: t(['One name grows until it covers door, window and wall.', 'A single brown outline holds the whole shape.', 'The train carries the name across the city; the platform is the gallery.'], ['一个名字长大，盖过车门、车窗与车身。', '一条棕色轮廓线收住整个形状。', '列车把名字带过全城，站台就是展厅。'])}),
  work('subway-graffiti-116th-street', {...EPA, ...calonius, title: t('Wall of the 116th Street station', '116街站的墙面'), languages: ['letter-as-form', 'text-in-image'], src: nara(548271), file: ['VANDALS HAVE SPRAY-PAINTED MESSAGES ON WALLS OF THIS SUBWAY STATION (116TH STREET) - NARA - 548271.jpg', 3000, 2020]}),
  work('subway-graffiti-elevated-train', {...EPA, ...calonius, title: t('Painted train on the elevated line', '高架线上的涂鸦列车'), languages: ['letter-as-form'], src: nara(548266), file: ['SUBWAY TRAINS, LIKE THIS ONE, HAVE BEEN SPRAY-PAINTED BY VANDALS - NARA - 548266.jpg', 3000, 2034]}),
  work('subway-graffiti-lexington-avenue', {...EPA, creator: t('Writers unrecorded; photo Jim Pickerell', '涂鸦者未记录；摄影：吉姆·皮克雷尔'), date: '1974', year: 1974, title: t('Subway car, Lexington Avenue line', '列克星敦大道线车厢'), languages: ['contour-line', 'letter-as-form'], src: nara(556811), file: ['GRAFFITI ON A SUBWAY CAR ON THE LEXINGTON AVENUE LINE IN NEW YORK CITY. IN 1973 TRANSIT AUTHORITY POLICE ARRESTED... - NARA - 556811.jpg', 3000, 2016]}),
  work('subway-graffiti-tag', {...EPA, creator: t('Writer unrecorded; photo Dan McCoy', '涂鸦者未记录；摄影：丹·麦科伊'), date: '1973', year: 1973, title: t('Tag on a subway car', '车厢上的签名'), languages: ['letter-as-form'], src: nara(554324), file: ['SUBWAY CAR - NARA - 554324.jpg', 2000, 1360]}),
  // 49 Afrofuturism
  work('sun-ra-1973', {title: t('Sun Ra, publicity photograph', 'Sun Ra 宣传照'), creator: t('Impulse! Records', 'Impulse! 唱片公司'), artists: [], date: '1973', year: 1973, medium: 'photography', regions: ['north-america', 'africa'], styles: [S.afro], languages: ['symbolic-object'], basis: 'notice', licence: PDUS, file: ['Sun Ra (1973 publicity photo - Impulse ABC Dunhill).jpg', 1402, 2048]}),
  work('gaskins-who-fears', {title: t('Who Fears', '《谁在恐惧》'), creator: t('Nettrice Gaskins', '内特里斯·加斯金斯'), artists: ['nettrice-gaskins'], date: '2021', year: 2021, medium: 'digital', material: t('Neural style transfer', '神经网络风格迁移'), regions: ['north-america', 'africa'], styles: [S.afro], languages: ['montage'], basis: 'artist', credit: 'Nettrice Gaskins', ...cc('BY-SA', '4.0'), file: ['Who Fears 2021.jpg', 1650, 2000]}),
];

export const artists = Object.entries({
  'eric-mose': ['Eric Mose', '埃里克·莫斯'], 'lucienne-bloch': ['Lucienne Bloch', '吕西安娜·布洛克'], 'james-francis-gill': ['James Francis Gill', '詹姆斯·弗朗西斯·吉尔'],
  'joe-brainard': ['Joe Brainard', '乔·布雷纳德'], 'tony-smith': ['Tony Smith', '托尼·史密斯'], 'maya-lin': ['Maya Lin', '林璎'],
  'youri-messen-jaschin': ['Youri Messen-Jaschin', '尤里·梅森-雅申'], 'jacob-wexler': ['Jacob Wexler', '雅各布·韦克斯勒'], 'danne-blackburn': ['Danne & Blackburn', 'Danne & Blackburn'],
  'robert-venturi': ['Robert Venturi', '罗伯特·文丘里'], 'philip-johnson': ['Philip Johnson', '菲利普·约翰逊'], 'vasiliy-ryabchenko': ['Vasiliy Ryabchenko', '瓦西里·里亚布琴科'],
  'marek-kamienski': ['Marek Kamieński', '马雷克·卡明斯基'], 'nettrice-gaskins': ['Nettrice Gaskins', '内特里斯·加斯金斯'],
}).map(([id, [en, zh]]) => ({id, name: t(en, zh)}));

// Left out of the public site: it shows a stage crowd, not the visual language of the style
export const removed = {works: ['sun-ra-arkestra-in-performance'], artists: ['sun-ra-arkestra']};

const a = (work, en, zh) => ({work, label: t(en, zh)});
// lead, details and masterworks for the public page. Works that stay hidden move to the "also see" links.
export const styles = {
  'kowhaiwhai-western-desert-painting': {lead: 'te-papa-kowhaiwhai', anatomy: [a('maori-rafter-patterns-record-drawings', 'Figure and ground', '图底互换'), a('te-papa-kowhaiwhai', 'Reversing curve', '反转曲线'), a('maori-rafter-patterns-second-plate', 'One unit, many rafters', '一个单元，多根椽子')], masterworks: ['maori-rafter-patterns-record-drawings', 'maori-rafter-patterns-second-plate']},
  [S.mu]: {lead: 'orozco-prometheus', anatomy: [a('orozco-prometheus-overhead', 'Architecture as frame', '建筑为框'), a('orozco-prometheus-left', 'Read from the side', '侧面的叙事'), a('orozco-prometheus-right', 'Crowded wall', '拥挤的墙面')], masterworks: ['mose-power', 'bloch-cycle']},
  [S.pop]: {lead: 'gill-mm-mass-iconology', anatomy: [a('gill-pink-marilyn', 'Color against skin', '与皮肤对抗的颜色'), a('gill-grace-kelly', 'Star as sign', '明星即符号'), a('brainard-c-comics', 'Word as object', '文字即物件')], masterworks: ['gill-marilyn-in-the-sky', 'brainard-c-comics']},
  [S.min]: {lead: 'smith-wandering-rocks', anatomy: [a('smith-wandering-rocks-otterlo', 'Interval', '间隔'), a('lin-vietnam-memorial', 'One line in the ground', '地面上的一条线'), a('lin-vietnam-memorial-boards', 'The fewest marks', '最少的笔画')], masterworks: ['lin-vietnam-memorial', 'lin-vietnam-memorial-boards']},
  [S.op]: {lead: 'messen-jaschin-spiral', anatomy: [a('messen-jaschin-dance-line', 'Turning units', '旋转的单元'), a('messen-jaschin-quantique', 'Line and vibration', '线与振动'), a('wexler-wheels', 'Crossing lines', '交错的线')], masterworks: ['wexler-second-day', 'messen-jaschin-quantique']},
  [S.its]: {lead: 'nasa-manual-logotype', anatomy: [a('nasa-manual-type', 'One typeface', '一种字体'), a('nasa-manual-grid', 'The grid itself', '网格本身'), a('nasa-manual-covers', 'One system, many covers', '一套系统，多种封面')], masterworks: ['nps-unigrid-brochures', 'nasa-manual-covers']},
  [S.mem]: {lead: 'portland-building', anatomy: [a('portland-building-base', 'Color as structure', '颜色即结构'), a('piazza-ditalia-1990', 'Quoted columns', '引用的柱式'), a('vanna-venturi-house', 'House as sign', '住宅即符号')], masterworks: ['piazza-ditalia-1990', 'att-building']},
  [S.neo]: {lead: 'ryabchenko-red-room', anatomy: [a('ryabchenko-snake-woman', 'Bent body', '扭曲的身体'), a('kamienski-matisse-le-patron', 'Scrawl over image', '涂写压过图像'), a('ryabchenko-deterrence', 'Animal as emblem', '动物即寓意')], masterworks: ['ryabchenko-grace-refusal', 'kamienski-matisse-le-patron']},
  [S.gra]: {lead: 'subway-graffiti-times-square', anatomy: [a('subway-graffiti-lexington-avenue', 'Outlined letters', '有轮廓的字形'), a('subway-graffiti-116th-street', 'Names over names', '名字叠名字'), a('subway-graffiti-tag', 'The tag', '签名')], masterworks: ['subway-graffiti-elevated-train', 'subway-graffiti-lexington-avenue']},
  [S.afro]: {lead: 'space-is-the-place', anatomy: [a('sun-ra-1973', 'Dress as cosmos', '服装即宇宙'), a('gaskins-who-fears', 'Heritage and machine', '传统与机器'), a('concert-poster-san-francisco', 'Lettering from elsewhere', '来自别处的字体')], masterworks: ['concert-poster-san-francisco', 'sun-ra-1973']},
};

// Existing records that the public site may show, and why
const clear = (basis, imageStatus, extra = {}) => ({basis, imageStatus, ...extra});
export const cleared = {
  'te-papa-kowhaiwhai': clear('Maker unrecorded; made over 120 years ago. Published online by Te Papa, which asks that images of taonga serve research, study and education', 'public-domain'),
  'maori-rafter-patterns-record-drawings': clear('Made in the 1890s. Published online by the Alexander Turnbull Library', 'public-domain'),
  'maori-rafter-patterns-second-plate': clear('Made in the 1890s. Published online by the Alexander Turnbull Library', 'public-domain'),
  'portland-building': clear(BASIS.building, 'open-licence'),
  'space-is-the-place': clear(BASIS.notice, 'public-domain'),
  'concert-poster-san-francisco': clear('United States work, published there in 1980 without the copyright notice then required', 'public-domain', {licence: PDUS}),
};
