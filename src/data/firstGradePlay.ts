export const firstGradePlayGames = [
  { id: 'counting-train' as const, slug: 'counting-train', name: 'Весел воз', shortTitle: 'Бројчиња во движење', subject: 'Математика', color: 'mint', description: 'Состави воз, качи другарчиња и тргни на пат. Играј со броевите до 10.', book: 'matematika_1.pdf', pages: '42–58', skill: 'Броење до 10, еден со еден, додавање и одземање.' },
  { id: 'puppet-theatre' as const, slug: 'puppet-theatre', name: 'Моето театарче', shortTitle: 'Создај своја приказна', subject: 'Македонски јазик', color: 'rose', description: 'Избери кукли, смени ја сцената и оживеј ја својата приказна во три слики.', book: 'makedonski_1.pdf', pages: '34, 91, 116–117, 134', skill: 'Усно изразување, раскажување по слики и драмска игра.' },
  { id: 'rolling-playground' as const, slug: 'rolling-playground', name: 'Турни, тркалај!', shortTitle: 'Игралиште за играчки', subject: 'Природни науки', color: 'sky', description: 'Турни или повлечи играчка. Менувај ја подлогата и гледај како се движи.', book: 'prirodni_1.pdf', pages: '77–82', skill: 'Движење на предмети, туркање и влечење.' },
  { id: 'happy-home' as const, slug: 'happy-home', name: 'Нашиот весел дом', shortTitle: 'Мали раце, голема помош', subject: 'Општество', color: 'gold', description: 'Собери ги играчките, намести ја масата и погрижи се за домот заедно со другарчињата.', book: 'opstestvo_1.pdf', pages: '55, 60–63, 66–67', skill: 'Грижа за заедничкиот дом, лична хигиена и заеднички обврски.' },
].map(game => ({ ...game, gradeLevels: [1], path: `/games/${game.slug}/`, imagePath: `/images/games/${game.id}.svg` }));

export type FirstGradePlayGame = typeof firstGradePlayGames[number];
export function isFirstGradePlayGame(game: { id: string }): game is FirstGradePlayGame {
  return firstGradePlayGames.some(item => item.id === game.id);
}
export function readPlayroomProgress(id: string) {
  try { return { active: localStorage.getItem(`edu-ida-played:${id}`) === 'yes', completed: false }; }
  catch { return { active: false, completed: false }; }
}
