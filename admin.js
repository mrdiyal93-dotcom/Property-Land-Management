var SUPABASE_URL = "https://ibafbtimrequifufbykj.supabase.co";
var SUPABASE_KEY = "sb_publishable_Enb1Gaw4kprw1z8wPz1E8A_VVBqP9BP";
var supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function login(){
  var email = document.getElementById('email').value;
  var password = document.getElementById('password').value;
  document.getElementById('msg').innerText = "⏳ Login ho raha hai...";
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if(error){
    document.getElementById('msg').innerText = "❌ Error: " + error.message;
  } else {
    document.getElementById('msg').innerText = "✅ Login Success! Permission mil gayi!";
    document.getElementById('panel').style.display = "block";
  }
}