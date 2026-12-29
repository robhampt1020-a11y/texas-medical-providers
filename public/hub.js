(() => {
  const {$,esc,icon,card,options,params,go}=TMP;
  const list=window.TMP_PROVIDERS;
  options(list);
  $('directorySearch').onsubmit=e=>{e.preventDefault();go(params(e.target));};

  const track=$('featured'), next=$('next'), previous=$('previous');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const highlights=list.filter(p=>p.featured!==false);
  const offset=highlights.length?Math.floor((Date.now()-6*3600000)/86400000)%highlights.length:0;
  if (!highlights.length) track.closest('.picks').hidden=true;
  track.innerHTML=highlights.slice(offset).concat(highlights.slice(0,offset)).map(p=>card(p)).join('');
  const count=()=>Number(getComputedStyle(track).getPropertyValue('--visible'));
  let animation=null,queued=0;
  function update(){
    const visible=count();
    previous.hidden=next.hidden=highlights.length<=visible;
    const names=[];
    [...track.children].forEach((item,i)=>{
      if(i>=visible && item.contains(document.activeElement)) next.focus({preventScroll:true});
      item.inert=i>=visible;
      if(i<visible) names.push(item.querySelector('h3').textContent);
    });
    $('rotationInfo').textContent='Showing '+names.join(', ');
  }
  // Keep a single row of equal-height cards. Only the card beyond the edge
  // changes position in the DOM, so the remaining cards slide without a cut.
  function advance(){
    if(animation || !queued) return;
    if(highlights.length<=count()){queued=0;return;}
    const dir=Math.sign(queued);
    queued-=dir;
    const first=track.firstElementChild;
    const spacing=track.children[1].getBoundingClientRect().left-first.getBoundingClientRect().left;
    if(dir<0) track.prepend(track.lastElementChild);
    function settle(){
      if(dir>0) track.append(first);
      animation=null;
      update();
      advance();
    }
    if(reduced.matches || !track.animate || !spacing){settle();return;}
    const edge='translate3d(-'+spacing+'px,0,0)';
    const frames=[{transform:'translate3d(0,0,0)'},{transform:edge}];
    animation=track.animate(dir>0?frames:frames.reverse(),{
      duration:queued?255:450,easing:'cubic-bezier(.22,.68,.26,1)',fill:'both'
    });
    animation.onfinish=()=>{
      animation.cancel();
      settle();
    };
  }
  function move(dir){
    if(next.hidden) return;
    queued+=dir;
    if(animation && queued) animation.updatePlaybackRate(1.6);
    advance();
  }
  next.onclick=()=>move(1);
  previous.onclick=()=>move(-1);
  const section=track.closest('.picks');
  document.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||next.hidden)return;
    if(e.target!==document.body && !section.contains(e.target))return;
    if(e.target===document.body && (section.getBoundingClientRect().top>innerHeight || section.getBoundingClientRect().bottom<0))return;
    e.preventDefault();
    if(e.repeat && queued) return;
    const right=e.key==='ArrowRight';
    if(track.contains(e.target)) (right?next:previous).focus({preventScroll:true});
    move(right?1:-1);
  });
  let width=track.clientWidth;
  const adjust=()=>{
    animation?.finish();
    update();
  };
  reduced.addEventListener('change',adjust);
  new ResizeObserver(()=>{
    if(track.clientWidth!==width){width=track.clientWidth;adjust();}
  }).observe(track);
  let start;
  track.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null;},{passive:true});
  track.addEventListener('touchend',e=>{
    if (!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    start=null;
    if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.6) move(dx<0?1:-1);
  },{passive:true});
  update();
  const links=[...new Set(list.map(p=>p.primarySpecialty))].sort();
  $('specialties').innerHTML=links.map(s=>{
    const symbol=/brain/i.test(s)?'brain':/ortho/i.test(s)?'bone':/pain/i.test(s)?'pulse':/planning/i.test(s)?'chart':/chiro/i.test(s)?'spine':'bag';
    return `<a href="directory.html?specialty=${encodeURIComponent(s)}">${icon(symbol)}<span>${esc(s)}</span>${icon('arrowUp')}</a>`;
  }).join('');
  $('updatesGrid').innerHTML=window.TMP_UPDATES.map(post=>`<article><span class="caption">${esc(post.category)}</span><h3>${esc(post.title)}</h3><p>${esc(post.body)}</p><a class="more" href="directory.html${post.providerSlug?'?provider='+encodeURIComponent(post.providerSlug):''}">${post.providerSlug?'View practice':'Search directory'} ${icon('arrow')}</a></article>`).join('');
})();
