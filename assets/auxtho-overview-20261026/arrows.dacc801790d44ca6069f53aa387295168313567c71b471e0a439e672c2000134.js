// Draw interface arrows in the surrounding text colour, including after language switches.
(() => {
  'use strict';
  const paths={
  "↗": "M3 13 13 3M4 3h9v9",
  "→": "M1.5 8h13m-5-5 5 5-5 5",
  "←": "M14.5 8h-13m5-5-5 5 5 5",
  "↑": "M8 14V2M3 7l5-5 5 5",
  "↓": "M8 2v12m-5-5 5 5 5-5",
  "↳": "M3 2v9h11m-4-4 4 4-4 4",
  "↺": "M2 7a6 6 0 1 1 1.6 5M2 2v5h5",
  "↔": "M1 8h14M5 4 1 8l4 4m6-8 4 4-4 4"
};
  const ns='http://www.w3.org/2000/svg';
  const arrow=/[↗→←↑↓↳↺↔]/u;
  const exclude='svg,script,style,textarea,pre,code,kbd,samp,template,noscript,select,[contenteditable]';
  function icon(ch){
    const glyph=document.createElementNS(ns,'svg');
    for(const [key,val] of Object.entries({'data-ui-arrow':'',viewBox:'0 0 16 16',width:'.92em',height:'.86em',fill:'none',stroke:'currentColor','stroke-width':'1.5','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false','pointer-events':'none'}))glyph.setAttribute(key,val);
    // Existing language and link synchronisers compare the full textContent.
    const desc=document.createElementNS(ns,'desc');
    desc.textContent=ch;
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',paths[ch]);
    glyph.append(desc,path);
    return glyph;
  }
  function draw(node){
    if(!node.isConnected||!arrow.test(node.data)||node.parentElement?.closest(exclude))return;
    const out=document.createDocumentFragment();
    let start=0;
    for(const match of node.data.matchAll(/[↗→←↑↓↳↺↔][\ufe0e\ufe0f]?/gu)){
      if(match.index>start)out.append(node.data.slice(start,match.index));
      out.append(icon(match[0][0]));
      start=match.index+match[0].length;
    }
    if(start<node.length)out.append(node.data.slice(start));
    node.replaceWith(out);
  }
  function visit(node){
    if(node.nodeType===3)return draw(node);
    if(node.nodeType!==1||node.namespaceURI===ns||node.matches(exclude))return;
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    const hits=[];
    while(walker.nextNode())if(arrow.test(walker.currentNode.data))hits.push(walker.currentNode);
    hits.forEach(draw);
  }
  visit(document.body);
  new MutationObserver(records=>{
    for(const record of records){
      if(record.type==='characterData')draw(record.target);
      else for(const node of record.addedNodes)visit(node);
    }
  }).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
