var supabaseClient = supabase.createClient("https://ibafbtimrequifufbykj.supabase.co","sb_publishable_Enb1Gaw4kprw1z8wPz1E8A_VVBqP9BP");
var map = L.map('map').setView([31.9, 73.1], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

var allLayers = ["Chak_Jhumbra_Boundery","rode_chak_jhumbra","chak_jhumbra_railway","dhillum_186_rb","bus_stopt_twon","par_darbar_qadria_twon","bograwala186","maninshar_rare","maninshar_park_colony","city_center_chak_jhumbra","jana_abthey"];
var currentEdit = null; var layerGroups = {}; var highlightLayer = null; var allFeatures=[];
document.getElementById('userEmail').innerText = localStorage.getItem('client_email') || "";

async function loadAll(){
 for(let table of allLayers){
  try{
   const {data, error} = await supabaseClient.from(table).select('*');
   console.log(table, data?.length, error);
   if(!data) continue;
   layerGroups[table]=[];
   data.forEach(row=>{
    var geo=row.geom||row.geometry||row.geojson||row.the_geom; if(!geo) return;
    var geoObj = typeof geo==='string'? JSON.parse(geo) : geo;
    var isBoundary = table.toLowerCase().includes('boundery');
    if(isBoundary) { L.geoJSON(geoObj,{style:{color:'red',weight:2,fillOpacity:0}}).addTo(map); return; }

    L.geoJSON(geoObj,{
      style:{color:'#d4a017',weight:1,fillOpacity:0.4,fillColor:'#fde68a'},
      onEachFeature: function(f, l){
        var props = f.properties || {};
        var owner = props.owner || "Unknown";
        var tax = props.tax || "Paid";
        var property = props.property || props.property_no || props.DGW || "";

        // Debug ke liye console me dekho
        if(table==='bograwala186' && property.includes('DGW_050')){
            console.log("DGW_050 FOUND:", row.id, props);
        }

        allFeatures.push({row:row, table:table, layer:l, geo:geoObj, f:f, owner:owner, tax:tax, property:property, searchText:(owner+" "+property+" "+table).toLowerCase()});
        layerGroups[table].push(l);
        l.bindPopup(`<b>${table}</b><br>owner: ${owner}<br>tax: ${tax}<br>property: ${property}<br><small>ID: ${row.id}</small>`);
        l.on('click', function(e){
          L.DomEvent.stopPropagation(e);
          selectFeature(row, table, l, {owner, tax, property}, geoObj, f);
        });
      }
    }).addTo(map);
   });
  }catch(e){ console.error(table, e); }
 }
}

function selectFeature(row, table, layer, info, geoObj, f){
 if(highlightLayer) map.removeLayer(highlightLayer);
 currentEdit={table:table, id:row.id, row:row, geo:geoObj, feature:f};
 document.getElementById('e_owner').value = info.owner;
 document.getElementById('e_tax').value = info.tax;
 document.getElementById('e_property').value = info.property;
 document.getElementById('status').innerHTML = `✅ <b>${table} | ${info.property} | ID ${row.id}</b><br>owner=${info.owner} tax=${info.tax}`;
 try{ map.flyTo(layer.getBounds().getCenter(), 18); }catch(e){}
 highlightLayer = L.geoJSON(layer.toGeoJSON(), {style:{color:'red',weight:4,fillOpacity:0.7}}).addTo(map);
}

function clearSelection(){ currentEdit=null; document.getElementById('e_owner').value=""; document.getElementById('e_property').value=""; document.getElementById('e_tax').value="Paid"; if(highlightLayer){map.removeLayer(highlightLayer); highlightLayer=null;} document.getElementById('status').innerText="Cleared"; }

function doSearch(){
 var q=document.getElementById('searchInput').value.toLowerCase().trim(); if(!q) return;
 var mt = Object.keys(layerGroups).filter(t=>t.toLowerCase().includes(q));
 if(mt.length>0){ map.fitBounds(L.featureGroup(layerGroups[mt[0]]).getBounds(),{padding:[30,30]}); document.getElementById('status').innerText="🌍 Zoom: "+mt[0]; return; }
 var found=allFeatures.filter(f=>f.searchText.includes(q));
 if(found.length>0){ var f=found[0]; selectFeature(f.row,f.table,f.layer,{owner:f.owner,tax:f.tax,property:f.property},f.geo,f.f); return; }
 alert("Nahi mila: "+q);
}

async function saveFeature(){
 if(!currentEdit){ alert("Plot click karo!"); return; }
 var owner=document.getElementById('e_owner').value||"Unknown";
 var tax=document.getElementById('e_tax').value||"Paid";
 var prop=document.getElementById('e_property').value;
 document.getElementById('status').innerText="Saving "+prop+"...";

 // ORIGINAL FEATURE KO UPDATE KARO
 var newFeature = JSON.parse(JSON.stringify(currentEdit.feature || currentEdit.geo));
 if(!newFeature.properties) newFeature.properties={};
 newFeature.properties.owner=owner;
 newFeature.properties.tax=tax;
 newFeature.properties.property=prop;

 // Geom column ka sahi naam check karo - aapke screenshot me 'geom' hai
 const {error} = await supabaseClient.from(currentEdit.table).update({geom:newFeature}).eq('id', currentEdit.id);
 if(error){
   document.getElementById('status').innerHTML=`<span style="color:red">❌ ${error.message}</span>`;
   console.error(error);
 } else {
   document.getElementById('status').innerText="✅ Saved! Reload...";
   setTimeout(()=>location.reload(), 900);
 }
}
async function deleteFeature(){ if(!currentEdit) return; if(!confirm("Delete ID "+currentEdit.id+"?")) return; await supabaseClient.from(currentEdit.table).delete().eq('id',currentEdit.id); location.reload(); }
function logout(){ localStorage.clear(); location.href="login.html"; }
loadAll();