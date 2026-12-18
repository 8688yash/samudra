(()=>{
  const $=s=>document.querySelector(s);
  const select=$('#model-select'),status=$('#model-status'),progress=$('#model-progress'),loadButton=$('#model-install');
  if(!select||!window.SamudraModel)return;
  const list=window.SamudraModel.SAMUDRA_MODELS;
  const remembered=localStorage.getItem('samudra:model-id');if(list.some(x=>x.id===remembered))select.value=remembered;
  const autoLoad=$('#model-auto-load');if(autoLoad){autoLoad.checked=localStorage.getItem('samudra:auto-load')!=='false';autoLoad.onchange=()=>localStorage.setItem('samudra:auto-load',String(autoLoad.checked))}
  const autoDownload=$('#model-auto-download');if(autoDownload){autoDownload.checked=localStorage.getItem('samudra:auto-download')!=='false';autoDownload.onchange=()=>localStorage.setItem('samudra:auto-download',String(autoDownload.checked))}
  let working=false;
  const selected=()=>list.find(x=>x.id===select.value)||list[0];
  const setRequirement=()=>{const m=selected();$('#model-requirement').textContent=`${m.ram||`About ${m.vram.toLocaleString()} MB GPU memory`} · ${m.download}`;const card=$('#model-card-link');if(card){card.href=m.url;card.textContent=`${m.label} model card`}};
  async function refresh(){
    setRequirement();if(working)return;
    const model=selected(),supported=await window.SamudraModel.supports(model.id).catch(()=>false);
    loadButton.disabled=!supported;
    if(!supported){status.textContent='This browser lacks WebAssembly or browser storage support. Local file search remains available.';return}
    try{const ready=await window.SamudraModel.cached(model.id);status.textContent=window.SamudraModel.isReady()&&window.SamudraModel.activeModel()===model.id?'Model loaded. On-device AI is ready.':ready?'Model is saved on this device. Tap Download / load to start chatting.':`${model.label} is ready to download. It can use CPU / WASM; the 1.5B option can also use supported WebGPU.`}
    catch{status.textContent='Model cache status is unavailable in this browser.'}
  }
  select.onchange=()=>{localStorage.setItem('samudra:model-id',select.value);refresh()};
  async function loadSelected(automatic=false){working=true;loadButton.disabled=true;progress.hidden=false;progress.value=0;const model=selected();status.textContent=automatic?'Preparing your selected model for offline use…':'Downloading / loading your on-device model…';try{await window.SamudraModel.load(model.id,r=>{status.textContent=r.text;if(r.progress!==null)progress.value=Math.max(0,Math.min(1,r.progress))});progress.value=1;status.textContent='Model loaded. Samudra can answer offline on this device.';localStorage.setItem('samudra:model-id',model.id);if(autoLoad)autoLoad.checked=true;localStorage.setItem('samudra:auto-load','true')}catch(error){status.textContent=`Could not load this model: ${error.message||'Check browser support, available memory and internet connection.'}`}finally{working=false;setTimeout(()=>{progress.hidden=true;progress.value=0},1200);refresh()}}
  loadButton.onclick=()=>loadSelected(false);
  $('#model-unload').onclick=async()=>{try{await window.SamudraModel.unload();status.textContent='Model released from memory. Cached model files remain on this device.'}catch(error){status.textContent=`Could not release the model: ${error.message}`}refresh()};
  $('#model-remove').onclick=async()=>{if(!confirm('Remove the selected model files from this browser? You can download them again later.'))return;working=true;loadButton.disabled=true;status.textContent='Removing cached model files…';try{await window.SamudraModel.remove(select.value);status.textContent='Cached model files removed from this device.'}catch(error){status.textContent=`Could not remove cached files: ${error.message}`}finally{working=false;refresh()}};
  async function boot(){try{if(!list.some(x=>x.id===select.value)){select.value=list[0].id;localStorage.setItem('samudra:model-id',select.value)}}catch{}await refresh();try{const exists=await window.SamudraModel.cached(select.value);if(exists){if(autoLoad?.checked)await loadSelected(true);return}if(autoDownload?.checked&&navigator.onLine)setTimeout(()=>{if(!working&&navigator.onLine&&autoDownload.checked)loadSelected(true)},1800)}catch{}}
  boot();
})();
