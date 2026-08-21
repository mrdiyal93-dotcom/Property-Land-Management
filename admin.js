var SUPABASE_URL = "https://ibafbtimrequifufbykj.supabase.co";
var SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImliYWZidGltcmVxdWlmdWZieWtqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYxMTgzMjIsImV4cCI6MjEwMTY5NDMyMn0.-qcZGZifDZ5A5B5S4XtFfbrIMt_0eW7V2PTx8FS1tGc";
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