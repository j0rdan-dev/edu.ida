export const EARTH_GAME_PATH = "/games/mission-earth/";
export const EARTH_SUBJECT_PATH = "/grade/grade4/subject/prirodni-nauki-4/";
export const EARTH_QUIZ_PATH = `${EARTH_SUBJECT_PATH}category/karakteristiki-na-zemjata-4/`;

export const earthChapters = [
  { id: "atlas", title: "Светот одозгора", shortTitle: "Континенти", badge: "Светски патник", emoji: "🌍", color: "mint", takeaway: "Азија е најголемиот континент. Нашата држава е во Европа, а Антарктик е околу Јужниот Пол." },
  { id: "terrain", title: "Читај го пределот", shortTitle: "Релјеф и води", badge: "Ловец на предели", emoji: "⛰️", color: "peach", takeaway: "Планината е високо возвишување. Реката тече, а езерото е водна површина во копнена вдлабнатина." },
  { id: "compass", title: "Следи го компасот", shortTitle: "Страни на светот", badge: "Мајстор за насоки", emoji: "🧭", color: "yellow", takeaway: "На оваа карта север е горе, југ е долу, исток е десно, а запад е лево." },
] as const;

export type EarthChapterId = typeof earthChapters[number]["id"];
export type ContinentId = "north-america" | "south-america" | "europe" | "africa" | "asia" | "australia" | "antarctica";
export type TerrainId = "mountain" | "hill" | "plain" | "river" | "lake" | "sea";

interface MissionBase {
  id: string;
  chapter: EarthChapterId;
  title: string;
  prompt: string;
  hint: string;
  explanation: string;
}

export type EarthMission = MissionBase & (
  | { kind: "atlas"; answer: ContinentId }
  | { kind: "terrain"; answer: TerrainId }
  | { kind: "compass"; destination: readonly [number, number]; destinationName: string; start?: readonly [number, number]; gridSize?: number; route?: { position: readonly [number, number]; instruction: string }[] }
);

export const earthMissions: EarthMission[] = [
  {
    id: "largest-continent", chapter: "atlas", kind: "atlas", answer: "asia",
    title: "Големото копнено откритие", prompt: "Пронајди го најголемиот континент на Земјата. Избери го на картата или во легендата.",
    hint: "Погледни ја големата копнена површина во горниот десен дел на картата. Нејзиниот број е 5.",
    explanation: "Азија е најголемиот континент. На оваа поедноставена карта ја гледаш источно од Европа.",
  },
  {
    id: "our-continent", chapter: "atlas", kind: "atlas", answer: "europe",
    title: "Поздрав од дома!", prompt: "Нашата држава, Македонија, е твојата почетна станица. На кој континент се наоѓа?",
    hint: "Барај го континентот северно од Африка и западно од Азија. На картата е означен со број 3.",
    explanation: "Македонија се наоѓа во Европа. Европа и Азија се поврзани со копно.",
  },
  {
    id: "ice-continent", chapter: "atlas", kind: "atlas", answer: "antarctica",
    title: "Разгледница од мразот", prompt: "Пронајди го континентот околу Јужниот Пол, чија површина е речиси целосно покриена со мраз.",
    hint: "Погледни на дното на картата. Континентот е означен со број 7.",
    explanation: "Антарктик се наоѓа околу Јужниот Пол. Иако има многу мраз, тој е континент: под мразот има копно.",
  },
  {
    id: "mountain", chapter: "terrain", kind: "terrain", answer: "mountain",
    title: "До врвот на авантурата", prompt: "На островот има високо возвишување со стрмни падини и врв. Пронајди ја таа релјефна форма.",
    hint: "Планината е високото возвишување со снежен врв во левиот дел од пределот.",
    explanation: "Тоа е планина! Планината е високо возвишување на Земјината површина. Ридот е пониско возвишување.",
  },
  {
    id: "river", chapter: "terrain", kind: "terrain", answer: "river",
    title: "Следи ја сината патека", prompt: "Пронајди ја водата што тече низ копното и на оваа слика се влева во морето.",
    hint: "Реката е тесната, свиена сина патека што се спушта од планината кон брегот.",
    explanation: "Реката е водотек. Таа тече од изворот до вливот. Оваа нацртана река се влева во морето.",
  },
  {
    id: "lake", chapter: "terrain", kind: "terrain", answer: "lake",
    title: "Мирно сино огледало", prompt: "Сега пронајди ја водната површина во вдлабнатина, опкружена со копно од сите страни.",
    hint: "Езерото е заоблената сина површина во десниот дел од островот.",
    explanation: "Тоа е езеро. За разлика од реката, езерото зафаќа копнена вдлабнатина. Водите се дел од хидросферата.",
  },
  {
    id: "north", chapter: "compass", kind: "compass", destination: [2, 0], destinationName: "планинската станица",
    title: "Северна експедиција", prompt: "Од кампот оди два чекора на север за да стигнеш до планинската станица.",
    hint: "Север е горе на оваа карта. Притисни ↑ двапати.",
    explanation: "Успеа! Кога север е поставен горе на картата, движењето нагоре значи движење кон север.",
  },
  {
    id: "east", chapter: "compass", kind: "compass", destination: [4, 2], destinationName: "езерската станица",
    title: "На исток до езерото", prompt: "Повторно тргни од кампот. Езерската станица е два чекора на исток.",
    hint: "Исток е десно на оваа карта. Притисни → двапати.",
    explanation: "Ја најде езерската станица! Исток е десно на карта на која север е горе. Запад е на спротивната страна.",
  },
  {
    id: "west-south", chapter: "compass", kind: "compass", destination: [0, 3], destinationName: "шумската станица",
    title: "Тајната шумска патека", prompt: "Од кампот оди два чекора на запад, а потоа еден на југ. Таму те чека шумската станица.",
    hint: "На оваа карта запад е лево, а југ е долу. Следи ја патеката: ← ← ↓.",
    explanation: "Одлична ориентација! Ги поврза запад и југ во една патека. Компасот ни помага да ги определиме страните на светот.",
  },
];

export const EARTH_PROGRESS_KEY = "edu-ida-earth-expedition-v1";

export function readEarthProgress(): string[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(EARTH_PROGRESS_KEY) || "[]");
    if (!Array.isArray(stored)) return [];
    // Resume only a valid, ordered prefix of the expedition.
    const firstMissing = earthMissions.findIndex(mission => !stored.includes(mission.id));
    return earthMissions.slice(0, firstMissing === -1 ? earthMissions.length : firstMissing).map(mission => mission.id);
  } catch {
    return [];
  }
}
