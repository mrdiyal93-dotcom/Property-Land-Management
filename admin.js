var SUPABASE_URL = "https://ibafbtimrequifufbykj.supabase.co"
var SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImliYWZidGltcmVxdWlmdWZieWtqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxMTgzMjIsImV4cCI6MjEwMTY5NDMyMn0.-qcZGZifDZ5A5B5S4XtFfbrIMt_0eW7V2PTx8FS1tGc"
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

async function login(){
  var email = document.getElementById('email').value;
  var password = document.getElementById('password').value;
  document.getElementById('msg').innerText = "⌛ Login ho raha hai...";
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { 'apikey': SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if(!res.ok) throw new Error(data.error_description || data.msg || "Login failed");
    document.getElementById('msg').innerText = "✅ Login Success! Permission mil gayi!";
    document.getElementById('panel').style.display = "block";
    loadPanel();
  } catch(err){
    document.getElementById('msg').innerText = "❌ Error: " + err.message;
  }
}

async function loadPanel(){
  var panel = document.getElementById('panel');
  panel.innerHTML = "<h2>✅ Login Ho Gaya!</h2><p>Neeche gaon select karo:</p>";
  allLayers.forEach(table => {
    var btn = document.createElement('button');
    btn.innerText = table;
    btn.style = "margin:5px; padding:10px; background:#00c950; color:white; border:none; border-radius:8px; cursor:pointer;";
    btn.onclick = () => { document.getElementById('dataList').innerText = table + " selected!" };
    panel.appendChild(btn);
  });
  var div = document.createElement('div');
  div.id = "dataList";
  div.style = "margin-top:20px; color:white;";
  panel.appendChild(div);
}