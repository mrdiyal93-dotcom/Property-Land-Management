// === FINAL FIX - POPUP + FULL DATA ===
var SUPABASE_URL = "https://ibafbtimrequifufbykj.supabase.co";
var SUPABASE_KEY = "sb_publishable_Enb1Gaw4kprw1z8wPz1E8A_VVBqP9BP";
var overlayLayers = {};

var allLayers = [

"Chak_Jhumbra_Boundery",
"rode_chak_jhumbra",
"chak_jhumbra_railway",
"dhillum_186_rb",
"bus_stopt_twon",
"par_darbar_qadria_twon",
"bograwala186",
"maninshar_rare",
"maninshar_park_colony",
"city_center_chak_jhumbra",
"jana_abthey"
];

// Saara data lane ke liye function - 1000 ki limit khatam
async function fetchAll(table){
  let all=[], from=0, batch=1000;
  while(true){
    let res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*`, {
      headers:{ apikey:SUPABASE_KEY, Authorization:`Bearer ${SUPABASE_KEY}`, Range:`${from}-${from+batch-1}` }
    });
    let data = await res.json();
    if(!Array.isArray(data) || data.length===0) break;
    all = all.concat(data);
    if(data.length < batch) break;
    from += batch;
  }
  return all;
}

allLayers.forEach(async name => {
  let data = await fetchAll(name);
  console.log(name + " loaded: " + data.length);

  let features = data.map(r=>{
    let g = r.geom || r.geometry;
    if(typeof g==='string') try{g=JSON.parse(g)}catch(e){}
    return {type:"Feature", geometry:g, properties:r};
  }).filter(f=>f.geometry);

  let layer = L.geoJSON(features, {
    style: ()=>{ try{return getLayerStyle(name);}catch{return {color:name.includes('boundry')?'red':'#ffcc00',weight:2,fillOpacity:0.6};} },
    onEachFeature: (f,l)=>{
      let p=f.properties;
      let html = `<b>${name}</b><br>owner: ${p.owner_name||'Unknown'}<br>tax: ${p.tax_status||'N/A'}<br>property: ${p.property_i||p.id||''}`;
      l.bindPopup(html);
    }
  }).addTo(map);
  overlayLayers[name]=layer;
  if(name==="Chak_Jhumbra_Boundery") map.fitBounds(layer.getBounds());

  // Layer control right side wala
  try{ map.removeControl(window.layerControl); }catch(e){}
  window.layerControl = L.control.layers(null, overlayLayers, {collapsed:false}).addTo(map);
});