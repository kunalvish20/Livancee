(() => {
  const local=['localhost','127.0.0.1','::1'].includes(location.hostname);
  if(local)document.documentElement.classList.add('local-preview');
  const page=document.querySelector('main')?.dataset.page||location.pathname;
  const routes=new Set(['/','/virtual-office','/virtual-office/company-registration','/virtual-office/gst-registration','/virtual-office/business-address','/virtual-office/gurgaon','/virtual-office/delhi','/workspaces','/dedicated-seats','/private-cabins','/hot-desks','/managed-office','/meeting-rooms','/day-pass','/locations','/locations/nh-8','/locations/ghitorni','/gallery','/contact','/about','/testimonials']);
  const services={'virtual-office':'Virtual office','virtual-office-company-registration':'Virtual office','virtual-office-gst-registration':'Virtual office','business-address':'Virtual office','workspace':'','dedicated-seat':'Dedicated seat','meeting-room':'Meeting room','day-pass':'Day pass','private-cabin':'Private cabin or team office','hot-desk':'Hot desk','managed-office':'Managed office','site-visit':'Site visit'};
  const needServices={'Virtual office':'virtual-office','Dedicated seat':'dedicated-seat','Private cabin or team office':'private-cabin','Hot desk':'hot-desk','Day pass':'day-pass','Meeting room':'meeting-room','Managed office':'managed-office','Site visit':'site-visit'};
  const centreValue=x=>['delhi','gurgaon','not-sure'].includes(x)?x:'';
  const serviceValue=x=>Object.hasOwn(services,x)?x:'';
  const pageValue=x=>routes.has(x)?x:'/contact';
  // GA4 is opt-in at build time. Never send raw query strings or form field contents.
  const ga=document.documentElement.dataset.ga4;
  window.dataLayer=window.dataLayer||[];
  function gtag(){window.dataLayer.push(arguments);}
  if(!local&&/^G-[A-Z0-9]+$/.test(ga||'')){
    window.gtag=gtag;gtag('js',new Date());gtag('config',ga,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:location.origin+page,page_referrer:''});
    gtag('event','page_view',{page_location:location.origin+page,page_title:document.title,page_referrer:''});
    const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+ga;document.head.append(script);
  }
  const events=new Set(['enquiry_form_start','enquiry_form_submit','form_submit_success','call_click','whatsapp_click','checkout_click','directions_click']);
  function track(event,params={}){
    if(!events.has(event))return;
    const safe={page_path:pageValue(page),page_location:location.origin+pageValue(page),page_referrer:'',source_page:pageValue(params.source_page||page),...(serviceValue(params.service)?{service:serviceValue(params.service)}:{}),...(centreValue(params.centre)?{centre:centreValue(params.centre)}:{})};
    window.dataLayer.push({event,...safe});if(!local&&typeof window.gtag==='function')window.gtag('event',event,safe);
  }
  document.querySelector('#burger')?.addEventListener('click',e=>{const menu=document.querySelector('#mnav');menu.hidden=!menu.hidden;e.currentTarget.setAttribute('aria-expanded',String(!menu.hidden));});
  document.querySelectorAll('.drop-toggle').forEach(b=>b.addEventListener('click',()=>{const on=b.parentElement.classList.toggle('open');b.setAttribute('aria-expanded',String(on));}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.querySelectorAll('.menu.open').forEach(m=>m.classList.remove('open'));document.querySelectorAll('.drop-toggle').forEach(b=>b.setAttribute('aria-expanded','false'));const m=document.querySelector('#mnav');if(m)m.hidden=true;document.querySelector('#burger')?.setAttribute('aria-expanded','false');}});
  document.querySelectorAll('table').forEach(t=>{const headers=[...t.querySelectorAll('thead th')].map(h=>h.textContent.trim());t.querySelectorAll('tbody tr').forEach(row=>[...row.cells].forEach((cell,i)=>cell.dataset.label=headers[i]||(!i?'Detail':'Value')));});
  const finder=document.querySelector('[data-booking-finder]');
  if(finder){
    const tabs=[...finder.querySelectorAll('[role=tab]')], date=finder.elements.date, button=finder.querySelector('[type=submit]'), status=finder.querySelector('[role=status]');
    const today=new Date();date.min=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
    let kind='meeting';
    const select=tab=>{kind=tab.dataset.kind;tabs.forEach(t=>t.setAttribute('aria-selected',String(t===tab)));date.closest('label').hidden=kind==='virtual'||kind==='desk';date.required=!date.closest('label').hidden;button.textContent=({meeting:'Request a meeting room',day:'Enquire about a day pass',virtual:'Explore virtual offices',desk:'Ask for price'})[kind];status.textContent='';delete status.dataset.error;};
    tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>select(tab));tab.addEventListener('keydown',e=>{if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;e.preventDefault();const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[next].focus();select(tabs[next]);});});
    finder.addEventListener('submit',e=>{e.preventDefault();delete status.dataset.error;if(!finder.reportValidity())return;const centre=finder.elements.centre.value;const day=date.value;if(date.required&&day<date.min){status.dataset.error='true';status.textContent='Choose today or a later date.';return;}
      if(kind==='desk'){location.assign('/contact?'+new URLSearchParams({page:'/',service:'dedicated-seat',centre,need:'Dedicated seat'}));return;}
      if(kind==='virtual'){track('checkout_click',{source_page:'/',service:'virtual-office',centre});location.assign('/virtual-office/checkout?'+new URLSearchParams({centre}));return;}
      if(kind==='day'){location.assign('/contact?'+new URLSearchParams({page:'/',service:'day-pass',centre,need:'Day pass',date:day}));return;}
      location.assign('/book?'+new URLSearchParams({type:'meeting',centre,date:day}));
    });
  }
  document.addEventListener('click',e=>{const a=e.target.closest('a[data-event]');if(a)track(a.dataset.event,{centre:a.dataset.centre});});
  const query=new URLSearchParams(location.search);
  const requestedDate=page==='/contact'&&/^\d{4}-\d{2}-\d{2}$/.test(query.get('date')||'')?query.get('date'):'';
  for(const f of document.querySelectorAll('[data-enquiry]')){
    const source=pageValue(page==='/contact'?(query.get('page')||'/contact'):f.dataset.page);
    const service=serviceValue(page==='/contact'?query.get('service'):f.dataset.service);
    const centre=centreValue(page==='/contact'?query.get('centre'):f.dataset.centre);
    const need=page==='/contact'?(query.get('need')||services[service]):services[service];
    if(need&&[...f.elements.need.options].some(x=>x.value===need))f.elements.need.value=need;
    if(centre)f.elements.centre.value=centre;
    f.elements.page.value=source;f.elements.service.value=service;f.elements.source_centre.value=centre;
    const status=f.querySelector('[role=status]'),button=f.querySelector('button[type=submit]');
    const approved=document.documentElement.dataset.privacyApproved==='true';
    if(!approved&&!local){Array.from(f.elements).forEach(el=>el.disabled=true);status.textContent='Online enquiries are not yet enabled. Please call the centre.';}
    let started=false;
    const start=e=>{if(started||e.target.type==='hidden')return;started=true;track('enquiry_form_start',{source_page:source,service:service||needServices[f.elements.need.value],centre:f.elements.centre.value});};
    f.addEventListener('input',start);f.addEventListener('change',start);f.addEventListener('focusin',e=>{if(['INPUT','SELECT'].includes(e.target.tagName))start(e);});
    f.addEventListener('submit',async e=>{
      e.preventDefault();if(button.disabled||(!approved&&!local))return;delete status.dataset.error;if(!f.reportValidity())return;
      const v=Object.fromEntries(new FormData(f));const phone=v.phone.replace(/\D/g,'').replace(/^91(?=\d{10}$)/,'');
      if(!/^\d{10}$/.test(phone)||v.name.trim().length<2){status.dataset.error='true';status.textContent='Enter a valid name and 10-digit mobile number.';return;}
      const selectedService=(services[service]===v.need?service:needServices[v.need])||service;
      button.disabled=true;button.textContent='Sending…';status.textContent='';
      const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),20000);
      try{const res=await fetch('/api/v2/enquiries',{method:'POST',signal:controller.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({name:v.name.trim(),phone,email:v.email.trim(),solution:v.need,service:selectedService,sourceService:service,centre:v.centre,sourceCentre:centre,seats:v.seats||null,source,page:source,voPlan:selectedService.includes('company')?'company':selectedService.includes('gst')?'gst':selectedService==='business-address'?'address':null,message:[requestedDate?'Preferred date: '+requestedDate:'',v.timeline?'Start: '+v.timeline:'',v.budget?'Budget: '+v.budget:''].filter(Boolean).join('\n'),timeline:v.timeline,budget:v.budget,website:v.website,marketingOptIn:false,formVersion:'seo-v3'})});const data=await res.json().catch(()=>({}));if(!res.ok||!data.ok||!data.id)throw new Error(data.error||'Unable to confirm the enquiry. Please call the centre.');
        const params={source_page:source,service:selectedService,centre:v.centre};track('enquiry_form_submit',params);track('form_submit_success',params);f.reset();if(need)f.elements.need.value=need;if(centre)f.elements.centre.value=centre;f.elements.page.value=source;f.elements.service.value=service;f.elements.source_centre.value=centre;started=false;status.textContent='Thanks. Our team usually replies within 30 minutes during working hours, by call or WhatsApp.';
      }catch(error){status.dataset.error='true';status.textContent=error.name==='AbortError'?'Could not confirm submission. Please call the centre before retrying.':error.message;}finally{clearTimeout(timer);button.disabled=false;button.textContent='Send enquiry';}
    });
  }
})();
