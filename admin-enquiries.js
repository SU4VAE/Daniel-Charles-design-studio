const enquiryList = document.querySelector("#enquiry-list");

async function loadEnquiries() {
  const { data, error } = await db.from("enquiries").select("*").order("created_at", { ascending: false });
  if (error) { enquiryList.textContent = error.message; return; }
  enquiryList.textContent = data.length ? "" : "No enquiries yet.";
  data.forEach(q => {
    const item = document.createElement("article");
    item.style.cssText = "border-top:1px solid #ddd;padding:14px 0;white-space:pre-wrap;overflow-wrap:anywhere";
    const text = document.createElement("p");
    text.textContent = `${q.name} · ${q.email}\n${q.mode} · ${q.service} · ${q.budget || "No budget given"} · ${new Date(q.created_at).toLocaleString()}\n\n${q.details}`;
    const remove = document.createElement("button");
    remove.className = "secondary";
    remove.textContent = "Delete";
    remove.onclick = async () => {
      if (!confirm("Delete this enquiry?")) return;
      const { data: gone, error } = await db.from("enquiries").delete().eq("id", q.id).select();
      if (error) alert(error.message);
      else if (!gone.length) alert("Supabase blocked the delete. Check the delete rule.");
      loadEnquiries();
    };
    item.append(text, remove);
    enquiryList.append(item);
  });
}

db.auth.getSession().then(({ data }) => { if (data.session) loadEnquiries(); });
