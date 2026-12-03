export type BreathingAnimal = "rabbit" | "fish" | "dolphin";

export default function BreathingDiagram({ animal, show = false, breathe = false }: {
  animal: BreathingAnimal;
  show?: boolean;
  breathe?: boolean;
}) {
  const fish = animal === "fish";
  const dolphin = animal === "dolphin";
  const visible = show || breathe;
  // The breathing opening and the incoming path share coordinates inside the SVG.
  const inlet = fish ? { x: 130, y: 175 } : dolphin ? { x: 168, y: 100 } : { x: 112, y: 158 };
  const lungsOffset = dolphin ? -18 : 0;
  const label = fish ? "Риба со жабри: растворен кислород од водата"
    : dolphin ? "Делфин со бели дробови: воздух преку дишниот отвор над водата"
    : "Зајак со бели дробови: воздух преку носот";

  return <svg viewBox="0 0 520 300" className={`nature-breathing${breathe ? " is-breathing" : ""}`} role="img" aria-label={label}>
    {dolphin && <>
      <path d="M15 124H505V269H15Z" fill="hsl(183 46% 81%)" fillOpacity=".6" />
      <path d="M15 124H505" stroke="hsl(182 37% 58%)" strokeWidth="2" strokeDasharray="12 7" />
      <text x="355" y="112" fill="hsl(180 43% 30%)" fontSize="14">површина на водата</text>
    </>}

    {fish ? <>
      <path d="m340 144 92-64-12 100 12 70-99-65" fill="hsl(178 35% 47%)" />
      <ellipse cx="244" cy="165" rx="120" ry="77" fill="hsl(175 38% 66%)" />
      <path d="m240 90 32-45 33 57m-70 132 40 31 18-34" fill="hsl(174 36% 46%)" />
      <circle cx="159" cy="146" r="10" fill="hsl(157 35% 20%)" />
      <circle cx="156" cy="143" r="3" fill="white" />
      <path d={`M${inlet.x} ${inlet.y}q16 10 25-2`} stroke="hsl(157 35% 26%)" strokeWidth="3" fill="none" />
    </> : dolphin ? <>
      <path d="M72 146 108 132Q124 92 168 99q45 4 75 24 32-8 67 13l85 27 44-24-9 31 18 25-46-11q-67 45-148 24-59-17-93-38l-67-4q-29 2-22-20Z" fill="hsl(194 29% 60%)" stroke="hsl(192 29% 42%)" strokeWidth="2" strokeLinejoin="round" />
      <path d="m247 125 28-45 9 56m-49 46 27 51 17-39" fill="hsl(193 28% 48%)" stroke="hsl(192 29% 42%)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M84 154q24 7 45 0" stroke="hsl(193 32% 32%)" strokeWidth="3" fill="none" />
      <circle cx="137" cy="130" r="5" fill="hsl(157 35% 20%)" />
      <circle cx="135" cy="128" r="1.5" fill="white" />
      <ellipse cx={inlet.x} cy={inlet.y} rx="7" ry="3" fill="hsl(193 32% 25%)" />
    </> : <>
      <ellipse cx="280" cy="197" rx="105" ry="65" fill="hsl(31 37% 73%)" />
      <ellipse cx="172" cy="144" rx="61" ry="58" fill="hsl(31 37% 77%)" />
      <ellipse cx="163" cy="65" rx="17" ry="64" transform="rotate(-16 163 65)" fill="hsl(31 37% 77%)" />
      <ellipse cx="199" cy="67" rx="17" ry="65" transform="rotate(9 199 67)" fill="hsl(31 37% 77%)" />
      <path d="M165 89 155 22m42 69 10-67" stroke="hsl(14 44% 72%)" strokeWidth="10" strokeLinecap="round" />
      <circle cx="145" cy="135" r="6" fill="hsl(157 35% 20%)" />
      <circle cx={inlet.x} cy={inlet.y} r="6" fill="hsl(14 44% 60%)" />
      <path d="M116 170q10 6 20-2" stroke="hsl(31 29% 44%)" strokeWidth="2" fill="none" />
      <ellipse cx="226" cy="251" rx="40" ry="13" fill="hsl(31 37% 65%)" />
      <circle cx="382" cy="172" r="22" fill="hsl(36 43% 87%)" />
    </>}

    {visible && <>
      {fish ? <g className="nature-gills" fill="none" stroke="hsl(14 69% 58%)" strokeWidth="7">
        {[0, 13, 26].map(n => <path key={n} d={`M${192 + n} 122q25 40 0 82`} />)}
      </g> : <>
        <path d={dolphin ? `M${inlet.x} ${inlet.y}C169 131 226 124 271 141` : `M${inlet.x} ${inlet.y}C174 156 212 143 271 162`} className="nature-airway" fill="none" stroke="hsl(14 53% 50% / .65)" strokeWidth="6" strokeLinecap="round" />
        <g transform={`translate(0 ${lungsOffset})`}>
          <g className="nature-lungs" fill="hsl(14 70% 71%)" stroke="hsl(14 53% 50%)" strokeWidth="2">
            <path d="M267 160q-40-2-33 49 12 22 33-4Z" />
            <path d="M275 160q40-2 33 49-12 22-33-4Z" />
            <path d="M271 140v38m0-9-14 13m14-13 14 13" fill="none" strokeWidth="5" />
          </g>
        </g>
      </>}
      <g fill="none" stroke="hsl(185 64% 36%)" strokeWidth="4" strokeDasharray="8 6" strokeLinecap="round">
        <path className="nature-oxygen nature-breath-intake" d={dolphin ? `M${inlet.x} 37V${inlet.y}` : `M38 ${inlet.y}H${inlet.x}`} />
        <path className="nature-oxygen" d={fish ? `M${inlet.x} ${inlet.y}Q170 182 207 165` : dolphin ? `M${inlet.x} ${inlet.y}C169 131 226 124 271 141V${175 + lungsOffset}` : `M${inlet.x} ${inlet.y}C174 156 212 143 271 162V175`} />
        {fish && <path className="nature-oxygen" d="M207 165Q223 171 239 190" />}
      </g>
      <text x={dolphin ? 190 : 25} y={dolphin ? 47 : inlet.y - 37} fill="hsl(185 64% 29%)" fontSize="17" fontWeight="700">
        {dolphin ? "воздух + кислород" : <><tspan x="25">{fish ? "вода +" : "воздух +"}</tspan><tspan x="25" dy="20">кислород</tspan></>}
      </text>
      {dolphin && <>
        <path d={`M${inlet.x + 9} ${inlet.y - 5} 214 66`} fill="none" stroke="hsl(193 32% 32%)" strokeWidth="1.5" />
        <text x="220" y="70" fill="hsl(193 32% 25%)" fontSize="15" fontWeight="700">дишен отвор</text>
      </>}
      <text x={fish ? 192 : 236} y="291" fill="hsl(14 53% 35%)" fontSize="18" fontWeight="700">{fish ? "жабри" : "бели дробови"}</text>
    </>}
  </svg>;
}
