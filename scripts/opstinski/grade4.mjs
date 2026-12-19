import assert from 'node:assert/strict';
const range=(a,b)=>Array.from({length:Math.max(0,b-a+1)},(_,i)=>a+i);
const sum=a=>a.reduce((x,y)=>x+y,0);
const one=(a,n)=>a.length===1&&a[0]===n;
const clock=m=>`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`;
function gridVisual(columns,rows){
  const s=Math.min(64,250/rows,560/columns),x=(640-columns*s)/2,y=(320-rows*s)/2;
  return `<rect width="640" height="320" fill="#f8fafc"/>`+range(0,columns).map(k=>`<line x1="${x+k*s}" y1="${y}" x2="${x+k*s}" y2="${y+rows*s}" stroke="#1e3a5f" stroke-width="2"/>`).join('')+range(0,rows).map(k=>`<line x1="${x}" y1="${y+k*s}" x2="${x+columns*s}" y2="${y+k*s}" stroke="#1e3a5f" stroke-width="2"/>`).join('');
}
function fanVisual(sectors){
  return `<rect width="640" height="320" fill="#f8fafc"/><text x="320" y="25" text-anchor="middle">A</text>`+range(0,sectors).map(j=>{const x=50+540*j/sectors;return `<line x1="320" y1="40" x2="${x}" y2="260" stroke="#1e3a5f" stroke-width="2"/><circle cx="${x}" cy="260" r="3"/><text x="${x}" y="290" text-anchor="middle" font-size="17">B${j+1}</text>`;}).join('')+`<line x1="50" y1="260" x2="590" y2="260" stroke="#1e3a5f" stroke-width="2"/>`;
}
export function buildGrade4(){
  const questions=[];
  function add(family,i,prompt,answer,candidates,solution,verify,visual,imageAlt){
    assert.ok(Number.isInteger(answer),family);
    const correct=String(answer),wrong=[];
    for(const value of [...candidates,answer+1,answer-1,answer+2,answer-2,answer+10]){const v=String(value);if(v!==correct&&!wrong.includes(v))wrong.push(v);if(wrong.length===3)break;}
    const id=`g4-${family}-${i+1}`;
    assert.equal(verify,true,`Constraint check failed: ${id}`);
    questions.push({id,family,prompt,correct,wrong,solution,verify,...(visual?{visual,imageAlt}:{})});
  }
  for(let i=0;i<5;i++){
    {
      const a=54+6*i,b=36+6*i,delivered=7+i,answer=(a+b)/3-delivered;
      add('01-bottling',i,`Во едно буре има ${a} литри сок, а во друго ${b} литри. Целиот сок е преточен во полни шишиња од по 3 литри. Потоа се испорачани ${delivered} шишиња. Колку полни шишиња останале?`,answer,[(a+b)/3,(a+b)/3-2*delivered,(a-b)/3],`Има ${a+b} литри, односно ${(a+b)/3} шишиња. Остануваат ${(a+b)/3} − ${delivered} = ${answer} шишиња.`,one(range(0,100).filter(r=>3*(r+delivered)===a+b),answer));
    }
    {
      const more=8+i,fewer=5+i,shortage=15+5*i,surplus=30+4*i,answer=15+3*i;
      add('02-shortage-surplus',i,`Ако Никола купи ${more} еднакви тетратки, му недостигаат ${shortage} денари. Ако купи ${fewer} такви тетратки, му остануваат ${surplus} денари. Колку денари чини една тетратка?`,answer,[shortage+surplus,more-fewer,answer+shortage],`Разликата од ${more-fewer} тетратки чини ${shortage+surplus} денари. Една чини ${shortage+surplus} : ${more-fewer} = ${answer} денари.`,one(range(1,100).filter(p=>more*p-shortage>=0&&more*p-shortage===fewer*p+surplus),answer));
    }
    {
      const a=35+5*i,b=50+4*i,v=65+3*i,r=40+2*i,total=3*r+a+b+v,answer=r+v;
      add('03-equal-balances',i,`Ана, Борис и Вера заедно имале ${total} денари. Ана потрошила ${a}, Борис ${b}, а Вера ${v} денари. Потоа на сите тројца им останала еднаква сума. Колку денари имала Вера на почетокот?`,answer,[total/3,v,r],`Останале ${total-a-b-v} денари, по ${r} кај секого. Вера имала ${r} + ${v} = ${answer} денари.`,one(range(0,total).filter(x=>3*x+a+b+v===total).map(x=>x+v),answer));
    }
    {
      const sheep=7+i,chickens=18+2*i,heads=sheep+chickens,legs=4*sheep+2*chickens,answer=chickens-sheep;
      add('04-heads-and-legs',i,`Во еден двор има само кокошки и овци. Изброени се ${heads} глави и ${legs} нозе. За колку бројот на кокошките е поголем од бројот на овците?`,answer,[chickens,sheep,heads],`Само кокошки би имале ${2*heads} нозе. Дополнителните ${legs-2*heads} нозе значат ${sheep} овци. Кокошките се ${chickens}; разликата е ${answer}.`,one(range(0,heads).filter(s=>4*s+2*(heads-s)===legs).map(s=>heads-2*s),answer));
    }
    {
      const d=8+i,years=6+i,m=3*d+2*years,total=m+d;
      add('05-mother-daughter-ages',i,`Мајката и ќерката сега заедно имаат ${total} години. По ${years} години мајката ќе има трипати онолку години колку ќерката. Колку години има мајката сега?`,m,[total/2,3*d,m+years],`Тогаш збирот ќе биде ${total+2*years}, односно четири еднакви дела. Ќерката тогаш ќе има ${d+years}, а сега ${d} години. Мајката сега има ${m}.`,one(range(1,total-1).filter(x=>total-x+years===3*(x+years)).map(x=>total-x),m));
    }
    {
      const ages=[7+i,10+i,13+i],g=54+5*i,answer=12+i,total=sum(ages);
      add('06-grandfather-future-ages',i,`Дедото има ${g} години, а неговите три внуци имаат ${ages[0]}, ${ages[1]} и ${ages[2]} години. По колку години возраста на дедото ќе биде еднаква на збирот на возрастите на трите внуци?`,answer,[g-total,3*answer,answer+2],`Разликата сега е ${g-total} години. Таа се намалува за 2 годишно, бидејќи збирот кај внуците расте за 3. Потребни се ${g-total} : 2 = ${answer} години.`,one(range(0,80).filter(t=>g+t===total+3*t),answer));
    }
    {
      const m=17+4*i,total=5*m,answer=m+4;
      add('07-consecutive-odd-numbers',i,`Збирот на пет последователни непарни природни броеви е ${total}. Кој е најголемиот од тие броеви?`,answer,[m,m+2,m+8],`Средниот е ${total} : 5 = ${m}. Следните два се ${m+2} и ${answer}; најголемиот е ${answer}.`,one(range(1,100).filter(x=>x%2===1&&sum(range(0,4).map(j=>x+2*j))===total).map(x=>x+8),answer));
    }
    {
      const pages=63+5*i,digits=2*pages-9,found=[];let used=0;for(let p=1;p<=150;p++){used+=String(p).length;if(used===digits)found.push(p);}
      add('08-page-numbering',i,`За нумерирање на сите страници на една книга, почнувајќи од 1, употребени се ${digits} цифри. Колку страници има книгата?`,pages,[(digits-9)/2,Math.floor(digits/2),digits],`За 1–9 се потребни 9 цифри. Остануваат ${digits-9} цифри за ${(digits-9)/2} двоцифрени броеви: вкупно ${pages} страници.`,one(found,pages));
    }
    {
      const rounded=[40+10*i,60+10*i,80+10*i],total=sum(rounded),answer=total+12,possibilities=rounded.map(r=>range(r-9,r+9).filter(n=>Math.floor((n+5)/10)*10===r)),sums=[];
      for(const a of possibilities[0])for(const b of possibilities[1])for(const c of possibilities[2])sums.push(a+b+c);
      add('09-rounding-maximum',i,`Цените на три книги се цели броеви денари. Заокружени на најблиската десетка, тие се ${rounded[0]}, ${rounded[1]} и ${rounded[2]} денари. При цифра 5 се заокружува нагоре. Кој е најголемиот можен збир на вистинските цени?`,answer,[total,total+15,total-15],`Најголемите цени се ${rounded.map(r=>r+4).join(', ')} денари, со збир ${answer}.`,Math.max(...sums)===answer);
    }
    {
      const t=5+i,u=1+i,answer=10*t+u,reversed=10*u+t,total=answer+reversed;
      const found=range(10,99).filter(n=>{const a=Math.floor(n/10),b=n%10;return b!==0&&a-b===4&&n+10*b+a===total;});
      add('10-reversed-two-digit-number',i,`Цифрата на десетките на еден двоцифрен број е за 4 поголема од цифрата на единиците. Збирот на бројот и бројот добиен со замена на местата на цифрите е ${total}. Кој е првиот број?`,answer,[reversed,answer+4,answer-4],`Збирот на цифрите е ${total} : 11 = ${t+u}, а разликата 4. Цифрите се ${t} и ${u}; бројот е ${answer}.`,one(found,answer));
    }
    {
      const initial=96+12*i,added=7+i,result=23+2*i,answer=initial-3*(result-added);
      add('11-inverse-parentheses',i,`Кој број треба да стои наместо □ за да биде точно равенството (${initial} − □) : 3 + ${added} = ${result}?`,answer,[initial-3*result,3*(result+added),initial-result+added],`Пред собирањето резултатот е ${result-added}, а пред делењето ${3*(result-added)}. Затоа □ = ${initial} − ${3*(result-added)} = ${answer}.`,one(range(0,initial).filter(x=>(initial-x)%3===0&&(initial-x)/3+added===result),answer));
    }
    {
      const start=16*60+20+5*i,duration=100+5*i,end=start+duration,pause=14+i,second=37+2*i,answer=duration-pause-second;
      add('12-two-act-performance',i,`Претстава почнала во ${clock(start)} часот и завршила во ${clock(end)} часот. Имала два чина и една пауза од ${pause} минути меѓу нив. Вториот чин траел ${second} минути. Колку минути траел првиот чин?`,answer,[duration,duration-pause,answer+pause],`Вкупно поминале ${duration} минути. Првиот чин траел ${duration} − ${pause} − ${second} = ${answer} минути.`,one(range(1,150).filter(first=>start+first+pause+second===end),answer));
    }
    {
      const first=80+5*i,decrease=7+i,unfinished=18+2*i,order=3*first-3*decrease+unfinished;
      add('13-declining-production',i,`Работилница треба да изработи ${order} украси. Во текот на три дена, секој следен ден изработувала по ${decrease} украси помалку од претходниот ден. По третиот ден останале уште ${unfinished} украси за изработка. Колку украси изработила првиот ден?`,first,[Math.floor(order/3),first-decrease,first+decrease],`Изработени се ${order-unfinished} украси. Три дена како првиот би дале уште ${3*decrease}: (${order-unfinished} + ${3*decrease}) : 3 = ${first}.`,one(range(1,200).filter(x=>x>=2*decrease&&x+(x-decrease)+(x-2*decrease)+unfinished===order),first));
    }
    {
      const remaining=40+8*i,answer=3*remaining;
      add('14-sequential-fraction-spending',i,`Елена потрошила половина од своите пари. Потоа потрошила една третина од парите што ѝ останале. На крајот имала ${remaining} денари. Колку денари имала на почетокот?`,answer,[2*remaining,4*remaining,6*remaining],`Последните ${remaining} денари се 2/3 од остатокот по првото трошење. Тој остаток бил ${3*remaining/2}, а првичната сума ${answer} денари.`,one(range(1,300).filter(m=>m%6===0&&m-m/2-(m-m/2)/3===remaining),answer));
    }
    {
      const remaining=25+5*i,answer=60+12*i;
      add('15-fractions-of-whole-route',i,`Велосипедист претпладне поминал една третина од целиот пат, а попладне една четвртина од целиот пат. Му останале уште ${remaining} километри. Колку километри е долг целиот пат?`,answer,[2*remaining,3*remaining,answer-remaining],`Поминал 7/12 од патот. Преостанатите 5/12 се ${remaining} km, па целиот пат е ${answer} km.`,one(range(1,160).filter(d=>d%12===0&&d-d/3-d/4===remaining),answer));
    }
    {
      const top=17+4*i,answer=top-2;let position=0,moves=0;while(position<top&&moves<100){position+=moves%2===0?3:-1;moves++;}const climbs=(top-1)/2;
      add('16-staircase-movements',i,`Скалите имаат ${top} скалила. Марко почнува од подот, означен со 0. Наизменично се качува 3 скалила, па се симнува 1 скалило. Секое такво качување или симнување е едно движење. Запира веднаш штом стигне на најгорното скалило. Колку движења ќе направи?`,answer,[top,top-1,2*top],`Секој цел пар движења носи напредок од 2 скалила. Има ${climbs} качувања и ${climbs-1} симнувања: вкупно ${answer}.`,position===top&&moves===answer);
    }
    {
      const initial=3+i,target=19+3*i,answer=120+15*i;
      add('17-temperature-intervals',i,`Во 9:10 часот температурата била ${initial} °C. Потоа, на секои 15 минути, се зголемувала за 2 °C. По колку минути од 9:10 часот температурата првпат ќе биде ${target} °C?`,answer,[target-initial,answer+15,2*answer],`Потребни се ${(target-initial)/2} зголемувања: ${(target-initial)/2} · 15 = ${answer} минути.`,one(range(0,240).filter(m=>m%15===0&&initial+2*(m/15)===target),answer));
    }
    {
      const w=9+i,l=3*w,gate=3+i,wire=2*(2*(l+w)-gate),answer=l*w;
      add('18-double-wire-fence',i,`Правоаголна градина има должина трипати поголема од ширината. За оградување со два реда жица се потрошени ${wire} метри жица. Отворот за портата е широк ${gate} метри и низ него не минува ниту еден ред жица. Колкава е плоштината на градината во квадратни метри?`,answer,[w*w,answer+gate,2*(l+w)],`Еден ред жица е ${wire/2} m, па периметарот е ${wire/2+gate} m. Тоа се осум ширини: ширина ${w} m, должина ${l} m и плоштина ${answer} m².`,one(range(1,30).filter(x=>3*x>gate&&2*(2*(3*x+x)-gate)===wire).map(x=>3*x*x),answer));
    }
    {
      const s=6+i,p=16*s,answer=8*s*s;
      add('19-two-square-area-difference',i,`Страната на еден квадрат е трипати поголема од страната на друг квадрат. Збирот на нивните периметри е ${p} cm. За колку квадратни сантиметри плоштината на поголемиот квадрат е поголема од плоштината на помалиот?`,answer,[9*s*s,s*s,p],`Периметрите се 16 мали страни. Малата страна е ${s} cm, големата ${3*s} cm, а разликата на плоштините ${9*s*s} − ${s*s} = ${answer} cm².`,one(range(1,30).filter(x=>4*x+4*(3*x)===p).map(x=>(3*x)**2-x*x),answer));
    }
    {
      const w=3+i,wire=50*w,answer=4*w*w;
      add('20-four-cuts-five-frames',i,`Права жица долга ${wire} cm е пресечена на 4 места во 5 еднакви парчиња. Од секое парче е свиткана рамка на правоаголник, без преклопување. Должината на правоаголникот е четирипати поголема од ширината. Колкава е плоштината на еден таков правоаголник во cm²?`,answer,[10*w,w*w,5*answer],`Едно парче е ${wire/5} cm, односно десет ширини. Ширината е ${w} cm, должината ${4*w} cm и плоштината ${answer} cm².`,one(range(1,30).filter(x=>5*2*(4*x+x)===wire).map(x=>4*x*x),answer));
    }
    {
      const s=7+i,d=6*s,answer=4*s*s;
      add('21-row-of-four-squares',i,`Четири еднакви квадрати се наредени во еден ред и образуваат правоаголник. Збирот на периметрите на четирите квадрати е за ${d} cm поголем од периметарот на правоаголникот. Колкава е плоштината на правоаголникот во cm²?`,answer,[s*s,10*s,16*s],`Четирите периметри се 16 страни, а надворешниот 10 страни. Една страна е ${d} : 6 = ${s} cm. Плоштината е 4 · ${s}² = ${answer} cm².`,one(range(1,30).filter(x=>16*x-2*(4*x+x)===d).map(x=>4*x*x),answer));
    }
    {
      const s=7+i,left=5+i,wire=12*s+left,answer=4*s;
      add('22-cube-wire-frame',i,`Од жица долга ${wire} cm е направен скелет на коцка со жица по сите нејзини рабови. Останале ${left} cm неискористена жица. Колкав е периметарот на еден ѕид на коцката во сантиметри?`,answer,[wire-left,s,6*s],`Коцката има 12 еднакви рабови: (${wire} − ${left}) : 12 = ${s} cm. Периметарот на еден ѕид е ${answer} cm.`,one(range(1,30).filter(x=>12*x+left===wire).map(x=>4*x),answer));
    }
    {
      const cubes=3+i,prisms=4+i,faces=6*cubes+5*prisms,edges=12*cubes+9*prisms,answer=8*cubes+6*prisms,found=[];
      for(const c of range(0,15))for(const p of range(0,15))if(6*c+5*p===faces&&12*c+9*p===edges)found.push(8*c+6*p);
      add('23-cubes-and-triangular-prisms',i,`На масата има модели само на коцки и триаголни призми. Вкупно имаат ${faces} ѕидови и ${edges} рабови. Колку темиња имаат сите модели заедно?`,answer,[faces,edges,4*cubes+3*prisms],`Коцката има 6 ѕидови, 12 рабови и 8 темиња; призмата има 5, 9 и 6. Двојниот број ѕидови минус бројот рабови го дава бројот на призмите: ${2*faces-edges}. Следуваат ${cubes} коцки и ${prisms} призми, со ${answer} темиња.`,one(found,answer));
    }
    {
      const b=24+4*i,total=4*b+12,answer=(b-12)/2,found=[];
      for(const x of range(1,80)){if(4*x+12!==total)continue;for(const t of range(0,2*x))if(2*x-t===x+12+t)found.push(t);}
      add('24-three-bus-transfer',i,`Во три автобуси има вкупно ${total} патници. Во првиот има двапати повеќе патници отколку во вториот, а во третиот има 12 повеќе отколку во вториот. Колку патници треба да преминат од првиот во третиот автобус за тие два автобуса да имаат еднаков број патници?`,answer,[b-12,b,b+12],`Во вториот има (${total} − 12) : 4 = ${b} патници. Првиот има ${2*b}, а третиот ${b+12}; треба да премине половина од разликата, ${answer}.`,one(found,answer));
    }
    {
      const apple=80+10*i,empty=250+20*i,n1=12+i,n2=20+i,w1=empty+n1*apple,w2=empty+n2*apple;
      const found=range(1,200).map(a=>({a,box:w1-n1*a})).filter(({a,box})=>box>0&&box+n2*a===w2).map(({box})=>box);
      add('25-apples-and-empty-crate',i,`Две еднакви празни гајби се наполнети со јаболка со еднаква маса. Првата, со ${n1} јаболка, има вкупна маса ${w1} g. Втората, со ${n2} јаболка, има вкупна маса ${w2} g. Колку грама има една празна гајба?`,empty,[w2-w1,apple,empty+apple],`Разликата од ${n2-n1} јаболка тежи ${w2-w1} g. Едно тежи ${apple} g, па гајбата тежи ${w1} − ${n1} · ${apple} = ${empty} g.`,one(found,empty));
    }
    {
      const standing=4+2*i,unused=2+i,benches=standing+4*unused,children=3*benches+standing;
      add('26-benches-and-seating',i,`Ако на секоја клупа седнат по 3 ученици, ${standing} ученици остануваат да стојат. Ако седнат по 4 ученици, сите ученици седат, ${unused} клупи се празни, а сите употребени клупи се полни. Колку клупи има?`,benches,[children,benches-unused,standing+unused],`Преминувањето од 3 на 4 места по клупа треба да ги смести ${standing} ученици и да остави ${4*unused} места во празните клупи. Има ${standing} + ${4*unused} = ${benches} клупи.`,one(range(1,60).filter(b=>b>unused&&3*b+standing===4*(b-unused)),benches));
    }
    {
      const total=90+12*i,moved=6+i,bottom=total/3-moved,top=total-bottom,answer=top-bottom;
      add('27-bookshelf-transfer',i,`На две полици има вкупно ${total} книги. Од горната на долната полица се префрлени ${moved} книги. Потоа на горната има двапати повеќе книги отколку на долната. За колку книги горната полица имала повеќе од долната пред префрлањето?`,answer,[total/3,total-2*moved,2*moved],`Потоа долу има ${total/3}, а горе ${2*total/3}. Пред префрлањето имало ${bottom} долу и ${top} горе, разлика ${answer}.`,one(range(0,total).filter(b=>total-b>=moved&&total-b-moved===2*(b+moved)).map(b=>total-2*b),answer));
    }
    {
      const teams=6+i,all=teams*(teams-1)/2,answer=(teams-1)*(teams-2)/2;let count=0;for(let a=0;a<teams;a++)for(let b=a+1;b<teams;b++)if(a!==0&&b!==0)count++;
      add('28-round-robin-remaining-matches',i,`На турнир учествуваат ${teams} екипи. Секоја екипа треба да игра со секоја друга точно еднаш. До паузата една екипа ги одиграла сите свои натпревари, а другите екипи меѓусебно немаат одиграно ниту еден. Колку натпревари преостануваат?`,answer,[all,teams-1,all-1],`Остануваат натпреварите меѓу ${teams-1} екипи. Има (${teams-1} · ${teams-2}) : 2 = ${answer} различни пара.`,count===answer);
    }
    {
      const limit=5+i,answer=Math.floor(limit/2)*Math.ceil(limit/2);let count=0;for(let n=1;n<=limit;n++)for(let d=1;d<=limit;d++)if(n<d&&(n+d)%2===1)count++;
      add('29-proper-fraction-parity',i,`Броителот и именителот на една дропка се избираат од броевите од 1 до ${limit}. Колку записи на правилни дропки (со броител помал од именителот) имаат непарен збир на броителот и именителот? Различните записи се бројат одделно, дури и ако имаат иста вредност.`,answer,[limit*(limit-1)/2,Math.floor(limit/2),2*answer],`Непарен збир бара еден парен и еден непарен број. Има ${Math.floor(limit/2)} парни и ${Math.ceil(limit/2)} непарни. Од секој пар помалиот оди горе, па има ${answer} записи.`,count===answer);
    }
    {
      const h=4+i,t=h-2,u=10-h,digitSum=h+t+u,answer=100*h+10*t+u;
      const found=range(100,999).filter(n=>{const a=Math.floor(n/100),b=Math.floor(n/10)%10,c=n%10;return a+b+c===digitSum&&a-b===2&&a+c===10;});
      add('30-three-digit-constraints',i,`Збирот на цифрите на еден трицифрен број е ${digitSum}. Цифрата на стотките е за 2 поголема од цифрата на десетките, а збирот на цифрите на стотките и единиците е 10. Кој е бројот?`,answer,[answer+9,answer-9,answer+90],`Десетките се ${digitSum} − 10 = ${t}. Стотките се ${h}, а единиците ${u}; бројот е ${answer}.`,one(found,answer));
    }
    {
      const columns=3+i,rows=2+i,bySize=range(1,Math.min(columns,rows)).map(s=>(columns-s+1)*(rows-s+1)),answer=sum(bySize);let count=0;
      for(let x1=0;x1<columns;x1++)for(let x2=x1+1;x2<=columns;x2++)for(let y1=0;y1<rows;y1++)for(let y2=y1+1;y2<=rows;y2++)if(x2-x1===y2-y1)count++;
      add('31-diagram-all-squares',i,`На цртежот има мрежа со ${columns} колони и ${rows} реда еднакви квадратчиња. Колку квадрати има вкупно? Се бројат сите големини чии страни целосно лежат на линиите на мрежата.`,answer,[columns*rows,columns*(columns+1)*rows*(rows+1)/4,answer+Math.min(columns,rows)],`Според големината има ${bySize.join(', ')} квадрати. Збирот е ${answer}.`,count===answer,gridVisual(columns,rows),`Правоаголна мрежа со ${columns} колони и ${rows} реда еднакви квадрати.`);
    }
    {
      const sectors=3+i,answer=sectors*(sectors+1)/2,points=[{x:320,y:40},...range(0,sectors).map(j=>({x:50+540*j/sectors,y:260}))];let count=0;
      for(let a=0;a<points.length;a++)for(let b=a+1;b<points.length;b++)for(let c=b+1;c<points.length;c++){const cross=(points[b].x-points[a].x)*(points[c].y-points[a].y)-(points[b].y-points[a].y)*(points[c].x-points[a].x);if(Math.abs(cross)>.00001)count++;}
      add('32-diagram-triangle-fan',i,`Темето A е поврзано со сите ${sectors+1} означени точки на основата, како на цртежот. Колку различни триаголници има? Се бројат и големите триаголници составени од повеќе мали.`,answer,[sectors,sectors+1,answer+sectors],`Секој триаголник го има темето A и две точки на основата: ${range(1,sectors).reverse().join(' + ')} = ${answer}.`,count===answer,fanVisual(sectors),`Триаголник со ${sectors+1} означени точки на основата; темето A е поврзано со секоја од нив.`);
    }
    {
      const columns=2+i,rows=2,h=(rows+1)*columns*(columns+1)/2,v=(columns+1)*rows*(rows+1)/2,answer=h+v,points=[];
      for(let x=0;x<=columns;x++)for(let y=0;y<=rows;y++)points.push({x,y});let count=0;for(let a=0;a<points.length;a++)for(let b=a+1;b<points.length;b++)if(points[a].x===points[b].x||points[a].y===points[b].y)count++;
      add('33-count-gridline-segments',i,`Правоаголна мрежа има ${columns} колони и 2 реда еднакви квадрати. Колку различни хоризонтални и вертикални отсечки има со краеви во пресеците на линиите? Се бројат и отсечките составени од повеќе страни на мали квадрати.`,answer,[columns*(rows+1)+rows*(columns+1),h,points.length*(points.length-1)/2],`На 3 хоризонтални линии има ${h} отсечки, а на ${columns+1} вертикални ${v}. Вкупно ${answer}.`,count===answer);
    }
    {
      const buses=3+i,students=24+2*i,people=buses*(students+2),answer=people/2;
      add('34-excursion-rooms',i,`На екскурзија заминале ${buses} автобуси. Во секој имало по ${students} ученици и по 2 наставници. Сите ученици и наставници се сместиле во двокреветни соби, без празен кревет. Колку соби биле потребни?`,answer,[buses*students/2,people,answer+buses],`Вкупно има ${buses} · ${students+2} = ${people} лица. Потребни се ${people} : 2 = ${answer} соби.`,one(range(1,150).filter(r=>2*r===people),answer));
    }
    {
      const pen=12+2*i,notebook=25+3*i,b1=3*pen+2*notebook,b2=3*pen+5*notebook,answer=2*pen+notebook,found=[];
      for(const p of range(1,60))for(const n of range(1,80))if(3*p+2*n===b1&&3*p+5*n===b2)found.push(2*p+n);
      add('35-two-shopping-bills',i,`Три пенкала и две тетратки чинат ${b1} денари. Три исти такви пенкала и пет исти такви тетратки чинат ${b2} денари. Колку денари чинат две пенкала и една тетратка?`,answer,[pen+notebook,3*pen+notebook,b2-b1],`Разликата за 3 тетратки е ${b2-b1}, па една чини ${notebook} денари. Пенкалото чини ${pen}; бараниот износ е ${answer} денари.`,one(found,answer));
    }
    {
      const original=30+3*i,added=8+i,taken=4+i,total=4*original+added-taken;
      add('36-three-box-transformations',i,`Во три кутии првично имало еднаков број топчиња. Во првата додале ${added} топчиња, од втората извадиле ${taken}, а во третата додале уште толку колку што имало во неа. Потоа во трите кутии заедно имало ${total} топчиња. Колку топчиња имало првично во секоја кутија?`,original,[Math.floor(total/3),original+added,2*original],`Со поништување на првото додавање и вадењето, се добиваат ${total-added+taken} топчиња, односно 4 почетни количества. Едно е ${original}.`,one(range(1,100).filter(x=>x>=taken&&(x+added)+(x-taken)+2*x===total),original));
    }
    {
      const lessons=14+2*i,answer=(lessons/2-1)*7+2;let attended=0,last=-1;for(let day=0;day<=120;day++)if(day%7===0||day%7===2){attended++;if(attended===lessons){last=day;break;}}
      add('37-weekly-course-calendar',i,`Еден курс има ${lessons} часови. Час се одржува секој вторник и секој четврток, без прекини. Првиот час е во вторник. Колку дена ќе поминат од првиот до последниот час?`,answer,[7*(lessons/2-1),7*lessons/2,2*lessons],`Има ${lessons/2} недели. До последниот вторник поминуваат ${7*(lessons/2-1)} дена, а до четврток уште 2: вкупно ${answer}.`,attended===lessons&&last===answer);
    }
    {
      const limit=36+12*i,answer=5*limit/12;let count=0;for(let n=1;n<=limit;n++)if((n%3===0)!==(n%4===0))count++;
      add('38-two-number-sets',i,`Во кругот A се запишани сите природни броеви од 1 до ${limit} што се деливи со 3. Во кругот B се запишани сите броеви од 1 до ${limit} што се деливи со 4. Колку броеви припаѓаат точно во еден од двата круга?`,answer,[limit/3,limit/3+limit/4-limit/12,limit/12],`За точно еден круг ги одземаме заедничките двапати: ${limit/3} + ${limit/4} − 2 · ${limit/12} = ${answer}.`,count===answer);
    }
    {
      const w=12+2*i,cut=6+i,p=6*w,answer=2*w*w-cut*cut;
      add('39-cut-corner-area',i,`Должината на едно правоаголно парче картон е двапати поголема од ширината. Од еден агол е отсечен квадрат со страна ${cut} cm, помала од ширината на картонот. Периметарот на преостанатата фигура е ${p} cm. Колкава е нејзината плоштина во cm²?`,answer,[2*w*w,cut*cut,p],`При отсекувањето се губат две страни од по ${cut} cm и се додаваат две исти страни. Периметарот останува ист: ширина ${p} : 6 = ${w} cm и должина ${2*w} cm. Плоштината е ${2*w*w} − ${cut*cut} = ${answer} cm².`,one(range(1,50).filter(x=>x>cut&&2*(2*x+x)===p).map(x=>2*x*x-cut*cut),answer));
    }
    {
      const m=7+i,p=4*m,answer=m*m-1,areas=[];for(let a=1;a<p;a++)for(let b=a+1;b<p;b++)if(2*(a+b)===p)areas.push(a*b);
      add('40-largest-nonsquare-rectangle',i,`Правоаголник има периметар ${p} cm. Должините на неговите две различни страни се цели броеви сантиметри. Колкава е најголемата можна плоштина во cm²?`,answer,[m*m,p,(m-2)*(m+2)],`Збирот на двете страни е ${p/2}. Најблиските различни цели броеви се ${m-1} и ${m+1}, со производ ${answer} cm².`,Math.max(...areas)===answer);
    }
  }
  assert.equal(questions.length,200);
  assert.equal(new Set(questions.map(q=>q.id)).size,200);
  assert.equal(new Set(questions.map(q=>q.prompt)).size,200);
  assert.equal(new Set(questions.map(q=>q.family)).size,40);
  assert.equal(questions.filter(q=>q.visual).length,10);
  return questions;
}
