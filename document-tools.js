import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import * as XLSX from 'xlsx';

const DB_NAME='samudra-private-documents';
const DB_VERSION=1;
const MAX_FILE=20*1024*1024;
const MAX_TEXT=2*1024*1024;
pdfjs.GlobalWorkerOptions.workerSrc='./vendor/pdf.worker.mjs';

function db(){return new Promise((resolve,reject)=>{const request=indexedDB.open(DB_NAME,DB_VERSION);request.onupgradeneeded=()=>request.result.createObjectStore('documents',{keyPath:'id'});request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})}
async function put(record){const database=await db();return new Promise((resolve,reject)=>{const tx=database.transaction('documents','readwrite');tx.objectStore('documents').put(record);tx.oncomplete=()=>{database.close();resolve(record)};tx.onerror=()=>{database.close();reject(tx.error)}})}
async function all(){const database=await db();return new Promise((resolve,reject)=>{const request=database.transaction('documents').objectStore('documents').getAll();request.onsuccess=()=>{database.close();resolve(request.result)};request.onerror=()=>{database.close();reject(request.error)}})}
async function remove(id){const database=await db();return new Promise((resolve,reject)=>{const tx=database.transaction('documents','readwrite');tx.objectStore('documents').delete(id);tx.oncomplete=()=>{database.close();resolve()};tx.onerror=()=>{database.close();reject(tx.error)}})}
async function clear(){const database=await db();return new Promise((resolve,reject)=>{const tx=database.transaction('documents','readwrite');tx.objectStore('documents').clear();tx.oncomplete=()=>{database.close();resolve()};tx.onerror=()=>{database.close();reject(tx.error)}})}
function validateZip(buffer,requiredEntry){
  const bytes=new Uint8Array(buffer),view=new DataView(buffer);let eocd=-1;
  for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(view.getUint32(i,true)===0x06054b50){eocd=i;break}
  if(eocd<0)throw new Error('The Office file is not a valid ZIP package.');
  const count=view.getUint16(eocd+10,true),size=view.getUint32(eocd+12,true),start=view.getUint32(eocd+16,true);
  if(count>2000||size>5*1024*1024||start+size>eocd)throw new Error('The Office file has an unsupported or oversized package directory.');
  let cursor=start,total=0,found=false;
  for(let i=0;i<count;i++){
    if(cursor+46>eocd||view.getUint32(cursor,true)!==0x02014b50)throw new Error('The Office file package structure is invalid.');
    const compressed=view.getUint32(cursor+20,true),expanded=view.getUint32(cursor+24,true),nameLen=view.getUint16(cursor+28,true),extraLen=view.getUint16(cursor+30,true),commentLen=view.getUint16(cursor+32,true);
    if(compressed===0xffffffff||expanded===0xffffffff)throw new Error('ZIP64 Office files are not supported by this local reader.');
    if(cursor+46+nameLen+extraLen+commentLen>eocd)throw new Error('The Office file package directory is truncated.');
    const name=new TextDecoder().decode(bytes.slice(cursor+46,cursor+46+nameLen));if(name===requiredEntry)found=true;
    total+=expanded;if(total>50*1024*1024||(compressed===0&&expanded>0)||(compressed>0&&expanded/compressed>250))throw new Error('The Office file expands beyond this app’s safe local import limits.');
    cursor+=46+nameLen+extraLen+commentLen;
  }
  if(!found)throw new Error('This is not a supported Office document.');
}
async function extract(file){
  const name=file.name.toLowerCase();
  if(file.size>MAX_FILE)throw new Error('Choose a file smaller than 20 MB.');
  let pages=[];
  if(name.endsWith('.pdf')){
    const pdf=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
    if(pdf.numPages>1000)throw new Error('This PDF has more than 1,000 pages.');
    for(let n=1;n<=pdf.numPages;n++){const page=await pdf.getPage(n);const content=await page.getTextContent();const text=content.items.map(x=>x.str||'').join(' ').replace(/\s+/g,' ').trim();if(text)pages.push({label:`page ${n}`,text})}
  }else if(name.endsWith('.xlsx')){
    const buffer=await file.arrayBuffer();validateZip(buffer,'xl/workbook.xml');const book=XLSX.read(buffer,{type:'array',cellFormula:false,cellHTML:false,cellStyles:false,cellNF:false,bookVBA:false});
    for(const sheetName of book.SheetNames.slice(0,40)){const sheet=book.Sheets[sheetName];const text=XLSX.utils.sheet_to_csv(sheet,{FS:'\t',RS:'\n',blankrows:false});if(text.trim())pages.push({label:`sheet ${sheetName}`,text})}
  }else if(name.endsWith('.docx')){
    const buffer=await file.arrayBuffer();validateZip(buffer,'word/document.xml');const result=await window.mammoth.extractRawText({arrayBuffer:buffer});
    if(result.messages?.some(m=>m.type==='error'))throw new Error('The Word file could not be read safely.');
    pages=[{label:'document',text:result.value}];
  }else if(/\.(txt|md|csv)$/.test(name))pages=[{label:'document',text:await file.text()}];
  else throw new Error('Supported files: PDF, DOCX, XLSX, CSV, Markdown and plain text.');
  let total=0;for(const page of pages){total+=page.text.length;if(total>MAX_TEXT)throw new Error('Extracted text exceeds the 2 MB local indexing limit.')}
  return pages;
}
async function importFile(file){
  const pages=await extract(file);const id=crypto.randomUUID();
  const record={id,name:file.name,size:file.size,type:file.type||'',date:Date.now(),pages,text:pages.map(p=>p.text).join('\n\n')};
  await put(record);return {id,name:record.name,size:record.size,date:record.date,kind:record.name.split('.').pop().toUpperCase(),indexedChars:record.text.length};
}
const STOP=new Set('the and for that with this from what when where which have into about your were will can how does are was has our their they them then than also after before between through over under into use using used each its you all any not but are'.split(' '));
async function search(query){
  const terms=[...new Set(query.toLowerCase().match(/[a-z0-9]{3,}/g)||[])].filter(t=>!STOP.has(t));if(!terms.length)return[];
  const docs=await all(),hits=[];
  for(const doc of docs)for(const page of doc.pages||[]){const text=page.text||'',lower=text.toLowerCase();let score=0,at=-1;for(const term of terms){const idx=lower.indexOf(term);if(idx>=0){score+=1+Math.min(4,(lower.match(new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'))||[]).length);if(at<0||idx<at)at=idx}}if(score){const start=Math.max(0,at-240),end=Math.min(text.length,at+520);hits.push({name:doc.name,label:page.label,score,snippet:(start?'…':'')+text.slice(start,end)+(end<text.length?'…':'')})}}
  return hits.sort((a,b)=>b.score-a.score).slice(0,5);
}
function exportWorkbook({tasks=[],notes=[],conversations=[]}){const book=XLSX.utils.book_new();XLSX.utils.book_append_sheet(book,XLSX.utils.json_to_sheet(tasks.map(({text,done})=>({task:text,status:done?'Done':'Open'}))),'Tasks');XLSX.utils.book_append_sheet(book,XLSX.utils.json_to_sheet(notes.map(({text,date})=>({note:text,created:new Date(date).toISOString()}))),'Notes');XLSX.utils.book_append_sheet(book,XLSX.utils.json_to_sheet(conversations.flatMap(c=>c.messages.map(m=>({conversation:c.title,role:m.role,message:m.text})))),'Conversations');return XLSX.write(book,{bookType:'xlsx',type:'array'})}
window.SamudraDocs={importFile,search,remove,clear,exportData:all,exportWorkbook,all:async()=> (await all()).map(({id,name,size,date,type,pages,text})=>({id,name,size,date,type,pages:pages.length,indexedChars:text.length}))};
