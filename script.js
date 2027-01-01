const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

menuToggle?.addEventListener("click", () => {
  const opened = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(opened));
  menuToggle.setAttribute("aria-label", opened ? "Close navigation" : "Open navigation");
  menuToggle.textContent = opened ? "✕" : "☰";
});

mainNav?.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    if (menuToggle) menuToggle.textContent = "☰";
  });
});

// Dynamic portfolio: projects are read from the studio dashboard's local browser storage.
const projectGrid = document.querySelector("#project-grid");
const portfolioFilters = document.querySelector(".filters");
const defaultProjects = [
  {id:"sample-1",title:"Studio Uniform",category:"apparel",type:"Concept",description:"Apparel concept · Graphic system",cover:"",year:"2026"},
  {id:"sample-2",title:"Monotype",category:"identity",type:"Concept",description:"Brand identity · Art direction",cover:"",year:"2026"},
  {id:"sample-3",title:"Digital Presence",category:"digital",type:"Concept",description:"Web direction · Interface design",cover:"",year:"2026"}
];
let loaded=[];
function getPortfolioProjects(){ return loaded; }
function renderPortfolio(filter="all"){
  if(!projectGrid) return;
  const projects=getPortfolioProjects().filter(p=>p.published!==false);
  const visible=projects.filter(p=>filter==="all"||p.category===filter);
  projectGrid.innerHTML=visible.length ? visible.map((p,i)=>`<article class="project-card" data-category="${escapeHTML(p.category||'other')}">
    <a class="project-photo" href="${p.cover?'gallery.html?project='+encodeURIComponent(p.id):'#contact'}" aria-label="View ${escapeHTML(p.title)} project">${p.cover?`<img src="${p.cover}" alt="${escapeHTML(p.title)} project cover" loading="lazy">`:`<div class="project-photo-placeholder">${escapeHTML(p.title)}</div>`}</a>
    <div class="project-caption"><div><h3>${escapeHTML(p.title)}</h3><p>${escapeHTML(p.description||p.type||'Studio project')}</p><div class="project-tag">${escapeHTML(p.type||'Project')}</div></div><span>${String(i+1).padStart(2,'0')} ↗</span></div></article>`).join('') : '<p class="portfolio-empty">New work is being prepared for the studio portfolio.</p>';
}
function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
const filterButtons=document.querySelectorAll(".filter");
filterButtons.forEach(button=>button.addEventListener("click",()=>{
  const category=button.dataset.filter;
  filterButtons.forEach(item=>{const selected=item===button;item.classList.toggle("active",selected);item.setAttribute("aria-pressed",String(selected));});
  renderPortfolio(category);
}));
window.DC_READY.then(list=>{loaded=list;renderPortfolio(document.querySelector(".filter.active")?.dataset.filter||"all");});

// Enquiry and quote modes share one form, but label the request differently.
const tabs = document.querySelectorAll(".contact-tab");
const modeField = document.querySelector("#form-mode");
const budgetField = document.querySelector("#budget-select");
const serviceField = document.querySelector("#service-select");

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(item => item.classList.toggle("active", item === tab));
    const quoteMode = tab.dataset.mode === "quote";
    modeField.value = quoteMode ? "Quotation request" : "General enquiry";
    budgetField.required = quoteMode;
    serviceField.required = true;
    document.querySelector("#form-status").textContent = quoteMode
      ? "Quote mode selected. Add your service, budget and project details."
      : "General enquiry mode selected.";
  });
});

// Save each enquiry to Supabase, then email a copy.
const EMAIL_KEY = "YOUR_ACCESS_KEY_HERE"; // from web3forms.com
const enquiryForm = document.querySelector("#enquiry-form");
enquiryForm?.addEventListener("submit", async event => {
  event.preventDefault();
  if (!enquiryForm.reportValidity()) return;
  const data = new FormData(enquiryForm);
  if (data.get("website")) return; // hidden field that only spam bots fill in
  const button = enquiryForm.querySelector(".submit-btn");
  const note = document.querySelector("#form-status");
  button.disabled = true;
  note.textContent = "Sending…";
  const { error } = await window.db.from("enquiries").insert({
    mode: data.get("formMode"), name: data.get("name"), email: data.get("email"),
    service: data.get("service"), budget: data.get("budget"), details: data.get("details")
  });
  if (error) {
    button.disabled = false;
    console.error(error);
    note.textContent = "Sorry, your message was not sent. Please email us instead.";
    return;
  }
  // The enquiry is already saved, so a failed email is only logged.
  try {
    const sent = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: EMAIL_KEY,
        subject: `${data.get("formMode")} — ${data.get("service")}`,
        name: data.get("name"), email: data.get("email"),
        service: data.get("service"), budget: data.get("budget") || "Not specified",
        message: data.get("details")
      })
    });
    if (!sent.ok) console.error("Email not sent", await sent.text());
  } catch (err) { console.error("Email not sent", err); }
  button.disabled = false;
  enquiryForm.reset();
  note.textContent = "Thank you. Your enquiry has been sent.";
});
