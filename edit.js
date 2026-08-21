var supabaseClient = supabase.createClient("https://ibafbtimrequifufbykj.supabase.co","sb_publishable_Enb1Gaw4kprw1z8wPz1E8A_VVBqP9BP");
var map = L.map('map').setView([31.9, 73.1], 13);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);

var allLayers = ["Chak_Jhumbra_Boundery","rode_chak_jhumbra","chak_jhumbra_railway","dhillum_186_rb","bus_stopt_twon","par_darbar_qadria_twon","bograwala186","maninshar_rare","maninshar_park_colony","city_center_chak_jhumbra","jana_abthey"];
var currentEdit = null; var allFeatures = []; var layerGroups = {}; var highlightLayer = null;
document.getElementById('userEmail').innerText = localStorage.getItem('client_email') || "";

function getProp(row, props){
  return props.property || props.property_no || props.plot_no || row.property || row.property_no || row.plot_no || "";
}

async function loadAll(){
 for(let table of allLayers){
  try{
   const {data} = await supabaseClient.from(table).select('*');
   if(!data) continue;
   layerGroups[table]=[];
   data.forEach(row=>{
    var geo=row.geom||row.geometry||row.geojson||row.the_geom; if(!geo) return;
    if(typeof geo==='string') try{geo=JSON.parse(geo);}catch(e){return;}
    var isBoundary = table.toLowerCase().includes('boundery');
    var style = isBoundary? {color:'red', weight:2, fillOpacity:0.02} : {color:'#d4a017', weight:1, fillOpacity:0.4, fillColor:'#fde68a'};
    L.geoJSON(geo,{
      style: style,
      onEachFeature: function(f, l){
        if(isBoundary) return;
        var props = f.properties || {};
        var owner = props.owner || row.owner || "Unknown";
        var tax = props.tax || row.tax || "Paid";
        var property = getProp(row, props);

        allFeatures.push({row:row, table:table, layer:l, owner:owner.toLowerCase(), property:property.toLowerCase(), tableName:table.toLowerCase(), searchText:(owner+" "+property+" "+table).toLowerCase()});
        layerGroups[table].push(l);

        l.bindPopup(`<b>${table}</b><br>owner: ${owner}<br>tax: ${tax}<br>property: ${property}`);
        l.on('click', function(e){ L.DomEvent.stopPropagation(e); selectFeature(row, table, l, {owner, tax, property}); });
      }
    }).addTo(map);
   });
  }catch(e){ console.log(e); }
 }
}

function selectFeature(row, table, layer, info){
 if(highlightLayer) map.removeLayer(highlightLayer);
 currentEdit={table:table, id:row.id};
 document.getElementById('e_owner').value = info.owner;
 document.getElementById('e_tax').value = info.tax;
 document.getElementById('e_property').value = info.property;
 document.getElementById('status').innerHTML = `✅ <b>${info.property || table} | ID ${row.id}</b> selected`;
 try{ map.flyTo(layer.getBounds().getCenter(), 18); }catch(e){}
 highlightLayer = L.geoJSON(layer.toGeoJSON(), {style:{color:'red', weight:4, fillOpacity:0.7}}).addTo(map);
}

function clearSelection(){
 currentEdit=null;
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
 if(found.length>0){ var f=found[0]; selectFeature(f.row, f.table, f.layer, {owner:f.owner, tax:"Paid", property:f.property}); return; }
 alert("Nahi mila: "+q);
}

async function saveFeature(){
 if(!currentEdit){ alert("Pehle plot pe click karo!"); return; }
 var owner=document.getElementById('e_owner').value||"Unknown";
 var tax=document.getElementById('e_tax').value||"Paid";
 var prop=document.getElementById('e_property').value;
 document.getElementById('status').innerText="Saving...";

 // FIX: Sirf wahi column jo har table me hai - name/title hataya!
 let updateData = {};
 // Try karo sab possible property wale naam
 updateData.owner = owner;
 updateData.tax = tax;
 updateData.property = prop;
 updateData.property_no = prop;
 updateData.plot_no = prop;

 // Pehle 3 column se try karo, agar error aaye to sirf owner/tax se
 let {error} = await supabaseClient.from(currentEdit.table).update({owner: owner, tax: tax, property: prop}).eq('id', currentEdit.id);

 if(error){
   // Agar property column bhi na ho to property_no try
   console.log("First try failed:", error.message);
   let res2 = await supabaseClient.from(currentEdit.table).update({owner: owner, tax: tax, property_no: prop}).eq('id', currentEdit.id);
   error = res2.error;
   if(error){
     // Last try - sirf owner, tax
     console.log("Second try failed:", error.message);
     let res3 = await supabaseClient.from(currentEdit.table).update({owner: owner, tax: tax, plot_no: prop}).eq('id', currentEdit.id);
     error = res3.error;
   }
 }

 if(error){
   document.getElementById('status').innerHTML = `<span style="color:red;">❌ ${error.message}</span>`;
 } else {
   document.getElementById('status').innerText = "✅ Saved! "+prop;
   // Popup bhi update karo bina reload ke
   setTimeout(()=>location.reload(), 700);
 }
}

async function deleteFeature(){ if(!currentEdit) return; if(!confirm("Delete?")) return; await supabaseClient.from(currentEdit.table).delete().eq('id',currentEdit.id); location.reload(); }
function logout(){ localStorage.clear(); location.href="login.html"; }
loadAll();