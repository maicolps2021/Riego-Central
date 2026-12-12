interface Statement {
  bind(...values: (string | number | null)[]): Statement;
  run(): Promise<{success: boolean; meta: {changes?: number}}>;
}
interface Env {
  SURVEY_DB: {prepare(sql: string): Statement};
  TURNSTILE_SECRET_KEY: string;
  TURNSTILE_ALLOWED_HOSTNAMES: string;
  RESEND_API_KEY: string;
  CONTACT_FROM_EMAIL: string;
  CONTACT_TO_EMAIL: string;
}
const services = ['commercial','residential','maintenance','sprinkler','drip','pump','plumbing','fields','sensor','other'];
const attentionLabels: Record<string,string> = {excellent:'Excelente',good:'Buena',fair:'Regular',poor:'Deficiente'};
const outcomeLabels: Record<string,string> = {yes:'Sí',partial:'Parcialmente',no:'No'};
const serviceLabels: Record<string,string> = {commercial:'Riego comercial',residential:'Riego residencial',maintenance:'Mantenimiento',sprinkler:'Aspersión',drip:'Goteo',pump:'Tanques y bombeo',plumbing:'Fontanería',fields:'Canchas',sensor:'Controles y sensores',other:'Otro / no especificado'};
const json = (body: object,status=200) => new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
const clean = (v: unknown,max:number) => typeof v === 'string' ? v.trim().slice(0,max) : '';
export const onRequestPost = async ({request,env}:{request:Request;env:Env}) => {
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) return json({ok:false,error:'invalid'},415);
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json({ok:false,error:'invalid'},403);
  let p: Record<string,unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 12000) return json({ok:false,error:'invalid'},413);
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error();
    p = value;
  } catch { return json({ok:false,error:'invalid'},400); }
  const id=clean(p.id,32), locale=p.locale==='en'?'en':'es', service=clean(p.service,30);
  const rating=p.rating, attention=clean(p.attention,20), outcome=clean(p.outcome,20);
  const name=clean(p.name,100), email=clean(p.email,160).toLowerCase(), comments=clean(p.comments,2000);
  const marketing=p.marketingConsent===true;
  if (!/^[a-f0-9]{32}$/.test(id) || !services.includes(service) || typeof rating!=='number' || !Number.isInteger(rating) || rating<1 || rating>5 || !Object.hasOwn(attentionLabels,attention) || !Object.hasOwn(outcomeLabels,outcome) || p.privacyConsent!==true || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) || (marketing && !email) || clean(p.company,200)) return json({ok:false,error:'invalid'},400);
  if (!env.SURVEY_DB || !env.TURNSTILE_SECRET_KEY || !env.TURNSTILE_ALLOWED_HOSTNAMES || !env.RESEND_API_KEY || !env.CONTACT_FROM_EMAIL || !env.CONTACT_TO_EMAIL) return json({ok:false,error:'unavailable'},503);
  const token=clean(p.token,2048);
  if (!token) return json({ok:false,error:'verification'},400);
  try {
    const response=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:env.TURNSTILE_SECRET_KEY,response:token,remoteip:request.headers.get('CF-Connecting-IP')||undefined})});
    if (!response.ok) return json({ok:false,error:'verification'},502);
    const verify=await response.json() as {success?:boolean;hostname?:string;action?:string};
    const hosts=env.TURNSTILE_ALLOWED_HOSTNAMES.split(',').map(h=>h.trim().toLowerCase());
    if (verify.success!==true || verify.action!=='service-survey' || !hosts.includes(verify.hostname?.toLowerCase()||'')) return json({ok:false,error:'verification'},400);
  } catch { return json({ok:false,error:'verification'},502); }
  const now=new Date().toISOString();
  try {
    const saved=await env.SURVEY_DB.prepare('INSERT INTO survey_responses (id,submitted_at,locale,service,rating,attention,outcome,comments,customer_name,email,marketing_consent,privacy_version,marketing_consent_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(id,now,locale,service,rating,attention,outcome,comments,name,email,marketing?1:0,'survey-v1',marketing?now:null).run();
    if (!saved.success) throw Error();
    if (saved.meta.changes===0) return json({ok:true,id});
  } catch { return json({ok:false,error:'unavailable'},503); }
  // The survey is durable before email delivery is attempted. Never ask a customer
  // to resubmit because of a notification failure.
  let status='failed', notificationId:string|null=null;
  try {
    const reply=await fetch('https://api.resend.com/emails',{method:'POST',headers:{'Authorization':'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json','Idempotency-Key':'riego-survey/'+id},body:JSON.stringify({
      from:env.CONTACT_FROM_EMAIL,to:[env.CONTACT_TO_EMAIL],
      subject:'[Encuesta '+id.slice(0,10).toUpperCase()+'] '+rating+'/5 — '+serviceLabels[service],
      text:['Riego Central — Encuesta de satisfacción','Referencia: '+id,'Fecha: '+now,'Idioma: '+locale,'Servicio: '+serviceLabels[service],'Calificación: '+rating+'/5','Atención: '+attentionLabels[attention],'Resultado: '+outcomeLabels[outcome],'Nombre: '+(name||'No indicado'),'Correo: '+(email||'No indicado'),'Autorización de comunicaciones: '+(marketing?'Sí':'No'),'Comentarios: '+(comments||'Sin comentarios')].join('\n')
    })});
    if (reply.ok) {
      const data=await reply.json() as {id?:string};
      if (data.id) {status='accepted';notificationId=data.id;}
    }
  } catch { /* persistent response retained */ }
  try {
    await env.SURVEY_DB.prepare('UPDATE survey_responses SET notification_status=?,notification_id=? WHERE id=?').bind(status,notificationId,id).run();
  } catch { console.error('Survey notification status update failed',id); }
  return json({ok:true,id});
};
