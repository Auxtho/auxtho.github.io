const parse5=require('parse5');
const {markup,heroMarkup,detailStory}=require('../../src/home-overview.js');
const attr=(n,k)=>(n.attrs||[]).find(x=>x.name===k)?.value;
function nodes(html){const list=[];function visit(n){list.push(n);for(const c of n.childNodes||[])visit(c);}visit(parse5.parseFragment(html,{sourceCodeLocationInfo:true}));return list;}
function composeHome(html,lang){
 const all=nodes(html),hero=all.find(n=>n.tagName==='section'&&attr(n,'class')==='hero'),contact=all.find(n=>attr(n,'id')==='contact'),reading=all.find(n=>attr(n,'id')==='publication-links'),record=all.find(n=>attr(n,'data-research-record')!==undefined);
 if(!hero||!contact||!reading||!record)throw Error('Required preserved home content missing');
 const raw=n=>html.slice(n.sourceCodeLocation.startOffset,n.sourceCodeLocation.endOffset);
 return heroMarkup(lang==='ko')+markup(lang==='ko').replace('<div data-as-record-slot></div>',raw(record)).replace('<div data-as-charter-slot></div>',raw(reading))+raw(contact);
}
function detailAnchors(html,lang='en'){
 const content=detailStory(lang==='ko').replace('href="#actual-evidence"','href="#verification"');
 return html.replace('<section class="detail-main"',content+'<span id="auxtho-workflow" data-as-flow-anchor aria-hidden="true"></span><span id="auxtho-insurance" data-as-flow-anchor aria-hidden="true"></span><section class="detail-main"')
   .replace('<section class="contact-section"','<span id="auxtho-network" data-as-flow-anchor aria-hidden="true"></span><section class="contact-section"');
}
module.exports={composeHome,detailAnchors};
