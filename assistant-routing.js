function samudraDisplayName(value=''){
  return String(value).replace(/\\/g,'/').split('/').filter(Boolean).pop()?.replace(/[<>]/g,'')||'Local document';
}
function samudraCleanBody(value=''){
  let text=String(value).replace(/\r/g,'').trim();
  text=text.replace(/(?:^|\n)#{1,3}\s*(?:sources|resources|references)\s*\n[\s\S]*$/i,'').trim();
  text=text.replace(/\b[A-Za-z]:\\(?:[^\s<>|"']+\\)*[^\s<>|"']+/g,'[local file]');
  text=text.replace(/\b(?:page|p\.)\s*\d+(?:\s+of\s+\d+)?\b/gi,'');
  const hasStructure=/^\s*(?:#{1,3}\s|[-*]\s|\d+[.)]\s)/m.test(text);
  if(!hasStructure&&text.length>260){
    const sentences=text.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)?.map(x=>x.trim()).filter(Boolean)||[];
    if(sentences.length>2)text=`## Answer\n\n${sentences.slice(0,2).join(' ')}\n\n## Key details\n\n${sentences.slice(2).map(x=>`- ${x}`).join('\n')}`;
  }
  return text;
}
function samudraResources(docs=[],guides=[],citations=[]){
  const rows=[],seen=new Set();
  for(const d of docs){const name=samudraDisplayName(d.name);const rawLabel=String(d.label||'').trim();const label=/^page\s*/i.test(rawLabel)?`page ${rawLabel.replace(/^page\s*/i,'')}`:rawLabel;const title=`${name}${label?` · ${label}`:''}`;const key=`doc:${title.toLowerCase()}`;if(!seen.has(key)){seen.add(key);rows.push({title})}}
  for(const g of guides){const title=String(g.title||g.key||'Maritime learning guide').replace(/[<>]/g,'');const key=`guide:${title.toLowerCase()}`;if(!seen.has(key)){seen.add(key);rows.push({title,url:g.url})}}
  for(const c of citations){if(!c?.url?.startsWith('https://'))continue;const title=String(c.title||c.url).replace(/[<>]/g,'');const key=`url:${c.url}`;if(!seen.has(key)){seen.add(key);rows.push({title,url:c.url})}}
  if(!rows.length)return'\n\n## Resources\n\n- No external source was consulted; this response uses the selected assistant model’s general knowledge.';
  return `\n\n## Resources\n\n${rows.slice(0,8).map(x=>`- ${x.url?`[${x.title}](${x.url})`:x.title}`).join('\n')}`;
}
function samudraFinalAnswer(answer,docs=[],guides=[],citations=[]){
  const body=samudraCleanBody(answer)||'I could not produce a response. Try asking in a different way.';
  return body+samudraResources(docs,guides,citations);
}
function samudraLocalDigest(hits){
  const unique=hits.slice(0,4);const lines=unique.map(h=>{
    const text=String(h.snippet||'').replace(/^…|…$/g,'').replace(/\s+/g,' ').trim();
    const sentences=text.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g)?.map(x=>x.trim()).filter(Boolean)||[text];
    return sentences.slice(0,3).map(sentence=>`- ${sentence.slice(0,320)}${sentence.length>320?'…':''}`).join('\n');
  });
  return `## Answer\n\nI found matching passages in your local documents. The on-device language model is not loaded, so this is a search summary rather than a synthesized interpretation.\n\n## Relevant details\n\n${lines.join('\n')}\n\n## To get a direct explanation\n\nDownload and load a model in **Settings → On-device model manager**, then ask again. Your selected mode will still limit the answer to your documents.`;
}
async function routeAssistant(text,mode,history=[],onToken=()=>{}){
  const safeHistory=history.map(m=>({role:m.role,text:samudraCleanBody(m.text||'')}));
  let hits=[];const isLocal=mode==='Local',isMaritime=mode==='Maritime';
  if(!isMaritime)try{hits=await window.SamudraDocs.search(text)}catch{}
  const guides=isLocal?[]:relevantMaritimeGuides(text);
  if(isLocal&&!hits.length)return{text:samudraFinalAnswer('## No matching passage found\n\nI could not find this topic in your local documents. Add a file in **Library** or try words that appear in the document. I did not search the maritime knowledge centre.'),kind:'LOCAL'};
  if(isMaritime&&!guides.length)return{text:samudraFinalAnswer('## No matching guide found\n\nI could not find this topic in the offline maritime knowledge centre. Try a convention, code, shipboard system or navigation instrument name. I did not search your personal documents.'),kind:'LOCAL'};
  const modeName=isLocal?'Local documents':isMaritime?'Maritime knowledge':'General search';
  const onlineGuides=guides.map(g=>`${g.title||g.key}\n${g.text}\nOfficial reference: ${g.source||'source catalogue'}${g.url?` — ${g.url}`:''}`);
  if(window.SamudraOnline?.isReady?.()){
    try{const result=await window.SamudraOnline.reply({mode:modeName,history:safeHistory,query:text,documents:hits,guides:onlineGuides});return{text:samudraFinalAnswer(result.answer,hits,guides,result.citations),kind:'AI · ONLINE'}}
    catch{toast('Online AI unavailable; trying the on-device model.')}
  }
  if(window.SamudraModel?.isReady()){
    try{const guideContext=guides.map(g=>`${g.title||g.key}\n${g.text}\nOfficial reference: ${g.source||'source catalogue'}${g.url?` — ${g.url}`:''}`);const answer=await window.SamudraModel.reply({mode:modeName,history:safeHistory,query:text,documents:hits,guides:guideContext},onToken);return{text:samudraFinalAnswer(answer,hits,guides),kind:'AI'}}
    catch(error){toast('On-device AI could not answer: '+(error.message||'model error'))}
  }
  if(isLocal)return{text:samudraFinalAnswer(samudraLocalDigest(hits),hits),kind:'SOURCES'};
  if(isMaritime){const selected=guides.slice(0,2);const sections=selected.map(g=>`### ${g.title||g.key}\n\n${g.text}`).join('\n\n');return{text:samudraFinalAnswer(`## Maritime learning overview\n\n${sections}\n\nThese are concise offline learning notes, not the controlling publication. Verify current requirements and vessel-specific procedures before acting.`,[],selected),kind:'GUIDE'}}
  if(hits.length||guides.length){const parts=[...hits.slice(0,3).map(h=>`- ${String(h.snippet||'').replace(/^…|…$/g,'').replace(/\s+/g,' ').slice(0,420)}`),...guides.slice(0,3).map(g=>`- **${g.title}** — ${String(g.text).slice(0,420).replace(/\s+/g,' ')}…`)];const refs=samudraFinalAnswer(`## Search overview\n\nI found material that may help answer your question.\n\n## Relevant information\n\n${parts.join('\n')}\n\nLoad a compact on-device model in **Settings** to synthesize general knowledge and these sources while offline.`,hits,guides);return{text:refs,kind:'SOURCES'}}
  const reply=answerGeneralOffline(text);return{text:samudraFinalAnswer(reply.text),kind:reply.kind};
}
