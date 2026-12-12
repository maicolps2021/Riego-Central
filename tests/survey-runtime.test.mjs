import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
const source=ts.transpileModule(readFileSync('functions/api/survey.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {onRequestPost}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const payload={id:'a'.repeat(32),locale:'es',service:'drip',rating:4,attention:'good',outcome:'yes',comments:'Synthetic QA',name:'QA',email:'qa@example.invalid',marketingConsent:true,privacyConsent:true,token:'test'};
function setup({verify={success:true,hostname:'riegocentral.com',action:'service-survey'},mailStatus=200,dbFails=false,config={},origin='https://riegocentral.com'}={}){
 const rows=new Map(),calls=[];
 const env={SURVEY_DB:{prepare(sql){return {bind(...v){return {async run(){if(dbFails)throw Error();if(sql.startsWith('INSERT')){if(rows.has(v[0]))return {success:true,meta:{changes:0}};rows.set(v[0],{values:v,status:'pending'});return {success:true,meta:{changes:1}};}if(sql.startsWith('UPDATE')){rows.get(v[2]).status=v[0];rows.get(v[2]).notificationId=v[1];return {success:true,meta:{changes:1}};}throw Error(sql);}};}};}},TURNSTILE_SECRET_KEY:'test-only',TURNSTILE_ALLOWED_HOSTNAMES:'riegocentral.com',RESEND_API_KEY:'test-only',CONTACT_FROM_EMAIL:'sender@example.invalid',CONTACT_TO_EMAIL:'office@example.invalid',...config};
 const request=async(body)=>{
  const orig=globalThis.fetch;
  globalThis.fetch=async(url,opts)=>{calls.push({url,body:JSON.parse(opts.body),headers:opts.headers});if(url.includes('siteverify'))return Response.json(verify);if(url==='https://api.resend.com/emails')return Response.json({id:'mock-id'},{status:mailStatus});throw Error('Unexpected network');};
  try{const r=await onRequestPost({request:new Request('https://riegocentral.com/api/survey',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)}),env});return {status:r.status,body:await r.json()};}finally{globalThis.fetch=orig;}
 };
 return {request,rows,calls};
}
for(const [name,change] of [['rating out of range',{rating:6}],['invalid attention',{attention:'constructor'}],['invalid outcome',{outcome:'unknown'}],['unknown service',{service:'unknown'}],['privacy missing',{privacyConsent:false}],['marketing without email',{email:''}],['invalid email',{email:'bad'}],['honeypot',{company:'spam'}],['invalid id',{id:'bad'}],['no token',{token:''}]]){
 test('survey rejects '+name,async()=>{const s=setup(),r=await s.request({...payload,...change});assert.equal(r.status,400);assert.equal(s.rows.size,0);assert.equal(s.calls.length,0);});
}
test('survey rejects malformed JSON shape',async()=>{const s=setup();assert.equal((await s.request(null)).status,400);assert.equal(s.calls.length,0);});
test('survey rejects foreign Origin',async()=>{const s=setup({origin:'https://example.invalid'});assert.equal((await s.request(payload)).status,403);assert.equal(s.calls.length,0);});
for(const [name,verify] of [['wrong action',{success:true,hostname:'riegocentral.com',action:'contact-form'}],['wrong hostname',{success:true,hostname:'example.invalid',action:'service-survey'}],['failed verification',{success:false}]]){
 test('survey rejects '+name,async()=>{const s=setup({verify});assert.equal((await s.request(payload)).status,400);assert.equal(s.rows.size,0);assert.equal(s.calls.length,1);});
}
test('survey fails closed without database',async()=>{const s=setup({config:{SURVEY_DB:undefined}});assert.equal((await s.request(payload)).status,503);assert.equal(s.calls.length,0);});
test('survey saves before notification and sends only to configured recipient',async()=>{const s=setup(),r=await s.request(payload);assert.equal(r.status,200);assert.equal(r.body.id,payload.id);const row=s.rows.get(payload.id);assert.equal(row.status,'accepted');assert.equal(row.values[10],1);assert.equal(row.values[11],'survey-v1');assert.ok(row.values[12]);assert.deepEqual(s.calls[1].body.to,['office@example.invalid']);assert.ok(s.calls[1].body.text.includes('qa@example.invalid'));assert.equal(s.calls[1].headers['Idempotency-Key'],'riego-survey/'+payload.id);});
test('survey accepts anonymous feedback without marketing consent',async()=>{const s=setup(),r=await s.request({...payload,locale:'en',rating:1,name:'',email:'',marketingConsent:false});assert.equal(r.status,200);assert.equal(s.rows.get(payload.id).values[10],0);assert.equal(s.rows.get(payload.id).values[12],null);assert.equal(s.rows.get(payload.id).values[2],'en');});
test('survey retry does not duplicate row or mail',async()=>{const s=setup();await s.request(payload);await s.request(payload);assert.equal(s.rows.size,1);assert.equal(s.calls.filter(x=>x.url.includes('api.resend')).length,1);});
test('survey retains feedback when email fails',async()=>{const s=setup({mailStatus:503});assert.equal((await s.request(payload)).status,200);assert.equal(s.rows.get(payload.id).status,'failed');});
test('survey never sends if database save fails',async()=>{const s=setup({dbFails:true});assert.equal((await s.request(payload)).status,503);assert.equal(s.calls.length,1);});
test('survey stays out of sitemap, review link not score gated',()=>{const s=readFileSync('src/Survey.tsx','utf8');assert.ok(s.includes('https://g.page/r/CXVHJ7vdAx5jEBM/review'));assert.ok(s.includes('className="survey-review"'));assert.ok(!readFileSync('public/sitemap.xml','utf8').includes('/encuesta/'));for(const path of ['encuesta','en/survey'])assert.ok(readFileSync(path+'/index.html','utf8').includes('noindex,follow'));});
