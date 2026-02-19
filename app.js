const LS_USERS = "classic_users";
const LS_SESSION = "classic_session";

const $ = (id) => document.getElementById(id);

// Toast
function toast(msg){
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

// Storage
function getUsers(){
  return JSON.parse(localStorage.getItem(LS_USERS) || "[]");
}
function setUsers(users){
  localStorage.setItem(LS_USERS, JSON.stringify(users));
}
function getSession(){
  return JSON.parse(localStorage.getItem(LS_SESSION) || "null");
}
function setSession(session){
  localStorage.setItem(LS_SESSION, JSON.stringify(session));
}
function clearSession(){
  localStorage.removeItem(LS_SESSION);
}

// Demo user
function ensureDemoUser(){
  const users = getUsers();
  if(!users.some(u => u.email === "demo@classic.com")){
    users.push({
      id: "demo",
      name: "Demo User",
      email: "demo@classic.com",
      password: "demo1234",
      createdAt: Date.now()
    });
    setUsers(users);
  }
}

// Validation
function isValidEmail(email){
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}
function isStrongPassword(p){
  return /^(?=.*\d).{8,}$/.test(p);
}
function setError(id, msg){
  $(id).textContent = msg || "";
}

// Tabs
const tabLogin = $("tabLogin");
const tabRegister = $("tabRegister");
const loginForm = $("loginForm");
const registerForm = $("registerForm");
const title = $("title");
const subtitle = $("subtitle");

function setTab(mode){
  if(mode === "login"){
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    loginForm.classList.add("active");
    registerForm.classList.remove("active");
    $("successView").style.display = "none";

    title.textContent = "Sign in";
    subtitle.textContent = "Enter your details to continue.";
  }else{
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    registerForm.classList.add("active");
    loginForm.classList.remove("active");
    $("successView").style.display = "none";

    title.textContent = "Create account";
    subtitle.textContent = "Create your account in seconds.";
  }
}

tabLogin.addEventListener("click", ()=> setTab("login"));
tabRegister.addEventListener("click", ()=> setTab("register"));

// Show/Hide password
document.querySelectorAll(".toggle").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    const id = btn.getAttribute("data-eye");
    const input = $(id);

    if(input.type === "password"){
      input.type = "text";
      btn.textContent = "Hide";
    }else{
      input.type = "password";
      btn.textContent = "Show";
    }
  });
});

// Live validation
function liveValidation(){
  $("loginEmail").addEventListener("input", ()=>{
    const v = $("loginEmail").value.trim();
    if(v.length === 0) setError("loginEmailErr","");
    else if(!isValidEmail(v)) setError("loginEmailErr","Enter a valid email.");
    else setError("loginEmailErr","");
  });

  $("loginPassword").addEventListener("input", ()=>{
    const v = $("loginPassword").value;
    if(v.length === 0) setError("loginPasswordErr","");
    else if(v.length < 4) setError("loginPasswordErr","Password looks too short.");
    else setError("loginPasswordErr","");
  });

  $("regName").addEventListener("input", ()=>{
    const v = $("regName").value.trim();
    if(v.length === 0) setError("regNameErr","");
    else if(v.length < 3) setError("regNameErr","Name must be at least 3 characters.");
    else setError("regNameErr","");
  });

  $("regEmail").addEventListener("input", ()=>{
    const v = $("regEmail").value.trim();
    if(v.length === 0) setError("regEmailErr","");
    else if(!isValidEmail(v)) setError("regEmailErr","Enter a valid email.");
    else setError("regEmailErr","");
  });

  $("regPassword").addEventListener("input", ()=>{
    const v = $("regPassword").value;
    if(v.length === 0) setError("regPasswordErr","");
    else if(!isStrongPassword(v)) setError("regPasswordErr","Min 8 chars and at least 1 number.");
    else setError("regPasswordErr","");
  });

  $("regConfirm").addEventListener("input", ()=>{
    const p = $("regPassword").value;
    const c = $("regConfirm").value;
    if(c.length === 0) setError("regConfirmErr","");
    else if(p !== c) setError("regConfirmErr","Passwords do not match.");
    else setError("regConfirmErr","");
  });
}

// Demo fill
$("fillDemoBtn").addEventListener("click", ()=>{
  $("loginEmail").value = "demo@classic.com";
  $("loginPassword").value = "demo1234";
  toast("Demo credentials filled.");
});

// Login
loginForm.addEventListener("submit", (e)=>{
  e.preventDefault();

  const email = $("loginEmail").value.trim().toLowerCase();
  const pass = $("loginPassword").value;
  const remember = $("rememberMe").checked;

  setError("loginEmailErr","");
  setError("loginPasswordErr","");

  let ok = true;

  if(!isValidEmail(email)){
    setError("loginEmailErr","Enter a valid email.");
    ok = false;
  }
  if(pass.length < 4){
    setError("loginPasswordErr","Enter your password.");
    ok = false;
  }
  if(!ok) return;

  const users = getUsers();
  const user = users.find(u => u.email === email && u.password === pass);

  if(!user){
    setError("loginPasswordErr","Incorrect email or password.");
    toast("Login failed.");
    return;
  }

  setSession({
    userId: user.id,
    name: user.name,
    email: user.email,
    remember,
    loggedInAt: Date.now()
  });

  toast("Login successful.");
  showSuccess(user);
});

// Register
registerForm.addEventListener("submit", (e)=>{
  e.preventDefault();

  const name = $("regName").value.trim();
  const email = $("regEmail").value.trim().toLowerCase();
  const pass = $("regPassword").value;
  const confirm = $("regConfirm").value;

  setError("regNameErr","");
  setError("regEmailErr","");
  setError("regPasswordErr","");
  setError("regConfirmErr","");

  let ok = true;

  if(name.length < 3){
    setError("regNameErr","Name must be at least 3 characters.");
    ok = false;
  }
  if(!isValidEmail(email)){
    setError("regEmailErr","Enter a valid email.");
    ok = false;
  }
  if(!isStrongPassword(pass)){
    setError("regPasswordErr","Min 8 chars and at least 1 number.");
    ok = false;
  }
  if(pass !== confirm){
    setError("regConfirmErr","Passwords do not match.");
    ok = false;
  }

  const users = getUsers();
  if(users.some(u => u.email === email)){
    setError("regEmailErr","This email is already registered.");
    ok = false;
  }

  if(!ok) return;

  users.push({
    id: crypto.randomUUID(),
    name,
    email,
    password: pass,
    createdAt: Date.now()
  });

  setUsers(users);
  toast("Account created. You can login now.");

  setTab("login");
  $("loginEmail").value = email;
  $("loginPassword").value = pass;
});

// Success
function showSuccess(user){
  loginForm.classList.remove("active");
  registerForm.classList.remove("active");
  $("successView").style.display = "block";

  $("welcomeText").textContent = `Welcome, ${user.name} (${user.email})`;

  title.textContent = "Logged in";
  subtitle.textContent = "Session saved in LocalStorage.";
}

// Logout
$("logoutBtn").addEventListener("click", ()=>{
  clearSession();
  toast("Logged out.");
  setTab("login");
});

// Clear LocalStorage
$("clearDataBtn").addEventListener("click", ()=>{
  localStorage.removeItem(LS_USERS);
  localStorage.removeItem(LS_SESSION);
  ensureDemoUser();
  toast("Local data cleared.");
  setTab("login");
});

// Boot
(function init(){
  ensureDemoUser();
  liveValidation();

  const session = getSession();
  if(session){
    const user = getUsers().find(u => u.id === session.userId);
    if(user) showSuccess(user);
    else{
      clearSession();
      setTab("login");
    }
  }else{
    setTab("login");
  }
})();

