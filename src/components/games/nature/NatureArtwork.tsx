import { useId } from "react";

export function PlantDiagram({ stage = 3, bend = 0, food = false, flower = false, roots = true }: { stage?: number; bend?: number; food?: boolean; flower?: boolean; roots?: boolean }) {
  const id = useId();
  const top = 240 - stage * 45;
  const x = 200 + bend * 60;
  return <svg className="nature-plant" viewBox="0 0 400 330" role="img" aria-label={stage === 0 ? "Семе во земја" : "Растение со корен, стебло и листови"}>
    <defs><pattern id={id} width="20" height="15" patternUnits="userSpaceOnUse"><circle cx="4" cy="7" r="1.5" fill="hsl(30 24% 52%)" /></pattern></defs>
    <path d="M20 255Q200 237 380 255v65H20Z" fill="hsl(30 34% 81%)" /><path d="M20 255Q200 237 380 255v65H20Z" fill={`url(#${id})`} />
    {roots && stage > 0 && <g className="nature-roots" fill="none" stroke="hsl(32 46% 39%)" strokeWidth="3" strokeLinecap="round"><path d={`M200 251v${stage * 17}m0-18-24 14m24-31 20 15m-20-3-14 25m14-35 30 11`} /></g>}
    {stage === 0 ? <ellipse cx="200" cy="270" rx="17" ry="11" fill="hsl(29 45% 43%)" transform="rotate(-25 200 270)" /> : <g className="nature-shoot">
      <path d={`M200 254Q${200 + bend * 7} 172 ${x} ${top}`} fill="none" stroke="hsl(146 42% 35%)" strokeWidth="8" strokeLinecap="round" />
      {stage > 1 && <><path d={`M${200 + bend * 15} 210q-65-65-73-23 0 36 73 23`} fill="hsl(145 36% 47%)" /><path d={`M${200 + bend * 22} 185q76-64 78-22 0 34-78 22`} fill="hsl(104 39% 50%)" /></>}
      {stage > 2 && <><path d={`M${200 + bend * 37} 147q-62-64-69-26-2 36 69 26`} fill="hsl(145 36% 47%)" /><path d={`M${200 + bend * 45} 120q63-53 64-16-2 28-64 16`} fill="hsl(104 39% 50%)" /></>}
      {flower && <g transform={`translate(${x} ${top})`}><g fill="hsl(30 87% 69%)">{[0,60,120,180,240,300].map(a => <ellipse key={a} cy="-18" rx="12" ry="20" transform={`rotate(${a})`} />)}</g><circle r="12" fill="hsl(43 88% 58%)" /></g>}
      {food && <g className="nature-food" fill="hsl(43 90% 54%)"><circle cx="154" cy="180" r="7" /><circle cx="248" cy="155" r="7" /><circle cx="177" cy="124" r="7" /></g>}
    </g>}
    <path d="M33 253q10-18 17 0m292 0q10-18 17 0" stroke="hsl(141 37% 47%)" strokeWidth="3" fill="none" />
  </svg>;
}

export function BreathingDiagram({ fish = false, show = false, breathe = false }: { fish?: boolean; show?: boolean; breathe?: boolean }) {
  return <svg viewBox="0 0 520 300" className={`nature-breathing ${breathe ? "is-breathing" : ""}`} role="img" aria-label={fish ? "Риба со жабри: растворен кислород од водата" : "Зајак со бели дробови: кислород од воздухот"}>
    {fish ? <><path d="m340 144 92-64-12 100 12 70-99-65" fill="hsl(178 35% 47%)" /><ellipse cx="244" cy="165" rx="120" ry="77" fill="hsl(175 38% 66%)" /><path d="m240 90 32-45 33 57m-70 132 40 31 18-34" fill="hsl(174 36% 46%)" /><circle cx="159" cy="146" r="10" fill="hsl(157 35% 20%)" /><circle cx="156" cy="143" r="3" fill="white" /><path d="M130 175q16 10 25-2" stroke="hsl(157 35% 26%)" strokeWidth="3" fill="none" />{show && <g fill="none" stroke="hsl(14 69% 58%)" strokeWidth="7">{[0,13,26].map(n => <path key={n} d={`M${192+n} 122q25 40 0 82`} />)}</g>}</> : <><ellipse cx="280" cy="197" rx="105" ry="65" fill="hsl(31 37% 73%)" /><ellipse cx="172" cy="144" rx="61" ry="58" fill="hsl(31 37% 77%)" /><ellipse cx="163" cy="65" rx="17" ry="64" transform="rotate(-16 163 65)" fill="hsl(31 37% 77%)" /><ellipse cx="199" cy="67" rx="17" ry="65" transform="rotate(9 199 67)" fill="hsl(31 37% 77%)" /><path d="M165 89 155 22m42 69 10-67" stroke="hsl(14 44% 72%)" strokeWidth="10" strokeLinecap="round" /><circle cx="145" cy="135" r="6" fill="hsl(157 35% 20%)" /><circle cx="112" cy="158" r="6" fill="hsl(14 44% 60%)" /><ellipse cx="226" cy="251" rx="40" ry="13" fill="hsl(31 37% 65%)" /><circle cx="382" cy="172" r="22" fill="hsl(36 43% 87%)" />{show && <g className="nature-lungs" fill="hsl(14 70% 71%)" stroke="hsl(14 53% 50%)" strokeWidth="2"><path d="M267 160q-40-2-33 49 12 22 33-4Z" /><path d="M275 160q40-2 33 49-12 22-33-4Z" /><path d="M271 140v38m0-9-14 13m14-13 14 13" fill="none" strokeWidth="5" /></g>}</>}
    {show && <><path d={fish ? "M80 125h105" : "M43 118h60"} stroke="hsl(185 64% 40%)" strokeWidth="4" strokeDasharray="8 6" className="nature-oxygen" /><text x="44" y="100" fill="hsl(185 64% 29%)" fontSize="17" fontWeight="700">кислород</text><text x={fish ? 192 : 236} y="291" fill="hsl(14 53% 35%)" fontSize="18" fontWeight="700">{fish ? "жабри" : "бели дробови"}</text></>}
  </svg>;
}

export function Specimen({ emoji, label, large = false }: { emoji: string; label: string; large?: boolean }) {
  return <span className={`nature-specimen${large ? " is-large" : ""}`} role="img" aria-label={label}>{emoji}</span>;
}

export function LifeStageDiagram({ frog, step }: { frog: boolean; step: number }) {
  const label = frog ? ["Јајца во вода", "Полноглавец со опашка", "Полноглавец со задни нозе", "Млада жаба со кратка опашка", "Возрасна жаба без опашка"][step] : ["Јајца на лист", "Гасеница со сегментирано тело", "Кукла што виси од гранка", "Возрасна пеперутка"][step];
  return <svg className="nature-life-art" viewBox="0 0 280 165" role="img" aria-label={label}>
    {frog ? <>
      <path d="M5 145q65-12 135 0t135 0" fill="none" stroke="hsl(180 34% 76%)" strokeWidth="3" />
      {step === 0 ? <g>{[[100,65],[131,50],[158,63],[116,94],[149,95],[178,88]].map(([x,y]) => <g key={x}><circle cx={x} cy={y} r="21" fill="hsl(176 40% 83% / .6)" stroke="hsl(174 30% 62%)" /><circle cx={x} cy={y} r="7" fill="hsl(160 28% 27%)" /></g>)}</g> : <g>
        {step < 4 && <path d={step === 3 ? "m164 100 54 26-62-5" : "m157 80q55-29 101-6-42 8-55 33t-52 12"} fill="hsl(97 34% 56%)" />}
        {step >= 2 && <g stroke="hsl(103 35% 40%)" fill="none" strokeWidth="9" strokeLinecap="round"><path d="m142 112 27 20-25 12m-27-32-24 23 19 9" />{step >= 3 && <path d="m103 89-35 21 13 18m71-39 33 19-7 15" />}</g>}
        <ellipse cx="132" cy="92" rx={step < 3 ? 40 : 48} ry={step < 3 ? 31 : 36} fill="hsl(100 41% 53%)" />
        {step >= 3 && <><circle cx="103" cy="66" r="16" fill="hsl(100 41% 53%)" /><circle cx="153" cy="66" r="16" fill="hsl(100 41% 53%)" /></>}
        <circle cx={step < 3 ? 109 : 103} cy={step < 3 ? 82 : 64} r="7" fill="hsl(53 70% 88%)" /><circle cx={step < 3 ? 108 : 103} cy={step < 3 ? 82 : 64} r="3" fill="hsl(154 36% 20%)" />
        {step >= 3 && <><circle cx="153" cy="64" r="7" fill="hsl(53 70% 88%)" /><circle cx="153" cy="64" r="3" fill="hsl(154 36% 20%)" /><path d="M112 99q20 15 38-2" fill="none" stroke="hsl(130 35% 31%)" strokeWidth="2" /></>}
      </g>}
    </> : step === 0 ? <><path d="M47 133Q76 30 229 44q-46 105-182 89" fill="hsl(118 37% 55%)" /><path d="m47 133 139-62" stroke="hsl(139 35% 35%)" strokeWidth="3" />{[0,1,2,3].map(n => <ellipse key={n} cx={110 + n*18} cy={83 - n*5} rx="6" ry="9" fill="hsl(60 52% 85%)" />)}</> : step === 1 ? <g>{[0,1,2,3,4].map(n => <g key={n}><path d={`M${85+n*25} 108v17`} stroke="hsl(142 37% 30%)" strokeWidth="4" strokeLinecap="round" /><circle cx={85+n*25} cy={94 - Math.sin(n)*7} r="20" fill={`hsl(${102+n*6} 40% ${53-n*3}%)`} /></g>)}<circle cx="69" cy="88" r="24" fill="hsl(101 43% 57%)" /><circle cx="62" cy="82" r="3" fill="hsl(155 40% 19%)" /><path d="M61 66 52 51m23 15 8-14" stroke="hsl(142 37% 30%)" strokeWidth="3" strokeLinecap="round" /></g> : step === 2 ? <><path d="m66 34 146 8" stroke="hsl(33 37% 40%)" strokeWidth="9" strokeLinecap="round" /><path d="m142 42-3 21" stroke="hsl(40 25% 57%)" strokeWidth="3" /><path d="M139 58q30 25 15 56l-16 26-16-31q-13-31 17-51" fill="hsl(85 29% 46%)" stroke="hsl(111 29% 32%)" strokeWidth="2" /><path d="m120 91 34 12m-30 5 20 11" stroke="hsl(72 40% 67%)" strokeWidth="3" /></> : <g transform="translate(140 78)"><path d="M-3 0q-71-87-84-32-13 34 45 42-53 27-16 46 35 16 55-32" fill="hsl(26 79% 64%)" stroke="hsl(28 51% 34%)" strokeWidth="2" /><path d="M3 0q71-87 84-32 13 34-45 42 53 27 16 46-35 16-55-32" fill="hsl(40 83% 69%)" stroke="hsl(28 51% 34%)" strokeWidth="2" /><path d="M0-10v48m0-45-15-21m15 21 15-21" stroke="hsl(157 32% 23%)" strokeWidth="6" strokeLinecap="round" />{[-1,1].map(n => <g key={n}><circle cx={n*51} cy="-15" r="11" fill="hsl(55 79% 87%)" /><circle cx={n*39} cy="33" r="6" fill="hsl(31 48% 43%)" /></g>)}</g>}
  </svg>;
}

export function SpineDiagram() {
  return <svg viewBox="0 0 100 110" role="img" aria-label="Поедноставен ’рбетен столб составен од прешлени">
    <path d="M50 14q-12 32 0 80" fill="none" stroke="hsl(89 65% 76%)" strokeWidth="3" />
    {[0,1,2,3,4,5,6,7].map(i => <g key={i} transform={`translate(${48 - Math.sin(i / 7 * Math.PI) * 6} ${17 + i * 10})`}><rect x="-6" y="-3" width="12" height="7" rx="2" fill="hsl(90 73% 84%)" /><path d="m-6 0-9 3m21-3 9 3" stroke="hsl(90 73% 84%)" strokeWidth="3" strokeLinecap="round" /></g>)}
  </svg>;
}

export function PlantGroupDiagram({ kind }: { kind: number }) {
  const labels = ["Мов со мали ливчиња и дршки со спори", "Лист од папрат со спори на долната страна", "Шишарка со семе на нејзините лушпи", "Пресечено јаболко со семиња во плодот"];
  return <svg className="nature-botanical-art" viewBox="0 0 200 180" role="img" aria-label={labels[kind]}>
    {kind === 0 ? <><ellipse cx="100" cy="151" rx="83" ry="15" fill="hsl(90 24% 75%)" />{[0,1,2,3,4,5,6].map(i => <g key={i} transform={`translate(${35+i*22} ${140-Math.sin(i)*10})`}><path d="M0 10V-40" stroke="hsl(134 36% 38%)" strokeWidth="3" />{[0,1,2,3].map(n => <g key={n}><ellipse cx="-6" cy={-n*10} rx="10" ry="4" fill="hsl(100 41% 46%)" transform={`rotate(30 -6 ${-n*10})`} /><ellipse cx="6" cy={-n*10-3} rx="10" ry="4" fill="hsl(109 38% 53%)" transform={`rotate(-30 6 ${-n*10-3})`} /></g>)}</g>)}<path d="M71 101q-14-59 0-68m64 69q16-70-5-76" fill="none" stroke="hsl(35 45% 46%)" strokeWidth="3" /><ellipse cx="72" cy="31" rx="11" ry="6" fill="hsl(36 44% 42%)" /><ellipse cx="128" cy="25" rx="11" ry="6" fill="hsl(36 44% 42%)" /><g fill="hsl(35 55% 43%)"><circle cx="92" cy="19" r="2" /><circle cx="107" cy="10" r="2" /><circle cx="98" cy="35" r="2" /></g></> : kind === 1 ? <><path d="M86 162Q94 83 126 19" fill="none" stroke="hsl(139 43% 34%)" strokeWidth="4" />{[0,1,2,3,4,5,6].map(i => <g key={i} transform={`translate(${90+i*4.5} ${145-i*18})`}><path d={`M0 0q${-72+i*7} -24 ${-61+i*7} -41Q-17-27 0 0`} fill="hsl(132 40% 43%)" /><path d={`M0 0q${66-i*7} 3 ${65-i*7} -20Q24-17 0 0`} fill="hsl(103 37% 49%)" /></g>)}<circle cx="155" cy="137" r="29" fill="hsl(89 43% 85%)" stroke="hsl(136 33% 48%)" strokeWidth="2" /><path d="m143 154 23-36" stroke="hsl(134 36% 40%)" strokeWidth="2" />{[0,1,2,3].map(i => <g key={i} fill="hsl(30 61% 43%)"><circle cx={143+i*5} cy={146-i*8} r="3" /><circle cx={154+i*4} cy={150-i*8} r="3" /></g>)}</> : kind === 2 ? <><path d="m35 51 124 31" stroke="hsl(32 35% 42%)" strokeWidth="5" />{[0,1,2,3,4].map(i => <g key={i} stroke="hsl(145 39% 37%)" strokeWidth="3"><path d={`m${45+i*17} ${54+i*4} 9-30m-9 30-8-23m8 23-20 12`} /></g>)}<path d="M115 77q-52 26-37 64 14 29 47 0 24-26-10-64" fill="hsl(31 45% 50%)" />{[0,1,2,3].map(i => <path key={i} d={`M${89-i*3} ${96+i*12}q16 16 ${35-i*2} 0`} fill="none" stroke="hsl(30 40% 31%)" strokeWidth="3" />)}<path d="M148 113q28 3 20 27-29-5-20-27" fill="hsl(42 52% 78%)" /><ellipse cx="151" cy="121" rx="4" ry="7" transform="rotate(-27 151 121)" fill="hsl(30 53% 32%)" /></> : <><path d="M101 52q-5-22 9-33" stroke="hsl(31 46% 36%)" strokeWidth="5" strokeLinecap="round" /><path d="M107 37q17-35 42-13-12 25-42 13" fill="hsl(115 38% 46%)" /><path d="M101 56q-52-26-60 24-10 49 34 74 14 8 27 0 15 9 30 0 42-28 30-74-10-49-61-24" fill="hsl(7 65% 61%)" stroke="hsl(7 56% 43%)" strokeWidth="3" /><path d="M101 66q-38-21-48 17-7 35 25 58 12 7 23-1 14 8 26-1 30-22 22-56-9-37-48-17" fill="hsl(48 75% 90%)" /><path d="M101 73v66" stroke="hsl(40 31% 65%)" strokeWidth="2" />{[-1,1].map(n => <ellipse key={n} cx={101+n*11} cy="106" rx="4" ry="9" transform={`rotate(${n*18} ${101+n*11} 106)`} fill="hsl(28 49% 30%)" />)}</>}
  </svg>;
}

export function ResponsivePlantDiagram({ flytrap, closed }: { flytrap: boolean; closed: boolean }) {
  return <svg className="nature-responsive-art" viewBox="0 0 300 235" role="img" aria-label={flytrap ? (closed ? "Муволовка со затворени листови" : "Муволовка со отворени листови") : (closed ? "Затворен цвет на глуварче" : "Отворен цвет на глуварче")}>
    <ellipse cx="150" cy="218" rx="83" ry="9" fill="hsl(93 23% 83%)" />
    <path d="M150 215V89" stroke="hsl(139 39% 37%)" strokeWidth="6" strokeLinecap="round" />
    <path d="m150 207-70-8 21-11-32-20 37 5-11-23q39 10 55 57m0 0 70-8-21-11 32-20-37 5 11-23q-39 10-55 57" fill="hsl(113 39% 47%)" />
    {flytrap ? <g transform="translate(150 95)">
      <g transform={`rotate(${closed ? -60 : -12})`} className="nature-trap-half"><path d="M0 0q-108-4-91-68Q-32-82 0 0" fill="hsl(95 42% 51%)" stroke="hsl(124 37% 37%)" strokeWidth="3" /><path d="M-10-9q-58-7-68-45Q-35-60-10-9" fill="hsl(16 44% 66%)" />{[0,1,2,3,4,5].map(i => <path key={i} d={`M${-83+i*14} ${-67+Math.sin(i/5*Math.PI)*-7}l-3-12`} stroke="hsl(93 37% 37%)" strokeWidth="3" strokeLinecap="round" />)}</g>
      <g transform={`rotate(${closed ? 60 : 12})`} className="nature-trap-half"><path d="M0 0q108-4 91-68Q32-82 0 0" fill="hsl(95 42% 51%)" stroke="hsl(124 37% 37%)" strokeWidth="3" /><path d="M10-9q58-7 68-45Q35-60 10-9" fill="hsl(16 44% 66%)" />{[0,1,2,3,4,5].map(i => <path key={i} d={`M${83-i*14} ${-67+Math.sin(i/5*Math.PI)*-7}l3-12`} stroke="hsl(93 37% 37%)" strokeWidth="3" strokeLinecap="round" />)}</g>
    </g> : <g transform="translate(150 78)">
      {closed ? <><path d="M-10 15q-19-56 0-62 11-6 20 0 19 11 0 62Z" fill="hsl(110 38% 47%)" /><path d="M-7-39V7m8-48V8m7-45-3 43" stroke="hsl(49 90% 58%)" strokeWidth="4" strokeLinecap="round" /></> : <><g fill="hsl(48 92% 59%)">{Array.from({ length: 24 }, (_,i) => <ellipse key={i} cy="-24" rx="4" ry="23" transform={`rotate(${i*15})`} />)}</g><circle r="18" fill="hsl(42 89% 53%)" /><circle r="10" fill="hsl(48 89% 68%)" /></>}
    </g>}
  </svg>;
}
