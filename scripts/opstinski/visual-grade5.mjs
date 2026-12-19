import { analyzeSegments } from './geometry-checks.mjs';
const EPS=1e-7,BLUE='#dbeafe',INK='#17324d',DARK='#2563eb',GREEN='#dcfce7',RED='#fecaca';
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=n=>String(Math.round(n*100)/100).replace('.',',');
const text=(x,y,v,size=22,fill=INK,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Arial,sans-serif" font-size="${size}" fill="${fill}">${esc(v)}</text>`;
const line=(x1,y1,x2,y2,stroke=INK,width=2,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const rect=(x,y,w,h,fill=BLUE,stroke=INK,width=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const polygon=(pts,fill=BLUE,stroke=INK,width=2)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
const circle=(x,y,r,fill='white',stroke=INK,width=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const dimH=(a,b,y,v)=>line(a,y,b,y)+line(a,y-5,a,y+5)+line(b,y-5,b,y+5)+text((a+b)/2,y-10,v);
const dimV=(x,a,b,v,tx=x+34)=>line(x,a,x,b)+line(x-5,a,x+5,a)+line(x-5,b,x+5,b)+text(tx,(a+b)/2+7,v);
const sum=a=>a.reduce((x,y)=>x+y,0),choose2=n=>n*(n-1)/2;
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a.reduce((total,v,i)=>total+v*b[i],0);
const pointKey=p=>p.map(v=>Math.round(v*1e7)/1e7).join(',');
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<EPS);
const perimeter=p=>sum(p.map((v,i)=>{const q=p[(i+1)%p.length];return Math.hypot(v[0]-q[0],v[1]-q[1]);}));
const area=p=>Math.abs(sum(p.map((v,i)=>{const q=p[(i+1)%p.length];return v[0]*q[1]-v[1]*q[0];})))/2;
function choices(answer,candidates,unit=''){
  const suffix=unit?` ${unit}`:'',correct=`${fmt(answer)}${suffix}`,wrong=[];
  const accept=n=>{if(!Number.isFinite(n)||n<0)return;const s=`${fmt(n)}${suffix}`;if(s!==correct&&!wrong.includes(s))wrong.push(s);};
  candidates.forEach(accept);const step=Math.max(1,Math.ceil(Math.abs(answer)/12));for(let k=1;wrong.length<3;k++)accept(answer+k*step);
  return{correct,wrong:wrong.slice(0,3)};
}
function intersectionPoints(segments){
  const points=new Map(),add=p=>points.set(pointKey(p),p);for(const[a,b]of segments){add(a);add(b);}
  for(let i=0;i<segments.length;i++){const[a,b]=segments[i],u=sub(b,a);for(let j=i+1;j<segments.length;j++){const[c,d]=segments[j],v=sub(d,c),det=cross(u,v);if(Math.abs(det)<EPS)continue;const ca=sub(c,a),t=cross(ca,v)/det,s=cross(ca,u)/det;if(t>=-EPS&&t<=1+EPS&&s>=-EPS&&s<=1+EPS)add([a[0]+t*u[0],a[1]+t*u[1]]);}}
  return[...points.values()];
}
function covered(a,b,segments){
  const dir=sub(b,a),len=dot(dir,dir),intervals=[];
  for(const[c,d]of segments){if(Math.abs(cross(dir,sub(c,a)))>EPS||Math.abs(cross(dir,sub(d,a)))>EPS)continue;let x=dot(sub(c,a),dir)/len,y=dot(sub(d,a),dir)/len;if(x>y)[x,y]=[y,x];x=Math.max(0,x);y=Math.min(1,y);if(y>=x-EPS)intervals.push([x,y]);}
  intervals.sort((a,b)=>a[0]-b[0]);let reach=0;for(const[lo,hi]of intervals){if(lo>reach+EPS)return false;reach=Math.max(reach,hi);if(reach>=1-EPS)return true;}return false;
}
// Two independent square enumerators: using adjacent sides, and using diagonals.
function ownSquareCount(segments){
  const p=intersectionPoints(segments),lookup=new Set(p.map(pointKey)),found=new Map();
  for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){const a=p[i],b=p[j],v=sub(b,a);for(const sign of[-1,1]){const r=[-sign*v[1],sign*v[0]],c=[b[0]+r[0],b[1]+r[1]],d=[a[0]+r[0],a[1]+r[1]];if(!lookup.has(pointKey(c))||!lookup.has(pointKey(d)))continue;if(!covered(a,b,segments)||!covered(b,c,segments)||!covered(c,d,segments)||!covered(d,a,segments))continue;found.set([a,b,c,d].map(pointKey).sort().join('|'),Math.abs(v[0])<EPS||Math.abs(v[1])<EPS);}}
  return{total:found.size,upright:[...found.values()].filter(Boolean).length,tilted:[...found.values()].filter(v=>!v).length};
}
function squareCountByDiagonals(segments){
  const p=intersectionPoints(segments),lookup=new Set(p.map(pointKey)),found=new Set();
  for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){const a=p[i],c=p[j],mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2,dx=(c[0]-a[0])/2,dy=(c[1]-a[1])/2,b=[mx-dy,my+dx],d=[mx+dy,my-dx];if(!lookup.has(pointKey(b))||!lookup.has(pointKey(d)))continue;if([[a,b],[b,c],[c,d],[d,a]].every(([x,y])=>covered(x,y,segments)))found.add([a,b,c,d].map(pointKey).sort().join('|'));}
  return found.size;
}
function boundarySegments(cells){
  const edges=new Map();for(const[x,y]of cells)for(const[a,b]of[[[x,y],[x+1,y]],[[x+1,y],[x+1,y+1]],[[x+1,y+1],[x,y+1]],[[x,y+1],[x,y]]]){const k=[pointKey(a),pointKey(b)].sort().join('|');if(edges.has(k))edges.delete(k);else edges.set(k,[a,b]);}return[...edges.values()];
}
function drawCells(cells,unit=31,x=130,y=55){return cells.map(([a,b])=>rect(x+a*unit,y+b*unit,unit,unit,BLUE,'#7f9db9',1)).join('')+boundarySegments(cells).map(([a,b])=>line(x+a[0]*unit,y+a[1]*unit,x+b[0]*unit,y+b[1]*unit,INK,3)).join('');}
function rectanglePartitionSVG(tl,tr,bl,br,options={}){
  const{leftWidth,totalHeight,shade='br',geometry=[4,3,4,4]}=options;
  const[a,b,c,d]=geometry,s=Math.min(350/(a+c),195/(b+d)),x=310-(a+c)*s/2,y=160-(b+d)*s/2;
  const cells=[['tl',x,y,a*s,b*s,tl],['tr',x+a*s,y,c*s,b*s,tr],['bl',x,y+b*s,a*s,d*s,bl],['br',x+a*s,y+b*s,c*s,d*s,br]];let svg='';
  for(const[name,xx,yy,w,h,label]of cells){svg+=rect(xx,yy,w,h,name===shade?'#93c5fd':'white');if(label!=null)svg+=text(xx+w/2,yy+h/2+8,label);}
  if(leftWidth!=null)svg+=dimH(x,x+a*s,282,`${leftWidth} cm`);if(totalHeight!=null)svg+=dimV(510,y,y+(b+d)*s,`${totalHeight} cm`,566);return svg;
}
const overlapOutline=(a,b,p,q)=>[[0,0],[a,0],[a,a-q],[a-p+b,a-q],[a-p+b,a-q+b],[a-p,a-q+b],[a-p,a],[0,a]];
function overlapSVG(a,b,p,q,caption,showSides=true){
  const s=Math.min(280/(a+b-p),195/(a+b-q)),x=145,y=60,bx=x+(a-p)*s,by=y+(a-q)*s,ovx=bx+p*s/2,ovy=by+q*s/2;
  let svg=rect(x,y,a*s,a*s)+rect(bx,by,b*s,b*s,'#bfdbfe')+rect(bx,by,p*s,q*s,'#60a5fa')+line(ovx,ovy,492,95)+text(515,78,`${p*q} cm²`);
  if(showSides)svg+=dimH(x,x+a*s,47,`${a} cm`)+dimV(bx+b*s+20,by,by+b*s,`${b} cm`,bx+b*s+68)+dimH(bx,bx+p*s,by-16,`${p} cm`);
  if(caption)svg+=text(320,282,caption);return svg;
}
function voxelSVG(heights){
  const s=26,origin=[310,285],project=(x,y,z)=>[origin[0]+(x-y)*s,origin[1]-(x+y)*s/2-z*s],has=(x,y,z)=>x>=0&&y>=0&&x<5&&y<5&&z>=0&&z<heights[x][y],faces=[];
  const face=(points,fill)=>faces.push({points:points.map(p=>project(...p)),fill,avg:points.reduce((a,p)=>a+p[0]+p[1]-p[2],0)/points.length});
  for(let x=0;x<5;x++)for(let y=0;y<5;y++)for(let z=0;z<heights[x][y];z++){
    if(!has(x-1,y,z))face([[x,y,z],[x,y+1,z],[x,y+1,z+1],[x,y,z+1]],'#93c5fd');
    if(!has(x,y-1,z))face([[x,y,z],[x+1,y,z],[x+1,y,z+1],[x,y,z+1]],'#bfdbfe');
    if(!has(x,y,z+1))face([[x,y,z+1],[x+1,y,z+1],[x+1,y+1,z+1],[x,y+1,z+1]],'#eff6ff');
  }
  return faces.sort((a,b)=>b.avg-a.avg).map(f=>polygon(f.points,f.fill,INK,1.1)).join('');
}
const neg=a=>a.map(v=>-v);
function foldNormals(cells){
  const lookup=new Map(cells.map((p,i)=>[pointKey(p),i])),orientations=new Map([[0,{u:[1,0,0],v:[0,1,0],n:[0,0,1]}]]),queue=[0];
  for(let head=0;head<queue.length;head++){const index=queue[head],[x,y]=cells[index],o=orientations.get(index);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=lookup.get(pointKey([x+dx,y+dy]));if(j==null||orientations.has(j))continue;let next;if(dx===1)next={u:neg(o.n),v:o.v,n:o.u};if(dx===-1)next={u:o.n,v:o.v,n:neg(o.u)};if(dy===1)next={u:o.u,v:neg(o.n),n:o.v};if(dy===-1)next={u:o.u,v:o.n,n:neg(o.v)};orientations.set(j,next);queue.push(j);}}
  return cells.map((_,i)=>orientations.get(i)?.n);
}
function clockSVG(hour,minute){
  const cx=320,cy=155;let svg=circle(cx,cy,112);
  for(let i=1;i<=12;i++){const a=i*Math.PI/6-Math.PI/2;svg+=text(cx+Math.cos(a)*91,cy+Math.sin(a)*91+8,i,23)+line(cx+Math.cos(a)*103,cy+Math.sin(a)*103,cx+Math.cos(a)*110,cy+Math.sin(a)*110);}
  const ma=minute*Math.PI/30-Math.PI/2,ha=(hour%12+minute/60)*Math.PI/6-Math.PI/2;
  return svg+line(cx,cy,cx+Math.cos(ma)*79,cy+Math.sin(ma)*79,DARK,5)+line(cx,cy,cx+Math.cos(ha)*54,cy+Math.sin(ha)*54,INK,7)+circle(cx,cy,5,INK);
}

export function buildVisualGrade5(){
  const output=[];
  const add=(family,i,prompt,answer,candidates,solution,verify,visual,imageAlt,unit='',audit)=>output.push({id:`g5-visual-${family}-${i+1}`,family,prompt,...choices(answer,candidates,unit),solution,verify:Boolean(verify),visual,imageAlt,...(audit?{audit}:{})});
  [[12,8,2],[14,9,3],[16,10,4],[18,11,5],[20,12,6]].forEach(([w,h,side],i)=>{
    const remaining=w*h-side*side,answer=2*(w+h)+2*side,p=[[0,0],[3,0],[3,side],[3+side,side],[3+side,0],[w,0],[w,h],[0,h]],s=Math.min(350/w,175/h),x=310-w*s/2,y=80;
    const svg=polygon(p.map(([a,b])=>[x+a*s,y+b*s]))+dimH(x,x+w*s,60,`${w} cm`)+dimV(x+w*s+23,y,y+h*s,`${h} cm`,x+w*s+69)+text(310,y+h*s*.75,`S = ${remaining} cm²`);
    add('square-notch',i,'Од правоаголникот е отсечен квадратен засек, а во обоениот дел е запишана преостанатата плоштина. Колкав е периметарот на обоената фигура?',answer,[2*(w+h),answer+2*side,answer-4*side],`Засекот има плоштина ${w*h} − ${remaining} = ${side*side} cm² и страна ${side} cm. Периметарот е ${2*(w+h)} + 2 · ${side} = ${answer} cm.`,Math.abs(area(p)-remaining)<EPS&&Math.abs(perimeter(p)-answer)<EPS,svg,`Правоаголник ${w} на ${h} cm со квадратен засек; преостанатата плоштина е ${remaining} cm².`,'cm');
  });
  [[12,16],[15,25],[18,27],[20,25],[24,36]].forEach(([a,l],i)=>{
    const w=a*a/l,answer=2*(l+w),rh=190*w/l,ry=152-rh/2,svg=rect(70,75,155,155,GREEN)+dimH(70,225,58,`${a} cm`)+line(255,152,350,152,INK,3)+polygon([[350,152],[339,146],[339,158]],INK)+rect(385,ry,190,rh)+dimH(385,575,ry-17,`${l} cm`)+text(320,277,'Двете фигури имаат еднаква плоштина.');
    add('equal-area-rearrangement',i,'Квадратот е претворен во правоаголник без промена на плоштината. Користејќи ги означените должини, одреди го периметарот на правоаголникот.',answer,[4*a,2*l+a,l+w],`Плоштината е ${a*a} cm². Другата страна е ${a*a} : ${l} = ${w} cm. Периметарот е ${answer} cm.`,w*l===a*a&&perimeter([[0,0],[l,0],[l,w],[0,w]])===answer,svg,`Квадрат со страна ${a} cm и правоаголник со должина ${l} cm; плоштините се еднакви.`,'cm');
  });
  [[10,4],[12,5],[14,6],[15,7],[18,8]].forEach(([w,h],i)=>{
    const s=w*h,answer=4*(w+h),scale=Math.min(440/(w+Math.sqrt(3)*h),240/(h+Math.sqrt(3)*w)),pw=w*scale,ph=h*scale,x1=320-pw/2,x2=320+pw/2,y1=160-ph/2,y2=160+ph/2,a=Math.sqrt(3)*pw/2,b=Math.sqrt(3)*ph/2;
    const dx=x2+b+22;
    const svg=polygon([[x1,y1],[320,y1-a],[x2,y1]])+polygon([[x2,y1],[x2+b,160],[x2,y2]])+polygon([[x2,y2],[320,y2+a],[x1,y2]])+polygon([[x1,y2],[x1-b,160],[x1,y1]])+rect(x1,y1,pw,ph,'white')+text(320,167,`${s} cm²`)+line(x2,y1,dx,y1,'#8599ad',1)+line(x2,y2,dx,y2,'#8599ad',1)+dimV(dx,y1,y2,`${h} cm`,dx+45);
    add('four-equilateral-attachments',i,'На секоја страна од белиот правоаголник е прикачен рамностран триаголник. Во правоаголникот е запишана неговата плоштина. Колкав е периметарот на целата фигура?',answer,[2*(w+h),3*(w+h),4*w+2*h],`Другата страна на правоаголникот е ${s} : ${h} = ${w} cm. Секоја основа се заменува со две еднакви надворешни страни: 4 · (${w} + ${h}) = ${answer} cm.`,s/h===w&&2*sum([w,h,w,h])===answer,svg,`Правоаголник со плоштина ${s} cm² и страна ${h} cm; на сите четири страни има надворешни рамнострани триаголници.`,'cm');
  });
  [2,3,4,5,6].forEach((k,i)=>{
    const answer=12*k,left=[[210,76],[320,76],[265,171]],central=[[320,76],[265,171],[375,171]];
    const svg=polygon(left)+polygon([[320,76],[430,76],[375,171]])+polygon([[265,171],[375,171],[320,266]])+polygon(central,'white')+line(265,76,292.5,123.5)+line(292.5,123.5,237.5,123.5)+line(237.5,123.5,265,76)+line(240,94,125,78)+text(91,65,`${k} cm²`);
    add('equilateral-midpoint-areas',i,'На трите страни на белиот рамностран триаголник се прикачени еднакви рамнострани триаголници. Во левиот се поврзани средините на страните. Колкава е вкупната сина плоштина според означеното мало триаголниче?',answer,[3*k,4*k,16*k],`Средините создаваат 4 еднакви делови. Еден голем триаголник има плоштина ${4*k} cm², па трите сини имаат ${answer} cm².`,Math.abs(area(left)/area([[210,76],[265,76],[237.5,123.5]])-4)<EPS&&answer===12*k,svg,`Три еднакви рамнострани триаголници околу бел централен; едно од четирите мали триаголничиња во левиот има плоштина ${k} cm².`,'cm²');
  });
  [[7,5,2,2,2,1,2],[8,5,3,2,2,1,3],[8,6,2,3,3,1,2],[9,6,3,2,2,2,3],[9,7,2,3,3,2,2]].forEach(([w,h,cw,ch,lw,lh,u],i)=>{
    const cells=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(x>=w-cw&&y<ch||x<lw&&y>=h-lh)continue;cells.push([x,y]);}const count=cells.length,answer=count*u*u,size=Math.min(31,205/h);
    const svg=drawCells(cells,size,115,48)+rect(467,94,49,49,'white')+dimH(467,516,165,`${u} cm`)+text(492,210,'Мало')+text(492,238,'квадратче');
    add('setback-grid-areas',i,'Колкава е плоштината на неправилната обоена фигура? Страната на едно мало квадратче е прикажана десно.',answer,[count*u,w*h*u*u,(count+cw)*u*u],`Фигурата има ${count} квадратчиња, секое со плоштина ${u*u} cm². Вкупно: ${answer} cm².`,count===w*h-cw*ch-lw*lh&&count===sum(Array.from({length:w},(_,x)=>cells.filter(p=>p[0]===x).length)),svg,`Ортогонална фигура со горен десен и долен лев засек; малото квадратче има страна ${u} cm.`,'cm²',{cells,expected:{area:count}});
  });
  [[4,4,3,2],[5,5,3,3],[6,5,4,3],[7,5,4,4],[8,6,4,3]].forEach((rows,i)=>{
    const cells=rows.flatMap((w,y)=>Array.from({length:w},(_,x)=>[x,y])),exists=new Set(cells.map(pointKey)),counts=[];
    for(let k=1;k<=rows.length;k++){let count=0;for(let y=0;y+k<=rows.length;y++)for(let x=0;x+k<=rows[0];x++){let full=true;for(let yy=y;yy<y+k;yy++)for(let xx=x;xx<x+k;xx++)if(!exists.has(pointKey([xx,yy])))full=false;if(full)count++;}counts.push(count);}
    const answer=sum(counts),edges=new Map();for(const[x,y]of cells)for(const[a,b]of[[[x,y],[x+1,y]],[[x+1,y],[x+1,y+1]],[[x,y+1],[x+1,y+1]],[[x,y],[x,y+1]]])edges.set([pointKey(a),pointKey(b)].sort().join('|'),[a,b]);const segments=[...edges.values()],scan=analyzeSegments(segments);
    add('staircase-all-squares',i,'Колку квадрати од сите големини се нацртани во целата скалеста мрежа?',answer,[cells.length,answer+rows.length,answer-counts[1]],`Според големината има ${counts.join(', ')} квадрати. Вкупно: ${answer}.`,scan.squares.length===answer,drawCells(cells,42,110,60),`Скалеста квадратна мрежа со редови од ${rows.join(', ')} квадратчиња.`,'',{segments,expected:{squares:answer}});
  });
  [[3,2,5,4],[4,3,6,5],[5,4,7,3],[6,5,8,7],[7,6,9,4]].forEach(([a,b,c,d],i)=>{
    const A=a*b,B=c*b,C=a*d,D=c*d,svg=rectanglePartitionSVG(`${A} cm²`,`${B} cm²`,`${C} cm²`,'?',{geometry:[a,b,c,d]});
    add('four-part-area-ratio',i,'Во три од четирите правоаголни полиња се запишани нивните плоштини. Колкава е плоштината на синото поле?',D,[C+B,D+a,C*b],`Односот на ширините е ${B} : ${A}. Долу важи истиот однос: ${C} · ${B} : ${A} = ${D} cm².`,A*D===B*C&&D===c*d,svg,`Горе лево ${A} cm², горе десно ${B} cm², долу лево ${C} cm²; долу десно е обоено.`,'cm²');
  });
  [[4,3,6,5],[5,4,7,6],[6,3,8,7],[7,5,9,4],[8,4,10,5]].forEach(([a,b,c,d],i)=>{
    const A=a*b,D=c*d,H=b+d,answer=c*b,svg=rectanglePartitionSVG(`${A} cm²`,'?',null,`${D} cm²`,{leftWidth:a,totalHeight:H,shade:'tr',geometry:[a,b,c,d]});
    add('partition-hidden-heights',i,'Користејќи ја означената ширина, вкупната висина и двете плоштини на сликата, одреди ја плоштината на горното сино поле.',answer,[D,A+D,c*H],`Горниот ред е висок ${A} : ${a} = ${b} cm, долниот ${H} − ${b} = ${d} cm. Десната колона е широка ${D} : ${d} = ${c} cm. Плоштината е ${answer} cm².`,A/a+D/c===H&&A/a*(D/d)===answer,svg,`Лева колона широка ${a} cm, цела висина ${H} cm, горе лево ${A} cm² и долу десно ${D} cm²; горе десно е обоено.`,'cm²');
  });
  [[8,6,2,3],[10,8,3,4],[12,9,4,5],[14,10,5,6],[16,12,6,7]].forEach(([a,b,p,q],i)=>{
    const answer=4*a+4*b-2*(p+q),outline=overlapOutline(a,b,p,q);
    add('overlapping-squares-boundary',i,'Двата квадрата имаат заеднички правоаголен дел со означена плоштина и една страна. Колкав е периметарот на нивната заедничка надворешна контура?',answer,[4*(a+b),4*(a+b)-2*p,4*(a+b)-4*(p+q)],`Другата страна на преклопот е ${p*q} : ${p} = ${q} cm. Надворешниот периметар е 4 · ${a} + 4 · ${b} − 2 · (${p} + ${q}) = ${answer} cm.`,Math.abs(perimeter(outline)-answer)<EPS&&Math.abs(area(outline)-(a*a+b*b-p*q))<EPS,overlapSVG(a,b,p,q,null),`Квадрати со страни ${a} и ${b} cm, преклопени во правоаголник со плоштина ${p*q} cm² и ширина ${p} cm.`,'cm');
  });
  [[12,8],[16,10],[20,12],[24,14],[28,16]].forEach(([w,h],i)=>{
    const P=2*(w+h),answer=w*h/8,scale=Math.min(350/w,160/h),pw=w*scale,ph=h*scale,x=320-pw/2,y=80,right=x+pw,bottom=y+ph;
    const svg=rect(x,y,pw,ph,'white')+polygon([[320,y],[right,y],[right,y+ph/2]])+line(320,y-5,320,y+5)+line(right-5,y+ph/2,right+5,y+ph/2)+text(x-12,y-8,'A')+text(right+12,y-8,'B')+text(right+12,bottom+20,'C')+text(x-12,bottom+20,'D')+text(320,y-11,'M')+text(right+25,y+ph/2+7,'N')+dimH(x,right,48,`${w} cm`)+text(320,282,`P(ABCD) = ${P} cm`);
    add('rectangle-midpoint-corner',i,'Во правоаголникот ABCD точките M и N се средини на AB и BC. Користејќи ги должината и периметарот означени на сликата, одреди ја плоштината на синиот триаголник MBN.',answer,[w*h/4,w*h/2,w*h/16],`BC = ${P} : 2 − ${w} = ${h} cm. Катетите се ${w/2} и ${h/2} cm. Триаголникот има плоштина ${answer} cm².`,Math.abs(area([[w/2,0],[w,0],[w,h/2]])-answer)<EPS&&2*(w+h)===P,svg,`Правоаголник ABCD со AB ${w} cm и периметар ${P} cm; M е средина на AB, N на BC, MBN е обоен.`,'cm²');
  });
  [[2,5,3,6,8],[3,6,4,5,9],[4,7,5,7,10],[5,8,6,8,11],[6,9,7,9,12]].forEach(([th,uw,rw,bh,lw],i)=>{
    const A=th*uw,B=rw*(th+bh),topSpan=uw+rw,bottomSpan=lw+rw,answer=lw*bh;
    const scale=Math.min(390/bottomSpan,185/(th+bh)),x=320-bottomSpan*scale/2,y=80,splitX=x+lw*scale,leftTop=x+(lw-uw)*scale,right=x+bottomSpan*scale,bottom=y+(th+bh)*scale;
    const svg=rect(leftTop,y,uw*scale,th*scale,'white')+rect(x,y+th*scale,lw*scale,bh*scale,'#93c5fd')+rect(splitX,y,rw*scale,(th+bh)*scale,'white')+text(leftTop+uw*scale/2,y+th*scale/2+7,`${A} cm²`)+text(splitX+rw*scale/2,y+(th+bh)*scale/2+7,`${B} cm²`)+text(x+lw*scale/2,y+th*scale+bh*scale/2+7,'?')+dimH(leftTop,right,60,`${topSpan} cm`)+dimH(x,right,bottom+30,`${bottomSpan} cm`)+dimV(leftTop-20,y,y+th*scale,`${th} cm`,leftTop-61);
    add('three-attached-rectangles',i,'Трите правоаголници се прилепени без преклопување. Користејќи ги запишаните плоштини и двете вкупни должини, одреди ја плоштината на синиот правоаголник.',answer,[uw*bh,lw*(th+bh),A+B],`Горниот лев е широк ${A} : ${th} = ${uw} cm. Десниот е широк ${topSpan} − ${uw} = ${rw} cm и висок ${B} : ${rw} = ${th+bh} cm. Синиот има висина ${bh} cm и ширина ${bottomSpan} − ${rw} = ${lw} cm. Плоштината е ${answer} cm².`,A/th===uw&&topSpan-uw===rw&&B/rw-th===bh&&(bottomSpan-rw)*bh===answer,svg,`Горе лево ${A} cm² со висина ${th} cm, десно ${B} cm²; горен распон ${topSpan} cm и долен ${bottomSpan} cm. Долу лево е обоено.`,'cm²');
  });
  [[4,[1,2]],[5,[1.5,2.5]],[5,[.5,1.5,2.5]],[6,[1,2,3]],[6,[.75,1.5,3]]].forEach(([n,radii],i)=>{
    const inside=([x,y])=>x>=-EPS&&y>=-EPS&&x<=n+EPS&&y<=n+EPS&&x+y>=1-EPS&&x+y<=2*n-1+EPS&&x-y<=n-1+EPS&&y-x<=n-1+EPS,segments=[];
    for(let y=0;y<=n;y++)for(let x=0;x<n;x++)if(inside([x,y])&&inside([x+1,y]))segments.push([[x,y],[x+1,y]]);
    for(let x=0;x<=n;x++)for(let y=0;y<n;y++)if(inside([x,y])&&inside([x,y+1]))segments.push([[x,y],[x,y+1]]);
    segments.push([[0,1],[1,0]],[[n-1,0],[n,1]],[[n,n-1],[n-1,n]],[[1,n],[0,n-1]]);const mid=n/2;
    for(const r of radii){const p=[[mid,mid-r],[mid+r,mid],[mid,mid+r],[mid-r,mid]];for(let k=0;k<4;k++)segments.push([p[k],p[(k+1)%4]]);}
    const scan=analyzeSegments(segments),own=ownSquareCount(segments),answer=scan.squares.length,size=225/n;
    const svg=segments.map(([a,b])=>line(205+a[0]*size,45+a[1]*size,205+b[0]*size,45+b[1]*size,INK,1.8)).join('');
    add('clipped-grid-tilted-squares',i,'Колку квадрати од сите големини има во мрежата со отсечени агли и додадени дијагонални линии? Број ги и накосените квадрати.',answer,[own.upright,answer+radii.length,answer-own.tilted+radii.length],`Има ${own.upright} исправени и ${own.tilted} накосени квадрати. Вкупно: ${answer}.`,own.total===answer&&squareCountByDiagonals(segments)===answer,svg,`Квадратна мрежа ${n} на ${n} со отсечени агли и ${radii.length} вложени дијагонални квадратни контури.`,'',{segments,expected:{squares:answer}});
  });
  [[2,[1,2,3,2,2]],[5,[0,1,2,1,1]],[3,[2,1,1,3,3]],[5,[1,2,1,2,1]],[4,[1,1,2,2,4]]].forEach(([depth,removedHeights],i)=>{
    const heights=Array.from({length:5},(_,x)=>Array.from({length:5},(_,y)=>y<depth?5-removedHeights[x]:5)),removed=depth*sum(removedHeights),answer=removed*100/125;let remaining=0;
    for(let x=0;x<5;x++)for(let y=0;y<5;y++)for(let z=0;z<5;z++)if(z<heights[x][y])remaining++;
    const svg=voxelSVG(heights)+text(111,70,'5 × 5 × 5')+text(524,104,'Длабочина')+text(524,133,`на засеците: ${depth}`)+text(524,161,'мали коцки');
    add('notched-cube-percent',i,'Од полна коцка 5 × 5 × 5 се отстранети горни предни „скали“ како на сликата. Сите засеци имаат означена длабочина и нема скриени шуплини. Колкав процент од почетната коцка е отстранет?',answer,[removed,remaining/125*100,answer+4],`По петте предни столба недостигаат ${removedHeights.join(', ')} коцки по висина. Во длабочина се ${depth}, па недостигаат ${removed}. Од 125 коцки тоа се ${fmt(answer)}%.`,remaining+removed===125&&sum(heights.flat())===remaining&&Number.isInteger(answer),svg,`Почетна коцка 5 на 5 на 5 со горни предни скалести засеци длабоки ${depth} единични коцки.`,'%');
  });
  [[4,3,5],[5,4,6],[6,5,7],[7,4,8],[8,5,9]].forEach(([a,b,c],i)=>{
    const front=a*c,base=a*b,answer=a*b*c,scale=Math.min(430/(2*a+2*b),220/(c+2*b)),x=320-(a+b)*scale,y=55,fy=y+b*scale,fx=x+b*scale;
    const svg=rect(x,fy,b*scale,c*scale,'#f1f5f9')+rect(fx,fy,a*scale,c*scale)+rect(fx+a*scale,fy,b*scale,c*scale,'#f1f5f9')+rect(fx+(a+b)*scale,fy,a*scale,c*scale,'#f1f5f9')+rect(fx,y,a*scale,b*scale,'#f1f5f9')+rect(fx,fy+c*scale,a*scale,b*scale,GREEN)+text(fx+a*scale/2,fy+c*scale/2+7,`${front} cm²`)+text(fx+a*scale/2,fy+c*scale+b*scale/2+7,`${base} cm²`)+dimH(fx,fx+a*scale,41,`${a} cm`);
    add('cuboid-net-volume',i,'На сликата е мрежа на квадар. Користејќи го означениот раб и двете запишани плоштини, одреди го волуменот на квадарот.',answer,[front*base,2*(front+base),a*(b+c)],`Другите рабови се ${front} : ${a} = ${c} cm и ${base} : ${a} = ${b} cm. Волуменот е ${a} · ${b} · ${c} = ${answer} cm³.`,front/a===c&&base/a===b&&front*base/a===answer,svg,`Мрежа на квадар со раб ${a} cm и соседни лица со плоштини ${front} и ${base} cm².`,'cm³');
  });
  [[1,1,[2,5,1,6,3,4]],[1,2,[4,1,6,2,5,3]],[0,2,[3,6,2,5,1,4]],[2,3,[5,2,4,1,6,3]],[0,3,[6,3,5,4,2,1]]].forEach(([tx,bx,numbers],i)=>{
    const cells=[[0,1],[1,1],[2,1],[3,1],[tx,0],[bx,2]],normals=foldNormals(cells),targetIndex=i%4,target=numbers[targetIndex],opposite=normals.findIndex(n=>same(n,neg(normals[targetIndex]))),answer=numbers[opposite];let svg='';
    for(let j=0;j<cells.length;j++){const[x,y]=cells[j],xx=195+x*62,yy=62+y*62;svg+=rect(xx,yy,62,62,j===targetIndex?'#93c5fd':'white')+text(xx+31,yy+41,numbers[j],28);}
    add('cube-net-opposite-faces',i,`Мрежата се превиткува во коцка. Кој број ќе биде на страната спроти синото лице со број ${target}?`,answer,numbers.filter(n=>n!==answer&&n!==target),`По превиткувањето лицето ${target} е спроти лицето ${answer}.`,new Set(normals.map(pointKey)).size===6&&opposite>=0&&dot(normals[targetIndex],normals[opposite])===-1,svg,`Мрежа со шест лица означени со ${numbers.join(', ')}; лицето ${target} е сино.`);
  });
  [[16,2,3],[20,3,2],[24,4,3],[28,5,4],[32,6,5]].forEach(([L,a,b],i)=>{
    const answer=L*L-4*a*b,scale=140/(L/2),cw=a*scale,ch=b*scale;
    const svg=rect(70,70,180,180,'#f8fafc')+line(160,70,160,250,'#64748b',2,'stroke-dasharray="7 5"')+line(70,160,250,160,'#64748b',2,'stroke-dasharray="7 5"')+text(179,152,'O')+dimH(70,250,55,`${L} cm`)+line(280,150,375,150,INK,3)+polygon([[375,150],[363,143],[363,157]],INK)+rect(415,80,140,140)+rect(555-cw,220-ch,cw,ch,RED)+text(573,242,'O')+dimH(555-cw,555,220-ch-13,`${a} cm`)+dimV(569,220-ch,220,`${b} cm`,604);
    add('folded-paper-central-cut',i,'Квадратниот лист е превиткан по двете испрекинати линии. O е аголот кај двете превиткувања. Од O е отсечено црвеното правоаголниче. Колкава плоштина ќе остане по отворањето на листот?',answer,[L*L-a*b,L*L-2*a*b,(L/2)**2-a*b],`Има 4 слоја. По отворањето отворот е ${2*a} на ${2*b} cm, со плоштина ${4*a*b} cm². Остануваат ${answer} cm².`,a<L/2&&b<L/2&&area([[0,0],[2*a,0],[2*a,2*b],[0,2*b]])===4*a*b&&answer+4*a*b===L*L,svg,`Квадратен лист со страна ${L} cm, две средни линии и отсек ${a} на ${b} cm во аголот O на четирислојниот лист.`,'cm²');
  });
  [[2,20,40],[3,5,25],[4,25,35],[7,15,15],[9,40,20]].forEach(([hour,minute,elapsed],i)=>{
    const total=hour*60+minute+elapsed,h=Math.floor(total/60)%12,m=total%60,raw=Math.abs(30*h+m/2-6*m),answer=Math.min(raw,360-raw),ticks=Math.abs(h*60+m-12*m),independent=Math.min(ticks/2,360-ticks/2);
    add('clock-hands-after-time',i,`Часовникот на сликата работи точно. По ${elapsed} минути, колкав ќе биде помалиот агол меѓу стрелките?`,answer,[Math.abs(30*h-6*m),180-answer,answer+30],`Сега е ${hour}:${String(minute).padStart(2,'0')}, а потоа ${h||12}:${String(m).padStart(2,'0')}. Помалиот агол ќе биде ${fmt(answer)}°.`,independent===answer&&answer>=0&&answer<=180,clockSVG(hour,minute),'Аналоген часовник со прикажани часовна и минутна стрелка.','°');
  });
  [[4,2],[5,2],[6,3],[7,3],[8,4]].forEach(([rays,levels],i)=>{
    const segments=[];for(let k=0;k<rays;k++)segments.push([[0,0],[k,1]]);for(let j=1;j<=levels;j++){const t=j/levels;segments.push([[0,t],[(rays-1)*t,t]]);}
    const answer=choose2(rays)*levels,scan=analyzeSegments(segments),project=([x,y])=>[320+(x-(rays-1)*y/2)*430/(rays-1),48+y*210];let svg='';
    for(const[a,b]of segments)svg+=line(...project(a),...project(b),INK,2);svg+=text(320,35,'A');
    add('apex-parallel-triangle-network',i,'Колку триаголници од сите големини има на сликата? Број ги и оние чии основи лежат на внатрешните паралелни линии.',answer,[choose2(rays),(rays-1)*levels,choose2(rays-1)*levels],`Се избираат две од ${rays} отсечки од A и една од ${levels} паралелни основи: ${choose2(rays)} · ${levels} = ${answer}.`,scan.triangles.length===answer,svg,`Триаголна мрежа со ${rays} отсечки од A и ${levels-1} внатрешни линии паралелни на основата.`,'',{segments,expected:{triangles:answer}});
  });
  [[3,2],[4,2],[5,2],[5,3],[5,4]].forEach(([r,c],i)=>{
    const segments=[],p=(u,v)=>[u+v,u-v];for(let u=0;u<=r;u++)segments.push([p(u,0),p(u,c)]);for(let v=0;v<=c;v++)segments.push([p(0,v),p(r,v)]);
    const answer=choose2(r+1)*choose2(c+1),scan=analyzeSegments(segments),scale=Math.min(27,220/(r+c)),x0=320-(r+c)*scale/2,y0=155-(r-c)*scale/2,project=([x,y])=>[x0+x*scale,y0+y*scale];
    let svg=polygon([p(0,0),p(r,0),p(r,c),p(0,c)].map(project),'#eff6ff');for(const[a,b]of segments)svg+=line(...project(a),...project(b),INK,2);
    add('tilted-grid-all-rectangles',i,'Колку правоаголници од сите големини се образувани во накосената мрежа? И квадратите се бројат како правоаголници.',answer,[r*c,choose2(r+1)+choose2(c+1),choose2(r)*choose2(c)],`Во насоките има ${r+1} и ${c+1} линии. Се избираат по две: ${choose2(r+1)} · ${choose2(c+1)} = ${answer}.`,scan.rectangles.length===answer&&dot(sub(p(1,0),p(0,0)),sub(p(0,1),p(0,0)))===0,svg,`Накосена мрежа со ${r} на ${c} мали квадратни полиња.`,'',{segments,expected:{rectangles:answer}});
  });
  [[8,3],[10,4],[12,5],[14,6],[16,7]].forEach(([a,o],i)=>{
    const P=8*a-4*o,overlap=o*o,answer=2*a*a-overlap,outline=overlapOutline(a,a,o,o),svg=overlapSVG(a,a,o,o,`Надворешен периметар: ${P} cm`,false);
    add('equal-squares-union-from-boundary',i,'Двата еднакви квадрата се преклопуваат во квадрат со означена плоштина. Користејќи го надворешниот периметар, одреди ја плоштината на целата обоена фигура.',answer,[2*a*a,a*a-overlap,2*a*a-2*overlap],`Преклопот има страна ${o} cm. Од 8a − 4 · ${o} = ${P} следува a = ${a} cm. Плоштината е 2 · ${a*a} − ${overlap} = ${answer} cm².`,Math.abs(perimeter(outline)-P)<EPS&&Math.abs(area(outline)-answer)<EPS&&(P+4*Math.sqrt(overlap))/8===a,svg,`Еднакви преклопени квадрати со квадратен преклоп ${overlap} cm² и надворешен периметар ${P} cm.`,'cm²');
  });
  if(output.length!==100)throw Error(`Expected100 visual questions, got ${output.length}`);
  const failed=output.filter(q=>!q.verify);if(failed.length)throw Error(`Geometry verification failed: ${failed.map(q=>q.id).join(',')}`);
  return output;
}
