var SUPABASE_URL = "https://ibafbtimrequifufbykj.supabase.co"
var SUPABASE_KEY = "sb_publishable_Enb1Gaw4kprw1z8wPz1E8A_VVBqP9BP"

var supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
var allLayers = ["Chak_Jhumbra_Boundery","rode_chak_jhumbra","chak_jhumbra_railway","dhillum_186_rb","bus_stopt_twon","par_darbar_qadria_twon","bograwala186","maninshar_rare","maninshar_park_colony","city_center_chak_jhumbra","jana_abthey"];

async function login(){
  var email = document.getElementById('email').value;
  var password = document.getElementById('password').value;
  document.getElementById('msg').innerText = "⌛ Login ho raha hai...";
  try{
    const {data,error}=await supabaseClient.auth.signInWithPassword({email,password});
    if(error) throw error;
    document.getElementById('msg').innerText="✅ Login Success!";
    document.getElementById('panel').style.display="block";
    loadPanel();
  }catch(err){ document.getElementById('msg').innerText="❌ "+err.message; }
}
function loadPanel(){
  var div=document.getElementById('layers'); div.innerHTML="";
  allLayers.forEach(function(l){ div.innerHTML+='<label><input type="checkbox" value="'+l+'" checked> '+l+'</label>'; });
}
async function savePermissions(){
  var email=document.getElementById('userEmail').value;
  if(!email){ alert("Client email likho!"); return; }
  var checked=document.querySelectorAll('#layers input:checked');
  var perms=[]; checked.forEach(function(c){ perms.push(c.value); });
  document.getElementById('msg').innerText="⌛ Saving...";
  try{
    const {error}=await supabaseClient.from('user_permissions').upsert({email:email,layers:perms},{onConflict:'email'});
    if(error) throw error;
    document.getElementById('msg').innerText="✅ Permissions Saved for "+email;
  }catch(err){ document.getElementById('msg').innerText="❌ "+err.message; }
}