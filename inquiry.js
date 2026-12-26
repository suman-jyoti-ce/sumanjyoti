export async function onRequestPost({request: req, env}) {
  const u=new URL(req.url);
  const fail=status=>Response.json({saved:false},{status});
  if(req.headers.get('Origin')!==u.origin||!req.headers.get('content-type')?.startsWith('application/json'))return fail(403);
  const fields=await req.json().catch(()=>null);
  if(!fields||fields.website)return fail(400);
  const {name,email,subject='',message}=fields;
  if(![name,email,subject,message].every(v=>typeof v==='string')||!name.trim()||name.length>100||email.length>254||!/^[^\s@]+@[^\s@]+$/.test(email)||subject.length>160||!message.trim()||message.trim().split(/\s+/u).length>1001)return fail(422);
  try{
   await env.DB.prepare('CREATE TABLE IF NOT EXISTS inquiries (id INTEGER PRIMARY KEY, created_at TEXT DEFAULT CURRENT_TIMESTAMP, name TEXT NOT NULL, email TEXT NOT NULL, subject TEXT, message TEXT NOT NULL)').run();
   const result=await env.DB.prepare('INSERT INTO inquiries (name,email,subject,message) VALUES (?,?,?,?)').bind(name.trim(),email.trim(),subject.trim(),message.trim()).run();
   return result.success?Response.json({saved:true}):fail(503);
  }catch{return fail(503)}
 }
