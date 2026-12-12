import {evaluate} from '../src/hosted.js';
import {AppError} from '../src/domain.js';
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Use POST.'});}
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return res.status(415).json({error:'JSON required.'});
 const origin=req.headers.origin;
 if(origin&&origin!==`https://${req.headers.host}`&&!(process.env.VERCEL_ENV===undefined&&origin===`http://${req.headers.host}`))return res.status(403).json({error:'Cross-origin request rejected.'});
 try{
  const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body??null);
  if(Buffer.byteLength(raw)>32000)return res.status(413).json({error:'Demo history too large. Reset the demo.'});
  const input=JSON.parse(raw);
  return res.status(200).json(evaluate(input));
 }catch(e){return res.status(e instanceof AppError?e.status:e instanceof SyntaxError?400:500).json({error:e instanceof AppError?e.message:'Unable to evaluate this demo request.'});}
}
