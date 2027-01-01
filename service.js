const serviceData = {
  apparel: {
    number: "SERVICES / 01",
    title: "Apparel Design.",
    lead: "Garment concepts and visual details, developed with intention from the first idea to production-ready documentation.",
    description: "For emerging labels, established brands and independent projects that need a clear apparel direction. Scope can be tailored to a single garment or a coordinated collection.",
    includes: ["Garment concept development", "Graphic placement and artwork", "Technical flats and specifications", "Tech pack preparation", "Collection and drop direction"]
  },
  graphic: {
    number: "SERVICES / 02",
    title: "Graphic Design.",
    lead: "Clear, distinctive visual communication built to make your message recognisable and memorable.",
    description: "From one-off creative assets to coordinated design systems, each project is shaped around its audience, purpose and intended use.",
    includes: ["Logos and visual assets", "Posters and promotional graphics", "Social media design", "Print and digital collateral", "Campaign artwork"]
  },
  brand: {
    number: "SERVICES / 03",
    title: "Brand Development.",
    lead: "Build a cohesive identity with a clear point of view, a recognisable visual language and room to grow.",
    description: "A considered brand foundation helps your business communicate consistently across customer touchpoints, platforms and materials.",
    includes: ["Brand discovery and direction", "Logo and identity system", "Typography and colour palette", "Brand guidelines", "Launch-ready brand assets"]
  },
  content: {
    number: "SERVICES / 04",
    title: "Content Creation.",
    lead: "Purposeful content that gives your brand a consistent and compelling presence across digital platforms.",
    description: "We plan and create visual content around your message, audience and campaign objectives, with deliverables agreed before production.",
    includes: ["Content concepts and planning", "Campaign graphics", "Digital promotional assets", "Content layout and art direction", "Platform-ready creative"]
  },
  direction: {
    number: "SERVICES / 05",
    title: "Creative Direction.",
    lead: "A unified creative vision that connects the details and gives a project its own visual character.",
    description: "Creative direction brings the strategy, references, visual language and execution together so every part of a project feels intentional.",
    includes: ["Creative concept development", "Moodboards and visual references", "Art and visual direction", "Campaign consistency", "Creative oversight"]
  }
};

const key = new URLSearchParams(window.location.search).get("service") || "apparel";
const service = serviceData[key] || serviceData.apparel;
document.title = `${service.title.replace(".", "")} — Daniel Charles Design Studios`;
document.querySelector("#service-number").textContent = service.number;
document.querySelector("#service-title").textContent = service.title;
document.querySelector("#service-lead").textContent = service.lead;
document.querySelector("#service-description").textContent = service.description;
const list = document.querySelector("#service-includes");
service.includes.forEach(item => {
  const li = document.createElement("li");
  li.textContent = item;
  list.appendChild(li);
});

document.querySelector(".service-cta").href =
  `index.html?quote=${encodeURIComponent(service.title.replace(".", ""))}#contact`;
