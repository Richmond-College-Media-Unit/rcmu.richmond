document.addEventListener("DOMContentLoaded",()=>{
  const $=id=>document.getElementById(id);
  const api=window.RCMUApi;
  if(!api)return;
  let members=[],newsItems=[],authorized=false,pendingDelete=null,currentNewsImageUrl="",currentNewsImagePath="";
  const message=(el,text,success=false)=>{el.textContent=text;el.className="admin-message"+(success?" success":"");el.style.display="block";};
  const hide=el=>{el.style.display="none";el.textContent="";};
  const setLogin=user=>{$("login-view").style.display=user?"none":"block";$("dashboard-view").style.display=user&&authorized?"block":"none";$("admin-email").textContent=user?.email||"";};
  const friendly=e=>e?.message||"Something went wrong. Please try again.";
  function dashboardHome(){$("dashboard-home").hidden=false;$("members-section").hidden=true;$("news-section").hidden=true;window.scrollTo({top:0,behavior:"smooth"});}
  function openSection(name){$("dashboard-home").hidden=true;$("members-section").hidden=name!=="members";$("news-section").hidden=name!=="news";const target=name==="members"?$("members-section"):$("news-section");requestAnimationFrame(()=>{target.scrollIntoView({behavior:"smooth",block:"start"});target.focus({preventScroll:true});});}
  document.querySelectorAll("[data-open-section]").forEach(b=>b.addEventListener("click",()=>openSection(b.dataset.openSection)));
  document.querySelectorAll("[data-back-dashboard]").forEach(b=>b.addEventListener("click",dashboardHome));

  async function refreshSession(){
    try{const data=await api.get("/api/auth/me");authorized=true;setLogin(data.user);await Promise.all([loadMembers(),loadNews()]);}
    catch{authorized=false;setLogin(null);}
  }
  $("login-form").addEventListener("submit",async e=>{
    e.preventDefault();const button=$("login-button"),notice=$("login-message");hide(notice);button.disabled=true;button.textContent="Signing in…";
    try{const data=await api.post("/api/auth/login",{email:$("login-email").value.trim(),password:$("login-password").value});authorized=true;setLogin(data.user);$("login-password").value="";await Promise.all([loadMembers(),loadNews()]);}
    catch(error){message(notice,friendly(error));}
    finally{button.disabled=false;button.textContent="Continue to dashboard";}
  });
  $("logout-button").addEventListener("click",async()=>{try{await api.post("/api/auth/logout",{});}finally{authorized=false;setLogin(null);dashboardHome();}});
  $("admin-search").addEventListener("input",renderMembers);
  $("member-index").addEventListener("input",e=>{e.target.value=e.target.value.replace(/\D/g,"").slice(0,4);});

  async function loadMembers(){
    const body=$("member-rows");body.innerHTML='<tr><td colspan="3" class="empty-state">Loading members…</td></tr>';
    try{const data=await api.get("/api/members");members=data.items||[];members.sort((a,b)=>(Number(a.order)||9999)-(Number(b.order)||9999)||String(a.name||"").localeCompare(String(b.name||"")));renderMembers();}
    catch(e){body.innerHTML='<tr><td colspan="3" class="empty-state">Could not load members: '+escapeHtml(friendly(e))+'</td></tr>';}
  }
  function escapeHtml(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function renderMembers(){
    const term=$("admin-search").value.trim().toLowerCase(),filtered=members.filter(m=>[m.name,m.fullName,m.role,m.grade,m.indexNo].filter(Boolean).join(" ").toLowerCase().includes(term));
    $("member-total").textContent="("+members.length+")";const body=$("member-rows");body.replaceChildren();
    if(!filtered.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=3;td.className="empty-state";td.textContent=members.length?"No matching members found.":"No members yet. Add your first member using the form.";tr.append(td);body.append(tr);return;}
    filtered.forEach(member=>{
      const tr=document.createElement("tr"),nameCell=document.createElement("td"),cell=document.createElement("div");cell.className="member-cell";
      const info=document.createElement("div"),name=document.createElement("div"),sub=document.createElement("div");name.className="member-name";name.textContent=member.name||member.fullName||"Unnamed";sub.className="member-sub";sub.textContent="Grade "+(member.grade||"—")+" · Index "+(member.indexNo||"—");info.append(name,sub);cell.append(info);nameCell.append(cell);
      const role=document.createElement("td");role.textContent="Member";const actionsCell=document.createElement("td"),actions=document.createElement("div");actions.className="row-actions";
      const edit=document.createElement("button");edit.type="button";edit.className="admin-edit";edit.textContent="Edit";edit.addEventListener("click",()=>startEdit(member));
      const del=document.createElement("button");del.type="button";del.className="admin-delete";del.textContent="Delete";del.addEventListener("click",()=>confirmMemberDelete(member));
      actions.append(edit,del);actionsCell.append(actions);tr.append(nameCell,role,actionsCell);body.append(tr);
    });
  }
  function startEdit(m){$("edit-id").value=m.id;$("member-name").value=m.name||m.fullName||"";$("member-grade").value=String(m.grade||"");$("member-index").value=String(m.indexNo||"");$("form-title").textContent="Edit member";$("save-button").textContent="Save changes";$("cancel-edit").hidden=false;hide($("form-message"));$("member-name").focus();}
  function resetMemberForm(){$("member-form").reset();$("edit-id").value="";$("form-title").textContent="Add a member";$("save-button").textContent="Add member";$("cancel-edit").hidden=true;hide($("form-message"));}
  $("cancel-edit").addEventListener("click",resetMemberForm);
  $("member-form").addEventListener("submit",async e=>{
    e.preventDefault();if(!authorized)return;const button=$("save-button"),notice=$("form-message"),id=$("edit-id").value;hide(notice);
    const indexNo=$("member-index").value.trim();if(!/^[0-9]{4}$/.test(indexNo)){message(notice,"Index No. must contain exactly 4 digits.");return;}
    button.disabled=true;button.textContent="Saving…";
    try{const data={id:id||undefined,name:$("member-name").value.trim(),role:"Member",grade:$("member-grade").value,indexNo};await (id?api.put("/api/members",data):api.post("/api/members",data));resetMemberForm();await loadMembers();message(notice,id?"Member details updated successfully.":"New member added successfully.",true);}
    catch(error){message(notice,friendly(error));}
    finally{button.disabled=false;button.textContent=$("edit-id").value?"Save changes":"Add member";}
  });

  async function loadNews(){
    const body=$("news-rows");body.innerHTML='<tr><td colspan="3" class="empty-state">Loading news…</td></tr>';
    try{const data=await api.get("/api/news?admin=1");newsItems=data.items||[];newsItems.sort((a,b)=>String(b.date||"").localeCompare(String(a.date||"")));$("news-total").textContent="("+newsItems.length+")";body.replaceChildren();
      if(!newsItems.length){body.innerHTML='<tr><td colspan="3" class="empty-state">No news yet. Publish your first update.</td></tr>';return;}
      newsItems.forEach(item=>{const tr=document.createElement("tr"),title=document.createElement("td"),status=document.createElement("td"),actionsCell=document.createElement("td"),actions=document.createElement("div");title.textContent=item.headline||"Untitled";status.textContent=item.published?"Published":"Draft";actions.className="row-actions";
        const make=(label,cls,fn)=>{const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=label;b.addEventListener("click",fn);return b;};
        actions.append(make("Edit","admin-edit",()=>editNews(item)),make(item.published?"Unpublish":"Publish","admin-edit",()=>toggleNews(item)),make("Delete","admin-delete",()=>deleteNews(item)));actionsCell.append(actions);tr.append(title,status,actionsCell);body.append(tr);
      });
    }catch(e){body.innerHTML='<tr><td colspan="3" class="empty-state">Could not load news: '+escapeHtml(friendly(e))+'</td></tr>';}
  }
  function editNews(n){$("news-edit-id").value=n.id;$("news-headline").value=n.headline||"";currentNewsImageUrl=n.imageUrl||"";currentNewsImagePath=n.imagePath||"";$("news-image-file").required=false;
    if(currentNewsImageUrl){$("news-image-preview").src=currentNewsImageUrl;$("news-image-preview-wrap").hidden=false;$("news-image-current").textContent="Current image — upload a new file to replace it";}else{$("news-image-preview-wrap").hidden=true;}
    $("news-date").value=n.date||"";$("news-link").value=n.link||"";$("news-description").value=n.description||"";$("news-published").value=String(!!n.published);$("news-form-title").textContent="Edit news";$("news-save").textContent="Save changes";$("news-cancel").hidden=false;hide($("news-message"));$("news-headline").focus();
  }
  function resetNewsForm(){$("news-form").reset();$("news-edit-id").value="";$("news-published").value="true";currentNewsImageUrl="";currentNewsImagePath="";$("news-image-file").required=true;$("news-image-preview-wrap").hidden=true;$("news-image-preview").removeAttribute("src");$("news-form-title").textContent="Publish news";$("news-save").textContent="Publish news";$("news-cancel").hidden=true;hide($("news-message"));}
  $("news-cancel").addEventListener("click",resetNewsForm);
  $("news-image-file").addEventListener("change",()=>{const file=$("news-image-file").files[0];if(!file)return;if(!file.type.startsWith("image/")||file.size>8*1024*1024){$("news-image-file").value="";message($("news-message"),"Choose an image under 8 MB.");return;}$("news-image-preview").src=URL.createObjectURL(file);$("news-image-preview-wrap").hidden=false;$("news-image-current").textContent="New image selected";});
  $("news-form").addEventListener("submit",async e=>{
    e.preventDefault();if(!authorized)return;const button=$("news-save"),notice=$("news-message"),file=$("news-image-file").files[0],id=$("news-edit-id").value;hide(notice);button.disabled=true;
    if(!file&&!currentNewsImageUrl){message(notice,"Please choose a news image.");button.disabled=false;return;}
    if(file&&(!file.type.startsWith("image/")||file.size>8*1024*1024)){message(notice,"Choose an image under 8 MB.");button.disabled=false;return;}
    try{
      let imageUrl=currentNewsImageUrl,imagePath=currentNewsImagePath;
      if(file){button.textContent="Uploading image…";const uploaded=await api.upload(file);imageUrl=uploaded.url;imagePath=uploaded.key;}
      button.textContent="Saving news…";const data={id:id||undefined,headline:$("news-headline").value.trim(),date:$("news-date").value,link:$("news-link").value.trim(),description:$("news-description").value.trim(),published:$("news-published").value==="true",imageUrl,imagePath};
      await (id?api.put("/api/news",data):api.post("/api/news",data));await loadNews();resetNewsForm();message(notice,id?"News updated successfully.":"News published successfully.",true);
    }catch(error){message(notice,friendly(error));}
    finally{button.disabled=false;button.textContent=$("news-edit-id").value?"Save changes":"Publish news";}
  });
  async function toggleNews(n){try{await api.put("/api/news",{id:n.id,headline:n.headline,date:n.date,link:n.link,description:n.description,published:!n.published,imageUrl:n.imageUrl,imagePath:n.imagePath});await loadNews();}catch(e){alert(friendly(e));}}
  async function deleteNews(n){if(!window.confirm('Delete "'+(n.headline||"this news item")+'"? This cannot be undone.'))return;try{await api.delete("/api/news/"+encodeURIComponent(n.id));await loadNews();}catch(e){alert(friendly(e));}}

  function confirmMemberDelete(member){pendingDelete=member;$("delete-title").textContent="Delete member?";$("delete-description").textContent='Are you sure you want to delete "'+(member.name||"this member")+'" from the members directory? This action cannot be undone.';$("delete-confirm").classList.add("is-open");$("delete-confirm").setAttribute("aria-hidden","false");$("cancel-delete").focus();}
  function closeDelete(){ $("delete-confirm").classList.remove("is-open");$("delete-confirm").setAttribute("aria-hidden","true");pendingDelete=null;$("confirm-delete-button").disabled=false;$("confirm-delete-button").textContent="Delete member";}
  $("cancel-delete").addEventListener("click",closeDelete);$("delete-confirm").addEventListener("click",e=>{if(e.target===$("delete-confirm"))closeDelete();});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("delete-confirm").classList.contains("is-open"))closeDelete();});
  $("confirm-delete-button").addEventListener("click",async()=>{if(!pendingDelete)return;const m=pendingDelete,b=$("confirm-delete-button");b.disabled=true;b.textContent="Deleting…";try{await api.delete("/api/members/"+encodeURIComponent(m.id));if($("edit-id").value===m.id)resetMemberForm();await loadMembers();closeDelete();}catch(e){$("delete-description").textContent=friendly(e);b.disabled=false;b.textContent="Try again";}});
  refreshSession();
});