// === FINAL FIX - NUMBER ERROR ===
async function doSearch(){
  let q = document.querySelector('input').value.trim().toLowerCase();
  if(!q) return alert("Kuch likho");

  let resultsDiv = document.getElementById('search-results');
  if(!resultsDiv){
    resultsDiv = document.createElement('div');
    resultsDiv.id='search-results';
    resultsDiv.style='position:absolute;top:70px;left:10px;background:white;z-index:9999;max-height:450px;overflow:auto;width:380px;border-radius:10px;box-shadow:0 4px 20px rgba(0,0,0,0.4);padding:0';
    document.body.appendChild(resultsDiv);
  }
  resultsDiv.innerHTML = `<div style="padding:12px">Searching <b>${q}</b>...</div>`;

  let allFound = [];
  for(let t in overlayLayers){
    overlayLayers[t].eachLayer(l=>{
      let p = l.feature.properties;
      // FIX: String() lagaya taake number bhi search ho
      let code = String(p.property || p.property_i || p.id || '');
      let hay = (code + ' ' + t).toLowerCase();
      if(hay.includes(q) || t.toLowerCase().includes(q)){
        allFound.push({props:p, layer:l, table:t});
      }
    });
  }

  if(allFound.length===0){
    resultsDiv.innerHTML = `<div style="padding:12px">Nahi mila: <b>${q}</b> <span onclick="this.closest('#search-results').remove()" style="float:right;cursor:pointer">❌</span></div>`;
    return;
  }

  try{ map.fitBounds(allFound[0].layer.getBounds().pad(1)); allFound[0].layer.openPopup(); }catch{}

  let html = `<div style="padding:12px;background:#f8f9fa;display:flex;justify-content:space-between;position:sticky;top:0"><b>${allFound.length} Found for "${q}"</b><span onclick="document.getElementById('search-results').remove()" style="cursor:pointer">✕</span></div>`;

  allFound.slice(0,100).forEach((item,i)=>{
    let p = item.props;
    let code = p.property || p.property_i || p.id || 'Property';
    html += `<div style="padding:10px 12px;border-bottom:1px solid #eee;cursor:pointer"
      onmouseover="this.style.background='#f0f7ff'" onmouseout="this.style.background='white'"
      onclick="window._found[${i}].layer.openPopup(); map.fitBounds(window._found[${i}].layer.getBounds().pad(2))">
      <div style="font-weight:bold;color:#0d6efd">${code}</div>
      <div style="font-size:12px;color:#666">${item.table}</div>
    </div>`;
  });
  resultsDiv.innerHTML = html;
  window._found = allFound;
}

document.querySelector('button').onclick = null;
document.querySelector('button').addEventListener('click', doSearch);
document.querySelector('input').addEventListener('keypress', e=>{ if(e.key==='Enter') doSearch(); });