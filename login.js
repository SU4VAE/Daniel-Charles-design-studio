const form = document.querySelector("#login");
const message = document.querySelector("#login-status");

// Already signed in: go straight to the admin page.
//db.auth.getSession().then(({ data }) => { if (data.session) location.replace("admin.html"); });
db.auth.signOut({ scope: "local" });
form.onsubmit = async e => {
  e.preventDefault();
  message.textContent = "Signing in…";
  const { error } = await db.auth.signInWithPassword({
    email: document.querySelector("#email").value,
    password: document.querySelector("#password").value
  });
  if (error) message.textContent = error.message;
  else location.replace("admin.html");
};
