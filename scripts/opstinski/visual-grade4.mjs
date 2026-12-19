import { analyzeSegments, unitCellStats, shoelaceArea } from './geometry-checks.mjs';
const INK='#194370',BLUE='#dceafd',PURPLE='#8970d9',EPS=1e-7;
const xml=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const text=(x,y,s,size=24,anchor='middle',fill=INK)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Arial,sans-serif" font-size="${size}" fill="${fill}">${xml(s)}</text>`;
const line=(a,b,color=INK,width=3,extra='')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
const polygon=(p,fill=BLUE,color=INK,width=3)=>`<polygon points="${p.map(q=>q.join(',')).join(' ')}" fill="${fill}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round"/>`;
const circle=(x,y,r=4,fill=INK)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const key=p=>p.map(v=>Math.round(v*1e7)/1e7).join(',');
const edgeKey=(a,b)=>[key(a),key(b)].sort().join('|');
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),neg=a=>a.map(v=>-v);
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
function entry(family,i,prompt,answer,wrong,visual,solution,verify=true,audit){
  if(!verify)throw Error(`Geometry verification failed: ${family}/${i}`);
  const correct=String(answer);wrong=wrong.map(String);
  if(wrong.length!==3||new Set([correct,...wrong]).size!==4)throw Error(`Invalid choices: ${family}/${i}`);
  return{id:`visual-4-${family}-${i+1}`,family,prompt,correct,wrong,solution,verify:true,visual:`<rect width="640" height="320" fill="white"/>${visual}`,imageAlt:'Геометриски цртеж со означените димензии, поделби и обоени делови потребни за задачата.',...(audit?{audit}:{})};
}
function numeric(family,i,prompt,answer,unit,visual,solution,verify=true,audit){
  const wrong=[-2,-1,1,2,3,-3,4,-4].map(d=>answer+d).filter(n=>n>=0&&n!==answer).slice(0,3);
  return entry(family,i,prompt,`${answer}${unit}`,wrong.map(v=>`${v}${unit}`),visual,solution,verify,audit);
}
const cellsFromRows=rows=>rows.flatMap((r,y)=>[...r].flatMap((c,x)=>c==='#'?[[x,y]]:[]));
function boundaryEdges(cells){
  const edges=new Map();
  for(const[x,y]of cells){const p=[[x,y],[x+1,y],[x+1,y+1],[x,y+1]];for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4],reverse=`${key(b)}>${key(a)}`;if(edges.has(reverse))edges.delete(reverse);else edges.set(`${key(a)}>${key(b)}`,[a,b]);}}
  return[...edges.values()];
}
const perimeterByNeighbours=cells=>unitCellStats(cells).perimeter;
function cellPicture(cells,unit=null,grid=true){
  const xs=cells.map(p=>p[0]),ys=cells.map(p=>p[1]),xmin=Math.min(...xs),xmax=Math.max(...xs)+1,ymin=Math.min(...ys),ymax=Math.max(...ys)+1;
  const s=Math.min(50,390/(xmax-xmin),220/(ymax-ymin));
  const map=([x,y])=>[320+(x-(xmin+xmax)/2)*s,150+(y-(ymin+ymax)/2)*s];
  let svg=cells.map(([x,y])=>{const[p,q]=map([x,y]);return`<rect x="${p}" y="${q}" width="${s}" height="${s}" fill="${BLUE}" stroke="${grid?'#86a5c5':BLUE}" stroke-width="${grid?1.3:.3}"/>`;}).join('');
  svg+=boundaryEdges(cells).map(([a,b])=>line(map(a),map(b),INK,3.3)).join('');
  if(unit!==null)svg+=line([85,285],[85+s,285],INK,2)+line([85,280],[85,290],INK,2)+line([85+s,280],[85+s,290],INK,2)+text(85+s/2,310,`${unit} cm`,22);
  return svg;
}
function corners(cells){
  const edges=boundaryEdges(cells),next=new Map(edges.map(([a,b])=>[key(a),b])),start=edges[0][0],points=[start];let p=next.get(key(start));
  while(key(p)!==key(start)){points.push(p);p=next.get(key(p));if(!p||points.length>edges.length+1)throw Error('Invalid boundary');}
  let convex=0,concave=0;for(let i=0;i<points.length;i++){const c=cross(sub(points[i],points[(i+points.length-1)%points.length]),sub(points[(i+1)%points.length],points[i]));if(c>0)convex++;if(c<0)concave++;}
  return{convex,concave};
}
function networkPicture(segments,labels=[]){
  const points=segments.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
  const s=Math.min(480/(xmax-xmin),225/(ymax-ymin)),map=([x,y])=>[320+(x-(xmin+xmax)/2)*s,155+(y-(ymin+ymax)/2)*s];
  return segments.map(([a,b])=>line(map(a),map(b),INK,2.7)).join('')+labels.map(([p,label,dx=0,dy=0])=>{const q=map(p);return circle(...q,3)+text(q[0]+dx,q[1]+dy,label);}).join('');
}
const rectangleSegments=(w,h)=>[[[0,0],[w,0]],[[w,0],[w,h]],[[w,h],[0,h]],[[0,h],[0,0]]];
function gridSegments(w,h,removed=[]){
  const gone=new Set(removed.map(([a,b])=>edgeKey(a,b))),out=[];
  for(let x=0;x<=w;x++)for(let y=0;y<h;y++){const e=[[x,y],[x,y+1]];if(!gone.has(edgeKey(...e)))out.push(e);}
  for(let y=0;y<=h;y++)for(let x=0;x<w;x++){const e=[[x,y],[x+1,y]];if(!gone.has(edgeKey(...e)))out.push(e);}
  return out;
}
function intersectLines(a,b,c,d){const u=sub(b,a),v=sub(d,c),t=cross(sub(c,a),v)/cross(u,v);return add(a,u.map(n=>n*t));}
function clippedDiagonal(type,value,w=4,h=4){
  const p=[];const accept=q=>{if(q[0]>=-EPS&&q[0]<=w+EPS&&q[1]>=-EPS&&q[1]<=h+EPS&&!p.some(r=>key(r)===key(q)))p.push(q);};
  if(type==='sum'){accept([0,value]);accept([w,value-w]);accept([value,0]);accept([value-h,h]);}else{accept([0,-value]);accept([w,w-value]);accept([value,0]);accept([value+h,h]);}
  return p.length===2?p:null;
}
function isAxisRectangle(points){const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);return points.every(([x,y])=>(Math.abs(x-a)<EPS||Math.abs(x-b)<EPS)&&(Math.abs(y-c)<EPS||Math.abs(y-d)<EPS));}
function isSquare(points){const d=[];for(let i=0;i<points.length;i++)for(let j=i+1;j<points.length;j++)d.push(dot(sub(points[i],points[j]),sub(points[i],points[j])));d.sort((a,b)=>a-b);return d.length===6&&d[0]>EPS&&d.slice(0,4).every(n=>Math.abs(n-d[0])<EPS)&&Math.abs(d[4]-2*d[0])<EPS&&Math.abs(d[5]-2*d[0])<EPS;}
function netNormals(cells){
  const positions=new Map(cells.map((p,i)=>[key(p),i])),orientation=new Map([[0,{u:[1,0,0],v:[0,1,0],n:[0,0,1]}]]),queue=[0];
  while(queue.length){const i=queue.shift(),p=cells[i],o=orientation.get(i);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=positions.get(key([p[0]+dx,p[1]+dy]));if(j===undefined||orientation.has(j))continue;const next=dx===1?{u:neg(o.n),v:o.v,n:o.u}:dx===-1?{u:o.n,v:o.v,n:neg(o.u)}:dy===1?{u:o.u,v:neg(o.n),n:o.v}:{u:o.u,v:o.n,n:neg(o.v)};orientation.set(j,next);queue.push(j);}}
  if(orientation.size!==6||new Set([...orientation.values()].map(o=>key(o.n))).size!==6)throw Error('Invalid cube net');
  return cells.map((_,i)=>orientation.get(i).n);
}
const patternPicture=(cells,x,y,size=19,fill=BLUE)=>cells.map(([cx,cy])=>`<rect x="${x+cx*size}" y="${y+cy*size}" width="${size}" height="${size}" fill="${fill}" stroke="${INK}" stroke-width="1.5"/>`).join('');
const rotatePattern=(cells,turns,n=4)=>cells.map(p=>{let[x,y]=p;for(let i=0;i<turns;i++)[x,y]=[n-1-y,x];return[x,y];});
const patternKey=cells=>cells.map(key).sort().join(';');
const foldedPoints=holes=>holes.flatMap(([x,y])=>[[x,y],[-x,y],[x,-y],[-x,-y]]);
function holePicture(points,x,y,size){
  const map=p=>[x+(p[0]+1)*size/2,y+(p[1]+1)*size/2];
  return`<rect x="${x}" y="${y}" width="${size}" height="${size}" fill="#f0f5ff" stroke="${INK}" stroke-width="2"/>`+line([x+size/2,y],[x+size/2,y+size],'#b5c3d6',1,'stroke-dasharray="4 4"')+line([x,y+size/2],[x+size,y+size/2],'#b5c3d6',1,'stroke-dasharray="4 4"')+points.map(p=>circle(...map(p),3.3)).join('');
}

export function buildVisualGrade4(){
  const out=[];
  const areaRows=[['##....','####..','.#####','.#####','...###'],['..###.','#####.','######','###...','.##...'],['###...','#####.','..####','.#####','.###..'],['...###','.#####','#####.','####..','..##..'],['##....','#####.','.#####','...###','..####']];
  areaRows.forEach((rows,i)=>{const c=cellsFromRows(rows),u=[1,2,1,2,3][i],a=c.length*u*u;
    out.push(numeric('irregular-area',i,'Колкава е плоштината на обоената фигура? Должината на страната на едно мало квадратче е означена под мрежата.',a,' cm²',cellPicture(c,u),`Има ${c.length} квадратчиња. Плоштината е ${c.length} · ${u}² = ${a} cm².`,boundaryEdges(c).length===perimeterByNeighbours(c),{cells:c,expected:{area:c.length}}));});
  const perimeterRows=[['###...','######','..####','..##..','..####'],['.####.','.####.','######','##..##','##....'],['####..','.###..','.#####','...###','....##'],['..####','######','###...','#####.','...##.'],['##..##','######','.####.','.##...','.####.']];
  perimeterRows.forEach((rows,i)=>{const c=cellsFromRows(rows),u=[1,2,3,1,2][i],p=boundaryEdges(c).length*u;
    out.push(numeric('irregular-perimeter',i,'Колкав е периметарот на обоената фигура? Користи ја должината на малата страна означена под мрежата.',p,' cm',cellPicture(c,u),`Границата содржи ${p/u} единечни рабови. Периметарот е ${p} cm.`,p===perimeterByNeighbours(c)*u,{cells:c,expected:{perimeter:p/u}}));});
  [[12,8,4,8,3],[14,9,5,9,4],[16,10,4,11,5],[18,12,6,13,4],[20,11,5,14,6]].forEach(([w,h,a,b,d],i)=>{
    const p=[[0,0],[a,0],[a,d],[b,d],[b,0],[w,0],[w,h],[0,h]],s=Math.min(390/w,205/h),map=([x,y])=>[125+x*s,38+y*s];
    const right=125+w*s,bottom=38+h*s,depthY=38+d*s,dimX=right+20;
    const svg=polygon(p.map(map))
      +line([125,bottom+17],[right,bottom+17],INK,2)+line([125,bottom+12],[125,bottom+22],INK,2)+line([right,bottom+12],[right,bottom+22],INK,2)+text(125+w*s/2,bottom+44,`${w} cm`)
      +line([103,38],[103,bottom],INK,2)+line([98,38],[108,38],INK,2)+line([98,bottom],[108,bottom],INK,2)+text(65,45+h*s/2,`${h} cm`)
      +line([right,38],[dimX,38],'#8599ad',1.3)+line(map([b,d]),[dimX,depthY],'#8599ad',1.3,'stroke-dasharray="5 4"')
      +line([dimX,38],[dimX,depthY],INK,2)+line([dimX-5,38],[dimX+5,38],INK,2)+line([dimX-5,depthY],[dimX+5,depthY],INK,2)+text(right+66,46+d*s/2,`${d} cm`);
    const value=2*(w+h+d),measured=p.reduce((n,q,j)=>{const r=p[(j+1)%p.length];return n+Math.abs(q[0]-r[0])+Math.abs(q[1]-r[1]);},0);
    out.push(numeric('notched-boundary',i,'Колкав е периметарот на плочката со правоаголен засек прикажана на цртежот?',value,' cm',svg,`Засекот додава две страни од по ${d} cm: 2 · (${w} + ${h} + ${d}) = ${value} cm.`,measured===value));
  });
  [[2,3,4,2],[3,2,5,4],[2,4,3,3],[4,2,3,5],[3,3,4,2]].forEach(([a,b,c,d],i)=>{
    const w=a+c,h=b+d,s=Math.min(390/w,210/h),ox=320-w*s/2,oy=150-h*s/2,p=(x,y)=>[ox+x*s,oy+y*s];
    const svg=polygon([p(0,0),p(w,0),p(w,h),p(0,h)],'#eef3ff')+line(p(a,0),p(a,h))+line(p(0,b),p(w,b))+text(...p(a/2,b/2),`${a*b} cm²`)+text(...p(a+c/2,b/2),`${c*b} cm²`)+text(...p(a/2,b+d/2),`${a*d} cm²`)+text(...p(a+c/2,b+d/2),'?');
    out.push(numeric('area-partition',i,'Во три делови од правоаголникот се запишани нивните плоштини. Колкава плоштина треба да стои на местото на прашалникот?',c*d,' cm²',svg,`Односот на ширините е ${a*b} : ${c*b}. Непознатата плоштина е ${c*b} · ${a*d} : ${a*b} = ${c*d} cm².`,c*b*a*d===a*b*c*d));
  });
  [[3,5,4],[4,7,3],[5,3,6],[6,4,7],[4,6,5]].forEach((sizes,i)=>{
    const w=sizes.reduce((a,b)=>a+b),h=Math.max(...sizes),s=Math.min(450/w,210/h),ox=320-w*s/2,base=260,cells=[];let svg='',offset=0;
    sizes.forEach((a,j)=>{svg+=`<rect x="${ox+offset*s}" y="${base-a*s}" width="${a*s}" height="${a*s}" fill="${j%2?'#d9d1f4':BLUE}" stroke="${INK}" stroke-width="3"/>`+text(ox+(offset+a/2)*s,base-a*s/2+8,`${a} cm`);for(let x=offset;x<offset+a;x++)for(let y=0;y<a;y++)cells.push([x,-y-1]);offset+=a;});
    const p=4*w-2*(Math.min(sizes[0],sizes[1])+Math.min(sizes[1],sizes[2]));
    out.push(numeric('joined-squares',i,'Трите обоени делови се квадрати со означените страни. Колкав е периметарот на целата составена фигура по надворешната граница?',p,' cm',svg,`Од збирот на периметрите двапати се одземаат заедничките делови. Надворешниот периметар е ${p} cm.`,p===perimeterByNeighbours(cells),{cells,expected:{perimeter:p}}));
  });
  [[3,3,[[[1,0],[1,1]]]],[4,2,[[[2,0],[2,1]]]],[3,3,[[[0,1],[1,1]],[[2,2],[3,2]]]],[4,2,[[[1,1],[2,1]],[[3,0],[3,1]]]],[4,3,[[[1,0],[1,1]],[[2,2],[3,2]],[[3,2],[3,3]]]]].forEach(([w,h,removed],i)=>{
    const segments=gridSegments(w,h,removed),r=analyzeSegments(segments),count=r.rectangles.length-r.squares.length;
    out.push(numeric('incomplete-rectangle-grid',i,'Некои отсечки од мрежата се избришани. Колку правоаголници што не се квадрати имаат четири целосно нацртани страни?',count,'',networkPicture(segments),`Од сите ${r.rectangles.length} правоаголници се исклучуваат ${r.squares.length} квадрати: остануваат ${count}.`,count>0&&r.squares.every(isSquare),{segments,expected:{rectangles:r.rectangles.length,squares:r.squares.length}}));
  });
  const tilted=[{ax:[0,2,4],ay:[0,2,4],sums:[2,4,6],diffs:[-2,0,2]},{ax:[0,1,3,4],ay:[0,2,4],sums:[2,4,6],diffs:[-2,0,2]},{ax:[0,2,4],ay:[0,1,3,4],sums:[1,3,5,7],diffs:[-1,1]},{ax:[0,1,4],ay:[0,2,4],sums:[2,3,5,6],diffs:[-2,0,2]},{ax:[0,2,4],ay:[0,1,4],sums:[2,4,6],diffs:[-3,-1,1,3]}];
  tilted.forEach((d,i)=>{
    const segments=[...d.ax.map(x=>[[x,0],[x,4]]),...d.ay.map(y=>[[0,y],[4,y]]),...d.sums.map(k=>clippedDiagonal('sum',k)).filter(Boolean),...d.diffs.map(k=>clippedDiagonal('diff',k)).filter(Boolean)];
    const r=analyzeSegments(segments),nonSquare=r.rectangles.filter(p=>!isSquare(p)),tiltedCount=nonSquare.filter(p=>!isAxisRectangle(p)).length;
    out.push(numeric('tilted-rectangle-network',i,'Колку правоаголници што не се квадрати има во цртежот? Број ги и исправените и накосените правоаголници.',nonSquare.length,'',networkPicture(segments),`Има ${nonSquare.length-tiltedCount} исправени и ${tiltedCount} накосени неквадратни правоаголници: вкупно ${nonSquare.length}.`,tiltedCount>0&&nonSquare.length===r.rectangles.length-r.squares.length,{segments,expected:{rectangles:r.rectangles.length,squares:r.squares.length}}));
  });
  [{g:[3,3.8],bars:[]},{g:[3.7,3.4],bars:[]},{g:[2.8,4],bars:[2]},{g:[4,3.8],bars:[4.8]},{g:[3.5,2.8],bars:[4.2]}].forEach(({g,bars},i)=>{
    const A=[0,6],B=[8,6],C=[3,0],D=intersectLines(A,g,B,C),E=intersectLines(B,g,A,C),F=intersectLines(C,g,A,B),segments=[[A,B],[B,C],[C,A],[A,D],[B,E],[C,F]];
    for(const y of bars)segments.push([intersectLines([0,y],[1,y],A,C),intersectLines([0,y],[1,y],B,C)]);
    const n=analyzeSegments(segments).triangles.length;
    out.push(numeric('intersecting-cevians',i,'Колку различни триаголници има во цртежот? Број ги и големите триаголници составени од повеќе мали.',n,'',networkPicture(segments),`Се бројат тројките пресечни точки со три целосно нацртани страни. Вкупно има ${n} триаголници.`,n>=16,{segments,expected:{triangles:n}}));
  });
  [[2,3,false],[3,4,true],[4,2,false],[2,4,true],[4,3,true]].forEach(([t,e,extra],i)=>{
    const G=[t,0],F=[t,6-t],E=[0,e],segments=[...rectangleSegments(6,6),[[0,6],[6,0]],[G,F],[E,G],[[6,6],F]];if(extra)segments.push([E,F]);
    const n=analyzeSegments(segments).triangles.length;
    out.push(numeric('square-diagonal-chords',i,'Колку триаголници од сите големини се образувани од страните на квадратот, дијагоналата и другите нацртани отсечки?',n,'',networkPicture(segments),`Трите страни на секој изброен триаголник мора да лежат на нацртаните отсечки. Вкупно има ${n}.`,n>5,{segments,expected:{triangles:n}}));
  });
  [[5,4,3],[6,4,3],[5,5,4],[7,3,4],[6,5,3]].forEach(([a,b,c],i)=>{
    const centered=n=>Array.from({length:n},(_,j)=>j-Math.floor(n/2)),groups=[centered(a).map(x=>[x,0]),centered(b).map(y=>[0,y]),centered(c).map(v=>[v*.85,v*.85])],segments=groups.map(p=>[p[0],p.at(-1)]),all=[...new Map(groups.flat().map(p=>[key(p),p])).values()];
    const xs=all.map(p=>p[0]),ys=all.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys),s=Math.min(440/(maxX-minX),225/(maxY-minY));
    const map=p=>[320+(p[0]-(minX+maxX)/2)*s,150+(p[1]-(minY+maxY)/2)*s];
    const svg=segments.map(([p,q])=>line(map(p),map(q))).join('')+all.map(p=>circle(...map(p),5)).join('');
    const n=[a,b,c].reduce((v,k)=>v+k*(k-1)/2,0);let brute=0;
    for(let j=0;j<all.length;j++)for(let k=j+1;k<all.length;k++)if(groups.some(g=>g.some(p=>key(p)===key(all[j]))&&g.some(p=>key(p)===key(all[k]))))brute++;
    out.push(numeric('marked-segments',i,'Колку различни отсечки имаат крајни точки во црните точки и целосно лежат на една од трите нацртани линии?',n,'',svg,`На линија со k точки има k · (k − 1) : 2 отсечки. Вкупно за трите линии има ${n}.`,brute===n));
  });
  const symmetricRows=[['...#...','..###..','.#####.','..###..','..###..','...#...','...#...'],['..###..','..###..','#######','.#####.','..###..','...#...','...#...'],['...#...','.#####.','.#####.','#######','..###..','..###..','...#...'],['...#...','..###..','#######','#######','..###..','...#...','...#...'],['..###..','.#####.','#######','.#####.','.#####.','...#...','...#...']];
  symmetricRows.forEach((rows,i)=>{
    let cells=cellsFromRows(rows);if(i%2)cells=rotatePattern(cells,1,7);const set=new Set(cells.map(key)),transforms=[([x,y])=>[6-x,y],([x,y])=>[x,6-y],([x,y])=>[y,x],([x,y])=>[6-y,6-x]],good=transforms.map(fn=>cells.every(p=>set.has(key(fn(p))))),correct=good.indexOf(true),names=['а','б','в','г'];
    const axes=[[[320,24],[320,291]],[[183,149],[457,149]],[[207,36],[433,262]],[[207,262],[433,36]]];
    const svg=patternPicture(cells,229,58,26)+axes.map(([a,b])=>line(a,b,'#955a86',1.8,'stroke-dasharray="7 5"')).join('')+text(320,22,'а')+text(481,157,'б')+text(454,284,'в')+text(454,36,'г');
    out.push(entry('reflection-axis',i,'Која од четирите означени испрекинати прави е оска на симетрија на обоената фигура?',`Правата ${names[correct]}`,names.filter((_,j)=>j!==correct).map(n=>`Правата ${n}`),svg,`Единствената права што ги спарува сите квадратчиња огледално е правата ${names[correct]}.`,good.filter(Boolean).length===1));
  });
  [[0,2,3,7,10],[0,1,3,5,6,9,10],[0,2,3,4,6,7,9,11],[0,1,2,4,5,7,8,10,11],[0,1,2,3,4,5,6,7,8,10,11]].forEach((selected,i)=>{
    const set=new Set(selected),ox=170,oy=53,s=100;let svg='';
    for(let y=0;y<2;y++)for(let x=0;x<3;x++){const a=[ox+x*s,oy+y*s],b=[a[0]+s,a[1]],c=[a[0]+s,a[1]+s],d=[a[0],a[1]+s],n=2*(y*3+x);svg+=polygon([a,b,c],set.has(n)?PURPLE:'#fff',INK,2)+polygon([a,c,d],set.has(n+1)?PURPLE:'#fff',INK,2);}
    const n=selected.length,wrong=[1,2,3,4,5,6,7,8,9,10,11].filter(k=>k!==n).sort((a,b)=>Math.abs(a-n)-Math.abs(b-n)).slice(0,3).map(k=>`${k}/12`);
    out.push(entry('shaded-triangle-fraction',i,'Која дропка го претставува виолетовиот дел од целиот правоаголник?',`${n}/12`,wrong,svg,`Правоаголникот има 12 еднакви триаголни делови, од кои ${n} се обоени.`,set.size===n&&n<12));
  });
  [[12,8,[0,3,5]],[16,8,[0,1,3,5,7]],[12,12,[0,1,2,3,4,6,7]],[20,8,[1,4,7]],[16,12,[0,2,4,5,6]]].forEach(([w,h,shaded],i)=>{
    const points=[[0,0],[w/2,0],[w,0],[w,h/2],[w,h],[w/2,h],[0,h],[0,h/2]],center=[w/2,h/2],s=Math.min(390/w,205/h),ox=320-w*s/2,oy=160-h*s/2,map=([x,y])=>[ox+x*s,oy+y*s];let svg='',area=0;
    for(let k=0;k<8;k++){const p=[center,points[k],points[(k+1)%8]];svg+=polygon(p.map(map),shaded.includes(k)?PURPLE:'#fff',INK,2);if(shaded.includes(k))area+=shoelaceArea(p);}
    svg+=text(320,oy-13,`${w} cm`)+text(ox-45,168,`${h} cm`);for(const p of points.filter((_,k)=>k%2))svg+=circle(...map(p),3.5);
    const expected=w*h*shaded.length/8;
    out.push(numeric('midpoint-shaded-area',i,'Означените точки на страните се нивни средини, а внатрешната точка е центарот на правоаголникот. Колкава е вкупната плоштина на виолетовите триаголници?',expected,' cm²',svg,`Секој од 8-те триаголници има плоштина ${w*h/8} cm². Обоени се ${shaded.length}: вкупно ${expected} cm².`,Math.abs(area-expected)<EPS));
  });
  const overlaps=[[[0,0,5,3],[2,1,5,3],[1,2,5,3]],[[0,1,5,3],[2,0,4,4],[1,2,6,3]],[[0,0,4,4],[2,1,5,3],[1,3,5,2]],[[0,1,6,3],[2,0,4,4],[1,2,4,3]],[[0,0,5,4],[3,1,4,3],[1,2,5,3]]];
  const intersectionArea=rs=>Math.max(0,Math.min(...rs.map(r=>r[0]+r[2]))-Math.max(...rs.map(r=>r[0])))*Math.max(0,Math.min(...rs.map(r=>r[1]+r[3]))-Math.max(...rs.map(r=>r[1])));
  overlaps.forEach((rs,i)=>{
    const w=Math.max(...rs.map(r=>r[0]+r[2])),h=Math.max(...rs.map(r=>r[1]+r[3])),s=Math.min(420/w,220/h),ox=320-w*s/2,oy=150-h*s/2;let svg='';
    for(let x=0;x<=w;x++)svg+=line([ox+x*s,oy],[ox+x*s,oy+h*s],'#b8c7d9',1);for(let y=0;y<=h;y++)svg+=line([ox,oy+y*s],[ox+w*s,oy+y*s],'#b8c7d9',1);
    ['#1665b4','#8b3faf','#278260'].forEach((color,j)=>{const[x,y,rw,rh]=rs[j];svg+=`<rect x="${ox+x*s}" y="${oy+y*s}" width="${rw*s}" height="${rh*s}" fill="${color}" fill-opacity=".09" stroke="${color}" stroke-width="3.5"/>`+text(ox+(x+.3)*s,oy+(y+.65)*s,['А','Б','В'][j],24,'middle',color);});
    let count=0;for(let x=0;x<w;x++)for(let y=0;y<h;y++)if(rs.filter(([a,b,rw,rh])=>x>=a&&x<a+rw&&y>=b&&y<b+rh).length===2)count++;
    const pairs=intersectionArea([rs[0],rs[1]])+intersectionArea([rs[0],rs[2]])+intersectionArea([rs[1],rs[2]]),triple=intersectionArea(rs);
    out.push(numeric('overlapping-rectangles',i,'Колку мали квадратчиња припаѓаат на точно два од правоаголниците А, Б и В? Квадратчињата заеднички за сите три не се бројат.',count,'',svg,`Се собираат трите парни пресеци, а тројниот пресек се одзема трипати: ${pairs} − 3 · ${triple} = ${count}.`,count===pairs-3*triple));
  });
  [['####...','.###...','.######','...####','...##..'],['..###..','#####..','#######','..###..','..#####'],['###....','######.','..####.','..#####','....###'],['.#####.','.###...','#######','###....','#####..'],['###.###','#######','..###..','.#####.','.##....']].forEach((rows,i)=>{
    const cells=cellsFromRows(rows),c=corners(cells);
    out.push(numeric('concave-polygon-angles',i,'Колку внатрешни прави агли има обоената фигура? Вдлабнатите агли не се прави агли.',c.convex,'',cellPicture(cells,null,false),`Испакнатите внатрешни агли се прави: има ${c.convex}. Вдлабнати има ${c.concave}; разликата е 4.`,c.convex-c.concave===4));
  });
  [[3,2,[[[1,1],[2,1]]]],[3,3,[[[1,1],[1,2]],[[2,2],[3,2]]]],[4,2,[[[2,0],[2,1]]]],[3,3,[[[0,1],[1,1]],[[2,1],[2,2]]]],[4,3,[[[1,1],[2,1]],[[2,2],[2,3]],[[3,1],[4,1]]]]].forEach(([w,h,removed],i)=>{
    const segs=gridSegments(w,h,removed),present=new Set(segs.map(e=>edgeKey(...e))),dp=Array.from({length:w+1},()=>Array(h+1).fill(0));dp[0][h]=1;
    for(let y=h;y>=0;y--)for(let x=0;x<=w;x++){if(x===0&&y===h)continue;dp[x][y]=(x&&present.has(edgeKey([x-1,y],[x,y]))?dp[x-1][y]:0)+(y<h&&present.has(edgeKey([x,y+1],[x,y]))?dp[x][y+1]:0);}
    const recurse=(x,y)=>{if(x===w&&y===0)return 1;return(x<w&&present.has(edgeKey([x,y],[x+1,y]))?recurse(x+1,y):0)+(y>0&&present.has(edgeKey([x,y],[x,y-1]))?recurse(x,y-1):0);};
    out.push(numeric('restricted-grid-routes',i,'На колку начини може да се стигне од А до Б по нацртаните отсечки, движејќи се само надесно и нагоре?',dp[w][0],'',networkPicture(segs,[[[0,h],'А',-22,13],[[w,0],'Б',22,6]]),`До секој јазол се собираат можностите од левиот и долниот сосед, ако има отсечка. До Б има ${dp[w][0]} патеки.`,recurse(0,h)===dp[w][0]));
  });
  [[1,1],[1,2],[0,2],[0,1],[0,3]].forEach(([above,below],i)=>{
    const cells=[[0,1],[1,1],[2,1],[3,1],[above,0],[below,2]],labels=Array.from({length:6},(_,j)=>(j+i)%6+1),normals=netNormals(cells),target=labels[0],opposite=normals.findIndex(n=>dot(n,normals[0])===-1),answer=labels[opposite];let svg='';
    cells.forEach(([x,y],j)=>{svg+=`<rect x="${176+x*72}" y="${42+y*72}" width="72" height="72" fill="${j%2?'#e6def7':BLUE}" stroke="${INK}" stroke-width="2.7"/>`+text(212+x*72,87+y*72,labels[j]);});
    out.push(entry('cube-net-opposites',i,`Од прикажаната мрежа се составува коцка. Која страна ќе биде спроти страната со број ${target}?`,`Страната со број ${answer}`,labels.filter(n=>n!==target&&n!==answer).slice(0,3).map(n=>`Страната со број ${n}`),svg,`По превиткувањето, спроти страната ${target} се наоѓа страната ${answer}.`,opposite===2));
  });
  [[[3,2,1],[2,1,1]],[[4,3,2],[3,2,1]],[[4,2,2],[2,2,1]],[[4,4,2],[3,2,1]],[[3,3,3],[2,2,1]]].forEach((heights,i)=>{
    const cubes=[];heights.forEach((row,y)=>row.forEach((h,x)=>{for(let z=0;z<h;z++)cubes.push([x,y,z]);}));cubes.sort((a,b)=>(a[0]+a[1])-(b[0]+b[1])||a[2]-b[2]);
    const p=(x,y,z)=>[300+(x-y)*42,170+(x+y)*21-z*32];let svg='';
    for(const[x,y,z]of cubes)svg+=polygon([p(x+1,y,z),p(x+1,y+1,z),p(x+1,y+1,z+1),p(x+1,y,z+1)],'#91add5',INK,1.5)+polygon([p(x,y+1,z),p(x+1,y+1,z),p(x+1,y+1,z+1),p(x,y+1,z+1)],'#bfd1ee',INK,1.5)+polygon([p(x,y,z+1),p(x+1,y,z+1),p(x+1,y+1,z+1),p(x,y+1,z+1)],'#e8effc',INK,1.5);
    const n=heights.flat().reduce((a,b)=>a+b,0);
    out.push(numeric('solid-cube-stacks',i,'Колку мали коцки има во градбата? Секој столб е полн до подлогата, без празнини. Број ги и делумно скриените коцки.',n,'',svg,`Во шесте полни столбови има ${heights.flat().join(' + ')} = ${n} коцки.`,cubes.length===n&&new Set(cubes.map(key)).size===n));
  });
  [['##..','.#..','.###','..#.'],['.##.','##..','.#..','.###'],['#...','###.','..##','..#.'],['.#..','###.','#...','##..'],['###.','..#.','.##.','.#..']].forEach((rows,i)=>{
    const original=cellsFromRows(rows),turns=[1,2,3,1,2][i],candidates=[2,0,3,1].map(t=>rotatePattern(original,t)),target=patternKey(rotatePattern(original,turns)),correct=candidates.findIndex(c=>patternKey(c)===target);let svg=text(110,37,'Почетна фигура',22)+patternPicture(original,66,100,25)+text(222,160,'→',44);
    const slots=[[300,38],[460,38],[300,178],[460,178]];candidates.forEach((c,j)=>{svg+=patternPicture(c,...slots[j],20)+text(slots[j][0]+40,slots[j][1]+111,`Фигура ${j+1}`,22);});
    out.push(entry('rotation-recognition',i,`Која фигура се добива ако почетната фигура се заврти за ${turns*90}° во насока на стрелките на часовникот, без превртување?`,`Фигура ${correct+1}`,[0,1,2,3].filter(j=>j!==correct).map(j=>`Фигура ${j+1}`),svg,`По вртење за ${turns*90}° се добива фигура ${correct+1}.`,new Set(candidates.map(patternKey)).size===4));
  });
  [[[.22,.35],[.65,.78]],[[.18,.72],[.58,.28]],[[.30,.20],[.76,.65]],[[.22,.55],[.68,.20]],[[.35,.80],[.80,.40]]].forEach((holes,i)=>{
    const correct=foldedPoints(holes),orbit=holes.flatMap(([x,y])=>[[x,y],[-y,x],[-x,-y],[y,-x]]),swapped=foldedPoints(holes.map(([x,y])=>[y,x])),shifted=foldedPoints(holes.map(([x,y])=>[1-x,y])),patterns=[correct,orbit,swapped,shifted],order=Array.from({length:4},(_,j)=>(j+i)%4),candidates=order.map(j=>patterns[j]),correctIndex=order.indexOf(0);
    let svg=text(112,42,'Свиткан дел',22)+`<rect x="68" y="102" width="86" height="86" fill="#ddd5f5" stroke="${INK}" stroke-width="2.5"/>`+text(57,96,'O')+holes.map(([x,y])=>circle(68+x*86,102+y*86,4)).join('')+text(222,160,'→',44);
    const slots=[[300,30],[465,30],[300,174],[465,174]];candidates.forEach((p,j)=>{svg+=holePicture(p,...slots[j],90)+text(slots[j][0]+45,slots[j][1]+118,`Фигура ${j+1}`,22);});
    out.push(entry('paper-folding-reflections',i,'Квадратен лист е превиткан по двете средни линии. O е аголот кај двете превиткувања. Во свитканиот дел се направени означените отвори. Кој распоред ќе се добие по целосното отворање?',`Фигура ${correctIndex+1}`,[0,1,2,3].filter(j=>j!==correctIndex).map(j=>`Фигура ${j+1}`),svg,`Секој отвор се пресликува преку двете средни линии. Точниот распоред е на фигура ${correctIndex+1}.`,new Set(patterns.map(p=>p.map(key).sort().join(';'))).size===4&&new Set(correct.map(key)).size===holes.length*4));
  });
  if(out.length!==100||new Set(out.map(q=>q.visual)).size!==100)throw Error('Expected100 distinct grade4 visual problems');
  return out;
}
