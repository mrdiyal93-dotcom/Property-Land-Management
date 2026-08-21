var SUPABASE_URL = "https://ibafbtimreqifufbykj.supabase.co"
var SUPABASE_KEY = "sb_publishable_Enb1Gaw4kprwIz8wPz1E8A_VVBqP9BP"
var supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })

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
  const { data, error } = await supabaseClient.auth.signInWithPassword({email, password});
  if(error){
    document.getElementById('msg').innerText = "❌ Error: " + error.message;
  } else {
    document.getElementById('msg').innerText = "✅ Login Success! Permission mil gayi!";
    document.getElementById('panel').style.display = "block";
    loadPanel();
  }
}

async function loadPanel(){
  var panel = document.getElementById('panel');
  panel.innerHTML = "<h2>✅ Login Ho Gaya!</h2><p>Permission theek mil gayi hai! Neeche gaon select karo:</p>";

  // buttons banao
  allLayers.forEach(table => {
    var btn = document.createElement('button');
    btn.innerText = table;
    btn.style = "margin:5px; padding:10px; background:#00c950; color:white; border:none; border-radius:8px; cursor:pointer;";
    btn.onclick = () => loadTableData(table);
    panel.appendChild(btn);
  });

  var div = document.createElement('div');
  div.id = "dataList";
  div.style = "margin-top:20px; color:white;";
  panel.appendChild(div);
}

async function loadTableData(table){
  document.getElementById('dataList').innerHTML = "⏳ Loading " + table + "...";
  const { data, error } = await supabaseClient.from(table).select('*').limit(20);
  if(error){
    document.getElementById('dataList').innerHTML = "❌ Error: " + error.message;
  } else {
    var html = `<h3>${table} : ${data.length} records</h3><table border=1 style="width:100%; background:white; color:black;"><tr>`;
    if(data.length > 0){
      Object.keys(data[0]).forEach(k => html+= `<th>${k}</th>`);
      html+= "</tr>";
      data.forEach(row => {
        html+= "<tr>";
        Object.values(row).forEach(v => html+= `<td>${String(v).substring(0,50)}</td>`);
        html+= "</tr>";
      });
    }
    html+= "</table>";
    document.getElementById('dataList').innerHTML = html;
  }
}