/* RCMU homepage announcement — opens on each homepage visit. */
(()=>{"use strict";
const init=()=>{
 const modal=document.getElementById("rcmuAnnouncement");
 if(!modal||modal.dataset.ready==="1")return;
 modal.dataset.ready="1";
 const close=()=>{modal.hidden=true;document.body.classList.remove("rcmu-announcement-open");};
 const open=()=>{modal.hidden=false;document.body.classList.add("rcmu-announcement-open");modal.querySelector(".rcmu-announcement__close")?.focus();};
 modal.querySelectorAll("[data-rcmu-announcement-close]").forEach(el=>el.addEventListener("click",close));
 document.addEventListener("keydown",e=>{if(!modal.hidden&&e.key==="Escape")close();});
 if(document.readyState==="complete")window.setTimeout(open,350);
 else window.addEventListener("load",()=>window.setTimeout(open,350),{once:true});
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();