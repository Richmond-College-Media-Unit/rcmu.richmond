(function(){
  async function request(path,options={}){
    const headers=new Headers(options.headers||{});
    if(options.body && !(options.body instanceof FormData)) headers.set("content-type","application/json");
    const response=await fetch(path,{...options,headers,credentials:"same-origin",cache:"no-store"});
    const data=await response.json().catch(()=>({error:"The server returned an invalid response."}));
    if(!response.ok){const error=new Error(data.error||"Request failed.");error.status=response.status;throw error;}
    return data;
  }
  window.RCMUApi={
    get:(path)=>request(path),
    post:(path,data)=>request(path,{method:"POST",body:data instanceof FormData?data:JSON.stringify(data)}),
    put:(path,data)=>request(path,{method:"PUT",body:JSON.stringify(data)}),
    delete:(path)=>request(path,{method:"DELETE"}),
    upload:async(file)=>{
      const form=new FormData();form.append("file",file);
      return request("/api/uploads",{method:"POST",body:form});
    }
  };
})();