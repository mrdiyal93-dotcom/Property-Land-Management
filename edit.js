var supabaseClient = supabase.createClient("https://ibafbtimrequifufbykj.supabase.co","sb_publishable_Enb1Gaw4kprw1z8wPz1E8A_VVBqP9BP");
var map = L.map('map').setView([31.9, 73.1], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

var allLayers = ["Chak_Jhumbra_Boundery","rode_chak_jhumbra","chak_jhumbra_railway","dhillum_186_rb","bus_stopt_twon","par_darbar_qadria_twon","bograwala186","maninshar_rare","maninshar_park_colony","city_center_chak_jhumbra","jana_abthey"];
var currentEdit = null; var allFeatures = []; var layerGroups = {}; var highlightLayer = null;
var currentGeoJson = null; // Is me pura geom save rakhenge
document.getElementById('userEmail').innerText = localStorage.getItem('client_email') || "";

async function loadAll(){
 for(let table of allLayers){
  try{
   const {data} = await supabaseClient.from(table).select('*');
   if(!data) continue;
   layerGroups[table]=[];
   data.forEach(row=>{
    var geo=row.geom||row.geometry||row.geojson||row.the_geom; if(!geo) return;
    var geoObj = geo; if(typeof geo==='string') try{geoObj=JSON.parse(geo);}catch(e){return;}
    var isBoundary = table.toLowerCase().includes('boundery');
    var style = isBoundary? {color:'red', weight:2, fillOpacity:0.02} : {color:'#d4a017', weight:1, fillOpacity:0.4, fillColor:'#fde68a'};
    L.geoJSON(geoObj,{
      style: style,
      onEachFeature: function(f, l){
        if(isBoundary) return;
        var props = f.properties || {};
        var owner = props.owner || row.owner || "Unknown";
        var tax = props.tax || row.tax || "Paid";
        var property = props.property || props.property_no || props.plot_no || row.property || row.property_no || row.plot_no || "";

        allFeatures.push({row:row, table:table, layer:l, geo:geoObj, owner:owner.toLowerCase(), property:property.toLowerCase(), tableName:table.toLowerCase(), searchText:(owner+" "+property+" "+table).toLowerCase()});
        layerGroups[table].push(l);

        l.bindPopup(`<b>${table}</b><br>owner: ${owner}<br>tax: ${tax}<br>property: ${property}`);
        l.on('click', function(e){ L.DomEvent.stopPropagation(e); selectFeature(row, table, l, {owner, tax, property}, geoObj, f); });
      }
    }).addTo(map);
   });
  }catch(e){ console.log(e); }
 }
}

function selectFeature(row, table, layer, info, geoObj, f){
 if(highlightLayer) map.removeLayer(highlightLayer);
 currentEdit={table:table, id:row.id};
 currentGeoJson = f || {properties: {}, geometry: geoObj.geometry || geoObj}; // save karo
 // Agar f me geometry na ho to geoObj se lo
 if(!currentGeoJson.geometry) currentGeoJson.geometry = geoObj.geometry || geoObj;

 document.getElementById('e_owner').value = info.owner;
 document.getElementById('e_tax').value = info.tax;
 document.getElementById('e_property').value = info.property;
 document.getElementById('status').innerHTML = `✅ <b>${info.property || table} | ID ${row.id}</b> selected`;
 try{ map.flyTo(layer.getBounds().getCenter(), 18); }catch(e){}
 highlightLayer = L.geoJSON(layer.toGeoJSON(), {style:{color:'red', weight:4, fillOpacity:0.7}}).addTo(map);
}

function clearSelection(){
 currentEdit=null; currentGeoJson=null;
 document.getElementById('e_owner').value=""; document.getElementById('e_property').value=""; document.getElementById('e_tax').value="Paid";
 if(highlightLayer){ map.removeLayer(highlightLayer); highlightLayer=null; }
 document.getElementById('status').innerText="Cleared";
}

function doSearch(){
 var q = document.getElementById('searchInput').value.toLowerCase().trim();
 if(!q) return;
 var matchingTables = Object.keys(layerGroups).filter(t => t.toLowerCase().includes(q));
 if(matchingTables.length > 0){
   map.fitBounds(L.featureGroup(layerGroups[matchingTables[0]]).getBounds(), {padding:[30,30]});
   document.getElementById('status').innerText="🌍 Zoom to: "+matchingTables[0];
   return;
 }
 var found = allFeatures.filter(f=> f.searchText.includes(q));
 if(found.length>0){ var f=found[0]; selectFeature(f.row, f.table, f.layer, {owner:f.owner, tax:"Paid", property:f.property}, f.geo, null); return; }
 alert("Nahi mila: "+q);
}

async function saveFeature(){
 if(!currentEdit ||!currentGeoJson){ alert("Pehle plot pe click karo!"); return; }
 var owner=document.getElementById('e_owner').value||"Unknown";
 var tax=document.getElementById('e_tax').value||"Paid";
 var prop=document.getElementById('e_property').value;
 document.getElementById('status').innerText="Saving...";

 // GEOM ke andar properties update karo - Yahi asal fix hai!
 if(!currentGeoJson.properties) currentGeoJson.properties = {};
 currentGeoJson.properties.owner = owner;
 currentGeoJson.properties.tax = tax;
 currentGeoJson.properties.property = prop;
 currentGeoJson.properties.property_no = prop;

 // Ab Supabase me geom column update karo
 const {error} = await supabaseClient.from(currentEdit.table).update({ geom: currentGeoJson }).eq('id', currentEdit.id);

 if(error){
   // Agar geom naam ka column nahi to geometry ya geojson try karo
   console.log("geom failed:", error.message);
   let res = await supabaseClient.from(currentEdit.table).update({ geometry: currentGeoJson }).eq('id', currentEdit.id);
   if(res.error){
     let res2 = await supabaseClient.from(currentEdit.table).update({ geojson: currentGeoJson }).eq('id', currentEdit.id);
     if(res2.error){
       document.getElementById('status').innerHTML = `<span style="color:red;">❌ ${res2.error.message}<br>Supabase Table ka Column Name batao!</span>`;
       return;
     }
   }
 }
 document.getElementById('status').innerText = "✅ Saved! "+prop+" - Reload ho raha hai...";
 setTimeout(()=>location.reload(), 800);
}

async function deleteFeature(){ if(!currentEdit) return; if(!confirm("Delete?")) return; await supabaseClient.from(currentEdit.table).delete().eq('id',currentEdit.id); location.reload(); }
function logout(){ localStorage.clear(); location.href="login.html"; }
loadAll();