const grid = document.querySelector("#gallery-grid");
const viewer = document.querySelector("#viewer");
const toggle = document.querySelector(".menu-toggle");
toggle.onclick = () => {
  const open = document.querySelector(".main-nav").classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
};

function loadProjects() {
  try {
    const saved = JSON.parse(localStorage.getItem("dcStudioProjects"));
    if (Array.isArray(saved)) return saved;
  } catch {}
  return window.DC_PROJECTS || [];
}

const projects = loadProjects().filter(p => p.published !== false && p.cover);
const chosen = new URLSearchParams(window.location.search).get("project");
const index = projects.findIndex(p => String(p.id) === chosen);
const number = i => String(i + 1).padStart(2, "0");

function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}
function picture(src, alt) {
  const img = make("img");
  img.src = src;
  img.alt = alt;
  img.loading = "lazy";
  return img;
}

if (index >= 0) showProject(projects[index]);
else showList();

// Main gallery page: cards matching the home page.
function showList() {
  grid.className = "project-grid";
  projects.forEach((p, i) => {
    const card = make("article", "project-card");
    const link = make("a");
    link.href = `gallery.html?project=${encodeURIComponent(p.id)}`;
    const photo = make("div", "project-photo");
    photo.append(picture(p.cover, ""));
    const caption = make("div", "project-caption");
    const text = make("div");
    text.append(make("h3", "", p.title), make("p", "", p.description), make("div", "project-tag", p.type));
    caption.append(text, make("span", "", `${number(i)} ↗`));
    link.append(photo, caption);
    card.append(link);
    grid.append(card);
  });
}

// One project and all of its images.
function showProject(p) {
  document.title = `${p.title} — Daniel Charles Design Studios`;
  document.querySelector("#back").hidden = false;
  const label = document.querySelector("#page-number");
  label.hidden = false;
  label.textContent = `Project ${number(index)}`;
  document.querySelector("#page-title").textContent = p.title;
  document.querySelector("#page-lead").textContent = p.description;
  grid.className = "gallery-grid";
  [p.cover, ...(p.gallery || [])].filter(Boolean).forEach((src, i) => {
    const button = make("button");
    const alt = `${p.title}, image ${i + 1}`;
    button.append(picture(src, alt));
    button.onclick = () => {
      document.querySelector("#viewer-img").src = src;
      document.querySelector("#viewer-img").alt = alt;
      document.querySelector("#viewer-caption").textContent = p.title;
      viewer.showModal();
    };
    grid.append(button);
  });
}

if (!grid.children.length) grid.textContent = "No images yet. New work is coming soon.";
document.querySelector("#viewer-close").onclick = () => viewer.close();
viewer.onclick = e => { if (e.target === viewer) viewer.close(); };