import {question as q,emoji as e,text as t,rect as r,circle as c,line as l,shape as s,arrow as a} from './shared.mjs';
const colors=['#ef4444','#3b82f6','#eab308','#22c55e','#f97316'];
const shapes=['circle','square','triangle','rectangle'],names=['Круг','Квадрат','Триаголник','Правоаголник'];
const solids=['sphere','cube','cylinder','cone'],solidNames=['Топка','Коцка','Цилиндар','Конус'];
const fruits=['🍎','🍐','🍌','🍊'];
const nums=values=>values.map(n=>[String(n),t(320,145,n,100)]);
function nearby(n,max=100,min=0){return [...new Set([n,n+1,n-1,n+2,n-2,n+3,n-3].filter(x=>x>=min&&x<=max))].slice(0,4);}
function nq(list,prompt,visual,answer,page,max=100,min=0){list.push(q(prompt,visual,nums(nearby(answer,max,min)),0,page));}
function points(n,cx=320,cy=145,step=48){const rows=Math.ceil(n/5);return Array.from({length:n},(_,i)=>{const row=Math.floor(i/5),cols=Math.min(5,n-row*5);return [cx+(i%5-(cols-1)/2)*step,cy+(row-(rows-1)/2)*step];});}
const items=(n,x=320,y=145,icon='🍎',size=42)=>points(n,x,y,size+7).map(([px,py])=>e(icon,px,py,size)).join('');
const basket=(n,icon='🍎')=>r(70,40,500,220,'#fff7ed')+items(n,320,145,icon,43);
const tile=(n,x,y,w=105,h=115)=>r(x,y,w,h,'#eff6ff')+t(x+w/2,y+h/2,n,62);
const cards=(values,missing=-1)=>values.map((n,i)=>tile(i===missing?'?':n,50+i*145,90,105,120)).join('');
function bundle(x,y){return Array.from({length:10},(_,i)=>l(x+i*3.7,y,x+i*3.7,y+112,'#b77936',3)).join('')+r(x-4,y+43,42,30,'#fde047')+t(x+17,y+58,10,22);}
function tens(n){const ten=Math.floor(n/10),one=n%10,width=ten*54+one*24+(ten&&one?24:0);const start=(640-width)/2;return Array.from({length:ten},(_,i)=>bundle(start+i*54,85)).join('')+Array.from({length:one},(_,i)=>c(start+ten*54+(ten?24:0)+i*24,145,9,'#f97316')).join('');}
const shapeOptions=()=>shapes.map((name,i)=>[names[i],s(name,320,145,120)]);
const icons=values=>values.map(v=>[v,e(v,320,145,110)]);

const numbers=[];
for(const n of [0,1,2,3,4,5,7,9])nq(numbers,'Колку јаболка има?',basket(n),n,43,10);
for(const n of [2,4,6,8,10]){const v=[n,n===10?9:n+1,n-2,n>=4?n-3:n+3];numbers.push(q('Каде има толку јаболка?',tile(n,245,65,150,170),v.map(x=>[String(x),basket(x)]),0,50));}
for(const start of [0,2,4,6,10,17])nq(numbers,'Кој број недостига?',cards([start,start+1,start+2,start+3],2),start+2,start<7?64:104,30);
for(const [v,largest] of [[[2,5,8,1],true],[[4,9,7,6],false],[[12,15,11,18],true],[[20,13,17,16],false],[[21,25,29,23],true]]){const answer=largest?Math.max(...v):Math.min(...v);numbers.push(q(largest?'Кој број е најголем?':'Кој број е најмал?',cards(v),nums(v),v.indexOf(answer),Math.max(...v)<=10?51:111));}
for(const n of [10,11,12,15,18,20,24,30])nq(numbers,'Колку стапчиња и точки има?',tens(n),n,109,30);
for(const n of [40,60,80,100])numbers.push(q('Изброј ги десетките.',tens(n),nums(n===100?[100,90,80,70]:[n,n-10,n+10,n-20]),0,121));
for(const [n,missing] of [[8,0],[10,2],[19,0],[29,2]]){const v=[n-1,n,n+1];nq(numbers,'Пополнѝ го празното место.',cards(v,missing),v[missing],n<=10?64:119,30);}

function linePic(kind){const attr='fill="none" stroke="#2563eb" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"';return `<path d="${{straight:'M140 150 L500 150',curve:'M140 205 C215 35 425 35 500 205',open:'M180 225 L180 75 L460 75 L460 225',closed:'M180 225 L180 75 L460 75 L460 225 Z'}[kind]}" ${attr}/>`;}
const house=()=>e('🏠',320,145,110)+e('☀️',320,37,50)+e('🍎',320,263,45)+e('🐱',105,145,62)+e('🐶',535,145,62);
function ring(outside){return c(320,145,105,'#ecfeff')+(outside?e('🦆',280,105,45)+e('🐱',360,110,45)+e('🍎',320,195,40)+e('🐶',555,145,60):e('🦆',320,145,60)+e('🐱',95,145,58)+e('🐶',545,145,58)+e('🍎',320,275,36));}
const pattern=seq=>seq.map((name,i)=>name==='?'?t(60+i*105,145,'?',76):s(name,60+i*105,145,55)).join('');
function mirror(points,variant=-1){let out='<path d="M320 20 V280" stroke="#94a3b8" stroke-width="4" stroke-dasharray="10 8"/>';for(const [i,[dx,dy]]of points.entries())out+=c(320+dx,145+dy,24,colors[i]);if(variant<0)return out+t(445,145,'?',96);for(const [i,[dx,dy]]of points.entries())out+=c(320+(variant===2?175+dx*.2:-dx),145+(variant===1?-dy:dy),24,colors[variant===3?(i+1)%3:i]);return out;}
const geometry=[];
shapes.forEach((name,i)=>geometry.push(q('Кој облик е ист?',s(name,320,145,160,'#fbbf24'),shapeOptions(),i,25)));
['⚽','📦','🥫','🍦'].forEach((icon,i)=>geometry.push(q(['Каков облик има топката?','Каков облик има кутијата?','Каков облик има конзервата?','Каков облик има корнетот?'][i],e(icon,320,145,155),solids.map((name,j)=>[solidNames[j],s(name,320,145,125)]),i,33)));
for(const [name,corners]of [['circle',0],['triangle',3],['square',4],['rectangle',4]])geometry.push(q('Колку агли има?',s(name,320,145,170,'#a78bfa'),nums([0,3,4,5]),[0,3,4,5].indexOf(corners),25));
['straight','curve','open','closed'].forEach((kind,i)=>geometry.push(q('Која линија е иста?',linePic(kind),['straight','curve','open','closed'].map((k,j)=>[String(j+1),linePic(k)]),i,26)));
['Кој е над куќата?','Кој е под куќата?','Кој е лево од куќата?','Кој е десно од куќата?'].forEach((p,i)=>geometry.push(q(p,house(),icons(['☀️','🍎','🐱','🐶']),i,13)));
geometry.push(q('Кој е внатре во кругот?',ring(false),icons(['🦆','🐱','🐶','🍎']),0,13),q('Кој е надвор од кругот?',ring(true),icons(['🦆','🐱','🐶','🍎']),2,13),q('Кој е во средината?',e('🍎',110,145,75)+e('🐱',320,145,85)+e('🐶',530,145,75),icons(['🐱','🍎','🐶','🐦']),0,13),q('Кој е најблиску до куќата?',e('🏠',190,150,100)+e('🐱',300,150,55)+e('🐶',495,150,55)+e('🍎',595,150,45)+e('🐦',495,45,45),icons(['🐱','🐶','🍎','🐦']),0,13));
for(const [seq,answer]of [[['circle','square','circle','square','?'],'circle'],[['triangle','triangle','circle','triangle','triangle','?'],'circle'],[['circle','square','triangle','circle','square','?'],'triangle'],[['square','circle','circle','square','circle','?'],'circle']])geometry.push(q('Кој облик продолжува?',pattern(seq),shapeOptions(),shapes.indexOf(answer),31));
for(const pts of [[[-115,-72],[-145,10],[-65,70]],[[-75,-82],[-145,-20],[-115,70]],[[-145,-75],[-70,-5],[-125,78]],[[-95,-80],[-150,30],[-65,72]]])geometry.push(q('Доврши ја огледалната слика.',mirror(pts),[0,1,2,3].map(v=>[String(v+1),mirror(pts,v)]),0,139));
geometry.push(
 q('Кој круг е најголем?',[18,28,40,53].map((v,i)=>c(95+i*150,145,v)).join(''),[18,28,40,53].map((v,i)=>[String(i+1),c(320,145,v)]),3,19),
 q('Кој квадрат е најмал?',s('square',320,145,120,'#f472b6'),[55,85,115,145].map((v,i)=>[String(i+1),s('square',320,145,v,'#f472b6')]),0,19),
 q('Која лента е најдолга?',[100,180,260,340].map((w,i)=>r(120,35+i*65,w,28,'#a78bfa')).join(''),[100,180,260,340].map((w,i)=>[String(i+1),r(100,130,w,35,'#a78bfa')]),3,20),
 q('Кој облик е покривот?',r(245,135,150,125,'#fbbf24')+'<path d="M210 135 L320 35 L430 135 Z" fill="#f8fafc" stroke="#64748b" stroke-width="5" stroke-dasharray="10 8"/>'+t(320,105,'?',53),shapeOptions(),2,31),
 q('Колку триаголници има?',s('triangle',130,80,65)+s('circle',320,80,65)+s('square',510,80,65)+s('triangle',130,220,65)+s('rectangle',320,220,65)+s('triangle',510,220,65),nums([1,2,3,4]),2,29),
 q('Кој облик нема агли?',shapes.map((n,i)=>s(n,80+i*160,145,75,colors[i])).join(''),shapeOptions(),0,27),
 q('Колку коцки има?',s('cube',90,145,74)+s('sphere',205,145,74)+s('cylinder',320,145,74)+s('cube',435,145,74)+s('cone',550,145,74),nums([1,2,3,4]),1,35),
 q('Во која насока е цветот?',e('🦋',130,145,95)+e('🌻',510,145,105),[['Горе',a(320,235,320,65)],['Долу',a(320,65,320,235)],['Лево',a(450,145,190,145)],['Десно',a(190,145,450,145)]],3,16),
);

const add=(x,y)=>items(x,165,130,'🍎',38)+t(320,145,'+',58)+items(y,475,130,'🍎',38)+t(320,265,'= ?',48);
const sub=(x,y)=>points(x,320,145,53).map(([px,py],i)=>e('🍎',px,py,46)+(i>=x-y?l(px-22,py-22,px+22,py+22,'#dc2626',6)+l(px-22,py+22,px+22,py-22,'#dc2626',6):'')).join('');
const missing=(x,total)=>items(x,125,155,'🍓',33)+t(245,155,'+',47)+r(280,105,80,105,'#fef3c7')+t(320,155,'?',70)+t(402,155,'=',48)+items(total,525,155,'🍓',31);
function jumps(start,change){const end=start+change,low=Math.max(0,Math.min(start,end)-1),high=Math.max(start,end)+1,step=510/(high-low),x=n=>65+(n-low)*step;let out=l(45,168,595,168);for(let n=low;n<=high;n++)out+=l(x(n),157,x(n),179)+t(x(n),210,n===end?'?':n,30);const d=Math.sign(change);for(let i=0;i<Math.abs(change);i++){const from=start+d*i,to=from+d;out+=`<path d="M${x(from)} 148 Q${(x(from)+x(to))/2} 52 ${x(to)} 148" fill="none" stroke="#f97316" stroke-width="5"/>`+a(x(to)-d*15,133,x(to),148);}return out+e('🐸',x(start),263,46);}
const coins=values=>values.map((v,i)=>{const x=320+(i-(values.length-1)/2)*124;return c(x,145,49,'#facc15')+t(x,135,v,44)+t(x,177,'ден',20);}).join('');
const double=n=>c(165,145,100,'#dbeafe')+c(475,145,100,'#dbeafe')+items(n,165,145,'🍓',36)+items(n,475,145,'🍓',36)+t(320,145,'+',57);
const half=n=>items(n,320,55,'🍎',29)+a(305,112,190,166)+a(335,112,450,166)+c(170,228,62,'#dbeafe')+c(470,228,62,'#dbeafe')+t(170,228,'?',66)+t(470,228,'?',66);
function pairs(n){const cols=Math.ceil(n/2),left=320-(cols-1)*33;return Array.from({length:cols},(_,i)=>r(left+i*66-24,65,48,152,'#f8fafc')).join('')+Array.from({length:n},(_,i)=>c(left+Math.floor(i/2)*66,105+i%2*72,17)).join('');}
const operations=[];
for(const [x,y]of [[1,1],[2,1],[2,2],[3,2],[4,1],[4,3],[5,3],[6,4]])nq(operations,'Колку има вкупно?',add(x,y),x+y,55,10);
for(const [x,y]of [[3,1],[4,2],[5,1],[6,3],[7,2],[8,4],[9,3],[10,2]])nq(operations,'Колку јаболка останаа?',sub(x,y),x-y,58,10);
for(const [x,total]of [[1,3],[2,5],[3,7],[4,10]])nq(operations,'Уште колку јагоди треба?',missing(x,total),total-x,82,10);
for(const [start,change]of [[4,3],[8,-2],[12,5],[18,-4]])nq(operations,'На кој број стигна жабата?',jumps(start,change),start+change,start<=8?88:127,20);
for(const values of [[1,2],[2,2,1],[5,2,1],[10,5,2]])nq(operations,'Колку денари има?',coins(values),values.reduce((a,b)=>a+b,0),values.includes(10)?136:93,20);
for(const n of [1,2,3,5])nq(operations,'Колку јагоди има во двете чинии?',double(n),n*2,98,10);
for(const n of [4,6,8,10])nq(operations,'Подели еднакво. Колку во една чинија?',half(n),n/2,98,10);
for(const [i,[values,even]]of [[[3,4,5,7],true],[[1,3,6,9],true],[[2,4,7,10],false],[[2,5,6,8],false]].entries())operations.push(q(even?'Каде сите имаат пар?':'Каде едно топче нема пар?',pairs([4,6,7,5][i])+t(560,145,'?',65),values.map(n=>[String(n),pairs(n)]),values.findIndex(n=>(n%2===0)===even),96));

const ribbon=(len,y=130)=>r(90,y,len,36,'#fb923c');
const ribbons=values=>values.map((v,i)=>t(60,50+i*65,i+1,28)+ribbon(v,35+i*65)).join('');
function unitLength(n){const start=(640-n*66)/2,end=start+n*66;return r(start,77,n*66-18,29,'#fbbf24')+`<path d="M${end-18} 77 L${end} 91.5 L${end-18} 106 Z" fill="#b77936"/>`+Array.from({length:n},(_,i)=>r(start+i*66,156,66,57,i%2?'#bfdbfe':'#dbeafe')).join('');}
function cup(fill,x=320,top=55,w=130,h=190){const water=top+h*(1-fill);return (fill>0?`<path d="M${x-w/2+5+w*.12*(1-fill)} ${water} L${x+w/2-5-w*.12*(1-fill)} ${water} L${x+w*.38-5} ${top+h-5} L${x-w*.38+5} ${top+h-5} Z" fill="#60a5fa"/>`:'')+`<path d="M${x-w/2} ${top} L${x-w*.38} ${top+h} L${x+w*.38} ${top+h} L${x+w/2} ${top}" fill="none" stroke="#475569" stroke-width="6"/>`;}
function balance(left,right,heavyLeft){const ly=heavyLeft?158:112,ry=heavyLeft?112:158;const plate=(x,y,icon)=>l(x,y,x,y+55)+l(x-55,y+58,x+55,y+58)+e(icon,x,y+28,56);return '<path d="M320 135 L275 265 L365 265 Z" fill="#a78bfa"/>'+l(170,ly,470,ry,'#475569',9)+c(320,135,12,'#475569')+plate(170,ly,left)+plate(470,ry,right);}
function weights(n){return '<path d="M320 145 L275 270 L365 270 Z" fill="#a78bfa"/>'+l(150,120,490,120)+l(170,120,170,205)+l(470,120,470,205)+l(80,209,260,209)+l(350,209,590,209)+e('📦',170,177,75)+Array.from({length:n},(_,i)=>{const x=470+(i-(n-1)/2)*42;return r(x-18,155,36,45,'#64748b')+t(x,177,1,24,'#fff');}).join('');}
function clock(hour){let out=c(320,145,115,'#fff');for(let n=1;n<=12;n++){const ang=n*Math.PI/6-Math.PI/2;out+=t(320+Math.cos(ang)*91,145+Math.sin(ang)*91,n,25);}const ang=hour*Math.PI/6-Math.PI/2;return out+l(320,145,320,65,'#475569',6)+l(320,145,320+Math.cos(ang)*59,145+Math.sin(ang)*59,'#f97316',10)+c(320,145,8,'#475569');}
function week(highlight='all'){return Array.from({length:7},(_,i)=>{const selected=highlight==='all'||(highlight==='free'?i>=5:i<5),x=30+i*84;return r(x,70,76,155,selected?'#dbeafe':'#f1f5f9')+t(x+38,105,i+1,31)+e(i<5?'🎒':'🏡',x+38,175,43);}).join('');}
const months=(highlight=[])=>Array.from({length:12},(_,i)=>{const n=i+1,x=66+i%4*133,y=22+Math.floor(i/4)*91;return r(x,y,108,75,highlight.includes(n)?'#fde68a':'#fff')+r(x+2,y+2,104,17,'#fb7185')+t(x+54,y+53,n,33);}).join('');
const monthPair=(x,y)=>tile(x,115,65,140,165)+a(280,145,360,145)+tile(y,385,65,140,165);
const measurement=[];
for(const [values,long]of [[[110,170,230,290],true],[[300,220,140,80],false],[[160,320,240,100],true],[[250,90,310,170],false],[[180,260,100,340],true]])measurement.push(q(long?'Која лента е најдолга?':'Која лента е најкратка?',ribbons(values),values.map((n,i)=>[String(i+1),ribbon(n)]),values.indexOf(long?Math.max(...values):Math.min(...values)),140));
for(const n of [2,3,4,5,6])nq(measurement,'Колку коцки е долг моливот?',unitLength(n),n,140,10);
for(const [fills,prompt,answer]of [[[0,.33,1,.66],'Која чаша е полна?',2],[[.5,1,.75,0],'Која чаша е празна?',3],[[.25,.75,.5,.1],'Каде има најмногу вода?',1],[[.2,.8,.55,.1],'Каде има најмалку вода?',3],[[.25,.5,.75,1],'Која чаша е половина полна?',1]])measurement.push(q(prompt,fills.map((v,i)=>cup(v,105+i*145,70,75,155)).join(''),fills.map((v,i)=>[String(i+1),cup(v)]),answer,145));
for(const [i,objects]of [['🐘','🪶','🍎','⚽'],['🪨','🍃','🐻','🧸'],['📘','🎈','🦋','🌸'],['🐱','🐜','🍓','🍌'],['🏀','🪶','🧢','🖍️']].entries()){const hl=i%2===0;measurement.push(q('Што е потешко?',balance(hl?objects[0]:objects[1],hl?objects[1]:objects[0],hl),icons(objects),0,147));}
for(const n of [1,2,3,4,5])nq(measurement,'Колку тегови тежи кутијата?',weights(n),n,147,10);
for(const hour of [1,3,6,9,12])nq(measurement,'Колку е часот?',clock(hour),hour,152,12,1);
nq(measurement,'Колку дена има една недела?',week(),7,150,10);
nq(measurement,'Колку слободни дена се обоени?',week('free'),2,150,10);
nq(measurement,'Колку дена гледаш?',[110,320,530].map(x=>e('☀️',x,85,69)+e('🌙',x,205,57)).join(''),3,151,10);
nq(measurement,'За колку дена е роденденот?',week()+e('🧒',156,255,40)+e('🎁',408,255,40)+a(156,35,408,35),3,150,10);
nq(measurement,'Колку училишни дена се обоени?',week('school'),5,150,10);
nq(measurement,'Колку месеци има една година?',months(),12,149,20);
nq(measurement,'Кој месец следува?',monthPair(1,'?'),2,149,12,1);
nq(measurement,'Кој месец следува?',monthPair(6,'?'),7,149,12,1);
nq(measurement,'Кој месец е пред дванаесеттиот?',monthPair('?',12),11,149,12,1);
nq(measurement,'Колку месеци се обоени?',months([2,6,9]),3,149,12);

const pictogram=values=>values.map((n,row)=>Array.from({length:n},(_,i)=>e(fruits[row],135+i*75,48+row*66,40)).join('')).join('');
function bars(values){let out='';for(let n=1;n<=6;n++)out+=l(45,240-n*29,605,240-n*29,'#e2e8f0',2)+t(25,240-n*29,n,19);values.forEach((v,i)=>{const x=95+i*150;for(let n=0;n<v;n++)out+=`<rect x="${x-35}" y="${240-(n+1)*29}" width="70" height="29" fill="${colors[i]}" stroke="#fff" stroke-width="3"/>`;out+=e(fruits[i],x,277,38);});return out+l(45,241,605,241);}
const sortCircle=content=>c(320,145,120,'#f0f9ff')+content;
function venn(target,color,other,otherColor){return '<circle cx="235" cy="160" r="116" fill="#fee2e2" fill-opacity=".65" stroke="#f87171" stroke-width="4"/><circle cx="405" cy="160" r="116" fill="#dbeafe" fill-opacity=".65" stroke="#60a5fa" stroke-width="4"/>'+c(190,29,20,color)+s(target,450,29,38,'#64748b')+s(other,175,165,58,color)+s(target,465,165,58,otherColor)+t(320,165,'?',70);}
function carroll(colors,rows,target,selected=-1){let out='';for(let col=0;col<2;col++)out+=c(150+155*(col+.5),43,22,colors[col]);for(let row=0;row<2;row++)out+=s(rows[row],92,88+83*(row+.5),49,'#94a3b8');for(let row=0;row<2;row++)for(let col=0;col<2;col++)out+=`<rect x="${150+col*155}" y="${88+row*83}" width="155" height="83" fill="#fff" stroke="#94a3b8" stroke-width="3"/>`;return out+(selected<0?s(target.name,557,157,65,target.color)+a(517,157,480,157):s(target.name,150+155*(selected%2+.5),88+83*(Math.floor(selected/2)+.5),55,target.color));}
const data=[];
for(const [i,values]of [[3,2,4,1],[1,5,2,3],[4,2,1,5],[2,4,3,1],[5,3,2,4]].entries()){const target=i%4;nq(data,`Колку ${fruits[target]} има?`,pictogram(values),values[target],157,10);}
for(const [values,most]of [[[1,4,2,3],true],[[4,1,3,2],false],[[2,3,5,1],true],[[5,2,1,4],false],[[3,1,2,6],true]])data.push(q(most?'Што има најмногу?':'Што има најмалку?',bars(values),icons(fruits),values.indexOf(most?Math.max(...values):Math.min(...values)),157));
for(const values of [[5,2,1,3],[4,1,2,3],[6,4,2,1],[3,1,4,2],[6,1,3,4]])nq(data,'Колку повеќе 🍎 од 🍐 има?',bars(values),values[0]-values[1],157,10);
for(const values of [[2,3,1,4],[1,2,4,3],[3,3,2,1],[4,3,1,2],[5,4,3,2]])nq(data,'Колку 🍎 и 🍐 има заедно?',pictogram(values),values[0]+values[1],157,10);
for(let i=0;i<5;i++){const color=colors[i],content=s('circle',275,100,48,color)+s('square',370,115,51,color)+s('triangle',315,205,58,color);data.push(q('Што припаѓа во кругот?',sortCircle(content),[color,colors[(i+1)%5],colors[(i+2)%5],colors[(i+3)%5]].map((fill,j)=>[String(j+1),s('rectangle',320,145,95,fill)]),0,156));}
for(let i=0;i<5;i++){const name=shapes[i%4],candidates=[name,...shapes.filter(n=>n!==name)],content=s(name,270,100,48,colors[i])+s(name,370,112,48,colors[(i+1)%5])+s(name,320,207,48,colors[(i+2)%5]);data.push(q('Кој облик припаѓа во кругот?',sortCircle(content),candidates.map(n=>[names[shapes.indexOf(n)],s(n,320,145,105,colors[(i+3)%5])]),0,156));}
for(let i=0;i<5;i++){const target=shapes[i%4],other=shapes.find(n=>n!==target),color=colors[i],otherColor=colors[(i+1)%5];data.push(q('Што оди во средината?',venn(target,color,other,otherColor),[[target,color],[other,color],[target,otherColor],[other,otherColor]].map(([name,fill],j)=>[String(j+1),s(name,320,145,110,fill)]),0,156));}
for(const [cols,rows,row,col]of [[[colors[0],colors[1]],['circle','square'],0,0],[[colors[0],colors[1]],['circle','square'],0,1],[[colors[0],colors[1]],['circle','square'],1,0],[[colors[0],colors[1]],['circle','square'],1,1],[[colors[3],colors[4]],['triangle','rectangle'],0,1]]){const target={name:rows[row],color:cols[col]};data.push(q('Каде припаѓа обликот?',carroll(cols,rows,target),[0,1,2,3].map(cell=>[String(cell+1),carroll(cols,rows,target,cell)]),row*2+col,158));}

export const categories=[
 {id:'broevi-i-broenje',label:'Броеви и броење',sourcePages:'40–84; 101–123',questions:numbers},
 {id:'geometrija',label:'Геометрија',sourcePages:'9–39; 138–139',questions:geometry},
 {id:'operacii-so-broevi',label:'Операции со броеви',sourcePages:'40–100; 124–137',questions:operations},
 {id:'merenje',label:'Мерење',sourcePages:'9–24; 140–155',questions:measurement},
 {id:'rabota-so-podatoci',label:'Работа со податоци',sourcePages:'156–158',questions:data},
];
