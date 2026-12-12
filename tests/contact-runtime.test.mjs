import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const source=ts.transpileModule(readFileSync('functions/api/contact.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {onRequestPost}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const env={RESEND_API_KEY:'qa-only',CONTACT_TO_EMAIL:'business@example.invalid',CONTACT_FROM_EMAIL:'sender@example.invalid',CONTACT_COMPLAINT_EMAIL:'complaints@example.invalid',TURNSTILE_SECRET_KEY:'qa-only',TURNSTILE_ALLOWED_HOSTNAMES:'riegocentral.com',TURNSTILE_EXPECTED_ACTION:'contact-form'};
const payload={name:'Synthetic QA',phone:'00000000',email:'qa@example.invalid',service:'Riego por aspersión',location:'QA',message:'Synthetic test only',privacyConsent:'on',locale:'es','cf-turnstile-response':'synthetic-token',company:''};
async function run(body,{verification={success:true,hostname:'riegocentral.com',action:'contact-form'},verifyStatus=200,emailStatus=200,envOverride={},throwVerification=false}={}){
 const calls=[]; const original=globalThis.fetch;
 globalThis.fetch=async (url,opts)=>{
  calls.push({url,body:JSON.parse(opts.body)});
  if(url==='https://challenges.cloudflare.com/turnstile/v0/siteverify'){
   if(throwVerification)throw Error('synthetic failure');
   return new Response(JSON.stringify(verification),{status:verifyStatus});
  }
  if(url==='https://api.resend.com/emails/batch')return new Response('{}',{status:emailStatus});
  throw Error('Unexpected fetch blocked');
 };
 try{
  const r=await onRequestPost({request:new Request('https://riegocentral.com/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),env:{...env,...envOverride}});
  return {status:r.status,body:await r.json(),calls};
 }finally{globalThis.fetch=original}
}
for(const [label,body] of [['null',null],['array',[]],['string','invalid'],['empty object',{}],['bad email',{...payload,email:'wrong'}],['no consent',{...payload,privacyConsent:''}],['no token',{...payload,'cf-turnstile-response':''}]]){
 test('runtime rejects '+label+' without external call',async()=>{const r=await run(body);assert.equal(r.status,400);assert.equal(r.calls.length,0)});
}
test('honeypot silently rejects without external call',async()=>{const r=await run({...payload,company:'bot'});assert.equal(r.status,200);assert.equal(r.calls.length,0)});
for(const [label,opts,status] of [
 ['invalid token',{verification:{success:false}},400],
 ['wrong hostname',{verification:{success:true,hostname:'wrong.example',action:'contact-form'}},400],
 ['wrong action',{verification:{success:true,hostname:'riegocentral.com',action:'wrong'}},400],
 ['verification outage',{verifyStatus:503},502],
 ['verification exception',{throwVerification:true},502],
 ['missing email config',{envOverride:{RESEND_API_KEY:''}},503]
]){
 test('runtime '+label+' blocks mail',async()=>{const r=await run(payload,opts);assert.equal(r.status,status);assert.equal(r.calls.length,1)});
}
for(const locale of ['es','en']){
 test('runtime '+locale+' successful mock batch shares tracking ID',async()=>{
  const r=await run({...payload,locale});assert.equal(r.status,200);assert.equal(r.body.ok,true);assert.ok(r.body.trackingId);assert.equal(r.calls.length,2);
  const batch=r.calls[1].body;assert.equal(batch.length,2);assert.equal(batch[0].to[0],env.CONTACT_TO_EMAIL);assert.equal(batch[1].to[0],payload.email);
  for(const m of batch){assert.ok(m.subject.includes(r.body.trackingId));assert.equal(m.tags[0].value,r.body.trackingId);}
 });
}
test('runtime complaint goes to designated mock inbox',async()=>{const r=await run({...payload,service:'Queja / reclamo'});assert.equal(r.status,200);assert.equal(r.calls[1].body[0].to[0],env.CONTACT_COMPLAINT_EMAIL)});
test('runtime Resend HTTP rejection returns error',async()=>{const r=await run(payload,{emailStatus:503});assert.equal(r.status,502);assert.equal(r.body.ok,false);assert.equal(r.calls.length,2)});
