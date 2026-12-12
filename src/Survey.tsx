import {useEffect,useRef,useState} from 'react';
import type {FormEvent} from 'react';
type Turnstile={render:(element:HTMLElement,options:Record<string,unknown>)=>string;remove:(id:string)=>void;reset:(id:string)=>void};
const api=()=> (window as Window & {turnstile?:Turnstile}).turnstile;
const google='https://g.page/r/CXVHJ7vdAx5jEBM/review';
const serviceIds=['other','commercial','residential','maintenance','sprinkler','drip','pump','plumbing','fields','sensor'];
const copy={
 es:{title:'Su opinión nos ayuda a mejorar',intro:'Gracias por confiar en Riego Central. Estamos digitalizando nuestros servicios para mejorar la atención y el seguimiento. Esta breve encuesta toma aproximadamente un minuto.',service:'Servicio recibido',services:['Otro / no especificado','Riego comercial','Riego residencial','Mantenimiento y reparación','Aspersión','Goteo','Tanques y bombeo','Fontanería','Riego para canchas','Controles y sensores'],rating:'¿Cómo califica el servicio recibido?',low:'Muy insatisfecho',high:'Muy satisfecho',attention:'¿Cómo considera la atención del técnico?',attentionOptions:['Excelente','Buena','Regular','Deficiente'],outcome:'¿El servicio cumplió sus expectativas?',outcomes:['Sí','Parcialmente','No'],comments:'¿Qué podríamos mejorar? (opcional)',name:'Nombre (opcional)',email:'Correo electrónico (opcional)',privacy:'Acepto el tratamiento de mis respuestas según la',policy:'Política de privacidad',marketing:'Deseo recibir por correo recomendaciones, recordatorios de mantenimiento e información de servicios. Puedo retirar esta autorización en cualquier momento.',send:'Enviar encuesta',sending:'Enviando…',thanks:'Gracias por compartir su experiencia',saved:'Su respuesta ha sido registrada.',review:'También puede compartir su experiencia en Google.',reviewButton:'Dejar una reseña en Google',invalid:'Revise los campos y acepte la política de privacidad.',verification:'Complete la verificación de seguridad e intente nuevamente.',unavailable:'No pudimos confirmar el registro. Intente nuevamente sin cambiar sus respuestas.',back:'Volver al sitio',reference:'Referencia'},
 en:{title:'Your feedback helps us improve',intro:'Thank you for choosing Riego Central. We are digitizing our services to improve customer care and follow-up. This short survey takes about one minute.',service:'Service received',services:['Other / not specified','Commercial irrigation','Residential irrigation','Maintenance and repair','Sprinkler irrigation','Drip irrigation','Water tanks and pumping','Plumbing','Sports field irrigation','Controls and sensors'],rating:'How would you rate the service?',low:'Very dissatisfied',high:'Very satisfied',attention:'How would you rate the technician’s service?',attentionOptions:['Excellent','Good','Fair','Poor'],outcome:'Did the service meet your expectations?',outcomes:['Yes','Partially','No'],comments:'What could we improve? (optional)',name:'Name (optional)',email:'Email address (optional)',privacy:'I agree to the processing of my responses under the',policy:'Privacy Policy',marketing:'I would like to receive recommendations, maintenance reminders and service information by email. I may withdraw this permission at any time.',send:'Submit survey',sending:'Submitting…',thanks:'Thank you for sharing your experience',saved:'Your response has been recorded.',review:'You can also share your experience on Google.',reviewButton:'Leave a Google review',invalid:'Check the fields and accept the privacy policy.',verification:'Complete the security verification and try again.',unavailable:'We could not confirm receipt. Please retry without changing your answers.',back:'Back to website',reference:'Reference'}
};
export default function Survey({path}:{path:string}) {
 const locale=path.startsWith('/en/')?'en':'es', t=copy[locale], home=locale==='es'?'/':'/en/';
 const [rating,setRating]=useState(0), [token,setToken]=useState(''), [busy,setBusy]=useState(false), [done,setDone]=useState(''), [error,setError]=useState('');
 const container=useRef<HTMLDivElement>(null), widget=useRef<string|null>(null), id=useRef(''), locked=useRef(false);
 useEffect(()=>{
  if(done)return;
  let cancelled=false; let timer:number|undefined;
  const render=()=>{
   if(cancelled)return;
   const turnstile=api();
   if(!turnstile||!container.current){timer=window.setTimeout(render,150);return;}
   if(!widget.current&&import.meta.env.VITE_TURNSTILE_SITE_KEY) widget.current=turnstile.render(container.current,{sitekey:import.meta.env.VITE_TURNSTILE_SITE_KEY,action:'service-survey',theme:'light',size:'flexible',callback:(value:string)=>setToken(value),'expired-callback':()=>setToken(''),'error-callback':()=>setToken('')});
  };
  render();
  return ()=>{cancelled=true;window.clearTimeout(timer);if(widget.current)api()?.remove(widget.current);widget.current=null;};
 },[done]);
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(locked.current)return;
  const f=new FormData(event.currentTarget);
  if(!rating||!f.get('attention')||!f.get('outcome')||!f.get('privacy')||(f.get('marketing')&&!String(f.get('email')||'').trim())){setError(t.invalid);return;}
  if(!token){setError(t.verification);return;}
  if(!id.current)id.current=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
  locked.current=true;setBusy(true);setError('');
  try{
   const response=await fetch('/api/survey',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:id.current,locale,service:f.get('service'),rating,attention:f.get('attention'),outcome:f.get('outcome'),name:f.get('name'),email:f.get('email'),comments:f.get('comments'),privacyConsent:f.get('privacy')==='on',marketingConsent:f.get('marketing')==='on',company:f.get('company'),token})});
   const result=await response.json() as {ok?:boolean;id?:string;error?:string};
   if(response.ok&&result.ok&&result.id){setDone(result.id);return;}
   setError(result.error==='invalid'?t.invalid:result.error==='verification'?t.verification:t.unavailable);
  }catch{setError(t.unavailable);}
  finally{locked.current=false;setBusy(false);setToken('');if(widget.current)api()?.reset(widget.current);}
 }
 return <main className="survey-page">
  <header className="survey-header"><a href={home}><img src="/media/riego-central-logo.png" width="490" height="158" alt="Riego Central"/></a><nav aria-label="Language / Idioma"><a aria-current={locale==='es'?'page':undefined} href="/encuesta/">ES</a><a aria-current={locale==='en'?'page':undefined} href="/en/survey/">EN</a></nav></header>
  <section className="survey-panel"><div className="survey-intro"><span className="eyebrow light">Riego Central · Costa Rica</span><h1>{done?t.thanks:t.title}</h1>{!done&&<p>{t.intro}</p>}</div>
  {done?<div className="survey-body" role="status"><h2>{t.saved}</h2><p>{t.reference}: <strong>{done.slice(0,10).toUpperCase()}</strong></p></div>:
  <form className="survey-body" onSubmit={submit}>
   <fieldset disabled={busy}>
    <label className="survey-field">{t.service}<select name="service">{serviceIds.map((s,i)=><option key={s} value={s}>{t.services[i]}</option>)}</select></label>
    <fieldset><legend>{t.rating}</legend><div className="survey-stars">{[1,2,3,4,5].map(n=><label key={n} className={rating>=n?'chosen':''}><input type="radio" name="rating" value={n} required checked={rating===n} onChange={()=>setRating(n)}/><span aria-hidden="true">★</span><span>{n}</span></label>)}</div><div className="survey-scale"><small>{t.low}</small><small>{t.high}</small></div></fieldset>
    <fieldset><legend>{t.attention}</legend>{['excellent','good','fair','poor'].map((s,i)=><label className="survey-radio" key={s}><input type="radio" name="attention" value={s} required/>{t.attentionOptions[i]}</label>)}</fieldset>
    <fieldset><legend>{t.outcome}</legend>{['yes','partial','no'].map((s,i)=><label className="survey-radio" key={s}><input type="radio" name="outcome" value={s} required/>{t.outcomes[i]}</label>)}</fieldset>
    <label className="survey-field">{t.comments}<textarea name="comments" rows={3} maxLength={2000}/></label>
    <label className="survey-field">{t.name}<input name="name" autoComplete="name" maxLength={100}/></label>
    <label className="survey-field">{t.email}<input name="email" type="email" autoComplete="email" maxLength={160}/></label>
    <div hidden aria-hidden="true"><input name="company" tabIndex={-1} autoComplete="off"/></div>
    <label className="survey-radio"><input type="checkbox" name="privacy" required/><span>{t.privacy} <a href={locale==='es'?'/privacidad/':'/en/privacy/'} target="_blank" rel="noreferrer">{t.policy}</a>.</span></label>
    <label className="survey-radio"><input type="checkbox" name="marketing"/><span>{t.marketing}</span></label>
   </fieldset>
   <div ref={container} className="survey-verification"/>
   {error&&<p role="alert" className="survey-error">{error}</p>}
   <button className="button button-primary" type="submit" disabled={busy||!token}>{busy?t.sending:t.send}</button>
  </form>}
  <div className="survey-review"><p>{t.review}</p><a className="button" href={google} target="_blank" rel="noreferrer">{t.reviewButton} ↗</a></div></section>
  <a className="survey-back" href={home}>{t.back} ↗</a>
 </main>;
}
