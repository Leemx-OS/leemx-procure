import {openStore, AppError, categories} from './domain.js';
export const MAX_ACTIONS=20;
const roles=Object.freeze({employee:1,manager:2,finance:3,design:4,'design-manager':5});
const fail=(status,message)=>{throw new AppError(status,message)};
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function actor(store,role){if(typeof role!=='string'||!Object.hasOwn(roles,role))fail(400,'Choose a demo role.');return store.publicUser(roles[role]);}
function execute(store,role,path,body){const u=actor(store,role);
 if(path==='dashboard')return {user:u,requests:store.list(u),budgets:store.budgets(u),categories};
 if(path==='requests'){if(!record(body))fail(400,'Invalid request.');return store.submit(u,body);}
 const m=typeof path==='string'&&/^requests\/([1-9]\d{0,5})(\/action)?$/.exec(path);
 if(!m)fail(404,'Unknown operation.');
 if(!m[2])return store.detail(u,Number(m[1]));
 if(!record(body))fail(400,'Invalid action.');
 return store.transition(u,Number(m[1]),body.action,body.note);
}
export function evaluate(input){
 if(!record(input)||!Array.isArray(input.history)||input.history.length>MAX_ACTIONS)fail(400,'Invalid demo history. Reset the demo to continue.');
 const {history,role,path,body}=input;
 const write=path==='requests'||typeof path==='string'&&/^requests\/[1-9]\d{0,5}\/action$/.test(path);
 if(write&&history.length===MAX_ACTIONS)fail(409,'Demo limit reached. Sign out and reset the demo to start again.');
 const store=openStore();
 try{
  for(const action of history){
   if(!record(action)||!(action.path==='requests'||typeof action.path==='string'&&/^requests\/[1-9]\d{0,5}\/action$/.test(action.path)))fail(400,'Invalid demo history.');
   execute(store,action.role,action.path,action.body);
  }
  return execute(store,role,path,body);
 }finally{store.db.close();}
}
