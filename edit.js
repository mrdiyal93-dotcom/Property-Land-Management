var supabaseClient = supabase.createClient("https://ibafbtimrequifufbykj.supabase.co","sb_publishable_Enb1Gaw4kprw1z8wPz1E8A_VVBqP9BP");
var map = L.map('map').setView([31.9, 73.1], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

var allLayers = ["Chak_Jhumbra_Boundery","rode_chak_jhumbra","chak_jhumbra_railway","dhillum_186_rb","bus_stopt_twon","par_darbar_qadria_twon","bograwala186","maninshar_rare","maninshar_park_colony","city_center_chak_jhumbra","jana_abthey"];
var currentEdit = null; var allFeatures = []; var layerGroups = {}; var highlightLayer = null;
document.getElementById('userEmail').innerText = localStorage.getItem('client_email') || "";

async function loadAll(){
 for(let table of allLayers){
  try{
   const {data} = await supabaseClient.from(table).select('*');
   if(!data) continue;
   layerGroups[table] = [];
   data.forEach(row=>{
    var geo=row.geom||row.geometry||row.geojson||row.the_geom; if(!geo) return;
    if(typeof geo==='string') try{geo=JSON.parse(geo);}catch(e){return;}
    var isBoundary = table.toLowerCase().includes('boundery');
    var style = isBoundary? {color:'red', weight:2, fillOpacity:0.02} : {color:'#d4a017', weight:1, fillOpacity:0.4, fillColor:'#fde68a'};
    var gjLayer = L.geoJSON(geo,{
      style: style,
      onEachFeature: function(f, l){
        if(isBoundary) return;
        // MAIN WEBSITE WALI INFO SAME LE RAHE HAIN
        var props = f.properties || {};
        var owner = props.owner || row.owner || "Unknown";
        var tax = props.tax || row.tax || "Paid";
        var property = props.property || props.property_no || row.property_no || row.property || row.name || "";

        allFeatures.push({row:row, table:table, layer:l, owner:owner.toLowerCase(), property:property.toLowerCase(), tableName:table.toLowerCase(), searchText:(owner+" "+property+" "+table).toLowerCase()});
        layerGroups[table].push(l);

        // Popup bilkul main website jaisa
        l.bindPopup(`<b>${table}</b><br>owner: ${owner}<br>tax: ${tax}<br>property: ${property}`);
        l.on('click', function(e){
          L.DomEvent.stopPropagation(e);
          // Popup me jo dikh raha hai wahi Edit Panel me bhi layega
          selectFeature(row, table, l, {owner, tax, property, name:row.name||property});
        });
      }
    }).addTo(map);
   });
  }catch(e){ console.log(e); }
 }
}

function selectFeature(row, table, layer, info){
 if(highlightLayer) map.removeLayer(highlightLayer);
 currentEdit={table:table, id:row.id};
 document.getElementById('e_layer').value = table;
 document.getElementById('e_id').value = row.id;
 document.getElementById('e_owner').value = info.owner || "";
 document.getElementById('e_tax').value = info.tax || "Paid";
 document.getElementById('e_property').value = info.property || "";
 document.getElementById('e_name').value = row.name || row.title || info.property || "";
 document.getElementById('e_detail').value = row.detail || row.description || "";
 document.getElementById('status').innerHTML = `✅ <b>${table} | ${info.property || 'ID '+row.id}</b> selected`;

 try{ map.flyTo(layer.getBounds().getCenter(), 17); }catch(e){}
 highlightLayer = L.geoJSON(layer.toGeoJSON(), {style:{color:'red', weight:4, fillOpacity:0.7}}).addTo(map);
}

function clearSelection(){
 currentEdit=null;
 ['e_layer','e_id','e_owner','e_property','e_name','e_detail'].forEach(id=>{ document.getElementById(id).value=""; });
 document.getElementById('e_tax').value="Paid";
 if(highlightLayer){ map.removeLayer(highlightLayer); highlightLayer=null; }
 document.getElementById('status').innerText="Cleared - Cross ho gaya";
}

function doSearch(){
 var q = document.getElementById('searchInput').value.toLowerCase().trim();
 if(!q){ alert("Site ka naam likho: maninshar_park_colony, bograwala186, MPC_414"); return; }

 // Agar site/layer ka naam likha
 var matchingTables = Object.keys(layerGroups).filter(t => t.toLowerCase().includes(q));
 if(matchingTables.length > 0){
   var tName = matchingTables[0];
   var bounds = L.featureGroup(layerGroups[tName]).getBounds();
   map.fitBounds(bounds, {padding:[30,30]});
   document.getElementById('status').innerText="🌍 Zoom to Site: "+tName;
   return;
 }
 // Property / Owner search
 var found = allFeatures.filter(f=> f.searchText.includes(q));
 if(found.length>0){
   var f=found[0];
   map.fitBounds(f.layer.getBounds(), {padding:[30,30]});
   selectFeature(f.row, f.table, f.layer, {owner:f.owner, tax:"Paid", property:f.property});
   document.getElementById('status').innerText="✅ Found: "+f.property+" in "+f.table;
   return;
 }
 alert("❌ '"+q+"' nahi mila. Try: maninshar_park_colony, bograwala186, MPC_414");
}

async function saveFeature(){
 if(!currentEdit){ alert("Pehle kisi polygon pe click karo!"); return; }
 var owner=document.getElementById('e_owner').value||"Unknown";
 var tax=document.getElementById('e_tax').value||"Paid";
 var prop=document.getElementById('e_property').value;
 var n=document.getElementById('e_name').value;
 var d=document.getElementById('e_detail').value;
 document.getElementById('status').innerText="Saving...";
 const {error}=await supabaseClient.from(currentEdit.table).update({owner:owner, tax:tax, property:prop, property_no:prop, name:n||prop, title:n||prop, detail:d, description:d}).eq('id',currentEdit.id);
 if(error) document.getElementById('status').innerText="❌ "+error.message;
 else{ document.getElementById('status').innerText="✅ Saved! "+prop; setTimeout(()=>location.reload(),800); }
}
async function deleteFeature(){ if(!currentEdit) return; if(!confirm("Delete ID "+currentEdit.id+"?")) return; await supabaseClient.from(currentEdit.table).delete().eq('id',currentEdit.id); location.reload(); }
function logout(){ localStorage.clear(); location.href="login.html"; }
loadAll();