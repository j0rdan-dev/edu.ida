import "./movement-duck.css";

export type DuckMovement = "walk" | "fly" | "swim";

function DuckLeg({ front = false }: { front?: boolean }) {
  return <g transform={`translate(${front ? 117 : 93} 138)`}>
    <g className={`nature-duck-leg${front ? " is-front" : " is-back"}`}>
      <path d="M0 0v20l-5 11" fill="none" stroke="hsl(30 79% 46%)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="m-7 29 23 7-16 2-10-3Z" fill="hsl(33 89% 56%)" stroke="hsl(30 69% 39%)" strokeWidth="1.5" strokeLinejoin="round" />
    </g>
  </g>;
}

export default function MovementDuck({ mode }: { mode: DuckMovement }) {
  const flying = mode === "fly";
  return <svg className={`nature-duck nature-duck-${mode}`} viewBox="0 0 220 200" role="img" aria-label={flying ? "Патка што лета со раширени крилја" : mode === "walk" ? "Патка што оди со нозете" : "Патка што плива"}>
    {mode === "walk" && <ellipse cx="103" cy="179" rx="47" ry="5" fill="hsl(143 35% 29% / .16)" />}
    <g className="nature-duck-motion">
      {flying && <g transform="translate(101 108)">
        <g className="nature-duck-wing is-far">
          <path d="M0 3Q6-45 33-105l-2 24 14-14-6 27 15-8Q35-4 5 8Z" fill="hsl(43 22% 77%)" stroke="hsl(37 19% 42%)" strokeWidth="2" strokeLinejoin="round" />
          <path d="m9-6 22-75m-16 76 24-63" fill="none" stroke="hsl(39 24% 55%)" strokeWidth="2" strokeLinecap="round" />
        </g>
      </g>}
      {!flying && <DuckLeg />}
      <path d="m62 113-33-11 13 25 22 6" fill="hsl(38 22% 40%)" stroke="hsl(35 23% 31%)" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="102" cy="119" rx="51" ry="30" fill="hsl(43 27% 74%)" stroke="hsl(37 23% 43%)" strokeWidth="2" />
      <path d="M123 109q0-16 10-33l31 6q-5 27-19 43" fill="hsl(154 41% 31%)" />
      <path d="M130 98q13 11 25 6" fill="none" stroke="hsl(50 51% 93%)" strokeWidth="6" />
      <path d="M124 107q17 12 23 3l-2 21q-19 15-29-3Z" fill="hsl(25 35% 40%)" />
      <ellipse cx="153" cy="74" rx="25" ry="26" fill="hsl(154 44% 31%)" stroke="hsl(154 40% 24%)" strokeWidth="2" />
      <path d="m175 75 29 8-28 10-4-11Z" fill="hsl(39 91% 59%)" stroke="hsl(32 75% 40%)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="m179 85 16-1" stroke="hsl(31 62% 37%)" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="160" cy="66" r="4" fill="hsl(157 39% 13%)" /><circle cx="161" cy="65" r="1.3" fill="white" />
      {flying ? <>
        <path d="m91 146 17-3 6 6m-3-3 19 2-5 5" fill="none" stroke="hsl(31 80% 45%)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <g transform="translate(106 115)">
          <g className="nature-duck-wing is-near">
            <path d="M0 4Q-42-8-68-78l15 9-3-22 18 16 5-22 13 24 4-13Q9-27 7-5Z" fill="hsl(44 29% 83%)" stroke="hsl(37 24% 42%)" strokeWidth="2" strokeLinejoin="round" />
            <path d="m-7-8-31-67m24 68-39-62m28 59-43-54" stroke="hsl(39 27% 58%)" strokeWidth="2" strokeLinecap="round" />
            <path d="m-6-7-19-15-8-17 20 20Z" fill="hsl(207 35% 47%)" />
          </g>
        </g>
      </> : <>
        <path d="M69 111q27-17 62 8-15 26-45 10Z" fill="hsl(36 26% 58%)" stroke="hsl(35 23% 42%)" strokeWidth="2" />
        <path d="m83 119 27 4m-20 3 13 3" stroke="hsl(38 30% 76%)" strokeWidth="2" strokeLinecap="round" />
        <DuckLeg front />
      </>}
    </g>
  </svg>;
}
