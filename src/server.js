import http from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { openStore, AppError, categories } from './domain.js';
const assets=new Map([['/',['index.html','text/html; charset=utf-8']],['/app.js',['app.js','text/javascript; charset=utf-8']],['/style.css',['style.css','text/css; charset=utf-8']]]);
const cookie=(req)=>/\bprocure_session=([a-f0-9]{64})(?:;|$)/.exec(req.headers.cookie||'')?.[1];
const setCookie=(token,maxAge)=>`procure_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}`;
export function createApp(store){return http.createServer(async(req,res)=>{const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))};try{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");const url=new URL(req.url,'http://localhost');const p=url.pathname;
 if(req.method==='GET'&&assets.has(p)){const [file,type]=assets.get(p);res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});return res.end(readFileSync(new URL('../public/'+file,import.meta.url)))}
 if(req.method==='POST'){const origin=req.headers.origin;if(origin&&origin!==`http://${req.headers.host}`)throw new AppError(403,'Cross-origin request rejected.');if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw new AppError(415,'JSON required.');}
 const body=async()=>{let s='';for await(const b of req){s+=b;if(s.length>16000)throw new AppError(413,'Request too large.');}try{const v=JSON.parse(s);if(!v||typeof v!=='object'||Array.isArray(v))throw Error();return v}catch{throw new AppError(400,'Invalid JSON.')}};
 if(req.method==='POST'&&p==='/api/login'){const {email,password}=await body();const result=store.login(email,password);res.setHeader('Set-Cookie',setCookie(result.token,28800));return send(200,result.user)}
 const token=cookie(req),u=store.session(token);if(!u)throw new AppError(401,'Sign in to continue.');
 if(req.method==='POST'&&p==='/api/logout'){store.logout(token);res.setHeader('Set-Cookie',setCookie('',0));return send(200,{ok:true})}
 if(req.method==='GET'&&p==='/api/dashboard')return send(200,{user:u,requests:store.list(u),budgets:store.budgets(u),categories});
 if(req.method==='POST'&&p==='/api/requests')return send(201,store.submit(u,await body()));
 const match=/^\/api\/requests\/(\d+)(?:\/(action))?$/.exec(p);if(match){const id=Number(match[1]);if(req.method==='GET'&&!match[2])return send(200,store.detail(u,id));if(req.method==='POST'&&match[2]){const {action,note}=await body();return send(200,store.transition(u,id,action,note));}}
 throw new AppError(404,'Not found.');}catch(e){if(!(e instanceof AppError))console.error(e);if(!res.headersSent)send(e.status||500,{error:e instanceof AppError?e.message:'Unexpected server error.'});else res.end();}})}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){const dir=process.env.DATA_DIR||'data';mkdirSync(dir,{recursive:true});const store=openStore(join(dir,'procure.sqlite'));const port=Number(process.env.PORT||8790);createApp(store).listen(port,'127.0.0.1',()=>console.log(`Procure local demo: http://127.0.0.1:${port}`));}
