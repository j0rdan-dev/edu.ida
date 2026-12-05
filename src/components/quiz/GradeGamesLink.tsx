import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { Grade } from '@/data/categories';
import { educationalGames, GAMES_PATH } from '@/data/educationalGames';
import './grade-games-link.css';

export default function GradeGamesLink({ grade }: { grade: Grade }) {
  const gradeNumber = Number(/^grade(\d+)$/.exec(grade.id)?.[1]);
  const count = educationalGames.filter(game => game.gradeLevels.includes(gradeNumber)).length;
  if (!count) return null;

  return <Link to={`${GAMES_PATH}?grade=${gradeNumber}`} className="grade-games-link" aria-label={`Игри за ${gradeNumber} одделение`}>
    <svg className="grade-games-background" viewBox="0 0 520 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs><pattern id={`game-stars-${grade.id}`} width="45" height="45" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="1.7" fill="#fff" opacity=".15" /></pattern></defs>
      <rect width="520" height="170" fill={`url(#game-stars-${grade.id})`} />
      <path d="M0 146h35v-12h36v20h48v-13h32v29H0Zm335 24v-14h28v-13h28v-15h31v15h30v-22h30v22h38v27Z" fill="#bba6ff" opacity=".17" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="m131 17 3 8 9 1-7 6 2 9-7-5-8 5 2-9-7-6 9-1Z" stroke="#ffe49b" strokeWidth="2" opacity=".75"/><path d="m460 30 3 9 10 1-8 6 3 9-8-5-8 5 3-9-8-6 10-1Z" stroke="#95ead9" strokeWidth="2" opacity=".65"/><path d="m303 144 5-10 5 10m-5-10v17M30 70l7 5-6 7M422 17l5 5-5 5" stroke="#e7d5ff" strokeWidth="3" opacity=".4"/><circle cx="502" cy="111" r="10" stroke="#ffd495" strokeWidth="3" opacity=".35"/></g>
      <path d="m350 25 7-6m-4 18 9-2M175 144l6 6m8-8 4 9" stroke="#ffb8ce" strokeWidth="3" strokeLinecap="round" opacity=".6"/>
    </svg>
    <span className="grade-games-controller" aria-hidden="true">
      <svg viewBox="0 0 110 100" focusable="false"><path d="M29 29Q55 20 81 29Q91 32 97 53L103 76Q105 93 91 91L72 76H38L19 91Q4 93 7 76L13 53Q18 33 29 29Z" fill="#e3fff5" stroke="#94d9ca" strokeWidth="3"/><path d="M43 28v-8q0-11 12-11h7" fill="none" stroke="#d5c4ff" strokeWidth="5" strokeLinecap="round"/><path d="M28 43v23m-11-12h23" stroke="#5c558c" strokeWidth="8" strokeLinecap="round"/><circle cx="79" cy="43" r="6" fill="#f3a9bd"/><circle cx="91" cy="55" r="6" fill="#a29ee8"/><circle cx="67" cy="55" r="6" fill="#eebc5d"/><circle cx="79" cy="67" r="6" fill="#65bda4"/><path d="M47 64h5m7 0h5" stroke="#88b7ad" strokeWidth="4" strokeLinecap="round"/><path d="M18 76l3-9m70 9-3-9" stroke="#fff" strokeWidth="5" strokeLinecap="round"/></svg>
      <span className="grade-games-spark grade-games-spark-one">✦</span><span className="grade-games-spark grade-games-spark-two">✦</span>
    </span>
    <span className="grade-games-copy">
      <span className="grade-games-title"><span>Ајде</span>{' '}<span>да</span>{' '}<span>играме!</span></span>
      <span className="grade-games-detail"><span>{count} {count === 1 ? 'игра' : 'игри'}</span><span aria-hidden="true">•</span><span>{gradeNumber} одделение</span></span>
    </span>
    <span className="grade-games-arrow" aria-hidden="true"><ArrowRight /></span>
  </Link>;
}
