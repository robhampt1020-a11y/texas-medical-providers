// Offline navigation. No form data leaves this page.
history.scrollRestoration='manual';
const [route,demoQuery='']=location.hash.slice(1).split('?');
const demoPage=route==='directory'?'directory':'index';
document.body.className=pages[demoPage].cls;
document.getElementById('demoPage').innerHTML=pages[demoPage].html;
window.addEventListener('hashchange',()=>location.reload());
document.addEventListener('click',event=>{
  const link=event.target.closest('a');
  if(!link)return;
  const href=link.getAttribute('href')||'';
  if(href.startsWith('#')){
    event.preventDefault();
    document.getElementById(href.slice(1))?.scrollIntoView();
  }else if(/^(index|directory)\.html/.test(href)){
    event.preventDefault();
    const target=href.replace('.html','').replace('#updates','?updates').replace('#how','?how');
    if(location.hash==='#'+target)location.reload();
    else location.hash=target;
  }
});
if(['updates','how'].includes(demoQuery)) requestAnimationFrame(()=>document.getElementById(demoQuery)?.scrollIntoView());
if(demoPage==='directory'){
  const form=document.getElementById('requestForm');
  const help=form.querySelector('.callback-info');
  help.insertAdjacentHTML('afterend','<button type="button" id="fillSample">Fill in sample details</button>');
  document.getElementById('fillSample').onclick=()=>{
    const sample={firmName:'Sample Law Group',contactName:'Jordan Davis',phone:'512-555-0188',email:'office'+'@'+'law.example'};
    for(const [field,value] of Object.entries(sample))form.elements[field].value=value;
  };
}
window.fetch=async url=>{
  if(url!=='/.netlify/functions/request-provider')throw Error('Offline preview');
  return {ok:true,json:async()=>({ok:true,preview:'In the live version, only TMP would receive the callback details. This preview sent nothing.'})};
};
