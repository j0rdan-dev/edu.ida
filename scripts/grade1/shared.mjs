// Original picture cards are rasterized using Chrome's local color emoji font.
// No textbook illustrations or remote image URLs are used in the quizzes.
export const escapeXml = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const text = (x,y,value,size=40,color='#24324b') => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Arial, sans-serif" font-size="${size}" font-weight="700" fill="${color}">${escapeXml(value)}</text>`;
export const emoji = (value,x,y,size=64) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central" font-family="Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji, sans-serif" font-size="${size}">${escapeXml(value)}</text>`;
export const rect = (x,y,w,h,fill='#dbeafe') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${fill}" stroke="#24324b" stroke-width="3"/>`;
export const circle = (x,y,r,fill='#60a5fa') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#24324b" stroke-width="3"/>`;
export const line = (x1,y1,x2,y2,color='#24324b',width=4) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
export const arrow = (x1,y1,x2,y2) => line(x1,y1,x2,y2,'#7c3aed',6)+`<path d="M ${x2-13} ${y2-10} L ${x2} ${y2} L ${x2-13} ${y2+10}" fill="none" stroke="#7c3aed" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${Math.atan2(y2-y1,x2-x1)*180/Math.PI} ${x2} ${y2})"/>`;
export function symbols(value) {
  if (value.startsWith('<')) return value;
  // Draw objects that do not have an unambiguous emoji of their own.
  if (value==='🧺 🟦') return rect(225,50,190,200,'#7dd3fc')+rect(225,50,58,200,'#38bdf8')+line(290,205,400,205,'#e0f2fe',8)+line(290,220,400,220,'#e0f2fe',8);
  if (value==='🛏️ ☁️') return `<path d="M190 90 Q200 70 220 85 Q320 65 420 85 Q450 70 450 100 Q465 150 450 205 Q450 230 420 215 Q320 235 220 215 Q190 230 190 200 Q175 150 190 90 Z" fill="#dbeafe" stroke="#475569" stroke-width="5"/>`+line(210,105,210,195,'#93c5fd',3)+line(430,105,430,195,'#93c5fd',3);
  if (value==='🪵 🍽️') return `<path d="M205 120 V245 H225 V140 H415 V245 H435 V120 Z" fill="#ad713b" stroke="#5b3620" stroke-width="4"/>`+rect(180,85,280,55,'#dca667')+line(200,105,440,105,'#ad713b',3);
  if (value==='🪵 🧊') return shape('cube',310,150,120,'#dca667')+line(260,170,355,170,'#ad713b',3)+line(265,130,345,130,'#ad713b',3);
  if (value==='🟡 〰️ ↔️') return `<ellipse cx="320" cy="145" rx="110" ry="52" fill="none" stroke="#eab308" stroke-width="16"/>`+arrow(180,145,125,145)+arrow(460,145,515,145);
  if (value==='🚸') return rect(225,45,190,205,'#2563eb')+`<path d="M320 65 L405 225 H235 Z" fill="#fff"/>`+circle(320,115,13,'#24324b')+line(315,135,307,170,'#24324b',10)+line(310,150,339,165,'#24324b',7)+line(312,145,292,158,'#24324b',7)+line(307,170,285,200,'#24324b',8)+line(307,170,335,200,'#24324b',8)+line(258,215,382,215,'#24324b',6);
  if (value==='🚶 ▰ ▱ ▰') return rect(160,35,320,230,'#64748b')+Array.from({length:5},(_,i)=>rect(185,55+i*40,270,22,'#fff')).join('')+emoji('🚶',320,145,100);
  if (value==='🪖'||value==='⛑️') return `<path d="M210 160 Q205 65 305 65 Q420 65 440 160 L395 185 L235 185 Z" fill="#f97316" stroke="#24324b" stroke-width="5"/>`+line(250,160,285,245,'#24324b',6)+line(390,168,340,245,'#24324b',6)+rect(285,232,55,20,'#334155')+line(270,88,255,135,'#fff',10)+line(320,82,315,132,'#fff',10)+line(365,90,380,136,'#fff',10);
  if (value.includes('\n')) {
    const rows=value.split('\n');
    return rows.map((row,i)=>`<g transform="translate(0 ${50+i*200/Math.max(1,rows.length-1)-145})">${symbols(row)}</g>`).join('');
  }
  const parts = value.trim().split(/\s+/).filter(Boolean);
  const rows = parts.length > 6 ? 2 : 1;
  const cols = Math.ceil(parts.length/rows);
  const longest=Math.max(1,...parts.map(v=>new Intl.Segmenter('mk',{granularity:'grapheme'}).segment(v)).map(s=>Array.from(s).length));
  const size = Math.min(100,480/cols,520/Math.min(cols,6)/Math.max(1,longest*.7));
  return parts.map((v,i)=>emoji(v,320+(i%cols-(cols-1)/2)*Math.min(110,530/cols),rows===1?142:85+Math.floor(i/cols)*130,size)).join('');
}
export function count(n,icon='🍎') {
  if (n===0) return rect(210,55,220,180,'#fff')+text(320,145,'∅',80);
  const cols=Math.min(n,10), rows=Math.ceil(n/10), size=n>10?43:Math.min(68,510/cols);
  return Array.from({length:n},(_,i)=>emoji(icon,320+(i%cols-(cols-1)/2)*(n>10?52:Math.min(80,520/cols)),rows===1?145:88+Math.floor(i/cols)*100,size)).join('');
}
export function shape(name,x=320,y=145,size=100,color='#38bdf8') {
  const r=size/2;
  if(name==='circle'||name==='sphere')return circle(x,y,r,color)+(name==='sphere'?`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r/3}" fill="none" stroke="#24324b" stroke-width="3"/>`:'');
  if(name==='triangle'||name==='cone')return `<path d="M ${x} ${y-r} L ${x+r} ${y+r} L ${x-r} ${y+r} Z" fill="${color}" stroke="#24324b" stroke-width="3"/>`+(name==='cone'?`<ellipse cx="${x}" cy="${y+r}" rx="${r}" ry="${r/4}" fill="${color}" stroke="#24324b" stroke-width="3"/>`:'');
  if(name==='cylinder')return rect(x-r,y-r,size,size,color)+`<ellipse cx="${x}" cy="${y-r}" rx="${r}" ry="${r/3}" fill="#e0f2fe" stroke="#24324b" stroke-width="3"/><ellipse cx="${x}" cy="${y+r}" rx="${r}" ry="${r/3}" fill="${color}" stroke="#24324b" stroke-width="3"/>`;
  if(name==='cube')return `<path d="M ${x-r} ${y-r} l ${r/2} ${-r/2} h ${size} v ${size} l ${-r/2} ${r/2} Z" fill="#93c5fd" stroke="#24324b" stroke-width="3"/>`+rect(x-r,y-r,size,size,color)+line(x+r,y-r,x+r+r/2,y-r-r/2);
  const w=name==='rectangle'?size*1.6:size;
  return `<rect x="${x-w/2}" y="${y-r}" width="${w}" height="${size}" fill="${color}" stroke="#24324b" stroke-width="3"/>`;
}
export function question(prompt,visual,options,correctIndex,page) {
  if(options.length!==4 || correctIndex<0 || correctIndex>3) throw new Error(`Invalid choices: ${prompt}`);
  return {prompt,visual:symbols(visual),options:options.map(([label,visual])=>({label,visual:symbols(visual)})),correctIndex,page};
}
