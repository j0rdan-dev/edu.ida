import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

// Source: local matematika_5.pdf, printed pp. 93–112 (PDF pp. 94–113).
// The requested subtopics start on p. 95. The planar revision on pp. 93–94
// is intentionally not used: this pool focuses on 3D forms and position.
// Original code-drawn diagrams, rendered to embedded PNGs. No textbook art copied.
// Run: node scripts/generate-geometry-5-pages-93-112.mjs
const destination = 'public/data/matematika_5_geometrija_93_112_100_analytics_with_images.json';
const review = '.tmp/geometry-5.local';
const ink='#24334b', blue='#2563eb', teal='#0f766e', red='#be123c';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const txt=(x,y,s,size=23,color=ink)=>`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-size="${size}" fill="${color}">${esc(s)}</text>`;
const line=(x,y,a,b,color=ink,dash=false)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${color}" stroke-width="2.5" ${dash?'stroke-dasharray="7 5"':''}/>`;
const poly=(p,fill='#dbeafe',stroke=ink)=>`<polygon points="${p.map(v=>v.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`;
const rect=(x,y,w,h,fill='#dbeafe')=>poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],fill);
const circle=(x,y,r,fill='#dbeafe')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${ink}" stroke-width="2.5"/>`;
const ellipse=(x,y,rx,ry,fill='#dbeafe')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${ink}" stroke-width="2.5"/>`;
const regular=(n,x,y,r,angle=-Math.PI/2)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(angle+2*Math.PI*i/n),y+r*Math.sin(angle+2*Math.PI*i/n)]);
const svg=(s,i)=>`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520"><rect width="800" height="520" fill="white"/>${txt(740,25,`Задача ${i+1}`,16,'#64748b')}${s}</svg>`;
function box(a='a',b='b',c='c',cube=false){
 let p=[[220,200],[450,200],[450,390],[220,390]],d=[90,-85];
 let s=poly([p[0],[310,115],[540,115],p[1]],'#bfdbfe')+poly([p[1],[540,115],[540,305],p[2]],'#93c5fd')+poly(p);
 s+=line(220,200,310,115)+txt(335,418,a)+txt(515,365,b)+txt(185,295,c);
 return s;
}
function prism(n=3,pyramid=false){
 const angles=Array.from({length:n},(_,i)=>2*Math.PI*i/n+0.18);
 const p=angles.map(a=>[400+135*Math.cos(a)+40*Math.sin(a),365+62*Math.sin(a)]);
 const top=p.map(([x,y])=>[x,y-205]);let s='';
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  s+=line(...p[i],...p[j],ink,true);
  if(pyramid)s+=line(...p[i],400,95,ink,true);
  else s+=line(...p[i],...top[i],ink,true);
 }
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  const midpoint=angles[i]+Math.PI/n;
  if(Math.sin(midpoint)>0)s+=pyramid?poly([p[i],p[j],[400,95]],i%2?'#bfdbfe':'#e0f2fe'):poly([p[i],p[j],top[j],top[i]],i%2?'#bfdbfe':'#e0f2fe');
 }
 return pyramid?s: s+poly(top,'#bfdbfe');
}
function curved(kind){
 if(kind==='sphere')return circle(400,260,135)+ellipse(400,260,135,35,'none');
 if(kind==='cone')return poly([[280,380],[520,380],[400,105]])+ellipse(400,380,120,35);
 return rect(280,155,240,220)+ellipse(400,375,120,35)+ellipse(400,155,120,35,'#bfdbfe');
}
function cards(entries){
 return entries.map(([label,value],i)=>rect(85,90+i*82,630,68,i%2?'#f0fdfa':'#eff6ff')+txt(270,124+i*82,label)+txt(560,124+i*82,value)).join('');
}
function pieces(n,kind='prism',extra=0,showBases=true){
 let s=''; const count=kind==='prism'?n:n;
 for(let i=0;i<count;i++){
  const x=80+i*95;
  s+=kind==='prism'?rect(x,180,95,130):poly([[x,300],[x+90,300],[x+45,190]],'#dbeafe');
 }
 if(showBases)s+=poly(regular(n,220,105,55),'#ccfbf1');
 if(showBases&&kind==='prism')s+=poly(regular(n,550,405,55),'#ccfbf1');
 if(extra)s+=rect(630,365,65,65,'#ffe4e6')+txt(663,400,'X');
 return s+txt(400,475,'Делови за составување на телото',21);
}
function cubeNet(extra=false){
 const cells=[[0,1],[1,1],[2,1],[3,1],[1,0],[1,2]];
 if(extra)cells.push([1,3]);
 return cells.map(([x,y],i)=>rect(220+x*82,65+y*82,82,82,extra&&i===6?'#ffe4e6':'#dbeafe')+txt(261+x*82,106+y*82,i+1)).join('');
}
const ptstr=p=>`(${p[0]}, ${p[1]})`;
function grid(points=[],edges=[],axis=null){
 const X=x=>400+x*38,Y=y=>435-y*38; let s='';
 for(let x=-9;x<=9;x++)s+=line(X(x),Y(0),X(x),Y(9),'#e2e8f0')+txt(X(x),458,x,16);
 for(let y=0;y<=9;y++)s+=line(X(-9),Y(y),X(9),Y(y),'#e2e8f0')+(y?txt(385,Y(y),y,16):'');
 s+=line(48,Y(0),754,Y(0))+line(X(0),Y(0),X(0),75)+txt(775,437,'x',20)+txt(400,60,'y',20);
 if(axis!==null)s+=line(X(axis),Y(0),X(axis),Y(9),red,true)+txt(X(axis)+36,65,'оска',17,red);
 for(const e of edges){const p=e.points;s+=poly(p.map(([x,y])=>[X(x),Y(y)]),e.fill||'#dbeafe',e.color||blue);}
 for(const [name,x,y,color=ink] of points)s+=circle(X(x),Y(y),5,color)+txt(X(x)+13,Y(y)-15,name,20,color);
 return s;
}
function polygonGrid(p,labels=['A','B','C','D'],axis=null){return grid(p.map(([x,y],i)=>[labels[i],x,y]),[{points:p}],axis);}
function compass(start,end,angle){
 const dirs=['С','СИ','И','ЈИ','Ј','ЈЗ','З','СЗ']; let s=circle(400,260,145,'#f8fafc');
 dirs.forEach((v,i)=>{let a=i*Math.PI/4-Math.PI/2;s+=txt(400+185*Math.cos(a),260+185*Math.sin(a),v,25);});
 const a=start*Math.PI/4-Math.PI/2;s+=line(400,260,400+125*Math.cos(a),260+125*Math.sin(a),blue);
 s+=circle(400,260,7,blue)+txt(400,475,`Свртување: ${angle}° по стрелките на часовникот`,23);
 return s;
}
const questions=[];
function add(pages,question,correct,wrong,drawing){
 assert.equal(wrong.length,3);assert.equal(new Set([correct,...wrong]).size,4,question);
 questions.push({pages,question,correct,wrong,drawing});
}

// 1–35: solve using faces, edges, vertices and nets (pp. 95–102).
add([96],'За модел на коцка се потребни стапчиња за сите рабови. Секое стапче е долго 5 cm. Колкава е нивната вкупна должина?','60 cm',['30 cm','40 cm','50 cm'],box('5 cm','5 cm','5 cm'));
add([96],'Моделот на квадар има рабови од 8 cm, 5 cm и 3 cm што излегуваат од исто теме. Колку жица е потребна за сите негови рабови?','64 cm',['16 cm','32 cm','48 cm'],box('8 cm','5 cm','3 cm'));
add([96],'За сите рабови на коцка се употребени 84 cm жица. Колкава е должината на еден раб?','7 cm',['6 cm','8 cm','12 cm'],box('?','?','?')+txt(400,470,'Вкупно: 84 cm'));
add([96],'Збирот на должините на сите рабови на квадар е 80 cm. Два раба од исто теме се 9 cm и 7 cm. Колку е долг третиот раб означен со ?','4 cm',['3 cm','5 cm','6 cm'],box('9 cm','7 cm','?'));
add([96],'Сите рабови на коцка се долги 4 cm. Ако секој раб се замени со стапче подолго за 2 cm, за колку ќе се зголеми вкупната должина на стапчињата?','24 cm',['2 cm','12 cm','48 cm'],box('4 cm','4 cm','4 cm'));
add([96],'Коцка со раб 6 cm и квадар со рабови 8 cm, 5 cm и 5 cm се изработуваат од жица. Кое тврдење е точно?','Потребна им е еднаква должина жица.',['За коцката требаат 6 cm повеќе.','За квадарот требаат 12 cm повеќе.','За коцката требаат 24 cm повеќе.'],cards([['Коцка','раб: 6 cm'],['Квадар','8 cm, 5 cm, 5 cm']]));
add([96,97],'Еден ученик ги брои само трите видливи ѕида на коцката. Колку ѕида пропуштил?','3',['2','4','6'],box('','',''));
add([97,98],'За затворен модел се подготвени два еднакви триаголника и три правоаголници. Кое тело може да се состави?','Триаголна призма.',['Триаголна пирамида.','Четириаголна пирамида.','Квадар.'],pieces(3));
add([97,101],'Телото има 6 темиња и три правоаголни странични ѕидови. Каква форма имаат двете негови основи?','Триаголници.',['Квадрати.','Петаголници.','Кругови.'],prism(3));
add([97,101],'За модел на триаголна призма се потребни топчиња за темињата и стапчиња за рабовите. Кој комплет е доволен без остаток?','6 топчиња и 9 стапчиња.',['5 топчиња и 8 стапчиња.','6 топчиња и 12 стапчиња.','4 топчиња и 6 стапчиња.'],prism(3));
add([97,101],'Пирамида има четири триаголни странични ѕидови. Кој дел недостига за да се затвори?','Една четириаголна основа.',['Уште два триаголника.','Две четириаголни основи.','Еден круг.'],pieces(4,'pyramid',0,false));
add([97,101],'Пирамидата има вкупно 5 темиња. Колку рабови има нејзината основа?','4',['3','5','6'],prism(4,true));
add([97,101],'Модел на триаголна пирамида се составува со стапчиња и топчиња. Кој комплет одговара на сите рабови и темиња?','6 стапчиња и 4 топчиња.',['9 стапчиња и 6 топчиња.','8 стапчиња и 5 топчиња.','4 стапчиња и 6 топчиња.'],prism(3,true));
add([97,101],'Кај триаголна призма се обоени само двете основи. Колку ѕида останале необоени?','3',['2','4','5'],pieces(3));
add([97,101],'Петаголна призма има две петаголни основи. Колку правоаголни странични ѕидови се потребни за нејзина мрежа?','5',['4','6','7'],prism(5));
add([101],'За мрежа на шестаголна призма се исечени шест правоаголници. Што треба уште да се додаде?','Два еднакви шестаголника.',['Еден шестаголник.','Два триаголника.','Шест триаголника.'],pieces(6,'prism',0,false));
add([101],'Петаголна пирамида се расклопува во рамни делови. Кој список ги опфаќа сите нејзини ѕидови?','1 петаголник и 5 триаголници.',['2 петаголника и 5 правоаголници.','1 петаголник и 4 триаголници.','5 петаголници и 1 триаголник.'],pieces(5,'pyramid'));
add([101],'Во комплетот има 7 правоаголници и 2 еднакви седумаголника. Кое затворено тело се добива ако сите делови се употребат како ѕидови?','Седумаголна призма.',['Седумаголна пирамида.','Петаголна призма.','Шестаголна пирамида.'],cards([['Странични ѕидови','7 правоаголници'],['Основи','2 седумаголника']]));
add([101],'На модел на шестаголна пирамида се означуваат сите темиња на основата и врвот. Колку означени темиња ќе има вкупно?','7',['6','8','12'],prism(6,true));
add([101],'Шестаголна призма и шестаголна пирамида имаат иста форма на основа. Кое тврдење за нивните ѕидови е точно?','Призмата има 8, а пирамидата 7 ѕидови.',['И двете имаат 6 ѕидови.','Призмата има 7, а пирамидата 8 ѕидови.','И двете имаат 8 ѕидови.'],cards([['Призма','шестаголна'],['Пирамида','шестаголна']]));
add([96,100],'За мрежа на затворен цилиндар се исечени правоаголник и еден круг. Што недостига?','Уште еден круг со иста големина.',['Уште еден правоаголник.','Еден триаголник.','Еден квадрат.'],rect(260,180,280,160)+circle(400,110,60));
add([96,100],'Цилиндарот е затворен со два рамни ѕида. Кое тврдење за преостанатата површина е точно?','Таа е закривена и во мрежата е прикажана со правоаголник.',['Таа е рамна и има форма на триаголник.','Таа е составена од четири квадрати.','Таа има форма на трет круг.'],curved('cylinder'));
add([96,97],'Во кутија има топка, конус и цилиндар. Кое тело има една рамна кружна основа и едно теме?','Конусот.',['Топката.','Цилиндарот.','И топката и цилиндарот.'],curved('cone'));
add([96,97],'Треба да се избере тело без темиња и без рамни ѕидови. Кое тело ги исполнува двата услови?','Топка.',['Конус.','Цилиндар.','Коцка.'],curved('sphere'));
add([99,100],'Прикажаната мрежа се превиткува во коцка. Ако еден квадрат се обои однадвор, колку надворешни ѕидови ќе останат необоени?','5',['4','6','3'],cubeNet());
add([99,100],'Во прикажаната мрежа има еден квадрат повеќе за затворена коцка. Кој квадрат може да се отстрани за да остане валидната крстовидна мрежа?','Квадратот 7.',['Квадратот 2.','Квадратот 3.','Квадратот 6.'],cubeNet(true));
add([99,102],'Сите квадрати во мрежата на коцка имаат страна 3 cm. Колкав ќе биде збирот на сите рабови на склопената коцка?','36 cm',['18 cm','24 cm','72 cm'],cubeNet()+txt(400,430,'Страна на квадрат: 3 cm'));
add([99,100],'Мрежата на коцката има четири квадрати во ред, означени 1–4. Кој од нив ќе биде спроти квадратот 1 по склопувањето?','Квадратот 3.',['Квадратот 2.','Квадратот 4.','Квадратот 5.'],cubeNet());
add([100],'Ученик подготвил 3 круга и 1 правоаголник за затворен цилиндар. Кој дел е вишок?','Еден круг.',['Два круга.','Правоаголникот.','Нема вишок.'],rect(260,175,280,170)+circle(400,100,55)+circle(400,420,55)+circle(180,260,55));
add([100,101],'За триаголна призма се подготвени 2 триаголника и 4 правоаголници. Колку правоаголници треба да се отстранат?','1',['2','3','0'],cards([['Триаголници','2'],['Правоаголници','4']]));
add([100,101],'За четириаголна пирамида се подготвени 1 квадрат и 3 триаголници. Кој дел треба да се додаде?','Еден соодветен триаголник.',['Еден квадрат.','Два правоаголника.','Еден круг.'],cards([['Основа','1 квадрат'],['Странични ѕидови','3 триаголници']]));
add([101],'Два еднакви петаголника и пет правоаголници формираат затворена призма. Колку вкупно ѕидови има таа?','7',['5','6','10'],pieces(5));
add([101],'Мрежа има една шестаголна основа и по еден триаголник за секоја нејзина страна. Кое тело ќе се добие?','Шестаголна пирамида.',['Шестаголна призма.','Триаголна призма.','Петаголна пирамида.'],pieces(6,'pyramid'));
add([102],'Тео пресекува триаголна призма со еден рамен пресек. Која фигура не може да биде новодобиен рамен ѕид?','Круг.',['Триаголник.','Правоаголник.','Квадрат.'],prism(3)+line(250,255,550,255,red,true));
add([97,101],'Коцка и триаголна призма се изработуваат како модели. За колку повеќе стапчиња за рабови се потребни за коцката?','За 3 стапчиња.',['За 2 стапчиња.','За 4 стапчиња.','За 6 стапчиња.'],cards([['Модел 1','коцка'],['Модел 2','триаголна призма']]));
assert.equal(questions.length,35);

// 36–60: coordinates and polygon vertices (pp. 103–106).
const coordinateCases=[
 [[-6,6],[2,3],[0,2]], [[-4,5],[3,5],[-2,4]], [[2,7],[7,2],[-3,6]],
 [[-7,3],[4,6],[-2,8]], [[5,8],[-5,8],[0,4]]
];
coordinateCases.forEach((ps,i)=>{
 const [a,b,c]=ps;const names=['A','B','C'];const drawing=grid(ps.map(([x,y],j)=>[names[j],x,y]));
 add([103,105],`На мрежата ${i+1} се означени A, B и C. Кој запис ја дава точната положба на точката ${i%2?'B':'A'}?`,ptstr(i%2?b:a),[ptstr([(i%2?b:a)[0]+1,(i%2?b:a)[1]+1]),ptstr([-(i%2?b:a)[0],(i%2?b:a)[1]]),ptstr([(i%2?b:a)[0],(i%2?b:a)[1]-1])],drawing);
});
const pairs=[[[2,5],[5,2]],[[3,7],[7,3]],[[1,6],[6,1]],[[4,8],[8,4]],[[2,8],[8,2]]];
pairs.forEach(([a,b],i)=>{
 add([103],`Марија ги заменила местата на двете координати на точката A${ptstr(a)} и ја означила B. Кој заклучок е точен?`, `B е ${ptstr(b)} и е ${b[0]-a[0]} квадратчиња десно и ${a[1]-b[1]} надолу од A.`,[
 `B е ${ptstr(b)} и е ${b[0]-a[0]} квадратчиња лево и ${a[1]-b[1]} нагоре од A.`,
 `B останува во ${ptstr(a)}.`, `B е ${ptstr([-a[0],a[1]])}.`],grid([['A',...a],['B',...b]]));
});
const groups=[
 [['A',-5,3],['B',2,6],['C',0,4],['D',4,2]],
 [['A',3,7],['B',-6,4],['C',5,2],['D',0,6]],
 [['A',0,5],['B',4,3],['C',-3,8],['D',2,6]],
 [['A',5,5],['B',0,7],['C',3,2],['D',-7,4]],
 [['A',-2,7],['B',0,3],['C',6,5],['D',3,8]]
];
groups.forEach((ps,i)=>{
 const a=ps.find(p=>p[1]<0),b=ps.find(p=>p[1]===0);
 add([104,105],`Од означените точки на мрежата ${i+1}, која е во вториот квадрант${i%2?' и има позитивна втора координата':''}?`,a[0],ps.filter(p=>p!==a).map(p=>p[0]),grid(ps));
 // Axes are deliberately distinguished from quadrants.
 add([104,105],`Која точка на сликата лежи на y-оската и затоа не припаѓа ниту во првиот ниту во вториот квадрант? (Мрежа ${i+1}.)`,b[0],ps.filter(p=>p!==b).map(p=>p[0]),grid(ps));
});
const rectangles=[[-6,1,-2,5],[1,2,6,6],[-7,3,-3,7],[-3,2,3,5],[2,1,7,4]];
rectangles.forEach(([l,b,r,t],i)=>{
 const p=[[l,b],[r,b],[r,t]];
 add([106],`A${ptstr(p[0])}, B${ptstr(p[1])} и C${ptstr(p[2])} се три последователни темиња на правоаголник. Кои се координатите на четвртото теме D?`,ptstr([l,t]),[ptstr([r,t+1]),ptstr([l,b+1]),ptstr([r+1,b])],grid(p.map(([x,y],j)=>[['A','B','C'][j],x,y]))+txt(400,493,'Редослед на темињата: A – B – C – D',21));
});
assert.equal(questions.length,60);

// 61–75: reflection. Original and image stay equally far from the axis.
const reflectCases=[[-4,3,0],[-6,5,0],[3,7,0],[-2,6,1],[5,4,1]];
reflectCases.forEach(([x,y,c])=>{
 const target=[2*c-x,y];
 add([107,108],`Точката A${ptstr([x,y])} се пресликува преку црвената вертикална оска што минува низ x = ${c}. Каде ќе биде нејзината слика A₁?`,ptstr(target),[ptstr([x,y+1]),ptstr([2*c-x,y-1]),ptstr([x+1,y])],grid([['A',x,y]],[],c));
});
const reflectionTriangles=[
 [[-5,2],[-2,2],[-4,6]], [[1,1],[5,1],[2,4]], [[-6,3],[-3,3],[-3,7]],
 [[2,2],[6,2],[4,5]], [[-4,1],[-1,1],[-2,5]]
];
reflectionTriangles.forEach((p,i)=>{
 const a=p[1], ans=[-a[0],a[1]];
 add([107,108],`Триаголникот ABC се пресликува преку y-оската. Која точка е слика на темето B${ptstr(a)}?`,ptstr(ans),[ptstr([a[0],a[1]+1]),ptstr([ans[0],ans[1]+1]),ptstr([a[0],a[1]])],polygonGrid(p,['A','B','C'],0));
});
const reflectionChecks=[[-3,4,3,4],[-5,2,5,2],[-2,7,2,7],[-6,6,6,6],[-4,5,4,5]];
reflectionChecks.forEach(([x,y,u,v],i)=>{
 const bad=[u,v-1];
 add([107,108],`A${ptstr([x,y])} треба да се преслика преку y-оската. Ученикот ја означил P${ptstr(bad)}. Како треба да ја поправи P?`,`Да ја помести едно квадратче нагоре.`,['Да ја помести едно квадратче надолу.','Да ја помести едно квадратче налево.','Да ја помести едно квадратче надесно.'],grid([['A',x,y],['P',...bad]],[],0));
});
assert.equal(questions.length,75);

// 76–85: rotation order and clockwise compass turns (pp. 109–110).
for(const [n,name] of [[3,'рамностран триаголник'],[4,'квадрат'],[5,'правилен петаголник'],[6,'правилен шестаголник']]){
 add([109,110],`Необоен ${name} се врти околу својот центар. Колку пати ќе се совпадне со почетната положба во едно цело вртење од 360°, вклучувајќи го последното совпаѓање?`,String(n),[String(n-1),String(n+1),String(2*n)],poly(regular(n,400,260,160))+circle(400,260,4,red));
}
add([109,110],'Правоаголникот на сликата има различни должини на соседните страни. Кое е најмалото завртување околу неговиот центар по кое ќе се совпадне со почетната положба?','180°',['90°','270°','360°'],rect(220,165,360,190)+circle(400,260,5,red));
const directionNames=['север','североисток','исток','југоисток','југ','југозапад','запад','северозапад'];
for(const [start,angle] of [[0,90],[2,180],[7,90],[4,270],[6,180]]){
 const finish=(start+angle/45)%8;
 add([110],`Извидник е свртен кон ${directionNames[start]}. Се врти ${angle}° во насока на стрелките на часовникот. Кон која страна ќе гледа?`,directionNames[finish],[directionNames[(finish+2)%8],directionNames[(finish+4)%8],directionNames[(finish+6)%8]],compass(start,finish,angle));
}
assert.equal(questions.length,85);

// 86–95: translations of complete polygons, with positive y throughout.
const translations=[
 {p:[[-6,2],[-3,2],[-4,5]],d:[6,0]},
 {p:[[2,3],[6,3],[6,6],[2,6]],d:[-7,0]},
 {p:[[-5,1],[-2,1],[-3,4]],d:[3,4]},
 {p:[[3,4],[6,4],[4,7]],d:[-2,-3]},
 {p:[[-7,2],[-4,2],[-4,5],[-7,5]],d:[5,2]},
 {p:[[1,3],[4,3],[5,6],[2,6]],d:[-6,1]},
 {p:[[-4,5],[-1,5],[-2,7]],d:[4,-3]},
 {p:[[2,2],[5,2],[5,5],[2,5]],d:[-5,2]},
 {p:[[-6,4],[-3,4],[-5,7]],d:[7,-2]},
 {p:[[1,1],[4,1],[4,4],[1,4]],d:[-3,4]}
];
const moveText=([dx,dy])=>[dx?`${Math.abs(dx)} квадратчиња ${dx>0?'надесно':'налево'}`:'',dy?`${Math.abs(dy)} квадратчиња ${dy>0?'нагоре':'надолу'}`:''].filter(Boolean).join(' и ');
translations.forEach(({p,d},i)=>{
 const j=i%p.length, name=['A','B','C','D'][j],a=p[j],target=[a[0]+d[0],a[1]+d[1]];
 add([111,112],`Целиот многуаголник се поместува за ${moveText(d)}. Кои ќе бидат координатите на сликата на темето ${name}${ptstr(a)}?`,ptstr(target),[ptstr(a),ptstr([target[0]+1,target[1]]),ptstr([target[0],target[1]+1])],polygonGrid(p)+txt(400,493,moveText(d),22));
});

// 96–100: infer a displacement, undo it, and follow a route.
const routeCases=[
 {a:[-5,2],b:[-1,5],c:[3,5]},
 {a:[1,1],b:[1,6],c:[-4,6]},
 {a:[-6,7],b:[-2,7],c:[-2,3]},
 {a:[5,2],b:[2,2],c:[2,8]},
 {a:[-4,3],b:[-4,7],c:[4,7]}
];
routeCases.forEach(({a,b,c},i)=>{
 const d=[b[0]-a[0],b[1]-a[1]],e=[c[0]-b[0],c[1]-b[1]];
 const drawing=grid([['Д',...a],['П',...b],['У',...c]])+txt(400,493,'Д = дом, П = парк, У = училиште',21);
 if(i===0){
  add([112],`Марио оди од домот Д${ptstr(a)} до паркот П${ptstr(b)}, прво хоризонтално, па вертикално. Кој план го носи до паркот?`,moveText(d),[moveText([-d[0],d[1]]),moveText([d[0],-d[1]]),moveText([d[0]-1,d[1]])],drawing);
 }else if(i===1){
  add([112],`Марио оди Д → П → У по отсечките што ги поврзуваат овие точки. Колку квадратчиња вкупно ќе помине?`,String(Math.abs(d[0])+Math.abs(d[1])+Math.abs(e[0])+Math.abs(e[1])),['5','8','12'],drawing);
 }else if(i===2){
  add([111,112],`Точка од една фигура е поместена од Д${ptstr(a)} во П${ptstr(b)}. Со истата транслација, каде ќе се помести точката У${ptstr(c)}?`,ptstr([c[0]+d[0],c[1]+d[1]]),[ptstr([c[0]-d[0],c[1]-d[1]]),ptstr([c[0],c[1]+4]),ptstr([c[0],c[1]-2])],drawing);
 }else if(i===3){
  add([112],`Марио пристигнал во паркот П${ptstr(b)} откако се движел 3 квадратчиња налево. Од која точка на мрежата тргнал?`,ptstr(a),[ptstr([-1,2]),ptstr([2,5]),ptstr([2,8])],drawing);
 }else{
  add([112],`Марио е во училиштето У${ptstr(c)}. Кој план го враќа дома по обратниот пат У → П → Д?`,`${moveText([-e[0],-e[1]])}, потоа ${moveText([-d[0],-d[1]])}.`,[`${moveText(e)}, потоа ${moveText(d)}.`,`${moveText([-e[0],-e[1]])}, потоа ${moveText(d)}.`,`${moveText(e)}, потоа ${moveText([-d[0],-d[1]])}.`],drawing);
 }
});
assert.equal(questions.length,100);
assert.equal(new Set(questions.map(q=>q.question)).size,100);
assert(questions.every(q=>q.pages.every(p=>p>=93&&p<=112)));
// Reproducible Fisher–Yates shuffles, with exactly 25 correct answers per key.
let seed=593112;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const keys=['OptionA','OptionB','OptionC','OptionD'];
const positions=shuffle(keys.flatMap(k=>Array(25).fill(k)));
let browser;
try{browser=await chromium.launch({headless:true});}catch{browser=await chromium.launch({headless:true,channel:'chrome'});}
try{
 await mkdir(review,{recursive:true});
 const page=await browser.newPage({viewport:{width:800,height:520},deviceScaleFactor:1});
 const records=[];
 for(const [i,q] of questions.entries()){
  await page.setContent(`<html><body style="margin:0">${svg(q.drawing,i)}</body></html>`);
  await page.evaluate(()=>document.fonts.ready);
  const png=await page.screenshot({type:'png'});
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),800);assert.equal(png.readUInt32BE(20),520);
  const wrong=shuffle(q.wrong),record={Question:q.question};
  for(const key of keys)record[key]=positions[i]===key?q.correct:wrong.shift();
  record.CorrectAnswer=positions[i];record.image=`data:image/png;base64,${png.toString('base64')}`;
  assert.equal(record[record.CorrectAnswer],q.correct);records.push(record);
 }
 assert.equal(new Set(records.map(q=>q.image)).size,100);
 const distribution=Object.fromEntries(keys.map(k=>[k,records.filter(q=>q.CorrectAnswer===k).length]));
 assert.deepEqual(Object.values(distribution),[25,25,25,25]);
 await writeFile(destination,JSON.stringify({Questions:records},null,2)+'\n','utf8');
 await writeFile('docs/matematika-5-geometrija-93-112-source-map.json',JSON.stringify({
  source:'matematika_5.pdf',
  pageNumbering:'Printed pages; PDF page number is printed page + 1.',
  requestedPages:[93,112],
  usedPages:[95,112],
  scope:'3Д-форми, координати и местоположба. Pages 93–94 revise earlier planar geometry and are excluded from this focused pool.',
  pool:destination,
  groups:[{questions:[1,35],topic:'3Д-форми и мрежи'},{questions:[36,60],topic:'Координати и темиња на многуаголници'},{questions:[61,75],topic:'Осна симетрија'},{questions:[76,85],topic:'Ротација и насоки'},{questions:[86,100],topic:'Транслација и план на движење'}],
  questions:questions.map((q,i)=>({question:i+1,pages:q.pages,answer:q.correct}))
 },null,2)+'\n');
 const sheet=await browser.newPage({viewport:{width:1600,height:1000}});
 for(let i=0;i<100;i+=10){
  await sheet.setContent(`<html><meta charset="utf-8"><style>body{display:grid;grid-template-columns:1fr 1fr;gap:12px;font-family:Arial;background:#e2e8f0}article{padding:12px;background:white}h3{font-size:19px;min-height:75px}img{width:100%}p{color:#166534;font-size:20px}</style>${records.slice(i,i+10).map((q,j)=>`<article><h3>${i+j+1}. ${esc(q.Question)}</h3><img src="${q.image}"><p>${esc(q[q.CorrectAnswer])}</p></article>`).join('')}</html>`);
  await sheet.screenshot({path:`${review}/review-${i+1}-${i+10}.png`,fullPage:true});
 }
 console.log(JSON.stringify({file:destination,questions:records.length,uniqueImages:100,distribution},null,2));
}finally{await browser.close();}
