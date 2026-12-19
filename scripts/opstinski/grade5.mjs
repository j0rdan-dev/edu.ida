import assert from 'node:assert/strict';
const ints = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
const sum = a => a.reduce((x, y) => x + y, 0);
const one = (a, n) => a.length === 1 && a[0] === n;
const permutations = a => a.length ? a.flatMap((v, i) => permutations(a.filter((_, j) => j !== i)).map(rest => [v, ...rest])) : [[]];
function gcd(a, b) { while (b) [a, b] = [b, a % b]; return a; }
const text = (x, y, value) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="20">${value}</text>`;
function trianglePicture(a, b) {
  const scale = Math.min(320 / a, 150 / b), w = a * scale, h = b * scale, x = 320 - w / 2, y = 160 - h / 2, altitude = Math.sqrt(3) * h / 2;
  return `<g stroke="#1d4ed8" stroke-width="3"><path d="M${x} ${y}L${x - altitude} 160L${x} ${y + h}Z M${x + w} ${y}L${x + w + altitude} 160L${x + w} ${y + h}Z" fill="#fef3c7"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#dbeafe"/></g>${text(320, y - 18, `${a} cm`)}${text(x + 40, 165, `${b} cm`)}`;
}
function gridPicture(n) {
  const s = 224 / n, x = 320 - n * s / 2, y = 48;
  return `<rect x="${x}" y="${y}" width="${n * s}" height="${n * s}" fill="#eff6ff"/>` + ints(0, n).map(k => `<path d="M${x + k * s} ${y}V${y + n * s} M${x} ${y + k * s}H${x + n * s}" fill="none" stroke="#2563eb" stroke-width="2"/>`).join('');
}
function cutoutPicture(w, h, a, b) {
  const scale = Math.min(400 / w, 200 / h), x = 120, y = 55, right = x + w * scale, bottom = y + h * scale, notchX = right - a * scale, notchY = y + b * scale;
  return `<path d="M${x} ${y}H${notchX}V${notchY}H${right}V${bottom}H${x}Z" fill="#dbeafe" stroke="#1d4ed8" stroke-width="3"/><path d="M${notchX} ${y}H${right}V${notchY}" fill="none" stroke="#94a3b8" stroke-width="2" stroke-dasharray="6 5"/>${text((x + right) / 2, bottom + 30, `${w} cm`)}${text(70, (y + bottom) / 2, `${h} cm`)}${text((notchX + right) / 2, y - 15, `${a} cm`)}${text(right + 50, (y + notchY) / 2 + 6, `${b} cm`)}`;
}

export function buildGrade5() {
  const questions = [];
  function add(family, i, prompt, correct, proposed, solution, verify, extra = {}) {
    const wrong = [...new Set(proposed.map(String))].filter(v => v !== String(correct)).slice(0, 3);
    for (let delta = 1; wrong.length < 3; delta++) {
      const candidate = String(Number(correct) + delta);
      if (!wrong.includes(candidate)) wrong.push(candidate);
    }
    const id = `g5-${family}-${i + 1}`;
    assert.equal(verify, true, `Constraint check failed: ${id}`);
    questions.push({ id, family, prompt, correct: String(correct), wrong, solution, verify, ...extra });
  }
  const largest = ints(1000, 9999).filter(n => new Set(String(n)).size === 4).at(-1);
  const smallest = ints(10000, 99999).find(n => new Set(String(n)).size === 5);
  for (let i = 0; i < 5; i++) {
    {
      const digits = [[1,2,4,8],[2,3,6,8],[1,3,4,6],[2,4,5,8],[1,4,6,9]][i];
      const values = permutations(digits).map(d => Number(d.join(''))).filter(n => n % 4 === 0).sort((a,b) => a-b);
      const lo = values[0], hi = values.at(-1), answer = lo + hi;
      const exhaustive = ints(1000,9999).filter(n => n % 4 === 0 && [...String(n)].sort().join('') === [...digits].sort().join(''));
      add('digit-extremes',i,`Со цифрите ${digits.join(', ')} се составуваат четирицифрени броеви, при што секоја цифра се употребува точно еднаш. Колкав е збирот на најмалиот и најголемиот од тие броеви што се деливи со 4?`,answer,[hi-lo,answer-4,answer+4],`Најмалиот е ${lo}, најголемиот ${hi}; нивниот збир е ${answer}.`,exhaustive[0]===lo && exhaustive.at(-1)===hi);
    }
    {
      const k = [7,8,9,11,12][i], total=17*k, answer=9*k;
      const found=ints(1,total-1).filter(a=>a%3===0 && (total-a)%4===0 && 8*a===9*(total-a));
      add('equal-money-remainders',i,`Ивана и Марко имаат вкупно ${total} денари. Ивана потрошила една третина од своите пари, а Марко една четвртина од своите. Потоа им останале еднакви суми. Колку денари имала Ивана на почетокот?`,answer,[8*k,total,10*k],`Остатоците се 2/3 и 3/4 од почетните суми. Почетните суми се во однос 9 : 8, па Ивана имала ${answer} денари.`,one(found,answer));
    }
    {
      const right=16+i, score=7*right-50, answer=25-right;
      add('competition-score',i,`На натпревар со 25 задачи, за секој точен одговор се добиваат 5 поени, а за секој неточен се одземаат 2 поена. Бојан одговорил на сите задачи и освоил ${score} поени. На колку задачи одговорил неточно?`,answer,[right,answer-1,answer+2],`Сите точни би донеле 125 поени. Секој неточен го намалува тој резултат за 7: (125 − ${score}) : 7 = ${answer}.`,one(ints(0,25).filter(c=>5*c-2*(25-c)===score).map(c=>25-c),answer));
    }
    {
      const s=7+i, area=6*s*s, answer=6*s;
      add('stretched-square',i,`Должината на едната страна на квадрат е зголемена трипати, а на соседната двапати, со што е добиен правоаголник со плоштина ${area} cm². За колку сантиметри неговиот периметар е поголем од периметарот на почетниот квадрат?`,answer,[4*s,10*s,2*s],`Плоштината е 6 пати поголема, па почетната страна е ${s} cm. Разликата на периметрите е 10 · ${s} − 4 · ${s} = ${answer} cm.`,one(ints(1,100).filter(x=>6*x*x===area).map(x=>2*(3*x+2*x)-4*x),answer));
    }
    {
      const a=18+2*i,b=7+i,answer=2*a+4*b;
      add('attached-equilateral-triangles',i,`На секоја од двете пократки страни на правоаголник со страни ${a} cm и ${b} cm е додаден по еден рамностран триаголник, како на цртежот. Колкав е периметарот на целата добиена фигура, во сантиметри?`,answer,[2*(a+b),2*a+6*b,a+4*b],`Заедничките страни не се дел од надворешната граница. Остануваат две страни од по ${a} cm и четири од по ${b} cm: ${answer} cm.`,sum([a,b,b,a,b,b])===answer,{visual:trianglePicture(a,b),imageAlt:`Правоаголник со страни ${a} cm и ${b} cm, со рамностран триаголник надвор од секоја пократка страна.`});
    }
    {
      const length=96+24*i,answer=length/24+1, old=new Set(ints(0,length/6).map(k=>6*k));
      add('street-posts',i,`Долж улица долга ${length} m има столбови на секои 6 m, вклучувајќи ги двата краја. Столбовите ќе се распоредат на секои 8 m, повторно со столб на двата краја. Колку од старите столбови можат да останат на истото место?`,answer,[length/24,length/6+1,length/8+1],`Заедничките места се на секои 24 m. Со почетниот столб има ${length} : 24 + 1 = ${answer} места.`,ints(0,length/8).filter(k=>old.has(8*k)).length===answer);
    }
    {
      const a=2+i,b=5+i,c=9+i,p=a*b*c,ab=a*b,ac=a*c,answer=a+b+c;
      const found=ints(1,Math.min(ab,ac)).filter(x=>ab%x===0 && ac%x===0 && x*(ab/x)*(ac/x)===p).map(x=>x+ab/x+ac/x);
      add('three-number-products',i,`Производот на три природни броја е ${p}. Производот на првиот и вториот е ${ab}, а производот на првиот и третиот е ${ac}. Колкав е збирот на трите броја?`,answer,[b+c,answer+a,ab+ac],`Третиот број е ${p} : ${ab} = ${c}, вториот е ${p} : ${ac} = ${b}, а првиот е ${a}. Збирот е ${answer}.`,one(found,answer));
    }
    {
      const m=14+3*i,total=7*m,answer=(m-3)*(m+3);
      add('seven-consecutive-integers',i,`Збирот на седум последователни природни броја е ${total}. Колкав е производот на најмалиот и најголемиот од тие броеви?`,answer,[m*m,answer-6,answer+9],`Средниот број е ${total} : 7 = ${m}. Крајните броеви се ${m-3} и ${m+3}; производот е ${answer}.`,one(ints(1,total).filter(x=>sum(ints(x,x+6))===total).map(x=>x*(x+6)),answer));
    }
    {
      const k=11+i,p=4*k+2,answer=k*(k+1),areas=ints(1,Math.floor(p/4)).map(a=>a*(p/2-a));
      add('maximum-rectangle-area',i,`Страните на правоаголник се природни броеви сантиметри, а неговиот периметар е ${p} cm. Која е најголемата можна плоштина на таков правоаголник, во cm²?`,answer,[answer-2,k*k,(k-1)*(k+2)],`Збирот на соседните страни е ${p/2} cm. Најблиските цели должини се ${k} и ${k+1} cm; нивниот производ ${answer} cm² е најголем.`,Math.max(...areas)===answer && areas.filter(x=>x===answer).length===1);
    }
    {
      const target=100+20*i,actual=target*5/4,answer=actual-target;
      add('production-percentage',i,`Една работилница изработила ${actual} играчки и така го надминала планот за 25%. За колку играчки го надминала планот?`,answer,[target/2,actual-target/2,target],`Изработеното е 125% од планот. Планот е ${actual} · 4 : 5 = ${target}, а разликата ${answer} играчки.`,one(ints(1,actual).filter(p=>4*actual===5*p).map(p=>actual-p),answer));
    }
    {
      const sides=[12+i,16+i,20+i,25+i],p=sum(sides),triples=sides.map(s=>p-s),answer=Math.max(...sides);
      const found=ints(1,500).filter(t=>{const s=triples.map(v=>t-v);return s.every(v=>v>0)&&sum(s)===t&&2*Math.max(...s)<t;}).map(t=>Math.max(...triples.map(v=>t-v)));
      add('quadrilateral-three-side-sums',i,`Кај еден четириаголник се пресметани сите четири збира на по три негови страни. Добиени се ${triples.join(', ')} cm. Колку сантиметри е долга најдолгата страна?`,answer,[Math.min(...sides),p,answer+3],`Секоја страна е броена трипати. Периметарот е ${p} cm; најдолгата страна е ${p} − ${Math.min(...triples)} = ${answer} cm.`,one(found,answer));
    }
    {
      const threshold=35+60*i,answer=62+60*i,found=ints(threshold+1,threshold+200).filter(n=>n%3===2&&n%4===2&&n%5===2);
      add('common-remainders',i,`Кој е најмалиот природен број поголем од ${threshold}, кој при делење со 3, со 4 и со 5 секогаш дава остаток 2?`,answer,[answer-2,answer+2,answer+60],`Бројот намален за 2 мора да е делив со 60. Првиот соодветен број над ${threshold} е ${answer}.`,found[0]===answer);
    }
    {
      const h=22+3*i,r=8+i,legs=2*h+2*r,answer=h-r;
      add('chickens-and-rabbits',i,`Во еден двор има само кокошки и зајаци. Заедно имаат ${h} глави и ${legs} нозе. Колку кокошки има во дворот?`,answer,[r,answer+2,h],`Само кокошки би имале ${2*h} нозе. Дополнителните ${2*r} нозе значат ${r} зајаци, па има ${h} − ${r} = ${answer} кокошки.`,one(ints(0,h).filter(x=>4*x+2*(h-x)===legs).map(x=>h-x),answer));
    }
    {
      const k=7+i,last=5*k,answer=4*k;
      add('fishing-fractions',i,`Тројца рибари го поделиле целиот улов. Првиот добил една третина од вкупниот улов, вториот една четвртина, а третиот ги добил преостанатите ${last} риби. Колку риби добил првиот рибар?`,answer,[3*k,5*k,12*k],`Останале 1 − 1/3 − 1/4 = 5/12 од уловот. Една дванаесеттина е ${k} риби; првиот добил ${answer}.`,one(ints(1,600).filter(t=>t%12===0&&t-t/3-t/4===last).map(t=>t/3),answer));
    }
    {
      const h=[2,3,4,5,7][i],m=[20,20,40,20,40][i],raw=Math.abs(30*h-5.5*m),answer=Math.min(raw,360-raw);
      let hp=h*60,mp=0;for(let t=0;t<m;t++){hp=(hp+1)%720;mp=(mp+12)%720;}const difference=Math.abs(hp-mp);
      add('clock-angle',i,`Часовникот покажува ${h}:${String(m).padStart(2,'0')}. Колку степени има помалиот агол меѓу часовната и минутната стрелка?`,answer,[Math.abs(30*h-6*m),answer+30,180-answer],`Минутната стрелка е на ${6*m}° од 12, а часовната на ${30*h+m/2}°. Помалиот агол е ${answer}°.`,Math.min(difference,720-difference)/2===answer);
    }
    {
      const teams=5+i,answer=2*teams*(teams-1);let count=0;for(let a=0;a<teams;a++)for(let b=a+1;b<teams;b++)for(let g=0;g<4;g++)count++;
      add('round-robin-games',i,`Во лига учествуваат ${teams} екипи. Секоја екипа игра со секоја друга точно четири натпревари. Колку натпревари се одигруваат вкупно во лигата?`,answer,[4*teams*(teams-1),teams*(teams-1),4*teams],`Има ${teams} · ${teams-1} : 2 различни пара екипи и по 4 натпревари за секој пар: ${answer}.`,count===answer);
    }
    {
      const x=12+3*i,d=5+i,y=4*x+d,total=x+y,answer=y-x;
      add('sum-and-fourfold-relation',i,`Збирот на два природни броја е ${total}. Четирикратната вредност на помалиот број е за ${d} помала од поголемиот број. Колкава е разликата на двата броја?`,answer,[x,y,answer-d],`По одземање на ${d} од збирот остануваат пет еднакви дела. Броевите се ${x} и ${y}, а разликата ${answer}.`,one(ints(1,total-1).filter(a=>4*a===total-a-d).map(a=>total-2*a),answer));
    }
    {
      const first=2+i,last=7,digitSum=15+2*i;let answer=0;for(let a=0;a<=9;a++)for(let b=0;b<=9;b++)if(new Set([first,a,b,last]).size===4&&first+a+b+last===digitSum)answer++;
      const found=ints(1000,9999).filter(n=>{const ds=[...String(n)].map(Number);return ds[0]===first&&ds[3]===last&&new Set(ds).size===4&&sum(ds)===digitSum;});
      add('fixed-end-digits',i,`Колку четирицифрени броеви со различни цифри имаат прва цифра ${first}, последна цифра ${last} и збир на цифрите ${digitSum}?`,answer,[answer+2,Math.max(0,answer-2),answer+4],`Средните цифри имаат збир ${digitSum-first-last}, се различни меѓу себе и од ${first} и ${last}. Подредените парови даваат ${answer} броеви.`,found.length===answer);
    }
    {
      const remaining=15+4*i,answer=3*remaining+13;
      const found=ints(1,500).filter(start=>{if(start%2)return false;const r=start/2-2;return r>0&&r%3===0&&r-r/3-3===remaining;});
      add('backwards-candies',i,`Елена имала бонбони. На првиот другар му дала половина од сите бонбони и уште 2. На вториот му дала една третина од преостанатите бонбони и уште 3. Потоа ѝ останале ${remaining} бонбони. Колку бонбони имала на почетокот?`,answer,[3*remaining+9,2*remaining+10,answer+4],`Пред дополнителните 3 имала ${remaining+3}, што се 2/3 од остатокот по првото делење. Тој остаток е ${(remaining+3)*3/2}. Почетниот број е ${answer}.`,one(found,answer));
    }
    {
      const s=20+2*i,d=3+i,a=s+d,b=s-d,answer=d*d;
      add('equal-perimeter-areas',i,`Квадрат и правоаголник имаат еднакви периметри. Страните на правоаголникот се ${a} cm и ${b} cm. За колку cm² плоштината на квадратот е поголема од плоштината на правоаголникот?`,answer,[2*d,4*d,answer+d],`Страната на квадратот е (${a} + ${b}) : 2 = ${s} cm. Разликата е ${s}² − ${a} · ${b} = ${answer} cm².`,one(ints(1,200).filter(x=>4*x===2*(a+b)).map(x=>x*x-a*b),answer));
    }
    {
      const n=3+i,answer=n*(n+1)*(2*n+1)/6;let count=0;for(let l=0;l<n;l++)for(let r=l+1;r<=n;r++)for(let t=0;t<n;t++)for(let b=t+1;b<=n;b++)if(r-l===b-t)count++;
      add('all-grid-squares',i,`На цртежот има квадратна мрежа со ${n} реда и ${n} колони еднакви квадратчиња. Колку квадрати од сите големини имаат страни по линиите на мрежата?`,answer,[n*n,answer-1,answer+n],`За сите големини вкупно има ${ints(1,n).reverse().map(k=>`${k}²`).join(' + ')} = ${answer} квадрати.`,count===answer,{visual:gridPicture(n),imageAlt:`Квадратна мрежа од ${n} реда и ${n} колони еднакви квадратчиња.`});
    }
    {
      const digits=['70492816','93061742','68240579','85310624','49180736'][i],values=[];
      for(let mask=0;mask<256;mask++){let kept='';for(let k=0;k<8;k++)if(mask&(1<<k))kept+=digits[k];if(kept.length===3&&kept[0]!=='0')values.push(Number(kept));}
      const lo=Math.min(...values),hi=Math.max(...values),answer=hi-lo,recursive=[];
      function visit(p,kept){if(kept.length===3){if(kept[0]!=='0')recursive.push(Number(kept));return;}if(p===8)return;visit(p+1,kept+digits[p]);visit(p+1,kept);}visit(0,'');
      add('delete-digits-in-order',i,`Од бројот ${digits} се бришат точно пет цифри, без да се менува редоследот на преостанатите цифри. Се добива трицифрен број. Колкава е разликата меѓу најголемиот и најмалиот можен добиен број?`,answer,[hi+lo,answer+9,answer-9],`Најголемиот број е ${hi}, најмалиот ${lo}, а разликата ${answer}.`,Math.min(...recursive)===lo&&Math.max(...recursive)===hi);
    }
    {
      const edge=4+2*i,total=edge**3,answer=total/4;let count=0;for(let x=0;x<edge;x++)for(let y=0;y<edge;y++)for(let z=0;z<edge;z++)count++;
      add('missing-unit-cubes',i,`Голема коцка е составена од мали еднакви коцки, со по ${edge} мали коцки на секој раб. Од неа се отстранети 25% од малите коцки. Колку мали коцки се отстранети?`,answer,[total,total-answer,edge*edge],`Вкупно има ${edge}³ = ${total} мали коцки. Отстранети се една четвртина, односно ${answer}.`,count===total&&one(ints(0,count).filter(n=>100*n===25*count),answer));
    }
    {
      const cats=9+i,dogs=12+2*i,rabbits=7+i,ec=dogs+rabbits,ed=cats+rabbits,er=cats+dogs,answer=cats;
      const found=ints(1,100).filter(t=>{const a=t-ec,b=t-ed,c=t-er;return a>0&&b>0&&c>0&&a+b+c===t;}).map(t=>t-ec);
      add('three-pet-categories',i,`Секое дете во една група чува точно едно милениче: маче, куче или зајаче. Сите освен ${ec} деца чуваат маче, сите освен ${ed} чуваат куче, а сите освен ${er} чуваат зајаче. Колку деца чуваат маче?`,answer,[dogs,rabbits,cats+dogs+rabbits],`Збирот ${ec} + ${ed} + ${er} го брои секое дете двапати. Вкупно има ${cats+dogs+rabbits} деца, од кои ${answer} чуваат маче.`,one(found,answer));
    }
    {
      const step=12+i,gap=[2,3,2,3,2][i],difference=gap*step;
      add('children-on-stairs',i,`Ана е повисока од Мила за ${difference} cm. Ана стои на второто скалило, а Мила на ${2+gap}. скалило од истите скали. Темињата на нивните глави се на иста висина. Сите скалила се еднакво високи. Колкава е висината на едно скалило, во сантиметри?`,step,[difference,step-2,step+2],`Разликата од ${difference} cm се надоместува со ${gap} скалила: ${difference} : ${gap} = ${step} cm.`,one(ints(1,50).filter(h=>130+difference+2*h===130+(2+gap)*h),step));
    }
    {
      const initial=12+2*i,gain=5+i,months=18+3*i,answer=10*(initial+months/3*gain);let height=initial;for(let m=1;m<=months;m++)if(m%3===0)height+=gain;
      add('quarterly-plant-growth',i,`Кога било засадено, едно растение било високо ${initial} cm. На крајот од секои три месеци неговата висина се зголемувала за ${gain} cm. Колку милиметри било високо по ${months} месеци?`,answer,[answer/10,answer-10*gain,10*(initial+months*gain)],`За ${months} месеци има ${months/3} тримесечја. Висината станала ${answer/10} cm, односно ${answer} mm.`,height*10===answer);
    }
    {
      const c=i,b=c+2,a=c+4,digitSum=2*(a+b+c),answer=Number(`${a}${b}${c}${c}${b}${a}`),found=[];
      for(let x=1;x<=9;x++)for(let y=0;y<=9;y++)for(let z=0;z<=9;z++)if(x===y+2&&y===z+2&&2*(x+y+z)===digitSum)found.push(100001*x+10010*y+1100*z);
      add('six-digit-palindrome',i,`Еден шестцифрен број се чита еднакво одлево надесно и оддесно налево. Во првите три цифри секоја наредна е за 2 помала од претходната. Збирот на сите шест цифри е ${digitSum}. Кој е бројот?`,answer,[Number(`${a}${b}${c}${b}${c}${a}`),Number(`${b}${a}${c}${c}${a}${b}`),answer+1100],`Првите три цифри имаат збир ${digitSum/2} и се ${a}, ${b}, ${c}. Со обратниот редослед во втората половина се добива ${answer}.`,one(found,answer));
    }
    {
      const counts=[20+i,23+2*i,21+i,25+i,22+2*i],total=sum(counts),adjacent=counts.slice(0,4).map((v,k)=>v+counts[k+1]),answer=counts[2],found=[];
      for(let first=1;first<=100;first++){const c=[first];for(let k=0;k<4;k++)c.push(adjacent[k]-c[k]);if(c.every(x=>x>0)&&sum(c)===total)found.push(c[2]);}
      add('five-classroom-counts',i,`Во паралелките А, Б, В, Г и Д има вкупно ${total} ученици. Во А и Б заедно има ${adjacent[0]}, во Б и В има ${adjacent[1]}, во В и Г има ${adjacent[2]}, а во Г и Д има ${adjacent[3]} ученици. Колку ученици има во паралелката В?`,answer,[counts[0],counts[1],counts[3]],`Во А има ${total} − ${adjacent[1]} − ${adjacent[3]} = ${counts[0]}. Потоа во Б има ${counts[1]}, а во В ${answer} ученици.`,one(found,answer));
    }
    {
      const w=14+2*i,h=10+i,a=4+i,b=3+i,answer=w*h-a*b;let count=0;for(let x=0;x<w;x++)for(let y=0;y<h;y++)if(!(x>=w-a&&y<b))count++;
      add('rectangle-corner-cutout',i,`Од правоаголна плочка со страни ${w} cm и ${h} cm е отсечен правоаголник со страни ${a} cm и ${b} cm од горниот десен агол, како на цртежот. Колкава е плоштината на преостанатата плочка, во cm²?`,answer,[w*h,w*h-a-b,w*h-a*a],`Од големата плоштина се одзема отсечениот дел: ${w} · ${h} − ${a} · ${b} = ${answer} cm².`,count===answer,{visual:cutoutPicture(w,h,a,b),imageAlt:`Правоаголна плочка широка ${w} cm и висока ${h} cm, со отсечен горен десен правоаголник широк ${a} cm и висок ${b} cm.`});
    }
    {
      const pages=125+15*i,digits=189+(pages-99)*3;let used=0;const found=[];for(let p=1;p<=500;p++){used+=String(p).length;if(used===digits)found.push(p);}
      add('book-page-numbering',i,`За нумерирање на сите страници на една книга, почнувајќи од 1, се употребени ${digits} цифри. Колку страници има книгата?`,pages,[pages-1,pages+9,Math.floor(digits/3)],`За 1–9 се потребни 9 цифри, за 10–99 уште 180. Остануваат ${digits-189} цифри за ${(digits-189)/3} трицифрени страници: вкупно ${pages}.`,one(found,pages));
    }
    {
      const apple=120+10*i,pear=150+15*i,w1=3*apple+2*pear,w2=2*apple+3*pear,answer=4*apple+pear,found=[];
      for(let a=1;a<=1000;a++){const rest=w1-3*a;if(rest<=0||rest%2)continue;const p=rest/2;if(2*a+3*p===w2)found.push(4*a+p);}
      add('fruit-balance',i,`Три јаболка и две круши тежат ${w1} g, а две јаболка и три круши тежат ${w2} g. Сите јаболка тежат еднакво, а и сите круши тежат еднакво. Колку грама тежат четири јаболка и една круша?`,answer,[w1,w2,4*pear+apple],`Едно јаболко и една круша тежат (${w1} + ${w2}) : 5 = ${apple+pear} g. Јаболкото тежи ${apple} g, крушата ${pear} g; бараната маса е ${answer} g.`,one(found,answer));
    }
    {
      const fast=12+i,slow=8+i,together=4+i,alone=7+i,capacity=(fast+slow)*together+fast*alone,answer=together+alone;
      add('two-taps-in-stages',i,`Празен сад собира ${capacity} литри. Првата славина внесува ${fast} литри во минута, а втората ${slow} литри во минута. Двете работат заедно ${together} минути, по што втората се затвора. По колку вкупно минути од почетокот садот ќе се наполни?`,answer,[alone,answer+1,2*together+alone],`Заедно внесуваат ${(fast+slow)*together} литри. Остануваат ${fast*alone} литри за уште ${alone} минути. Вкупно: ${answer} минути.`,one(ints(together,1000).filter(t=>together*(fast+slow)+(t-together)*fast===capacity),answer));
    }
    {
      const [a,b]=[[12,18],[8,12],[10,15],[12,20],[9,15]][i],period=a*b/gcd(a,b),answer=2*period,hits=ints(1,answer).filter(t=>t%a===0&&t%b===0);
      add('repeating-bells',i,`Две ѕвона се огласиле истовремено. Потоа првото се огласува на секои ${a} минути, а второто на секои ${b} минути. По колку минути ќе се случи второто нивно повторно истовремено огласување, не сметајќи го почетното?`,answer,[period,3*period,a+b],`Заедничкото огласување се повторува на секои ${period} минути. Второто повторување е по ${answer} минути.`,hits.length===2&&hits[1]===answer);
    }
    {
      const children=24+3*i,packets=6+i,shortage=12-i;
      add('invitation-packets',i,`За училишна приредба секој ученик треба да добие по 3 покани. Наставничката има ${packets} пакети со по 10 покани, но ѝ недостигаат уште ${shortage} покани. Колку ученици треба да добијат покани?`,children,[Math.floor(packets*10/3),children+1,children-2],`Потребни се ${packets} · 10 + ${shortage} = ${3*children} покани. По 3 за секој ученик: ${children} ученици.`,one(ints(1,60).filter(n=>3*n-packets*10===shortage),children));
    }
    {
      const small=120+2*i,d1=7+i,d2=4+2*i,middle=small+d2,tall=middle+d1,total=small+middle+tall;
      add('three-children-heights',i,`Збирот на височините на Петар, Бојан и Дамјан е ${total} cm. Петар е за ${d1} cm повисок од Бојан, а Бојан е за ${d2} cm повисок од Дамјан. Колку сантиметри е висок Бојан?`,middle,[small,tall,middle+d1+d2],`Со три височини на Дамјан, збирот би бил помал за ${2*d2+d1} cm. Дамјан е висок ${small} cm, а Бојан ${middle} cm.`,one(ints(1,250).filter(c=>c+(c+d2)+(c+d2+d1)===total).map(c=>c+d2),middle));
    }
    {
      const w=8+i,l=26+4*i,answer=2*l-4*w;
      add('rectangle-split-off-square',i,`Правоаголник има страни ${l} cm и ${w} cm. Со еден рез паралелен со пократката страна е одвоен квадрат со страна ${w} cm. За колку сантиметри периметарот на преостанатиот правоаголник е поголем од периметарот на квадратот?`,answer,[2*l,4*w,answer+2*w],`Остатокот има страни ${l-w} и ${w} cm и периметар ${2*l} cm. Квадратот има периметар ${4*w} cm. Разликата е ${answer} cm.`,sum([w,l-w,w,l-w])-sum([w,w,w,w])===answer);
    }
    {
      const target=15000+111*i,answer=20110-target;
      add('distinct-digit-number-equation',i,`Од збирот на најголемиот четирицифрен број со различни цифри и најмалиот петцифрен број со различни цифри е одземен непознат број. Добиен е бројот ${target}. Кој е непознатиот број?`,answer,[answer+100,answer-100,20110+target],`Броевите се 9876 и 10234, со збир 20110. Непознатиот број е 20110 − ${target} = ${answer}.`,largest===9876&&smallest===10234&&one(ints(1,25000).filter(n=>largest+smallest-n===target),answer));
    }
    {
      const blocks=15+i,rest=i+1,length=6*blocks+rest,extra=Math.min(3,Math.max(0,rest-2)),answer=2*blocks+extra,pattern=['r','r','b','b','b','y'];let blue=0,yellow=0;
      for(let p=0;p<length;p++){if(pattern[p%6]==='b')blue++;if(pattern[p%6]==='y')yellow++;}
      add('repeating-bead-counts',i,`Мониста се редат по следниот редослед што постојано се повторува: две црвени, три сини, едно жолто. За колку бројот на сините мониста е поголем од бројот на жолтите меѓу првите ${length} мониста?`,answer,[2*blocks,blue,answer+2],`Има ${blocks} цели групи и уште ${rest} мониста. Разликата е ${2*blocks} + ${extra} = ${answer}.`,blue-yellow===answer);
    }
    {
      const speed=15+i,train=180+20*i,time=30+2*i,answer=speed*time-train;
      add('train-crossing-bridge',i,`Воз долг ${train} m се движи со постојана брзина од ${speed} m во секунда. Од мигот кога предниот крај влегол на мостот до мигот кога последниот вагон го напуштил мостот поминале ${time} секунди. Колку метри е долг мостот?`,answer,[speed*time,speed*time+train,answer-train],`Возот поминува должина на мостот плус својата должина. Мостот е долг ${speed} · ${time} − ${train} = ${answer} m.`,one(ints(1,1000).filter(b=>train+b===speed*time),answer));
    }
    {
      const years=4+i,child=2*years,father=4*child,answer=father-child;
      add('father-child-ages',i,`Денес таткото има четирипати онолку години колку неговото дете. По ${years} години ќе има трипати онолку години колку детето. Колку години имал таткото кога се родило детето?`,answer,[father,child,answer+years],`Детето сега има ${child}, а таткото ${father} години. Разликата е постојана: ${father} − ${child} = ${answer} години.`,one(ints(1,80).filter(c=>4*c+years===3*(c+years)).map(c=>3*c),answer));
    }
  }
  assert.equal(questions.length,200);
  assert.equal(new Set(questions.map(q=>q.id)).size,200);
  assert.equal(new Set(questions.map(q=>q.prompt)).size,200);
  assert.equal(new Set(questions.map(q=>q.family)).size,40);
  return questions;
}
