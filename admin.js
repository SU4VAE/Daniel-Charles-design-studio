let projects=[];let coverData="";let galleryData=[];const $=id=>document.getElementById(id);const BUCKET='project-images';
function esc(v=""){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function status(msg,bad){$('form-status').textContent=msg;$('form-status').className=bad?'status error':'status'}
async function refresh(){const{data,error}=await db.from('projects').select('*').order('created_at',{ascending:false});if(error)return status(error.message,true);projects=data;render();offerImport()}
function render(){const q=$('search').value.toLowerCase(),status=$('status-filter').value;const shown=projects.filter(p=>(p.title+' '+p.description).toLowerCase().includes(q)&&(status==='all'||(status==='draft'?!p.published:p.published)));$('project-count').textContent=projects.length;$('concept-count').textContent=projects.filter(p=>p.type==='Concept'||p.type==='Experimental Study').length;$('published-count').textContent=projects.filter(p=>p.published).length;$('empty-state').hidden=shown.length>0;$('project-list').innerHTML=shown.map(p=>`<article class="project-row"><div>${p.cover?`<img class="thumb" src="${p.cover}" alt="">`:`<div class="thumb thumb-placeholder">${esc(p.title)}</div>`}</div><div class="project-info"><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><div class="project-meta"><span class="pill">${esc(p.category)}</span><span class="pill">${esc(p.type)}</span><span class="pill ${p.published?'':'draft'}">${p.published?'Visible':'Draft'}</span></div></div><div class="row-actions"><button data-edit="${p.id}">Edit</button><button data-delete="${p.id}">Delete</button></div></article>`).join('');document.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>edit(b.dataset.edit));document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>removeProject(b.dataset.delete))}
function reset(){ $('project-form').reset();$('project-id').value='';$('year').value=new Date().getFullYear();$('editor-title').textContent='Add a project';$('save-project').innerHTML='Save project <span>↗</span>';$('cover-preview').hidden=true;$('gallery-preview').innerHTML='';coverData='';galleryData=[];$('form-status').textContent='';$('published').checked=true}
function edit(id){const p=projects.find(x=>x.id===id);if(!p)return;$('project-id').value=p.id;$('title').value=p.title;$('category').value=p.category;$('type').value=p.type;$('year').value=p.year;$('description').value=p.description;$('published').checked=!!p.published;coverData=p.cover||'';galleryData=p.gallery||[];$('cover-preview').src=coverData;$('cover-preview').hidden=!coverData;$('gallery-preview').innerHTML=galleryData.map(src=>`<img src="${src}" alt="Gallery preview">`).join('');$('editor-title').textContent='Edit project';$('save-project').textContent='Update project ↗';$('editor').scrollIntoView({behavior:'smooth'});}
async function removeProject(id){const p=projects.find(x=>x.id===id);if(!p||!confirm(`Delete “${p.title}”? This cannot be undone.`))return;const{error}=await db.from('projects').delete().eq('id',id);if(error)return status(error.message,true);const{data}=await db.storage.from(BUCKET).list(id);if(data?.length)await db.storage.from(BUCKET).remove(data.map(f=>`${id}/${f.name}`));if($('project-id').value===id)reset();refresh()}
function compress(file,max=1500,quality=.78){return new Promise((resolve,reject)=>{if(!file.type.startsWith('image/'))return reject(Error('Please select an image file.'));const reader=new FileReader();reader.onerror=reject;reader.onload=()=>{const img=new Image();img.onerror=()=>reject(Error('Could not read this image.'));img.onload=()=>{const scale=Math.min(1,max/Math.max(img.width,img.height));const canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',quality))};img.src=reader.result};reader.readAsDataURL(file)})}
$('cover').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{coverData=await compress(f);$('cover-preview').src=coverData;$('cover-preview').hidden=false}catch(err){$('form-status').textContent=err.message;$('form-status').className='status error'}});$('gallery').addEventListener('change',async e=>{try{galleryData=await Promise.all([...e.target.files].map(f=>compress(f,1200,.72)));$('gallery-preview').innerHTML=galleryData.map(src=>`<img src="${src}" alt="Gallery preview">`).join('')}catch(err){$('form-status').textContent=err.message;$('form-status').className='status error'}});
async function upload(id,src){if(!src.startsWith('data:'))return src;const blob=await(await fetch(src)).blob();const path=`${id}/${crypto.randomUUID()}.jpg`;const{error}=await db.storage.from(BUCKET).upload(path,blob,{contentType:'image/jpeg'});if(error)throw error;return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl}
$('project-form').addEventListener('submit',async e=>{e.preventDefault();if(!coverData)return status('Please add a cover image before saving.',true);const id=$('project-id').value||crypto.randomUUID();$('save-project').disabled=true;status('Saving…');try{const item={id,title:$('title').value.trim(),category:$('category').value,type:$('type').value,year:$('year').value,description:$('description').value.trim(),published:$('published').checked,cover:await upload(id,coverData),gallery:await Promise.all(galleryData.map(s=>upload(id,s)))};const{error}=await db.from('projects').upsert(item);if(error)throw error;reset();status('Project saved.');await refresh()}catch(err){status(err.message,true)}$('save-project').disabled=false});
$('new-project').onclick=()=>{reset();$('editor').scrollIntoView({behavior:'smooth'})};$('empty-add').onclick=$('new-project').onclick;$('cancel-edit').onclick=reset;$('search').oninput=render;$('status-filter').onchange=render;reset();
db.auth.getSession().then(({data})=>{if(!data.session)return location.replace('login.html');$('app').hidden=false;refresh()});
// Load projects as soon as the sign-in session is ready.
db.auth.onAuthStateChange((event,session)=>{if(session)setTimeout(refresh,0)});
$('sign-out').onclick=async()=>{const{error}=await db.auth.signOut({scope:'local'});if(error)return alert('Sign out failed: '+error.message);location.replace('login.html')};

// Move projects saved in this browser (the old version) into Supabase.
function savedLocally(){try{return JSON.parse(localStorage.getItem('dcStudioProjects'))||[]}catch{return []}}
function offerImport(){
  let button=$('import');
  const pending=savedLocally().filter(p=>!projects.some(x=>x.id===p.id));
  if(!button){button=document.createElement('button');button.id='import';button.type='button';button.className='secondary';document.querySelector('.page-head').append(button)}
  button.hidden=!pending.length;button.disabled=false;
  button.textContent=`Import ${pending.length} saved project(s)`;
  button.onclick=async()=>{
    button.disabled=true;
    try{
      for(const p of pending.reverse()){
        button.textContent=`Importing ${p.title}…`;
        const item={id:p.id,title:p.title,category:p.category,type:p.type,year:String(p.year||''),description:p.description,published:p.published!==false,
          cover:p.cover?await upload(p.id,p.cover):'',
          gallery:await Promise.all((p.gallery||[]).map(src=>upload(p.id,src)))};
        const{error}=await db.from('projects').insert(item);
        if(error)throw error;
      }
      status('Import finished.');
    }catch(err){status('Import stopped: '+err.message,true)}
    await refresh();
  };
}

// Download the published projects as projects-data.js.
$('export').onclick=()=>{
  const live=projects.filter(p=>p.published);
  if(!live.length)return alert('There are no published projects to export.');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['window.DC_PROJECTS = '+JSON.stringify(live)+';'],{type:'text/javascript'}));
  a.download='projects-data.js';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  alert(`Exported ${live.length} project(s). Check your Downloads folder.`);
};