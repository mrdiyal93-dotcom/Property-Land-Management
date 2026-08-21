var supabaseClient = supabase.createClient("https://ibafbtimrequifufbykj.supabase.co","sb_publishable_Enb1Gaw4kprw1z8wPz1E8A_VVBqP9BP");
var map = L.map('map').setView([31.9, 73.1], 15);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

var allLayers = ["Chak_Jhumbra_Boundery","rode_chak_jhumbra","chak_jhumbra_railway","dhillum_186_rb","bus_stopt_twon","par_darbar_qadria_twon","bograwala186","maninshar_rare","maninshar_park_colony","city_center_chak_jhumbra","jana_abthey"];
var currentEdit = null;
var allFeatures = [];
var highlightLayer = null;
var layerGroups = {}; // Har site ko group me rakhenge

document.getElementById('userEmail').innerText = localStorage.getItem('client_email') || "";

async function loadAll(){
 for(let table of allLayers){
  try{
   const {data} = await supabaseClient.from(table).select('*');
   if(!data) continue;
   layerGroups[table] = [];
   data.forEach(row=>{
    var geo=row.geom||row.geometry||row.geojson||row.the_geom;
    if(!geo) return;
    if(typeof geo==='string') try{geo=JSON.parse(geo);}catch(e){return;}
    var isBoundary = table.toLowerCase().includes('boundery');
    var style = isBoundary? {color:'blue', weight:1, fillOpacity:0.03} : {color:'#3388ff', weight:1.5, fillOpacity:0.25};
    var gj = L.geoJSON(geo,{
      style: style,
      onEachFeature: function(f, l){
        if(isBoundary) return;
        var owner = f?.properties?.owner || row.owner || "";
        var prop = f?.properties?.property || row.property_no || row.property || "";
        var name = row.name||row.title||prop||"";
        allFeatures.push({row:row, table:table, layer:l, name:name.toLowerCase(), tableName:table.toLowerCase(), owner:owner.toLowerCase(), property:prop.toLowerCase()});
        layerGroups[table].push(l);
        l.bindPopup(`<b>${table}</b><br>owner: ${owner||'Unknown'}<br>property: ${prop||name}`);
        l.on('click', function(e){ L.DomEvent.stopPropagation(e); selectFeature(row, table, l, f); });
      }
    }).addTo(map);
   });
  }catch(e){}
 }
}

function selectFeature(row, table, layer, f){
 if(highlightLayer) map.removeLayer(highlightLayer);
 currentEdit={table:table,id:row.id};
 document.getElementById('e_layer').value=table;
 document.getElementById('e_id').value=row.id;
 document.getElementById('e_owner').value = f?.properties?.owner || row.owner || "";
 document.getElementById('e_tax').value = f?.properties?.tax || row.tax || "Paid";
 document.getElementById('e_property').value = f?.properties?.property || row.property_no || row.property || "";
 document.getElementById('e_name').value=row.name||row.title||"";
 document.getElementById('e_detail').value=row.detail||"";
 document.getElementById('status').innerText="✅ "+table+" | ID "+row.id;
 map.flyTo(layer.getBounds().getCenter(), 18);
 highlightLayer = L.geoJSON(layer.toGeoJSON(), {style:{color:'red', weight:3, fillOpacity:0.6}}).addTo(map);
}

function clearSelection(){
 currentEdit=null;
 ['e_layer','e_id','e_owner','e_property','e_name','e_detail'].forEach(id=>{ if(document.getElementById(id)) document.getElementById(id).value=""; });
 if(highlightLayer){ map.removeLayer(highlightLayer); highlightLayer=null; }
 document.getElementById('status').innerText="Cleared";
}

// SIRF APNI SITE SEARCH - City search khatam!
function doSearch(){
 var q = document.getElementById('searchInput').value.toLowerCase().trim();
 if(!q){ alert("Site ka naam likho! e.g. maninshar_park_colony, MPC_414"); return; }

 // 1. Kya aapne kisi site / layer ka naam likha? e.g. "maninshar"
 var matchingTables = Object.keys(layerGroups).filter(t => t.toLowerCase().includes(q));
 if(matchingTables.length > 0){
   var tableName = matchingTables[0];
   var group = L.featureGroup(layerGroups[tableName]);
   map.flyToBounds(group.getBounds(), {padding:[50,50]});
   document.getElementById('status').innerText="🌍 Zoom to Site: "+tableName+" ("+layerGroups[tableName].length+" plots)";
   return;
 }

 // 2. Plot / Property / Owner search
 var found = allFeatures.filter(f=> f.name.includes(q) || f.property.includes(q) || f.owner.includes(q) || f.tableName.includes(q) || String(f.row.id)===q );
 if(found.length > 0){
   selectFeature(found[0].row, found[0].table, found[0].layer, null);
   document.getElementById('status').innerText="✅ Found "+found.length+" plot in "+found[0].table;
   return;
 }

 alert("❌ '"+q+"' naam ki site nahi mili! \nTry: maninshar_park_colony, city_center, MPC_414, 149");
}

async function saveFeature(){
 if(!currentEdit){alert("Pehle plot pe click karo!");return;}
 var owner=document.getElementById('e_owner').value; var tax=document.getElementById('e_tax').value;
 var prop=document.getElementById('e_property').value; var n=document.getElementById('e_name').value; var d=document.getElementById('e_detail').value;
 document.getElementById('status').innerText="Saving...";
 const {error}=await supabaseClient.from(currentEdit.table).update({owner:owner, tax:tax, property_no:prop, property:prop, name:n||prop, title:n||prop, detail:d}).eq('id',currentEdit.id);
 if(error) document.getElementById('status').innerText="❌ "+error.message;
 else{ document.getElementById('status').innerText="✅ Saved!"; setTimeout(()=>location.reload(),700); }
}
async function deleteFeature(){ if(!currentEdit) return; if(!confirm("Delete?")) return; await supabaseClient.from(currentEdit.table).delete().eq('id',currentEdit.id); location.reload(); }
function logout(){ localStorage.clear(); location.href="login.html"; }
loadAll();