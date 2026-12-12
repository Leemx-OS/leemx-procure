const demoKey='procure-sandbox-v1';
let demo={role:null,history:[]};
try{const saved=JSON.parse(sessionStorage.getItem(demoKey)||'null');if(saved&&Array.isArray(saved.history))demo=saved;}catch{}
const save=()=>{try{sessionStorage.setItem(demoKey,JSON.stringify(demo));}catch{}};
async function api(path,body){
 if(path==='login'){demo.role=body.email;save();return {};}
 if(path==='logout'){demo.role=null;save();return {};}
 if(!demo.role)throw new Error('Choose a demo role.');
 const r=await fetch('/api/demo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({role:demo.role,history:demo.history,path,body})});
 const data=await r.json();
 if(!r.ok)throw new Error(data.error||'Demo request failed.');
 if(path==='requests'||path.endsWith('/action')){demo.history.push({role:demo.role,path,body});save();}
 return data;
}
document.getElementById('reset-demo').addEventListener('click',()=>{demo={role:null,history:[]};save();document.getElementById('login-error').textContent='Demo reset. Choose a role to continue.';});
