export const SPACE_PATH = "/games/space-observatory/";
export const SPACE_PROGRESS_KEY = "edu-ida-space-observatory-v1";

export const spaceTopics = [
  { id: "universe", name: "Прозорец кон вселената", group: "Светлина и вселена", pages: "94, 102–103", emoji: "🔭", task: "Допри небесно тело и откриј какво е.", idea: "Во вселената има ѕвезди, планети, сателити и многу други тела.", more: "Вселена или космос е целиот простор со сè што постои во него. Сонцето е ѕвезда, Земјата е планета, а Месечината е природен сателит. Кометите имаат мали јадра од мраз, прашина и карпи. Цртежот ги собира далечните тела на едно место; големините и растојанијата се илустративни." },
  { id: "starlight", name: "Од каде доаѓа светлината?", group: "Светлина и вселена", pages: "94, 100–101", emoji: "✨", task: "Избери тело и следи го патот на сончевиот зрак.", idea: "Ѕвездите создаваат светлина; планетите и Месечината одразуваат светлина.", more: "Сонцето е огромна, жешка ѕвезда што ослободува светлина и топлина. Планетите и Месечината ги гледаме со одразена сончева светлина. Ѕвездите не стојат неподвижно, иако оддалеку нивното движење тешко се забележува. Треперењето на ѕвездите најчесто го предизвикува Земјината атмосфера. Сонцето го набљудуваме во овој виртуелен модел; никогаш не гледаме директно во вистинското Сонце." },
  { id: "sun-distance", name: "Иста ѕвезда, друг поглед", group: "Светлина и вселена", pages: "94", emoji: "☀️", task: "Оддалечувај ја истата ѕвезда и спореди го нејзиниот изглед.", idea: "Подалечен предмет изгледа помал, иако неговата вистинска големина е иста.", more: "Сонцето ни изгледа многу поголемо од другите ѕвезди бидејќи ни е најблиската ѕвезда. Во моделот ја менуваме само оддалеченоста на истата ѕвезда. Не споредуваме различни вистински ѕвезди: тие имаат различни големини и светлост. Видливиот пречник тука се намалува приближно обратно со растојанието." },
  { id: "solar-system", name: "Планети во движење", group: "Сончев систем", pages: "95–96", emoji: "🪐", task: "Следи планета и придвижи го времето во моделот.", idea: "Осумте планети кружат околу Сонцето со различни периоди.", more: "Сончевиот систем ги опфаќа Сонцето и телата што кружат околу него. Гравитацијата ги држи планетите во нивните орбити. Орбита е патека околу друго тело; вртење околу сопствената оска е друго движење. Меркур прави круг за околу 88 земјини дена, а на подалечните планети им треба многу повеќе време. Моделот ги зачувува приближните односи на периодите, но ги скратува растојанијата и ги прикажува орбитите како кругови." },
  { id: "planet-profiles", name: "Пасоши на планетите", group: "Сончев систем", pages: "95, 97–99", emoji: "🛂", task: "Отвори пасош и спореди изглед и состав.", idea: "Четири планети се карпести, две се гасовити џинови, а две се ледени џинови.", more: "Меркур, Венера, Земјата и Марс се карпести планети. Јупитер и Сатурн се гасовити џинови. Уран и Нептун се ледени џинови: називот се однесува на нивниот состав и не значи дека се замрзнати топки со цврста површина. Венера има најжешка површина. Јупитеровата Голема црвена дамка е долготрајна бура. Прстените содржат честички мраз, карпи и прашина. Сатурн има седум главни групи прстени со многу помали делови." },
  { id: "planet-sizes", name: "Која планета е поголема?", group: "Сончев систем", pages: "95, 97–99", emoji: "📏", task: "Избери две планети и спореди ги нивните пречници.", idea: "Јупитер е најголемата, а Меркур е најмалата од осумте планети.", more: "Пречник или дијаметар е растојание низ средината на кругот, од еден раб до другиот. Круговите во оваа споредба користат ист размер. Броевите се приближни пречници на екваторот во километри. Не ги мешаме големината на планетата и нејзината оддалеченост од Сонцето. Земјата и Венера се блиски по големина, но имаат многу различни услови." },
  { id: "planet-order", name: "Осум места околу Сонцето", group: "Сончев систем", pages: "96, 98–99, 103", emoji: "🛤️", task: "Реди ги планетите, почнувајќи од најблиската до Сонцето.", idea: "Меркур, Венера, Земја, Марс, Јупитер, Сатурн, Уран, Нептун.", more: "Секоја од осумте планети има своја орбита. Меркур е најблиску до Сонцето, а Нептун е најдалеку. Плутон е џуџеста планета, не деветта планета во овој редослед. Категоријата не се определува само според големината. Плутон не доминира во соседството на својата орбита. На патеката можеш да пробуваш, да враќаш чекори и повторно да ги редиш планетите." },
  { id: "satellites", name: "Природни и вештачки придружници", group: "Земјата и Месечината", pages: "100–101", emoji: "🛰️", task: "Смени го видот сателит и придвижи го околу Земјата.", idea: "Сателит кружи околу планета или друго поголемо тело.", more: "Месечината е природен сателит на Земјата. Вештачките сателити ги прават луѓето и ги испраќаат со ракети. Ни помагаат да комуницираме, да правиме карти и да ја набљудуваме Земјата. Меркур и Венера немаат природни сателити; Земјата има еден, а Марс два. Џиновските планети имаат многу месечини. Новите откритија го менуваат нивниот познат број, па тука не учиме застарени збирови." },
  { id: "moon-motion", name: "Една страна кон Земјата", group: "Земјата и Месечината", pages: "101", emoji: "🌍", task: "Следи ја означената страна додека Месечината прави круг.", idea: "Месечината кружи и се врти за приближно исто време, па истата страна гледа кон Земјата.", more: "На Месечината ѝ требаат околу 27,3 земјини дена за еден круг околу Земјата и за едно вртење околу својата оска. Тоа не значи дека воопшто не се врти. Земјата и Месечината заедно патуваат околу Сонцето. Патеката, растојанието и големините во моделот се поедноставени. Еден циклус на видливите месечеви фази трае подолго, околу 29,5 дена." },
  { id: "moon-phases", name: "Месечината го менува ликот", group: "Земјата и Месечината", pages: "101", emoji: "🌓", task: "Постави ја Месечината на различни места и набљудувај го погледот од Земјата.", idea: "Фазите покажуваат колкав дел од осветлената половина гледаме од Земјата.", more: "Сонцето вообичаено осветлува половина од Месечината. Додека таа кружи, од Земјата гледаме различен дел од осветлената половина: млада Месечина, прва четвртина, полна Месечина и последна четвртина, со постепени промени меѓу нив. Целиот циклус трае околу 29,5 дена. Обичните фази не ги предизвикува Земјината сенка. Горниот поглед и погледот од Земјата се различни прикази на истиот модел." },
  { id: "moon-surface", name: "Траги на Месечината", group: "Земјата и Месечината", pages: "101–102", emoji: "🌕", task: "Истражи кратери и спореди осветлена и темна површина.", idea: "Месечината има кратери и големи температурни разлики меѓу денот и ноќта.", more: "Многу кратери се создадени од удари на вселенски тела. Месечината нема густа атмосфера како Земјата. На површината на сонце може да биде многу жешко, а во темнина многу студено. Пречникот на Месечината е приближно 27% од Земјиниот, односно околу една четвртина. Ова е споредба на пречници, не на маса или волумен. Месечината не свети самата, туку одразува сончева светлина." },
  { id: "lunar-eclipse", name: "Кога Месечината влегува во сенка", group: "Земјата и Месечината", pages: "101", emoji: "🌑", task: "Порамни ги Сонцето, Земјата и Месечината.", idea: "При месечево затемнување Земјата е меѓу Сонцето и Месечината.", more: "Кога трите тела се доволно порамнети, Месечината поминува низ Земјината сенка и настанува месечево затемнување. Тоа се случува при полна Месечина, но не при секоја полна Месечина. Нејзината орбита е наклонета, па најчесто минува над или под сенката. Моделот го менува порамнувањето и не е приказ на вистински размери или распоред за идни затемнувања." },
  { id: "comet", name: "Опашка подалеку од Сонцето", group: "Вселенски патници", pages: "100, 102–103", emoji: "☄️", task: "Следи ја кометата пред и по најблиското минување покрај Сонцето.", idea: "Кометината опашка е насочена подалеку од Сонцето.", more: "Јадрото на кометата е мало тело од мраз, прашина и карпи. Блиску до Сонцето се ослободуваат гас и прашина и се развиваат облак и опашки. Огромниот облак не е исто што и малото јадро. Сончева светлина и сончев ветер влијаат врз опашките. Овој модел прикажува една права опашка насочена подалеку од Сонцето; вистинските прашинести опашки можат да бидат закривени. Кометата се движи побрзо близу Сонцето и побавно кога е далеку." },
  { id: "meteor", name: "Ѕвезда што не е ѕвезда", group: "Вселенски патници", pages: "100, 102–103", emoji: "🌠", task: "Следи мало вселенско тело низ атмосферата или избери метеорски дожд.", idea: "Метеор е светлосна појава во атмосферата, а не ѕвезда што паѓа.", more: "Мало карпесто или метално тело во вселената е метеороид. При многу брзо навлегување во воздухот настанува загревање и светлосна трага: метеор. Ако остаток стигне до тлото, се нарекува метеорит. Многу тела се распаѓаат и не стигнуваат до тлото; нашиот пример покажува еден мал преживеан дел. При метеорски дожд Земјата минува низ многу ситни остатоци, често оставени од комета. Трагите само привидно доаѓаат од едно место на небото." },
  { id: "space-story", name: "Моето вселенско патување", group: "Истражувачки дневник", pages: "99, 102–103", emoji: "🚀", task: "Избери цел и раскажи патување со едно научно откритие.", idea: "Приказната може да биде замислена, а фактите во неа точни.", more: "Замисли дека си истражувач во безбедно вселенско летало. Опиши го телото што го посетуваш: дали создава или одразува светлина, околу што кружи и што забележуваш? Земјата е единственото место за кое досега знаеме дека има живот. Тоа не значи дека на друго место сигурно нема живот или вода. Можеш да составиш кратка песна за редоследот на планетите или приказна за патот на метеороид, метеор и метеорит." },
  { id: "space-words", name: "Вселенски зборови", group: "Истражувачки дневник", pages: "104", emoji: "📖", task: "Избери збор и поврзи го значењето со сликата.", idea: "Со прецизни зборови полесно ги опишуваме небесните тела.", more: "Ова се единаесетте поими од речникот на страница 104. Побарај пример за секој збор во моделите. Планета, ѕвезда и природен сателит се различни видови небесни тела. Кометата не е исто што и метеор. Метеор е светлосна појава во атмосферата; мало тело пред да влезе во неа е метеороид, а остаток на тлото е метеорит." },
] as const;

export type SpaceTopicId = typeof spaceTopics[number]["id"];
export interface SpaceExperiment {
  selection: string;
  value: number;
  step: number;
  mode: string;
  secondary: string;
  seen: string[];
  order: string[];
}

export function createSpaceExperiment(id: SpaceTopicId): SpaceExperiment {
  const state: SpaceExperiment = { selection: "earth", value: 0, step: 0, mode: "orbit", secondary: "moon", seen: [], order: [] };
  if (id === "universe" || id === "starlight") state.selection = "sun";
  if (id === "sun-distance") { state.selection = "near"; state.value = 30; }
  if (id === "planet-sizes") state.secondary = "jupiter";
  if (id === "planet-order") state.selection = "mercury";
  if (id === "satellites") { state.selection = "natural"; state.mode = "natural"; }
  if (id === "moon-motion" || id === "moon-phases") state.value = 25;
  if (id === "moon-surface") { state.selection = "crater"; state.value = 50; }
  if (id === "lunar-eclipse") state.value = 50;
  if (id === "meteor") { state.selection = "meteor"; state.mode = "single"; }
  if (id === "space-words") state.selection = "venus";
  return state;
}

/** Approximate equatorial diameters: NASA planetary fact sheet. Orbital round-trip
 * periods use the rounded sidereal values from NASA Space Place, not tropical years.
 * Distances in AU are rounded mean Sun distances divided by Earth's mean distance.
 * Moon descriptions avoid totals that change as new moons are discovered. */
export const planets = [
  { id: "mercury", name: "Меркур", color: "#b9aaa0", diameterKm: 4879, periodDays: 88, distanceAU: .387, kind: "rocky", feature: "Најмалата планета и најблиската до Сонцето. Еден круг трае околу 88 дена.", moons: "Нема природни сателити." },
  { id: "venus", name: "Венера", color: "#e7b96d", diameterKm: 12104, periodDays: 224.7, distanceAU: .723, kind: "rocky", feature: "Има најжешка површина. По големина е слична на Земјата и е најсветлата планета гледана од Земјата.", moons: "Нема природни сателити." },
  { id: "earth", name: "Земја", color: "#69adc0", diameterKm: 12756, periodDays: 365.25, distanceAU: 1, kind: "rocky", feature: "Нашиот дом, со океани од течна вода. Единственото место каде досега знаеме дека има живот.", moons: "Има еден природен сателит: Месечината." },
  { id: "mars", name: "Марс", color: "#d9866a", diameterKm: 6792, periodDays: 687, distanceAU: 1.524, kind: "rocky", feature: "Црвенкаста карпеста планета со огромни вулкани и високи планини.", moons: "Има два природни сателити: Фобос и Дејмос." },
  { id: "jupiter", name: "Јупитер", color: "#d5ae89", diameterKm: 142984, periodDays: 4333, distanceAU: 5.204, kind: "gas", feature: "Најголемата планета. Големата црвена дамка е огромна долготрајна бура.", moons: "Има многу месечини, меѓу нив Ио, Европа, Ганимед и Калисто." },
  { id: "saturn", name: "Сатурн", color: "#e4cb94", diameterKm: 120536, periodDays: 10756, distanceAU: 9.572, kind: "gas", feature: "Гасовит џин со впечатливи прстени од многубројни честички мраз, карпи и прашина.", moons: "Има многу месечини, меѓу нив Титан и Енцелад." },
  { id: "uranus", name: "Уран", color: "#9ed5d2", diameterKm: 51118, periodDays: 30687, distanceAU: 19.164, kind: "ice", feature: "Леден џин што е силно навален на страна. Некои делови од неговата атмосфера се постудени и од Нептуновата.", moons: "Има многу месечини, меѓу нив Титанија, Оберон и Миранда." },
  { id: "neptune", name: "Нептун", color: "#739bd2", diameterKm: 49528, periodDays: 60190, distanceAU: 30.181, kind: "ice", feature: "Најдалечната од осумте планети. Има силни ветрови и најдолг период на кружење околу Сонцето.", moons: "Има повеќе месечини; најголемата е Тритон." },
] as const;

const TAU = 2 * Math.PI;
const clampCycle = (value: number): number => Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;

/** Circular schematic: one unit radius, with time measured in Earth days.
 * All planets start on the same reference ray; these are not current sky positions. */
export function planetOrbit(id: string, days: number): { x: number; y: number; angle: number } {
  const planet = planets.find(candidate => candidate.id === id) || planets[2];
  const turns = (Number.isFinite(days) ? days : 0) / planet.periodDays;
  const angle = ((turns % 1) + 1) % 1 * TAU;
  return { x: Math.cos(angle), y: -Math.sin(angle), angle };
}

const moonPhaseNames = ["Млада Месечина", "Растечка српеста Месечина", "Прва четвртина", "Растечка испакната Месечина", "Полна Месечина", "Опаѓачка испакната Месечина", "Последна четвртина", "Опаѓачка српеста Месечина"] as const;
/** Sun is left of Earth. value is a fraction of the phase cycle, not days.
 * Position is a teaching schematic; illuminated is the fraction visible from Earth. */
export function moonModel(value: number): { x: number; y: number; angle: number; illuminated: number; phaseName: string } {
  const cycle = clampCycle(value) / 100;
  const angle = TAU * cycle;
  return { x: -Math.cos(angle), y: -Math.sin(angle), angle, illuminated: (1 - Math.cos(angle)) / 2, phaseName: moonPhaseNames[Math.round(cycle * 8) % 8] };
}

/** Shared cross-section at the illustrated Moon's x=387. A horizontal strip
 * represents Earth's umbra; touching its boundary alone covers no disk area. */
export function eclipseModel(value: number): { y: number; coverage: "full" | "partial" | "none"; shadowTop: number; shadowBottom: number; moonRadius: number } {
  const offset = (clampCycle(value) - 50) * 1.5;
  const distanceFromCenter = Math.abs(offset);
  return { y: 154 + offset, coverage: distanceFromCenter <= 18 ? "full" : distanceFromCenter < 54 ? "partial" : "none", shadowTop: 118, shadowBottom: 190, moonRadius: 18 };
}

/** One illustrative Kepler ellipse (a=1, e=.65), with the Sun at its focus.
 * Equal value increments mean equal elapsed time. The single tail is antisolar;
 * real comets can have separate, curved dust tails and straighter ion tails. */
export function cometModel(value: number): { x: number; y: number; tailX: number; tailY: number; distance: number } {
  const eccentricity = .65;
  const meanAnomaly = TAU * clampCycle(value) / 100;
  let eccentricAnomaly = meanAnomaly;
  for (let iteration = 0; iteration < 12; iteration++) {
    eccentricAnomaly -= (eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - meanAnomaly) / (1 - eccentricity * Math.cos(eccentricAnomaly));
  }
  const x = eccentricity - Math.cos(eccentricAnomaly);
  const y = -Math.sqrt(1 - eccentricity ** 2) * Math.sin(eccentricAnomaly);
  const distance = Math.hypot(x, y);
  return { x, y, tailX: x / distance, tailY: y / distance, distance };
}

/** The final stage depicts one surviving fragment, not the fate of every meteor. */
export function meteorStage(value: number): "space" | "atmosphere" | "ground" {
  const progress = clampCycle(value);
  return progress < 35 ? "space" : progress < 80 ? "atmosphere" : "ground";
}

/** Relative angular diameter in the small-angle approximation. */
export function apparentDiameter(distance: number): number {
  return Number.isFinite(distance) && distance > 0 ? 1 / distance : 0;
}

export const spaceGlossary = [
  { id: "venus", word: "Венера", meaning: "Втората планета од Сонцето, со најжешка површина.", example: "Венера е карпеста планета, приближно голема колку Земјата." },
  { id: "universe", word: "Вселена / космос", meaning: "Целиот простор со сè што постои во него.", example: "Ѕвездите и планетите се дел од вселената." },
  { id: "earth", word: "Земја", meaning: "Третата планета од Сонцето и нашиот дом.", example: "Земјата има океани од течна вода и е единствениот познат дом на живот." },
  { id: "stars", word: "Ѕвезди", meaning: "Огромни жешки небесни тела што создаваат светлина и топлина.", example: "Сонцето е најблиската ѕвезда до Земјата." },
  { id: "jupiter", word: "Јупитер", meaning: "Петтата и најголемата планета во Сончевиот систем.", example: "Големата црвена дамка на Јупитер е бура." },
  { id: "comets", word: "Комети", meaning: "Тела со јадро од мраз, прашина и карпи, кои близу Сонцето можат да развијат облак и опашки.", example: "Кометината опашка се протега подалеку од Сонцето." },
  { id: "mars", word: "Марс", meaning: "Четвртата планета од Сонцето, позната по црвенкавиот изглед.", example: "Марс е карпест и има два природни сателити." },
  { id: "mercury", word: "Меркур", meaning: "Најблиската до Сонцето и најмалата од осумте планети.", example: "Меркур прави круг околу Сонцето за околу 88 дена." },
  { id: "moon", word: "Месечина", meaning: "Природниот сателит на Земјата што одразува сончева светлина.", example: "На Месечината гледаме кратери и различни фази." },
  { id: "meteors", word: "Метеори", meaning: "Светлосни појави при навлегување мали вселенски тела во атмосферата.", example: "Народното име „ѕвезда што паѓа“ не значи дека паѓа вистинска ѕвезда." },
  { id: "bodies", word: "Небесни тела", meaning: "Природни објекти во вселената, како ѕвезди, планети и месечини.", example: "Сонцето, Земјата и Месечината се различни небесни тела." },
] as const;

export interface SpaceProgress { completed: SpaceTopicId[]; active: SpaceTopicId | null }
const topicIds = new Set<string>(spaceTopics.map(topic => topic.id));
const isTopic = (id: unknown): id is SpaceTopicId => typeof id === "string" && topicIds.has(id);

export function parseSpaceProgress(raw: unknown): SpaceProgress {
  const empty: SpaceProgress = { completed: [], active: null };
  try {
    const stored: unknown = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return empty;
    const candidate = stored as { completed?: unknown; active?: unknown };
    return { completed: Array.isArray(candidate.completed) ? [...new Set(candidate.completed.filter(isTopic))] : [], active: isTopic(candidate.active) ? candidate.active : null };
  } catch { return empty; }
}

export function readSpaceProgress(): SpaceProgress {
  try { return parseSpaceProgress(localStorage.getItem(SPACE_PROGRESS_KEY)); }
  catch { return { completed: [], active: null }; }
}

export const spaceSources = [
  { name: "NASA · Планети и нивните видови", url: "https://science.nasa.gov/solar-system/planets/" },
  { name: "NASA · Планетарни податоци", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/" },
  { name: "NASA Space Place · Колку трае годината на планетите?", url: "https://spaceplace.nasa.gov/years-on-other-planets/en/" },
  { name: "NASA · Големини на планетите", url: "https://science.nasa.gov/solar-system/planet-sizes-and-locations-in-our-solar-system/" },
  { name: "NASA · Месечина, движење и фази", url: "https://science.nasa.gov/moon/top-moon-questions/" },
  { name: "NASA · Метеори и метеорити", url: "https://science.nasa.gov/solar-system/meteors-meteorites/facts/" },
  { name: "NASA · Комети и други мали тела", url: "https://science.nasa.gov/learn/basics-of-space-flight/chapter1-3/" },
  { name: "NASA · Плутон како џуџеста планета", url: "https://science.nasa.gov/dwarf-planets/pluto/facts/" },
  { name: "NASA · Сатурн и прстените", url: "https://science.nasa.gov/saturn/facts/" },
  { name: "NASA · Венера", url: "https://science.nasa.gov/venus/venus-facts/" },
  { name: "NASA · Уран", url: "https://science.nasa.gov/uranus/facts/" },
] as const;

export const spaceObservatoryGameDetails = {
  id: "space-observatory" as const, slug: "space-observatory", path: SPACE_PATH,
  name: "Малата вселенска опсерваторија", shortTitle: "Вселена и небесни тела",
  description: `Истражи ${spaceTopics.length} отворени станици со планети, светлина, Месечина, комети и метеори.`,
  subject: "Природни науки", gradeLevels: [3], color: "lavender", imagePath: "/images/games/space-observatory.svg",
};
