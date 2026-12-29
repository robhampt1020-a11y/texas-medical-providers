// Law-firm callbacks are handled by TMP. Never accept a recipient from the form.
const roster = new Map(require('../../source/providers.json').map(p=>[p.slug,p.name]));
const emailPattern=/^[a-z0-9_+.'%-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i;
const unavailable='Unable to send your request. Please call TMP at 855-489-3627.';
function result(statusCode,error) {
  return {statusCode,headers:{'Content-Type':'application/json','Cache-Control':'no-store'},
    body:JSON.stringify(error?{ok:false,error}:{ok:true})};
}
function field(value,max){
  if(typeof value!=='string'||value.length>max||/[\x00-\x1f<>]/.test(value)) return '';
  return value.trim();
}
function createHandler(env=process.env,post=(...args)=>fetch(...args)) {
  return async event=>{
    if(event.httpMethod!=='POST')return result(405,'Method not allowed.');
    const headers=event.headers||{};
    const site=env.TMP_SITE_ORIGIN||'https://texasmedicalproviders.com';
    if(headers.origin!==site || !/^application\/json(?:\s*;|$)/i.test(headers['content-type']||'')){
      return result(403,'Use the callback form on the TMP website.');
    }
    if(event.isBase64Encoded || !event.body || event.body.length>4000)return result(400,'Invalid request.');
    let body;
    try {body=JSON.parse(event.body);}catch{return result(400,'Invalid request.');}
    if(!body||typeof body!=='object'||Array.isArray(body))return result(400,'Invalid request.');
    if(body.companyWebsite)return result(200);
    const slug=body.providerSlug??'';
    if(typeof slug!=='string'||(slug&&!roster.has(slug)))return result(400,'Select a current listing.');
    const firm=field(body.firmName,120),name=field(body.contactName,100);
    const phone=field(body.phone,36),email=field(body.email,200);
    if(!firm||!name||!/^[0-9+(). x#et-]+$/i.test(phone)||phone.replace(/\D/g,'').length<7)
      return result(400,'Check your firm name, contact name and phone number.');
    if(body.email && !emailPattern.test(email))return result(400,'Check your work email or leave it blank.');
    if(body.acknowledgement!==true)return result(400,'Please confirm that TMP may contact you.');
    const to=env.TMP_COPY_EMAIL?.trim();
    if(!env.RESEND_API_KEY||!env.FROM_EMAIL||!to||!emailPattern.test(to))return result(503,unavailable);
    const text=[
      'Please call this law firm about '+(slug?roster.get(slug):'finding a provider')+'.',
      '', 'Law firm: '+firm, 'Contact: '+name, 'Callback number: '+phone,
      ...(email?['Work email: '+email]:[]),
      '', 'The firm supplied these contact details. Confirm the caller’s identity before discussing a case.'
    ].join('\n');
    try{
      const response=await post('https://api.resend.com/emails',{
        method:'POST',signal:AbortSignal.timeout(7000),
        headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},
        body:JSON.stringify({from:env.FROM_EMAIL,to:[to],subject:'TMP callback request',text})
      });
      if(!response.ok)return result(502,unavailable);
      return result(200);
    }catch{return result(502,unavailable);}
  };
}
exports.createHandler=createHandler;
exports.handler=createHandler();
