'use strict';
// Generate static lists at the accepting site. No page needs cross-site script access.
const fs=require('node:fs'), path=require('node:path');
const base=path.resolve(__dirname,'../..');
const at=name=>path.join(base,name);
const read=file=>fs.readFileSync(at(file),'utf8');
const topics=['Auxtho','Ardamire','WhiteCell','Metdol','Moirion','ISP','Agent Runner'];
function escape(value) {
  if(typeof value!=='string'||!value.trim()) throw Error('Empty note field');
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;');
}
function ref([url,label]) {
  const parsed=new URL(url,'https://auxtho.com');
  if (!['auxtho.com','metdol.com','moirion.com','github.com'].includes(parsed.host) || parsed.protocol!=='https:' || parsed.username || parsed.password || !/^(?:https:\/\/|\/(?!\/))/.test(url)) throw Error('Check note URL');
  return '<a href="'+escape(url)+'">'+escape(label)+' <span aria-hidden="true">↗</span></a>';
}
function render(html,entries) {
  const seen=new Set();
  for(const row of entries) {
    if(!/^[a-z0-9-]+$/.test(row.id)||seen.has(row.id)||seen.has(row.id+'-ko')||!row.topics?.length||!row.topics.every(x=>topics.includes(x)))throw Error('Check note ID or topics '+row.id);
    if(!/^\d{4}-\d{2}-\d{2}$/.test(row.date)||new Date(row.date).toISOString().slice(0,10)!==row.date)throw Error('Check date');
    seen.add(row.id);seen.add(row.id+'-ko');
  }
  const sorted=[...entries].sort((x,y)=>y.date.localeCompare(x.date));
  for (const lang of ['en','ko']){
    const ko=lang==='ko';
    const items=sorted.map(row=>{
      const note=row[lang],id=row.id+(ko?'-ko':'');
      if(!note||(!note.body&&!note.links?.length))throw Error('Missing translation or destination '+id);
      const [year,mo,day]=row.date.split('-').map(Number);
      const d=ko?mo+'월 '+day+'일':day+' '+('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[mo-1]);
      const date=year===2026?d:ko?year+'년 '+d:d+' '+year;
      const para=x=>x?'<p>'+escape(x)+'</p>':'';
      let detail=note.links?.length?'<div class="refs">'+note.links.map(ref).join('')+'</div>':'';
      if(note.body) detail='<details><summary>'+(ko?'글 읽기':'Read note')+'</summary>'+para(note.body)+para(note.note)+detail+'</details>';
      return '<article class="row" id="'+id+'" data-product="'+row.topics.join('|')+'"><div class="stamp"><time datetime="'+row.date+'">'+date+'</time><span>'+escape(row.label)+'</span></div><div><h3>'+escape(note.title.replace(/\.$/,''))+'</h3>'+para(note.blurb)+detail+'</div></article>';
    });
    const i=html.indexOf('id="notes-'+lang+'"');
    const j=html.indexOf('<article class="row"',i);
    const k=html.indexOf('</section><details class="archive">',j);
    if(i<0 || j<=i || k<=j)throw Error('Missing layout for '+lang);
    html=html.slice(0,i)+html.slice(i,j).replace(/(data-count aria-live="polite">)\d+/,(_,p)=>p+entries.length)+items.join('\n')+html.slice(k);
  }
  return html;
}
module.exports={render};
if(require.main===module){
  const input=read('evidence-notes.html');
  const out=render(input,JSON.parse(read('src/development-notes.json')));
  if (process.argv.includes('--write')) fs.writeFileSync(at('evidence-notes.html'),out);
  else if(input!==out)throw Error('Refresh and review the development notes before publication');
}
