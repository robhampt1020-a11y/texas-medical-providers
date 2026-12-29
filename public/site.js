window.TMP = (() => {
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths={
    search:'M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0',
    pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    scope:'M5 3H3v6a5 5 0 1 0 10 0V3h-2 M8 14v2a6 6 0 0 0 12 0v-3 M22 10.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M5 2v2 M11 2v2',
    arrow:'M4 12h16m-7-7 7 7-7 7', back:'M20 12H4m7-7-7 7 7 7',arrowUp:'M5 19 19 5M6 5h13v13',
    bookmark:'M6 3h12a1 1 0 0 1 1 1v18l-7-4.5L5 22V4a1 1 0 0 1 1-1Z',
    menu:'M3 6h18M3 12h18M3 18h18', close:'M5 5l14 14M5 19 19 5',
    bag:'M4 7h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM8 7V3h8v4m-4 4v6m-3-3h6',
    texas:'M7 2h6v4l3 1 2 .6 2-.3 1.3 1 .7 5-2 2-3 2-1 2 .6 3-3.6-1.7-2.5-4L8.5 15l-1.6 1-2.4-1.6L1 11h6Z',
    phone:'M6 3H4a2 2 0 0 0-2 2c0 8 9 17 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2c-3-1-6-4-7-7l2-2-2-5Z',
    bone:'M4 15a3 3 0 1 0 3 4 3 3 0 1 0 5-3l5-5a3 3 0 1 0 3-5 3 3 0 1 0-5 1l-6 6a3 3 0 1 0-5 2Z',
    chart:'M7 4H4v18h16V4h-3M8 2h8v5H8ZM8 12h8M8 16h5',
    brain:'M12 5a3 3 0 0 0-6 0 4 4 0 0 0-2 6 4 4 0 0 0 1 7 3.5 3.5 0 0 0 7 0V5a3 3 0 0 1 6 0 4 4 0 0 1 2 6 4 4 0 0 1-1 7 3.5 3.5 0 0 1-7 0 M6 5q0 2 2 3m10-3q0 2-2 3M4 11q3 0 3 3m13-3q-3 0-3 3M12 10q-3 0-3 2m3 3q3 0 3 2',
    pulse:'M2 12h5l3-9 4 18 3-9h5',
    spine:'M15 2c-9 6 3 13-6 20M9 3l7 3M8 8l8 1M8 13l8-1M7 17h8M6 20l6 2'
  };
  const icon=name=>`<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
  const menu=document.querySelector('.nav-toggle');
  function toggle(open) {
    menu.setAttribute('aria-expanded',open);
    menu.innerHTML=icon(open?'close':'menu');
    $('nav').classList.toggle('open',open);
  }
  menu.onclick=event=>{event.stopPropagation();toggle(!$('nav').classList.contains('open'));};
  document.addEventListener('click',e=>{if ($('nav').classList.contains('open')&&!menu.contains(e.target)) toggle(false);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')) {toggle(false);menu.focus();}});
  const contact=$('practiceInfo');
  document.querySelectorAll('[data-practice]').forEach(trigger=>trigger.onclick=()=>contact.showModal());
  contact.querySelector('.icon-button').onclick=()=>contact.close();
  let saved=new Set();
  try { saved=new Set(JSON.parse(localStorage.getItem('tmp-saved')||'[]')); } catch {}
  function count() {
    $('savedCount').hidden=!saved.size;
    $('savedCount').textContent=saved.size;
  }
  count();
  const saveButton=p=>`<button type="button" class="save" data-save="${p.slug}" aria-label="Save ${esc(p.name)}" aria-pressed="${saved.has(p.slug)}">${icon('bookmark')}</button>`;
  document.addEventListener('click',e=>{
    const button=e.target.closest('[data-save]');
    if(!button) return;
    const id=button.dataset.save;
    if(saved.has(id)) saved.delete(id);else saved.add(id);
    try {localStorage.setItem('tmp-saved',JSON.stringify([...saved]));} catch {}
    document.querySelectorAll('[data-save]').forEach(el=>el.setAttribute('aria-pressed',saved.has(el.dataset.save)));
    count(); document.dispatchEvent(new Event('savedchange'));
  });
  function art(p) {
    const file=window.TMP_PROFILES?.[p.slug];
    if (file?.image) return `<img class="practice-art" width="900" height="300" src="${esc(file.image)}" alt="${esc(file.imageAlt||'')}">`;
    return `<div class="practice-art monogram"><span>${esc(p.name.split(' ').slice(0,2).map(n=>n[0]).join('').toUpperCase())}</span>${icon('pulse')}</div>`;
  }
  function card(p,query='') {
    const cities=esc(p.cities.slice(0,2).join(', '))+(p.cities.length>2?' +'+(p.cities.length-2)+' more':'');
    const tbiTag=p.services.includes('TBI') && !p.primarySpecialty.includes('(TBI)')
      ? '<span class="service-tag" title="Traumatic Brain Injury">TBI</span>' : '';
    const params=new URLSearchParams(query);
    params.set('provider',p.slug);
    return `<article class="practice">
      ${art(p)}
      <div class="practice-info"><div class="card-top"><span class="specialty">${esc(p.primarySpecialty)}${tbiTag}</span>${saveButton(p)}</div>
        <h3><a href="directory.html?${esc(params.toString())}">${esc(p.name)}</a></h3>
        <p>${icon('pin')}${cities}</p>
        <span class="more">View profile ${icon('arrow')}</span>
      </div></article>`;
  }
  const specialties=p=>[p.primarySpecialty,...(window.TMP_PROFILES?.[p.slug]?.otherSpecialties||[])];
  function options(list,query=new URLSearchParams()) {
    for (const [id,values] of [['cityFilter',p=>p.cities],['specialtyFilter',specialties],['serviceFilter',p=>p.services]]) {
      const el=$(id);
      if(!el)continue;
      const value=query.get(el.name)||el.value;
      el.length=1;
      const all=new Set(list.flatMap(values));
      if (value) all.add(value);
      for(const s of [...all].sort((a,b)=>a.localeCompare(b))) el.add(new Option(s,s));
      el.value=value;
    }
  }
  const params=form=>new URLSearchParams([...new FormData(form)].filter(([,v])=>v.trim()));
  function go(query) {
    const link=document.createElement('a');
    link.href='directory.html?'+query;
    document.body.append(link);link.click();link.remove();
  }
  return {$,icon,esc,saved,saveButton,art,card,options,params,go,specialties};
})();
