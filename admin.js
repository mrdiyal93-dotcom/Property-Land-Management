var SUPABASE_URL = "https://ibafbtimrequifufbykj.supabase.co"
var SUPABASE_KEY = "sb_publishable_Enb1Gaw4kprw1z8wPz1E8A_VVBqP9BP" // Yahan Reveal karke POORI key lagao

var supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

var allLayers = ["Chak_Jhumbra_Boundery","rode_chak_jhumbra","chak_jhumbra_railway","dhillum_186_rb","bus_stopt_twon","par_darbar_qadria_twon","bograwala186","maninshar_rare","maninshar_park_colony","city_center_chak_jhumbra","jana_abthey"];

async function login(){
  var email = document.getElementById('email').value;
  var password = document.getElementById('password').value;
  document.getElementById('msg').innerText = "⌛ Login...";
  try{
    const {data,error}=await supabaseClient.auth.signInWithPassword({email,password});
    if(error) throw error;
    document.getElementById('msg').innerText="✅ Login Success!";
    document.getElementById('panel').style.display="block";
    loadPanel();
  }catch(err){
    document.getElementById('msg').innerText="❌ "+err.message;
  }
}