// Set this to your backend URL (no trailing slash), e.g. "https://your-api.up.railway.app"
const API_BASE = "";

const note = document.querySelector("#note");
if (note && !API_BASE) note.hidden = false;

document.querySelectorAll("form[data-endpoint]").forEach(form => {
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const msg = form.querySelector(".msg");
    const say = (text, ok) => { msg.textContent = text; msg.className = "msg " + (ok ? "ok" : "err"); };
    if (!API_BASE) return say("The backend isn’t connected yet. Set API_BASE in app.js.", false);

    const body = Object.fromEntries(new FormData(form));
    if ("confirm" in body) {
      if (body.password !== body.confirm) return say("Passwords don’t match.", false);
      delete body.confirm;
    }
    const headers = { "Content-Type": "application/json" };
    try {
      const t = localStorage.getItem("token");
      if (t) headers.Authorization = "Bearer " + t;
    } catch {}

    try {
      const res = await fetch(API_BASE + form.dataset.endpoint, { method: "POST", headers, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return say(data.error || "Something went wrong. Please try again.", false);
      if (data.token) { try { localStorage.setItem("token", data.token); } catch {} }
      if (form.dataset.next) { location.href = form.dataset.next; return; }
      say(data.url ? "Meeting created: " + data.url : "Meeting created.", true);
      form.reset();
    } catch {
      say("Couldn’t reach the server.", false);
    }
  });
});
