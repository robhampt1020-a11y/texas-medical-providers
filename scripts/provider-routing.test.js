const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHandler}=require('../netlify/functions/request-provider');
const {slug,name}=require('../source/providers.json')[0];
const origin='https://texasmedicalproviders.com';
const callback={firmName:'Test Firm',contactName:'Test Contact',phone:'512-555-0100',email:'test@texasmedicalproviders.com',providerSlug:slug,acknowledgement:true};
const event=(body=callback)=>({httpMethod:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)});
function setup({fail=false,inbox='tmp@texasmedicalproviders.com'}={}){
  const sent=[];
  const env={TMP_COPY_EMAIL:inbox,FROM_EMAIL:'from@texasmedicalproviders.com',RESEND_API_KEY:'test',SEND_REQUESTER_CONFIRMATION:'true',
    PROVIDER_ROUTING_JSON:JSON.stringify({[slug]:{email:'old@texasmedicalproviders.com'}})};
  const handler=createHandler(env,async(url,options)=>{
    assert.equal(url,'https://api.resend.com/emails');
    sent.push(JSON.parse(options.body));
    return {ok:!fail};
  });
  return {handler,sent,env};
}
test('a selected practice produces a single callback to TMP using only the permitted fields',async()=>{
  const {sent,handler,env}=setup();
  const result=await handler(event({...callback,providerName:'Untrusted',destination:'elsewhere@texasmedicalproviders.com',caseType:'Confidential',notes:'Excluded details',cityOrZip:'Hidden city'}));
  assert.equal(result.statusCode,200);
  assert.deepEqual(JSON.parse(result.body),{ok:true});
  assert.equal(sent.length,1);
  const message=sent[0];
  assert.deepEqual(Object.keys(message).sort(),['from','subject','text','to']);
  assert.deepEqual(message.to,[env.TMP_COPY_EMAIL]);
  assert.equal(message.subject,'TMP callback request');
  for(const value of [callback.firmName,callback.contactName,callback.phone,callback.email,name]) assert.ok(message.text.includes(value));
  assert.doesNotMatch(message.text,/Untrusted|Excluded details|Confidential|Hidden city|elsewhere@/);
});
test('a general callback can omit email and still reaches only TMP',async()=>{
  const {handler,sent,env}=setup();
  assert.equal((await handler(event({...callback,providerSlug:'',email:''}))).statusCode,200);
  assert.deepEqual(sent[0].to,[env.TMP_COPY_EMAIL]);
  assert.match(sent[0].text,/finding a provider/);
  assert.doesNotMatch(sent[0].text,/Work email/);
});
test('invalid submissions, unknown providers, and missing consent never send mail',async()=>{
  const {handler,sent}=setup();
  for(const change of [{providerSlug:'missing'},{providerSlug:'constructor'},{phone:'oops'},{email:'bad'},{firmName:''},{contactName:' '},{acknowledgement:'no'}])
    assert.equal((await handler(event({...callback,...change}))).statusCode,400);
  assert.equal((await handler(event({...callback,companyWebsite:'spam'}))).statusCode,200);
  assert.equal((await handler({...event(),headers:{origin:'https://different.invalid','content-type':'application/json'}})).statusCode,403);
  assert.equal(sent.length,0);
});
test('send failures remain private and never trigger an alternate recipient',async()=>{
  const missing=setup({inbox:''});
  assert.equal((await missing.handler(event())).statusCode,503);
  assert.equal(missing.sent.length,0);
  const failed=setup({fail:true});
  const res=await failed.handler(event());
  assert.equal(res.statusCode,502);
  assert.equal(failed.sent.length,1);
  assert.doesNotMatch(res.body,/@|Contact|TMP_COPY_EMAIL|RESEND/);
});
