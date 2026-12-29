(() => {
  const {$,esc,icon,card,art,saveButton,options,params,saved,specialties}=TMP;
  const modal=$('requestModal'),request=$('requestForm'),status=$('formStatus');
  const send=request.querySelector('[type=submit]');
  function openRequest(provider) {
    request.reset();
    request.removeAttribute('data-complete');
    send.hidden=false;
    $('cancelRequest').textContent='Cancel';
    $('requestModalTitle').textContent='Request a callback';
    $('providerSlug').value=provider?.slug||'';
    $('selectedProviderText').textContent=provider?.name||'Help finding a provider';
    status.textContent='';
    status.classList.remove('success-view');
    modal.showModal();
  }
  function closeRequest(){ if(!send.disabled) modal.close(); }
  modal.addEventListener('cancel',event=>{if(send.disabled) event.preventDefault();});
  modal.addEventListener('close',()=>request.reset());
  $('cancelRequest').onclick=$('closeModal').onclick=closeRequest;
  document.querySelectorAll('[data-open-request]').forEach(b=>b.onclick=()=>openRequest());
  request.onsubmit=async event=>{
    event.preventDefault();
    if(send.disabled || send.hidden)return;
    const values=Object.fromEntries(new FormData(request));
    values.acknowledgement=request.elements.acknowledgement.checked;
    if(values.phone.replace(/\D/g,'').length<7){
      status.textContent='Please enter your office callback number.';
      status.dataset.state='error';
      return;
    }
    send.disabled=true;
    status.dataset.state='';
    status.textContent='Sending your request…';
    try {
      const response=await fetch('/.netlify/functions/request-provider',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)
      });
      const result=await response.json().catch(()=>({}));
      if(!response.ok || !result.ok)throw Error(result.error||'Unable to send your request. Call TMP at 855-489-3627.');
      request.reset();
      request.setAttribute('data-complete','');
      $('requestModalTitle').textContent=result.preview?'Preview complete':'Callback requested';
      status.classList.add('success-view');
      status.dataset.state='success';
      status.textContent=result.preview||'Thank you. The TMP team received your request and will call your firm.';
      send.hidden=true;
      $('cancelRequest').textContent='Done';
      $('cancelRequest').focus();
    } catch(error){
      status.dataset.state='error';
      status.textContent=error.message;
    } finally {send.disabled=false;}
  };
  const form=$('directorySearch');
  const query=new URLSearchParams(location.search);
  const list=window.TMP_PROVIDERS;
  let onlySaved=query.has('saved');
  function persist() {
    const filters=params(form);
    if(onlySaved)filters.set('saved',1);
    if($('order').value!=='name')filters.set('order',$('order').value);
    history.replaceState(null,'',location.pathname+(filters.size?'?'+filters:''));
    return filters;
  }
  function render() {
    const keywords=$('searchInput').value.trim().toLowerCase().split(/\s+/);
    const city=$('cityFilter').value,specialty=$('specialtyFilter').value,service=$('serviceFilter').value;
    const matches=list.filter(p=>{
      const all=[p.name,...specialties(p),p.description,...p.cities,...p.services].join(' ').toLowerCase();
      return (!onlySaved||saved.has(p.slug)) && (!city||p.cities.includes(city)) &&
        (!specialty||specialties(p).includes(specialty)) && (!service||p.services.includes(service)) && keywords.every(k=>all.includes(k));
    });
    const order=$('order').value;
    matches.sort((a,b)=>(order==='coverage'?b.cities.length-a.cities.length:order==='specialty'?a.primarySpecialty.localeCompare(b.primarySpecialty):0)||a.name.localeCompare(b.name));
    const filters=persist();
    $('savedOnly').setAttribute('aria-pressed',onlySaved);
    $('clearFilters').hidden=!filters.size;
    $('resultSummary').textContent=matches.length+(onlySaved?' saved':'')+' provider'+(matches.length===1?'':'s');
    $('providerGrid').innerHTML=matches.map(p=>card(p,filters)).join('');
    $('emptyState').hidden=!!matches.length;
    $('emptyState').querySelector('h2').textContent=onlySaved?'No saved practices match':'No matching providers';
    $('emptyState').querySelector('p').textContent=onlySaved?'Use the bookmark on a practice to save it in this browser.':'Try a different term or let TMP help with your search.';
  }
  function detail(p){
    const panel=$('providerDetail');
    $('directory').hidden=true;
    panel.hidden=false;
    query.delete('provider');
    const back='directory.html'+(query.size?'?'+esc(query.toString()):'');
    const tags=arr=>arr.map(s=>'<span class="tag">'+esc(s)+'</span>').join('');
    const phones=[p,...(p.additionalPhones||[])].filter(c=>c.publicPhone).map(c=>
      `<a class="practice-phone more" href="tel:${esc(c.phoneHref)}">
        ${c.phoneLabel?`<span>${esc(c.phoneLabel)}</span>`:''}
        ${icon('phone')}${esc(c.publicPhone)}
      </a>`).join('');
    panel.innerHTML=`<a href="${back}" class="more">${icon('back')} Back to results</a>
      <div class="profile-layout">
       <article class="bio">
        ${art(p)}
        <div class="bio-body">
          <div class="card-top"><span class="specialty">${esc(p.primarySpecialty)}</span>${saveButton(p)}</div>
          <h1 id="detailTitle">${esc(p.name)}</h1>
          <button id="mobileRequest" class="button primary">Request a callback ${icon('arrow')}</button>
          <p>${esc(p.description)}</p>
          <h2>Services</h2><div class="tag-row">${tags(p.services)}</div>
          <h2>Locations &amp; coverage</h2><div class="tag-row">${tags(p.cities)}</div>
          ${p.upcomingCities?.length?`<p class="upcoming">Coming soon in ${esc(new Intl.ListFormat('en').format(p.upcomingCities))}.</p>`:''}
          ${specialties(p).length>1?'<h2>Specialties</h2><div class="tag-row">'+tags(specialties(p))+'</div>':''}
        </div></article>
        <aside class="contact-card"><h2>Connect with this practice</h2>
          <p>Ask the TMP team to call your firm about this practice.</p>
          <button id="requestOffice" class="button primary">Request a callback ${icon('arrow')}</button>
          ${p.website?`<a class="button secondary" target="_blank" rel="noopener" href="${esc(p.website)}">Visit website ${icon('arrowUp')}</a>`:''}
          ${phones}
          <button type="button" id="copyProfile" class="more">Copy profile link</button>
          <p class="fine">Only TMP receives your callback details. Confirm services and scheduling directly with the practice.</p>
        </aside>
      </div>`;
    $('mobileRequest').onclick=$('requestOffice').onclick=()=>openRequest(p);
    $('copyProfile').onclick=async()=>{
      try {await navigator.clipboard.writeText(location.href);$('copyProfile').textContent='Link copied';}
      catch {prompt('Copy your profile link',location.href);}
    };
    document.querySelector('link[rel=canonical]')?.setAttribute('href','https://texasmedicalproviders.com/directory?provider='+encodeURIComponent(p.slug));
    document.querySelector('meta[name=description]')?.setAttribute('content',p.description);
    document.title=p.name+' | Texas Medical Providers';
  }
  function load(){
    const slug=query.get('provider');
    const practice=list.find(p=>p.slug===slug);
    if(practice) return detail(practice);
    $('listingStatus').textContent=slug?'That listing is unavailable. Please try another practice.':'';
    options(list,query);
    $('searchInput').value=query.get('q')||$('searchInput').value;
    if(['name','coverage','specialty'].includes(query.get('order'))) $('order').value=query.get('order');
    // A search field also fires change on blur. Rebuilding the cards at
    // that point removes the link between pointer-down and the first click.
    $('searchInput').oninput=render;
    for(const filter of form.querySelectorAll('select')) filter.onchange=render;
    $('order').onchange=render;
    $('clearFilters').onclick=()=>{form.reset();$('order').value='name';onlySaved=false;render();};
    $('savedOnly').onclick=()=>{onlySaved=!onlySaved;render();};
    document.addEventListener('savedchange',()=>{if(onlySaved)render();});
    form.onsubmit=e=>{
      e.preventDefault();render();
      $('resultSummary').focus({preventScroll:true});$('resultSummary').scrollIntoView({block:'start'});
    };
    render();
    if(query.has('help')) openRequest();
  }
  load();
})();
