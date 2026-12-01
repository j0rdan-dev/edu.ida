import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';

// Source: matematika_5.pdf, printed pp. 70–94 (PDF pp. 71–95).
// Original questions and mathematically constructed diagrams, not textbook crops.
// Run from the repository root: node scripts/generate-geometry-5-pages-70-94.mjs
const output = 'public/data/matematika_5_geometrija_70_94_100_analytics_with_images.json';
const review = '.tmp/geometry-5-70-94.local';
const ink = '#24334b', blue = '#2563eb', teal = '#0f766e', red = '#be123c';
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const txt = (x, y, s, size = 25, color = ink) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-size="${size}" font-weight="500" fill="${color}">${esc(s)}</text>`;
const line = (a, b, color = ink, dashed = false, width = 3) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${dashed ? 'stroke-dasharray="8 6"' : ''}/>`;
const poly = (p, fill = '#dbeafe', color = ink) => `<polygon points="${p.map(v => v.join(',')).join(' ')}" fill="${fill}" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`;
const path = (d, color = blue, fill = 'none') => `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="3"/>`;
const circle = (p, r = 5, fill = ink) => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="${fill}"/>`;
const rect = (x, y, w, h, fill = '#eff6ff') => poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]], fill);
const label = (p, s, dx = 0, dy = -24, color = ink) => circle(p, 5, color) + txt(p[0]+dx, p[1]+dy, s, 25, color);
const num = n => Number.isInteger(n) ? String(n) : String(Math.round(n * 10) / 10).replace('.', ',');
const deg = n => `${num(n)}°`;
const cm = n => `${num(n)} cm`;
const polar = (p, r, d) => [p[0] + r*Math.cos(d*Math.PI/180), p[1] - r*Math.sin(d*Math.PI/180)];
const regular = (n, x = 400, y = 260, r = 170, rotation = -Math.PI/2) => Array.from({length:n}, (_,i) => [x+r*Math.cos(rotation+2*Math.PI*i/n), y+r*Math.sin(rotation+2*Math.PI*i/n)]);
const svg = (content, i) => `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520"><rect width="800" height="520" fill="white"/>${txt(735,24,`Задача ${i+1}`,16,'#64748b')}${content}</svg>`;
function arrow(a,b,color=ink,both=false) {
 const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),u=[dx/l,dy/l];
 const head=(p,v)=>poly([p,[p[0]-13*v[0]-5*v[1],p[1]-13*v[1]+5*v[0]],[p[0]-13*v[0]+5*v[1],p[1]-13*v[1]-5*v[0]]],color,color);
 return line(a,b,color)+head(b,u)+(both?head(a,[-u[0],-u[1]]):'');
}
function rightMark(p, u=[1,0], v=[0,-1], s=22) {
 return path(`M ${p[0]+u[0]*s} ${p[1]+u[1]*s} L ${p[0]+(u[0]+v[0])*s} ${p[1]+(u[1]+v[1])*s} L ${p[0]+v[0]*s} ${p[1]+v[1]*s}`,teal);
}
function arc(p,r,start,end,color=blue) {
 const a=polar(p,r,start),b=polar(p,r,end);
 return path(`M ${a[0]} ${a[1]} A ${r} ${r} 0 ${end-start>180?1:0} 0 ${b[0]} ${b[1]}`,color);
}
function angleDrawing(parts, total=180, options={}) {
 const p=[400,390],r=265; let s='',a=0;
 const rays=[0];for(const part of parts){a+=part.value;rays.push(a);}
 for(const [i,d] of rays.entries())s+=arrow(p,polar(p,r,d),i===1?teal:ink);
 a=0;
 for(const [i,part] of parts.entries()) {
  s+=arc(p,75+i%2*22,a,a+part.value,i%2?teal:blue);
  const t=polar(p,143,(2*a+part.value)/2);
  s+=txt(...t,part.label ?? deg(part.value),25,i%2?teal:blue);a+=part.value;
 }
 if(total===90)s+=rightMark(p,[1,0],[0,-1],27);
 if(options.names)rays.forEach((d,i)=>{const a=polar(p,r+30,d);s+=txt(...a,options.names[i]);});
 return s+label(p,options.vertex||'O',0,32);
}
function protractor(angle,left=false) {
 const p=[400,400],r=280;let s=arc(p,r,0,180,ink)+line([105,400],[695,400]);
 for(let d=0;d<=180;d++){
  const length=d%10===0?23:d%5===0?15:8;
  s+=line(polar(p,r-length,d),polar(p,r,d),'#64748b',false,d%10===0?2:1);
  if(d%10===0){s+=txt(...polar(p,r-46,d),d,16,blue);s+=txt(...polar(p,r-81,d),180-d,16,teal);}
 }
 s+=arrow(p,polar(p,305,left?180:0),ink)+arrow(p,polar(p,305,left?180-angle:angle),red);
 return s+circle(p,6,red)+txt(400,463,'Читај од нулата на основниот крак.',22);
}
function namedPolygon(p,names='ABCDEFGHIJKL',diagonals=[],edges=true) {
 let s=edges?poly(p):'';
 for(const [i,j] of diagonals)s+=line(p[i],p[j],red,true);
 const center=[p.reduce((a,b)=>a+b[0],0)/p.length,p.reduce((a,b)=>a+b[1],0)/p.length];
 p.forEach((v,i)=>{const dx=v[0]-center[0],dy=v[1]-center[1],length=Math.hypot(dx,dy);s+=label(v,names[i],dx/length*25,dy/length*25);});
 return s;
}
function edgeText(a,b,text,center,size=24) {
 const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
 let normal=[-dy/length,dx/length];
 if(normal[0]*(mid[0]-center[0])+normal[1]*(mid[1]-center[1])<0)normal=normal.map(v=>-v);
 const offset=Math.max(38,18+String(text).length*5.5);
 return txt(mid[0]+normal[0]*offset,mid[1]+normal[1]*offset,text,size);
}
function sideTriangle(lengths,labels=lengths.map(cm),marks=false) {
 // AB=c, BC=a, CA=b. Every side is drawn to the same scale.
 const [c,a,b]=lengths;
 assert(a+b>c&&a+c>b&&b+c>a,'Triangle must exist');
 const x=(b*b+c*c-a*a)/(2*c),h=Math.sqrt(b*b-x*x),scale=Math.min(450/c,275/h);
 const left=400-c*scale/2,p=[[left,385],[left+c*scale,385],[left+x*scale,385-h*scale]];
 const center=[p.reduce((s,v)=>s+v[0],0)/3,p.reduce((s,v)=>s+v[1],0)/3];
 let s=namedPolygon(p,'ABC');
 for(let i=0;i<3;i++)s+=edgeText(p[i],p[(i+1)%3],labels[i],center);
 if(marks){s+=rightMark(p[0],[1,0],[0,-1]);}
 return {drawing:s,points:p};
}
function triangleAngles(angles,options={}) {
 assert.equal(angles.reduce((a,b)=>a+b,0),180);
 const [a,b]=angles,base=380,A=[210,390],B=[590,390];
 const t=base*Math.sin(b*Math.PI/180)/Math.sin((a+b)*Math.PI/180),C=polar(A,t,a),p=[A,B,C];
 const minY=Math.min(...p.map(v=>v[1]));
 if(minY<85){const scale=290/(390-minY);p.forEach(v=>{v[0]=400+(v[0]-400)*scale;v[1]=390+(v[1]-390)*scale;});}
 let s=namedPolygon(p,'ABC');
 const center=[p.reduce((z,v)=>z+v[0],0)/3,p.reduce((z,v)=>z+v[1],0)/3];
 for(let i=0;i<3;i++) {
  const dx=center[0]-p[i][0],dy=center[1]-p[i][1],l=Math.hypot(dx,dy);
  s+=txt(p[i][0]+dx/l*66,p[i][1]+dy/l*66,deg(angles[i]),22,blue);
 }
 return {drawing:s,points:p};
}
function table(rows) {
 return rows.map((row,i)=>rect(80,85+i*88,640,70,i%2?'#f0fdfa':'#eff6ff')+row.map((v,j)=>txt(j?530:230,120+i*88,v,24)).join('')).join('');
}
function plane(intersection=false) {
 const s=poly([[150,205],[580,205],[680,390],[250,390]],'#eff6ff');
 if(intersection)return s+arrow([420,85],[420,460],red,true)+label([420,295],'C',24,0)+label([420,130],'P',25,0)+label([420,430],'T',25,0)+txt(560,260,'рамнина',23);
 return s+line([265,295],[540,315],blue)+label([290,297],'A',-8,28)+label([515,313],'B',8,28)+label([420,110],'C')+line([420,110],[420,255],'#94a3b8',true)+txt(565,245,'рамнина',23);
}
function collinear(names='ABCD') {
 let s=arrow([95,260],[705,260],ink,true);
 for(let i=0;i<names.length;i++)s+=label([170+i*460/(names.length-1),260],names[i],0,-28);
 return s;
}
function linesDiagram(type='parallel') {
 if(type==='parallel')return arrow([110,180],[690,180],blue,true)+arrow([110,350],[690,350],teal,true)+txt(710,180,'p')+txt(710,350,'q');
 if(type==='cross')return arrow([130,390],[660,120],blue,true)+arrow([140,120],[650,390],teal,true)+label([400,252],'S',0,35)+txt(680,112,'p')+txt(680,405,'q');
 return arrow([110,280],[690,280],blue,true)+arrow([400,85],[400,455],teal,true)+rightMark([400,280])+txt(710,280,'p')+txt(425,90,'q');
}
function rectangleDiagram(diagonals=false,square=false) {
 const p=square?[[250,110],[550,110],[550,410],[250,410]]:[[160,145],[640,145],[640,375],[160,375]];
 return namedPolygon(p,'ABCD',diagonals?[[0,2],[1,3]]:[]);
}
function gridSquares(missing=false) {
 const p=(x,y)=>[240+x*155,110+y*155];let s='';
 for(let y=0;y<=2;y++)for(let x=0;x<2;x++)if(!(missing&&x===0&&y===0))s+=line(p(x,y),p(x+1,y),blue,false,7);
 for(let x=0;x<=2;x++)for(let y=0;y<2;y++)if(!(missing&&x===0&&y===0))s+=line(p(x,y),p(x,y+1),blue,false,7);
 for(let x=0;x<=2;x++)for(let y=0;y<=2;y++)s+=circle(p(x,y),5,red);
 return s;
}
const questions=[];
function add(pages,question,correct,wrong,drawing,check=null) {
 assert.equal(wrong.length,3,question);assert.equal(new Set([correct,...wrong]).size,4,question);
 assert(pages.every(p=>p>=70&&p<=94));
 if(check!==null)assert.equal(correct,check,question);
 questions.push({pages,question,correct,wrong,drawing});
}

// 1–15: plane, points, segments and relationships between lines (pp. 70–74, 93).
add([70,71],'A и B лежат во прикажаната рамнина, а C е над неа. Која отсечка целосно лежи во рамнината?','AB',['AC','BC','Ниту една од наведените.'],plane());
add([71],'Црвената права минува низ рамнината само во C. Која од означените точки им припаѓа и на правата и на рамнината?','C',['P','T','И P и T.'],plane(true));
add([72],'Четирите означени точки лежат на иста права. Колку различни отсечки имаат крајни точки меѓу A, B, C и D?','6',['3','4','5'],collinear());
add([72],'Точките O, A и B се на иста права, во тој редослед. Што се добива ако полуправата OA се именува како OB?','Се именува истата полуправа.',['Се добива спротивна полуправа.','Се добива само отсечката AB.','Се добива права со две почетни точки.'],collinear('OAB'));
add([72],'B е меѓу A и C. Отсечката AC е долга 12 cm, а BC е долга 5 cm. Колку е долга AB?','7 cm',['5 cm','12 cm','17 cm'],collinear('ABC')+txt(400,340,'AC = 12 cm     BC = 5 cm'),cm(12-5));
add([73,74],'Правата r е паралелна на p, а q е нормална на p. Каква е заемната положба на q и r?','Нормални се.',['Паралелни се.','Се совпаѓаат.','Се сечат под остар агол.'],linesDiagram('normal')+arrow([110,390],[690,390],red,true)+txt(710,390,'r')+rightMark([400,390]));
add([73],'Која двојка страни од правоаголникот лежи на паралелни прави?','AB и CD.',['AB и BC.','BC и CD.','CD и DA.'],rectangleDiagram());
add([73],'Двете хоризонтални прави се паралелни. Една вертикална права е нормална на двете. Колку пресечни точки имаат овие три прави вкупно?','2',['1','3','4'],linesDiagram()+arrow([400,90],[400,450],red,true));
add([73,74],'Правите p и q се нормални на истата вертикална права r. Што може да се заклучи за p и q?','p и q се паралелни.',['p и q се нормални.','p и q се сечат во една точка.','p и q се истата права.'],linesDiagram()+arrow([400,90],[400,450],red,true)+txt(425,85,'r')+rightMark([400,180])+rightMark([400,350]));
add([73],'На сликата p и q се сечат во S, но нема прав агол. Кое тврдење е точно?','Имаат една заедничка точка и не се нормални.',['Немаат заедничка точка.','Имаат две различни заеднички точки.','Секогаш се нормални штом се сечат.'],linesDiagram('cross'));
add([74],'Низ P треба да се нацрта права нормална на хоризонталната права p. Кој од предлозите u, v и w одговара?','u',['v','w','И v и w.'],arrow([100,385],[690,385],ink,true)+txt(715,385,'p')+arrow([400,90],[400,450],blue,true)+txt(425,90,'u')+arrow([100,180],[690,180],red,true)+txt(715,180,'w')+arrow([160,340],[620,75],teal,true)+txt(640,75,'v')+label([400,180],'P',-25,-25));
add([73],'Правите p и q се паралелни. Косата права r ја сече секоја од нив. Која двојка прави нема заедничка точка?','p и q.',['p и r.','q и r.','Сите три двојки имаат заедничка точка.'],linesDiagram()+arrow([230,450],[550,80],red,true)+txt(575,80,'r'));
add([73,75],'Две нормални прави се сечат во O. Колку прави агли се формираат околу O?','4',['1','2','3'],linesDiagram('normal')+label([400,280],'O',-25,32));
add([72],'На предлозите 1–4 стрелките покажуваат бескрајно продолжување. Кој предлог е модел на права?','2',['1','3','4'],line([200,100],[600,100])+label([200,100],'A',-30,0)+label([600,100],'B',30,0)+txt(120,100,'1')+arrow([200,210],[600,210],blue,true)+txt(120,210,'2')+arrow([200,320],[600,320],teal)+circle([200,320])+txt(120,320,'3')+poly([[200,430],[400,365],[600,430]],'none')+txt(120,430,'4'));
add([93],'m и n се нормални. Низ P на m е повлечена t паралелна на n, а низ K на n е повлечена s паралелна на m. Какви се s и t?','Нормални прави.',['Паралелни прави.','Прави што се совпаѓаат.','Прави што се сечат под агол од 45°.'],arrow([120,350],[690,350],ink,true)+arrow([270,80],[270,440],ink,true)+arrow([120,180],[690,180],blue,true)+arrow([540,80],[540,440],teal,true)+txt(710,350,'m')+txt(245,85,'n')+txt(710,180,'s')+txt(565,85,'t')+label([540,350],'P',24,28)+label([270,180],'K',-26,-20)+rightMark([270,350]));
assert.equal(questions.length,15);

// 16–40: read, complete, compare and classify angles (pp. 75–81, 93).
for(const [i,a,left] of [[0,30,false],[1,65,false],[2,115,true],[3,145,true]]) {
 const prompts=[
  'Основниот крак на аголот е насочен надесно. Колку изнесува означениот агол на агломерот?',
  'Ученикот треба да чита од сината нула на десниот крак. Која е точната големина на аголот?',
  'Основниот крак е насочен налево. Која големина се чита ако се почне од нулата на тој крак?',
  'На агломерот има две скали. Колкав е аголот меѓу левиот основен крак и црвениот крак?'
 ];
 add([76,77],prompts[i],deg(a),[deg(180-a),deg(a-10),deg(a+10)],protractor(a,left));
}
for(const [i,a] of [25,38,55,72].entries()) {
 const prompts=[
  'Прав агол е поделен на два дела. Едниот е 25°. Колку степени има делот означен со x?',
  'Два соседни агли заедно прават прав агол. Познатиот дел е 38°. Колкав е другиот?',
  'Полуправа го дели правиот агол на 55° и x. Колку изнесува x?',
  'На цртежот надворешните краци се нормални. Ако еден дел е 72°, колкав е преостанатиот дел?'
 ];
 add([76,78,93],prompts[i],deg(90-a),[deg(a),deg(180-a),deg(90+a)],angleDrawing([{value:a},{value:90-a,label:'x'}],90),deg(90-a));
}
for(const [i,a] of [50,72,137,35].entries()) {
 const prompts=[
  'Правата е поделена со една полуправа на агли од 50° и x. Колку е x?',
  'Двата означени соседни агли образуваат рамен агол. Едниот е 72°. Колкав е другиот?',
  'Поголемиот дел од рамниот агол е 137°. Колку степени има помалиот дел?',
  'Ученик означил агол од 35° на права. Колкав е соседниот агол до рамниот агол?'
 ];
 add([76,78],prompts[i],deg(180-a),[deg(a),deg(90-a>0?90-a:90),deg(180+a)],angleDrawing([{value:a},{value:180-a,label:'x'}]),deg(180-a));
}
for(const [i,a,b,total] of [[0,35,20,180],[1,24,41,180],[2,20,35,90]]) {
 const value=total-a-b;
 add([78,79],`Надворешните краци на сликата образуваат ${total===90?'прав':'рамен'} агол. Два од трите дела се ${deg(a)} и ${deg(b)}. Колку изнесува x?`,deg(value),[deg(total-a),deg(a+b),deg(value+10)],angleDrawing([{value:a},{value,label:'x'},{value:b}],total),deg(total-a-b));
}
add([75,78],'На сликата ∠AOC е составен од ∠AOB и ∠BOC. Првиот е 30°, а вториот 55°. Колку е ∠AOC?','85°',['25°','55°','115°'],angleDrawing([{value:30},{value:55}],85,{names:['A','B','C']}),deg(30+55));
add([75,78],'∠AOC е прав агол, а ∠AOB е 35°. Кои краци го ограничуваат преостанатиот агол од 55°?','OB и OC.',['OA и OB.','OA и OC.','AB и AC.'],angleDrawing([{value:35},{value:55,label:'?'}],90,{names:['A','B','C']}));
add([75],'На цртежот се означени ∠AOB и ∠BOC со заедничко теме O. Кој крак им е заеднички?','OB',['OA','OC','AC'],angleDrawing([{value:40},{value:65}],105,{names:['A','B','C']}));
add([80,81],'Аглите A, B, C и D имаат големини 105°, 49°, 90° и 170°. Кој редослед е од најмал до најголем?','B, C, A, D.',['D, A, C, B.','B, A, C, D.','C, B, A, D.'],table([['A','105°'],['B','49°'],['C','90°'],['D','170°']])) ;
add([80,81],'Во списокот има агли од 30°, 90°, 95° и 170°. Колку од нив се тапи?','2',['1','3','4'],table([['A','30°'],['B','90°'],['C','95°'],['D','170°']]));
add([80,81],'Аглите од 8°, 49°, 90° и 125° треба да се распоредат по вид. Кој запис е точен?','2 остри, 1 прав и 1 тап.',['1 остар, 1 прав и 2 тапи.','2 остри и 2 тапи.','3 остри и 1 тап.'],table([['A','8°'],['B','49°'],['C','90°'],['D','125°']]));
add([80],'Во правоаголниот триаголник е означен правиот агол. Колку од преостанатите два агла се остри?','2',['0','1','3'],sideTriangle([4,5,3],['4 cm','5 cm','3 cm'],true).drawing);
add([80],'На четириаголникот долната и горната страна се паралелни, а левата е нормална на нив. Кои видови агли ги има?','2 прави, 1 остар и 1 тап.',['4 прави.','2 остри и 2 тапи.','1 прав, 1 остар и 2 тапи.'],namedPolygon([[220,380],[620,380],[500,150],[220,150]])+rightMark([220,380])+rightMark([220,150],[1,0],[0,1]));
for(const [n,a,name] of [[5,108,'петаголник'],[6,120,'шестаголник']]) {
 const p=regular(n);const center=[400,260],d1=Math.atan2(-(p[1][1]-p[0][1]),p[1][0]-p[0][0])*180/Math.PI,d2=d1-a;
 add([93],`Со агломер се мери внатрешниот агол кај A на правилниот ${name}. Која вредност одговара на означениот агол?`,deg(a),[deg(180-a),deg(90),deg(a+20)],namedPolygon(p)+arc(p[0],45,Math.min(d1,d2),Math.max(d1,d2),teal)+txt(center[0],center[1],'Сите страни и агли се еднакви.',19));
}
assert.equal(questions.length,40);

// 41–70: triangle sides, perimeter, angles and two-criterion classification.
const sideCases=[
 {s:[6,5,3],l:['6 cm','5 cm','3 cm'],answer:'Разностран триаголник.',q:'Трите страни на моделот се 6 cm, 5 cm и 3 cm. Каков триаголник е составен според страните?'},
 {s:[6,6,6],l:['6 cm','6 cm','6 cm'],answer:'Рамностран триаголник.',q:'За моделот се искористени три еднакви цевчиња од по 6 cm. Каков е триаголникот според страните?'},
 {s:[9,8,8],l:['9 cm','8 cm','8 cm'],answer:'Рамнокрак триаголник.',q:'На триаголникот две страни се по 8 cm, а третата е 9 cm. Кој назив одговара на тие должини?'},
 {s:[9,10,10],l:['9 cm','1 dm','10 cm'],answer:'Рамнокрак триаголник.',q:'Пред да го класифицираш триаголникот, спореди 1 dm со 10 cm. Каков е според страните?'},
 {s:[1.5,1.5,1.5],l:['1,5 cm','15 mm','1,5 cm'],answer:'Рамностран триаголник.',q:'Една страна е запишана во милиметри. Каков триаголник се добива од 1,5 cm, 15 mm и 1,5 cm?'},
 {s:[5,10,10],l:['5 cm','10 cm','2 × 5 cm'],answer:'Рамнокрак триаголник.',q:'Ада има цевчиња од 5 cm и 10 cm. Третото е двапати подолго од првото. Каков триаголник ќе состави?'}
];
for(const c of sideCases) {
 const all=['Рамностран триаголник.','Рамнокрак триаголник.','Разностран триаголник.'];
 add([82,83],c.q,c.answer,[...all.filter(a=>a!==c.answer),'Четириаголник.'],sideTriangle(c.s,c.l).drawing);
}
add([83],'Рамностран триаголник има страна 6 cm. Колку сантиметри лента се потребни за целата негова обиколка?','18 cm',['6 cm','12 cm','36 cm'],sideTriangle([6,6,6]).drawing,cm(6*3));
add([83],'За триаголна рамка се употребени страни од 3 cm, 4 cm и 5 cm. Колкава е нејзината обиколка?','12 cm',['7 cm','9 cm','15 cm'],sideTriangle([4,5,3]).drawing,cm(3+4+5));
add([83],'Рамнокрак триаголник има два крака од по 7 cm и основа 4 cm. Колку е неговиот периметар?','18 cm',['11 cm','14 cm','21 cm'],sideTriangle([4,7,7]).drawing,cm(7+7+4));
add([83],'Првиот триаголник е рамностран со страна 5 cm. Вториот е рамнокрак со краци од 6 cm и основа 3 cm. Какви се нивните обиколки?','Еднакви се: по 15 cm.',['Првата е поголема за 3 cm.','Втората е поголема за 3 cm.','Еднакви се: по 18 cm.'],table([['Прв','5 cm, 5 cm, 5 cm'],['Втор','6 cm, 6 cm, 3 cm']]));
add([83],'Две одделни рамки имаат триаголна форма. Првата има страни 4 cm, 4 cm и 6 cm, а втората 3 cm, 4 cm и 5 cm. Колку лента е потребна за двете обиколки заедно?','26 cm',['12 cm','14 cm','24 cm'],table([['Рамка 1','4 cm, 4 cm, 6 cm'],['Рамка 2','3 cm, 4 cm, 5 cm']]),cm(4+4+6+3+4+5));
add([83],'Обиколката на рамностран триаголник е 27 cm. Колкава е секоја негова страна?','9 cm',['3 cm','13,5 cm','24 cm'],sideTriangle([9,9,9],['?','?','?']).drawing+txt(400,475,'L = 27 cm'),cm(27/3));
add([83],'Основата на рамнокрак триаголник е 6 cm, а обиколката е 26 cm. Колку е долг секој крак?','10 cm',['13 cm','20 cm','7 cm'],sideTriangle([6,10,10],['6 cm','?','?']).drawing+txt(400,475,'L = 26 cm'),cm((26-6)/2));
add([83],'Рамнокрак триаголник има обиколка 24 cm и краци од по 9 cm. Колкава е основата?','6 cm',['9 cm','12 cm','15 cm'],sideTriangle([6,9,9],['?','9 cm','9 cm']).drawing+txt(400,475,'L = 24 cm'),cm(24-2*9));
add([83],'Разностран триаголник има обиколка 24 cm. Две страни се 7 cm и 8 cm. Колку изнесува третата страна?','9 cm',['7 cm','8 cm','15 cm'],sideTriangle([7,8,9],['7 cm','8 cm','?']).drawing+txt(400,475,'L = 24 cm'),cm(24-7-8));
add([86,87],'Триаголникот има страни 3 cm, 4 cm и 5 cm, а кај A е означен прав агол. Каков е според двата критериума?','Правоаголен разностран.',['Правоаголен рамнокрак.','Остроаголен разностран.','Тапоаголен рамнокрак.'],sideTriangle([4,5,3],undefined,true).drawing);
add([86,87],'На сликата двата крака што го образуваат правиот агол се еднакви. Кој опис му одговара на триаголникот?','Правоаголен рамнокрак.',['Остроаголен рамностран.','Правоаголен разностран.','Тапоаголен рамнокрак.'],sideTriangle([5,Math.sqrt(50),5],['a','b','a'],true).drawing);
add([86,87],'Сите три страни на триаголникот се еднакви, а сите три агли се остри. Каде треба да се запише во табела со два критериума?','Рамностран и остроаголен.',['Рамностран и правоаголен.','Разностран и остроаголен.','Рамнокрак и тапоаголен.'],sideTriangle([6,6,6]).drawing+txt(400,475,'Сите три агли се по 60°.',22));
add([86,87],'Две страни се по 5 cm, а основата е 8 cm. Аголот спроти основата е означен како тап. Каков е триаголникот?','Рамнокрак тапоаголен.',['Рамнокрак правоаголен.','Рамностран остроаголен.','Разностран тапоаголен.'],sideTriangle([8,5,5]).drawing+txt(400,475,'Аголот кај C е поголем од 90°.',22));
add([86,87],'Триаголникот има различни страни од 3 cm, 4 cm и 6 cm. Најголемиот агол е тап. Кој опис е точен?','Разностран тапоаголен.',['Рамнокрак тапоаголен.','Разностран правоаголен.','Разностран остроаголен.'],sideTriangle([6,4,3]).drawing+txt(400,475,'Најголемиот агол е тап.',22));
const opposite=sideTriangle([6,5,4],['','','']).drawing;
add([85],'Во триаголникот ABC треба да се обои страната спроти ∠CAB. Која страна треба да се обои?','BC',['AB','AC','И AB и AC.'],opposite);
add([85],'Ученикот ги следи страните AB и BC. Кој агол се наоѓа меѓу нив?','∠ABC, со теме B.',['∠BAC, со теме A.','∠ACB, со теме C.','Рамен агол од 180°.'],opposite);
for(const [k,total] of [[2,3],[3,6],[4,10]]) {
 const A=[400,100],B=[170,405],C=[630,405];let s=namedPolygon([B,C,A],'BCA');
 for(let j=1;j<k;j++){const p=[B[0]+(C[0]-B[0])*j/k,405];s+=line(A,p,blue)+circle(p);}
 add([86],`Од врвот на големиот триаголник се повлечени отсечки што ја делат основата на ${k} дела. Колку триаголници има вкупно, сметајќи го и големиот?`,String(total),[String(k),String(total+1),String(total+2)],s);
}
add([86],'Во квадратот се нацртани двете дијагонали. Колку триаголници има вкупно, вклучувајќи ги и оние составени од помали?','8',['4','6','10'],rectangleDiagram(true,true));
for(const [angles,answer,prompt] of [
 [[120,30,30],'Тапоаголен.','Кој вид триаголник има агли 120°, 30° и 30°?'],
 [[90,45,45],'Правоаголен.','Аглите на триаголникот се 90°, 45° и 45°. Кој назив е точен според аглите?'],
 [[70,60,50],'Остроаголен.','Ниту еден од аглите 70°, 60° и 50° не е прав или тап. Во која група припаѓа триаголникот?'],
 [[100,50,30],'Тапоаголен.','Ученик го нарекол триаголникот со агли 100°, 50° и 30° остроаголен. Со кој назив треба да го поправи?']
]) {
 add([84,85],prompt,answer,[...['Остроаголен.','Правоаголен.','Тапоаголен.'].filter(v=>v!==answer),'Триаголник со два прави агли.'],triangleAngles(angles).drawing);
}
assert.equal(questions.length,70);

// 71–95: polygon properties and diagonals (pp. 88–92).
add([88],'Учениците ја следат затворената линија A–B–C–D–E–F–A. Како се именува добиената форма според бројот на страните?','Шестаголник.',['Петаголник.','Седумаголник.','Осумаголник.'],namedPolygon(regular(6)));
add([88],'На осумаголникот се означува по едно теме и по една страна. Колку означени темиња и страни има вкупно?','16',['8','12','18'],namedPolygon(regular(8)));
add([88],'Во петаголникот ABCDE треба да се издвојат двете страни соседни на CD. Кои се тие?','BC и DE.',['AB и EA.','AC и CE.','AB и DE.'],namedPolygon(regular(5)));
add([91],'Која од понудените отсечки е дијагонала на шестаголникот ABCDEF?','AD',['AB','BC','FA'],namedPolygon(regular(6)));
add([88,90],'Која форма ги исполнува двата услова: сите страни се еднакви и сите агли се еднакви?','Квадратот.',['Правоаголникот со различни соседни страни.','Рамнокракиот триаголник со различна основа.','Неправилниот петаголник.'],table([['1','квадрат'],['2','правоаголник: 6 cm × 3 cm'],['3','триаголник: 5 cm, 5 cm, 6 cm'],['4','неправилен петаголник']]));
add([88],'Четириаголникот има четири еднакви страни, но два остри и два тапи агли. Зошто не е правилен многуаголник?','Бидејќи сите агли не му се еднакви.',['Бидејќи има само четири страни.','Бидејќи сите страни му се еднакви.','Бидејќи има две дијагонали.'],namedPolygon([[150,360],[470,360],[630,83],[310,83]])+txt(400,470,'Сите четири страни се еднакви.',22));
add([88,90],'Правоаголник има четири прави агли и соседни страни од 6 cm и 3 cm. Кој услов за правилен многуаголник не е исполнет?','Сите страни да бидат еднакви.',['Сите агли да бидат еднакви.','Да има четири темиња.','Да биде затворена форма.'],rectangleDiagram()+txt(400,470,'Соседни страни: 6 cm и 3 cm',22));
add([90],'Кое својство го имаат и рамностраниот триаголник и квадратот?','Кај секоја форма сите нејзини страни се еднакви.',['И двете форми имаат четири агли.','Кај двете форми сите агли се прави.','И двете форми имаат две дијагонали.'],poly(regular(3,225,275,120))+poly(regular(4,580,275,130,Math.PI/4)));
add([88,94],'Правилен петаголник има страна 4 cm. Колку е долга линијата што минува по целата негова обиколка?','20 cm',['16 cm','24 cm','25 cm'],namedPolygon(regular(5))+txt(400,470,'Секоја страна е 4 cm.',22),cm(5*4));
add([88,94],'Осум еднакви отсечки од по 3 cm се надоврзани во затворен осумаголник. Колкава е неговата обиколка?','24 cm',['11 cm','16 cm','21 cm'],namedPolygon(regular(8))+txt(400,495,'Секоја страна е 3 cm.',22),cm(8*3));
add([88],'Едната форма е петаголник, а другата шестаголник. За колку шестаголникот има повеќе темиња од петаголникот?','За 1 теме.',['За 2 темиња.','За 5 темиња.','За 6 темиња.'],poly(regular(5,220,265,135))+poly(regular(6,590,265,135)));
add([88],'На една форма ѝ се измерени сите страни и тие се еднакви. Што уште мора да се провери пред да се нарече правилен многуаголник?','Дали сите агли се еднакви.',['Дали има барем една дијагонала.','Дали има точно четири страни.','Дали сите агли се тапи.'],namedPolygon(regular(5))+txt(400,470,'Проверено: сите страни се еднакви.',22));
add([91,92],'Од темето A на петаголникот треба да се повлечат сите дијагонали. Колку различни дијагонали ќе се повлечат?','2',['3','4','5'],namedPolygon(regular(5)));
add([92],'Од A во шестаголникот не може да се нацрта дијагонала до соседните темиња B и F. До колку од останатите темиња може?','3',['2','4','6'],namedPolygon(regular(6)));
add([92],'Дванаесетаголник има 12 темиња. Колку дијагонали може да се повлечат само од означеното теме A?','9',['10','11','12'],namedPolygon(regular(12)));
add([91],'Ученик се обидува да нацрта дијагонала во триаголникот ABC. Колку може да нацрта без да повтори страна?','0',['1','2','3'],namedPolygon(regular(3)));
add([91],'Во четириаголникот ABCD е нацртана само AC. Колку дијагонали недостигаат за да бидат нацртани сите?','1',['0','2','4'],namedPolygon(regular(4), 'ABCD', [[0,2]]));
add([91,92],'Во петаголникот се нацртани AC и AD. Колку други дијагонали треба да се додадат за да бидат нацртани сите?','3',['2','4','5'],namedPolygon(regular(5),'ABCDE',[[0,2],[0,3]]));
add([91,92],'Во шестаголникот веќе се нацртани 4 различни дијагонали. Колку уште недостигаат до вкупниот број?','5',['3','4','9'],namedPolygon(regular(6),'ABCDEF',[[0,2],[0,3],[0,4],[1,3]]));
add([91],'Сите дијагонали на петаголник и на шестаголник се преброени одделно. За колку е поголем бројот кај шестаголникот?','За 4.',['За 1.','За 3.','За 5.'],table([['Форма 1','петаголник'],['Форма 2','шестаголник']]));
add([91],'Во два одделни петаголника треба да се нацртаат сите дијагонали. Колку отсечки ќе се нацртаат вкупно?','10',['5','8','12'],poly(regular(5,220,260,130))+poly(regular(5,580,260,130)));
const irregularPent=[[570,390],[250,385],[170,220],[350,100],[565,160]];
add([91,92],'Едниот петаголник е правилен, а другиот неправилен. Кое тврдење за вкупниот број дијагонали е точно?','И двата имаат по 5 дијагонали.',['Само правилниот има дијагонали.','Неправилниот има 4, а правилниот 5.','И двата имаат по 2 дијагонали.'],poly(regular(5,205,270,125))+poly(irregularPent.map(([x,y])=>[420+(x-170)*0.7,100+(y-100)*0.85])));
add([91],'На правоаголникот со различни соседни страни се нацртани двете дијагонали. Кое тврдење важи за нивните должини?','Двете дијагонали се еднакво долги.',['Едната е двапати подолга од другата.','Едната е трипати подолга од другата.','Дијагоналите се страни на правоаголникот.'],rectangleDiagram(true));
add([91],'На квадратот се нацртани двете дијагонали. Каков агол се добива во нивната пресечна точка?','Прав агол од 90°.',['Остар агол од 45°.','Тап агол од 135°.','Рамен агол од 180°.'],rectangleDiagram(true,true));
add([91,92],'Кој список ги содржи сите дијагонали што почнуваат во A на шестаголникот ABCDEF?','AC, AD и AE.',['AB, AC и AD.','AB, AE и AF.','AC, AE и AF.'],namedPolygon(regular(6)));
assert.equal(questions.length,95);

// 96–100: multi-step problem situations in the style of pp. 93–94.
add([79,93],'Прав агол е поделен на два соседни агла. Првиот е 37,5°. Колкав е вториот?','52,5°',['37,5°','62,5°','142,5°'],angleDrawing([{value:37.5},{value:52.5,label:'x'}],90),deg(90-37.5));
const joined=[[280,260],[400,100],[520,260],[400,420]];
add([83,94],'Два рамнокраки триаголника со краци од по 5 cm се споени по заедничката основа од 6 cm. Колкава е обиколката на добиената надворешна фигура?','20 cm',['16 cm','26 cm','32 cm'],namedPolygon(joined,'ACBD',[[0,2]])+txt(400,285,'6 cm',23,red)+txt(300,155,'5 cm')+txt(500,155,'5 cm')+txt(300,365,'5 cm')+txt(500,365,'5 cm'),cm(4*5));
add([94],'Фигурата е направена од 10 еднакви чкорчиња. Колку чкорчиња најмалку треба да се додадат во празниот горен лев дел за да има вкупно 5 квадрати?','2',['1','3','4'],gridSquares(true));
add([94],'На сликата има мрежа 2 × 2 од еднакви квадрати. Колку квадрати има вкупно ако се брои и најголемиот?','5',['4','6','8'],gridSquares());
add([75,78,93],'Четири полуправи со почеток O се поставени во прав агол. Трите соседни агли се 15°, 35° и 40°. Од сите 6 агли формирани со по две полуправи, колку се остри?','5',['3','4','6'],angleDrawing([{value:15},{value:35},{value:40}],90,{names:['A','B','C','D']}));
assert.equal(questions.length,100);
assert.equal(new Set(questions.map(q=>q.question)).size,100);

// Seeded Fisher–Yates shuffles preserve exactly 25 keys of each kind.
let seed=57094;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const keys=['OptionA','OptionB','OptionC','OptionD'],positions=shuffle(keys.flatMap(k=>Array(25).fill(k)));
let browser;
try{browser=await chromium.launch({headless:true});}catch(error){if(!error.message.includes("Executable doesn't exist"))throw error;browser=await chromium.launch({headless:true,channel:'chrome'});}
try {
 await mkdir(review,{recursive:true});
 const page=await browser.newPage({viewport:{width:800,height:520},deviceScaleFactor:1}),records=[];
 for(const [i,q] of questions.entries()) {
  await page.setContent(`<html><body style="margin:0">${svg(q.drawing,i)}</body></html>`);
  await page.evaluate(()=>document.fonts.ready);
  const png=await page.screenshot({type:'png',animations:'disabled'});
  assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16),800);assert.equal(png.readUInt32BE(20),520);
  const wrong=shuffle(q.wrong),record={Question:q.question};
  for(const key of keys)record[key]=positions[i]===key?q.correct:wrong.shift();
  record.CorrectAnswer=positions[i];record.image=`data:image/png;base64,${png.toString('base64')}`;
  assert.equal(record[record.CorrectAnswer],q.correct);records.push(record);
 }
 const distribution=Object.fromEntries(keys.map(k=>[k,records.filter(q=>q.CorrectAnswer===k).length]));
 assert.deepEqual(Object.values(distribution),[25,25,25,25]);
 assert.equal(new Set(records.map(q=>q.image)).size,100);
 await writeFile(output,JSON.stringify({Questions:records},null,2)+'\n','utf8');
 await writeFile('docs/matematika-5-geometrija-70-94-source-map.json',JSON.stringify({
  source:'matematika_5.pdf',pageNumbering:'Printed pages; PDF page number = printed page + 1.',requestedPages:[70,94],
  scope:'Рамнина, прави, агли, триаголници, многуаголници, дијагонали и решавање проблемски ситуации.',pool:output,
  groups:[{questions:[1,15],topic:'Рамнина и прави'},{questions:[16,40],topic:'Мерење, пресметување и споредување агли'},{questions:[41,70],topic:'Класификација и обиколка на триаголници'},{questions:[71,95],topic:'Многуаголници и дијагонали'},{questions:[96,100],topic:'Проблемски ситуации'}],
  questions:questions.map((q,i)=>({question:i+1,pages:q.pages,answer:q.correct}))
 },null,2)+'\n');
 const sheet=await browser.newPage({viewport:{width:1600,height:1000}});
 for(let i=0;i<100;i+=10) {
  await sheet.setContent(`<html><meta charset="utf-8"><style>body{display:grid;grid-template-columns:1fr 1fr;gap:12px;font-family:Arial;background:#e2e8f0}article{padding:12px;background:white}h3{font-size:19px;min-height:80px}img{width:100%}p{color:#166534;font-size:20px}</style>${records.slice(i,i+10).map((q,j)=>`<article><h3>${i+j+1}. ${esc(q.Question)}</h3><img src="${q.image}"><p>${esc(q[q.CorrectAnswer])}</p></article>`).join('')}</html>`);
  await sheet.screenshot({path:`${review}/review-${i+1}-${i+10}.png`,fullPage:true});
 }
 console.log(JSON.stringify({file:output,questions:records.length,images:records.length,distribution},null,2));
} finally {await browser.close();}
