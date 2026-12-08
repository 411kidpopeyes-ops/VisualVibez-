(() => {
  const config = window.VISUALVIBEZ_CONFIG || {};
  const message = document.getElementById("message");
  const signupForm = document.getElementById("signup-form");
  const loginForm = document.getElementById("login-form");
  const authCard = document.getElementById("auth-card");
  const profileCard = document.getElementById("profile-card");
  let supabaseClient = null;
  let currentUser = null;

  const setMessage = (text, isError=false) => {
    message.textContent = text;
    message.classList.toggle("error", isError);
  };

  const configured = config.supabaseUrl &&
    config.supabaseAnonKey &&
    !config.supabaseUrl.includes("PASTE_") &&
    !config.supabaseAnonKey.includes("PASTE_");

  if (configured && window.supabase) {
    supabaseClient = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
    supabaseClient.auth.getSession().then(({data}) => {
      if (data.session) showProfile(data.session.user);
    });
    supabaseClient.auth.onAuthStateChange((_event, session) => {
      if (session) showProfile(session.user);
    });
  } else {
    setMessage("Setup needed: add your Supabase Project URL and anon/public key in config.js.");
  }

  document.getElementById("show-signup").addEventListener("click", () => switchTab("signup"));
  document.getElementById("show-login").addEventListener("click", () => switchTab("login"));

  function switchTab(tab) {
    signupForm.classList.toggle("hidden", tab !== "signup");
    loginForm.classList.toggle("hidden", tab !== "login");
    document.getElementById("show-signup").classList.toggle("active", tab === "signup");
    document.getElementById("show-login").classList.toggle("active", tab === "login");
    setMessage("");
  }

  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabaseClient) return setMessage("Supabase is not connected yet. Complete config.js first.", true);
    const button = signupForm.querySelector("button");
    button.disabled = true;
    setMessage("Creating your account...");
    const displayName = document.getElementById("display-name").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const password = document.getElementById("signup-password").value;
    const {data, error} = await supabaseClient.auth.signUp({
      email, password, options: {data: {display_name: displayName}}
    });
    button.disabled = false;
    if (error) return setMessage(error.message, true);
    if (data.session) {
      showProfile(data.user);
      setMessage("Welcome to VisualVibez!");
    } else {
      setMessage("Account request received. Check your email for the confirmation link, then sign in.");
    }
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabaseClient) return setMessage("Supabase is not connected yet. Complete config.js first.", true);
    const button = loginForm.querySelector("button");
    button.disabled = true;
    setMessage("Signing you in...");
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;
    const {data, error} = await supabaseClient.auth.signInWithPassword({email, password});
    button.disabled = false;
    if (error) return setMessage(error.message, true);
    showProfile(data.user);
    setMessage("You're signed in.");
  });

  async function showProfile(user) {
    if (!user || !supabaseClient) return;
    currentUser = user;
    authCard.classList.add("hidden");
    profileCard.classList.remove("hidden");
    const {data: profile} = await supabaseClient.from("profiles")
      .select("username,display_name,bio").eq("id", user.id).maybeSingle();
    const name = profile?.display_name || user.user_metadata?.display_name || "Creator";
    document.getElementById("profile-name").textContent = name;
    document.getElementById("profile-username").textContent = profile?.username ? "@" + profile.username : "";
    document.getElementById("avatar").textContent = name.charAt(0).toUpperCase();
    document.getElementById("bio").value = profile?.bio || "";
  }

  document.getElementById("save-profile").addEventListener("click", async () => {
    if (!currentUser || !supabaseClient) return;
    const bio = document.getElementById("bio").value.trim();
    const {error} = await supabaseClient.from("profiles")
      .update({bio}).eq("id", currentUser.id);
    setMessage(error ? error.message : "Your profile has been saved.", !!error);
  });

  document.getElementById("signout").addEventListener("click", async () => {
    if (supabaseClient) await supabaseClient.auth.signOut();
    currentUser = null;
    profileCard.classList.add("hidden");
    authCard.classList.remove("hidden");
    switchTab("signup");
    setMessage("You have signed out.");
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})(); 
