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
  const setRequirement=()=>{$('#model-requirement').textContent=`Estimated ${selected().vram.toLocaleString()} MB GPU memory · ${selected().download}`};
  async function refresh(){
    setRequirement();
    if(working)return;
    const gpu=await window.SamudraModel.gpuAvailable().catch(()=>false);
    if(!gpu){status.textContent='This browser or device does not expose WebGPU. Local document search still works.';loadButton.disabled=true;return}
    loadButton.disabled=false;
    try{const cached=await window.SamudraModel.cached(select.value);status.textContent=window.SamudraModel.isReady()&&window.SamudraModel.activeModel()===select.value?'Model loaded in memory. On-device AI is ready.':cached?'Model data is saved on this device. Load it to start a chat.':'Model is not downloaded yet. Choose Download / load to continue.'}
    catch{status.textContent='Model cache status is unavailable in this browser.'}
  }
  select.onchange=()=>{localStorage.setItem('samudra:model-id',select.value);refresh()};
  async function loadSelected(automatic=false){working=true;loadButton.disabled=true;progress.hidden=false;progress.value=0;status.textContent=automatic?'Loading your saved model for offline use…':'Preparing a private on-device model…';try{await window.SamudraModel.load(select.value,r=>{status.textContent=r.text;if(r.progress!==null)progress.value=Math.max(0,Math.min(1,r.progress))});progress.value=1;status.textContent='Model loaded. Samudra chat now runs on this device.';localStorage.setItem('samudra:model-id',select.value);if(autoLoad)autoLoad.checked=true;localStorage.setItem('samudra:auto-load','true')}catch(error){status.textContent=`Could not load the model: ${error.message||'Check WebGPU support, available memory, and connection.'}`}finally{working=false;loadButton.disabled=false;setTimeout(()=>{progress.hidden=true;progress.value=0},900);refresh()}}
  loadButton.onclick=()=>loadSelected(false);
  $('#model-unload').onclick=async()=>{try{await window.SamudraModel.unload();status.textContent='Model released from memory. Downloaded model files remain available on this device.'}catch(error){status.textContent=`Could not release the model: ${error.message}`}refresh()};
  $('#model-remove').onclick=async()=>{if(!confirm('Remove the selected model files from this browser? You can download them again later.'))return;working=true;loadButton.disabled=true;status.textContent='Removing cached model files…';try{await window.SamudraModel.remove(select.value);status.textContent='Cached model files removed from this device.'}catch(error){status.textContent=`Could not remove cached files: ${error.message}`}finally{working=false;loadButton.disabled=false;refresh()}};
  async function boot(){await refresh();try{const exists=await window.SamudraModel.cached(select.value);if(exists){if(autoLoad?.checked)await loadSelected(true);return}if(autoDownload?.checked&&navigator.onLine){status.textContent='Preparing offline AI download…';setTimeout(()=>{if(!working&&navigator.onLine&&autoDownload.checked)loadSelected(true)},1800)}}catch{}}
  boot();
})();
