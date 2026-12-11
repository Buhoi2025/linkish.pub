(function(){
  const $ = (id) => document.getElementById(id);
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  const toggle=document.querySelector('.menu-toggle'), nav=document.querySelector('.main-nav');
  if(toggle&&nav) toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
  const form=document.querySelector('[data-contact-form]');
  if(form) form.addEventListener('submit',async e=>{
    e.preventDefault();
    const status=form.querySelector('[data-form-status]');
    const button=form.querySelector('button[type="submit"]');
    const originalButton=button?button.innerHTML:'';
    const data=Object.fromEntries(new FormData(form).entries());
    let slowNotice;
    status.textContent='Sending your message…';
    if(button){button.disabled=true;button.classList.add('is-loading');button.textContent='Sending…';}
    slowNotice=setTimeout(()=>{
      status.textContent='Still waiting for the email service to respond. Please keep this page open and do not submit the form again.';
    },8000);
    try{
      const response=await fetch('https://formsubmit.co/ajax/jack.ramos.jk@gmail.com',{
        method:'POST',
        headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify({...data,_subject:'New Linkish website inquiry',_replyto:data.email,_url:window.location.href,_template:'table'})
      });
      const result=await response.json();
      if(result.success===true||result.success==='true'){
        status.textContent='Thank you! Your message has been sent. We will get back to you soon.';
        form.reset();
      }else{
        status.textContent=result.message||'The email service did not confirm the submission. Your details are still here; please try again later.';
      }
    }catch(error){
      status.textContent='We could not confirm delivery. Your details are still here; please try again later or email jack.ramos.jk@gmail.com.';
    }finally{
      clearTimeout(slowNotice);
      if(button){button.disabled=false;button.classList.remove('is-loading');button.innerHTML=originalButton;}
    }
  });
  const body=$('catalog-body');
  if(!body)return;
  const cfg=window.LINKISH_CONFIG||{}, url=cfg.SHEET_CSV_URL;
  let rows=[], page=0;
  const fields=['q','geo','dr','traffic','linktype','white-price-max','gambling-price-max','sort','perpage'];
  function csvParse(text){
    const lines=[];let row=[],cell='',quoted=false;
    for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(c==='"'&&quoted&&n==='"'){cell+='"';i++;}else if(c==='"'){quoted=!quoted;}else if(c===','&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&n==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))lines.push(row);row=[];cell='';}else cell+=c;}
    row.push(cell);if(row.some(x=>x.trim()))lines.push(row);
    const headers=(lines.shift()||[]).map(x=>x.trim());
    return lines.map(line=>Object.fromEntries(headers.map((h,i)=>[h,(line[i]||'').trim()])));
  }
  function get(o,names){for(const k of names){const key=Object.keys(o).find(x=>x.toLowerCase().replace(/[^a-z0-9а-яё]/gi,'')===k.toLowerCase().replace(/[^a-z0-9а-яё]/gi,''));if(key)return o[key];}return '';}
  function num(v){return Number(String(v||'').replace(/[^0-9.-]/g,''))||0;}
  function yes(v){return ['1','yes','true','y'].includes(String(v||'').trim().toLowerCase());}
  function safeRows(data){return data.filter(o=>{
    const visible=get(o,['Show_Public','Public','Show Public']);
    const adult=get(o,['Adult','Adult_Niche']);
    return (!visible||yes(visible))&&!yes(adult)&&String(get(o,['Domain','Website','URL'])).trim();
  }).map(o=>({domain:get(o,['Domain','Website','URL']),dr:num(get(o,['DR','Domain Rating'])),traffic:num(get(o,['Traffic','Organic Traffic'])),rd:num(get(o,['RD','Referring Domains'])),ld:num(get(o,['LD','Links'])),linksCount:num(get(o,['Links_Count','Links Count'])),geo:get(o,['GEO','Country']),niche:get(o,['Niche']),type:get(o,['Link_Type','Link Type','Type']),currency:get(o,['Currency']),whitePrice:get(o,['Price белая ниша','Price white niche','Price']),gamblingPrice:get(o,['Price Gambling -','Price Gambling']),flags:o}));}
  function render(){
    const q=($('q').value||'').toLowerCase(),geo=$('geo').value,dr=num($('dr').value),traffic=num($('traffic').value),type=$('linktype').value;
    const whiteMax=$('white-price-max').value.trim()===''?null:num($('white-price-max').value),gamblingMax=$('gambling-price-max').value.trim()===''?null:num($('gambling-price-max').value);
    let list=rows.filter(r=>r.domain.toLowerCase().includes(q)&&(!geo||r.geo===geo)&&r.dr>=dr&&r.traffic>=traffic&&(!type||r.type.toUpperCase().includes(type))&&(whiteMax===null||(String(r.whitePrice||'').trim()&&num(r.whitePrice)<=whiteMax))&&(gamblingMax===null||(String(r.gamblingPrice||'').trim()&&num(r.gamblingPrice)<=gamblingMax)));
    const sort=$('sort').value;list.sort((a,b)=>sort==='dr'?b.dr-a.dr:sort==='domain'?a.domain.localeCompare(b.domain):b.traffic-a.traffic);
    const per=Number($('perpage').value)||25,totalPages=Math.max(1,Math.ceil(list.length/per));page=Math.min(page,totalPages-1);
    $('catalog-count').textContent=list.length+' public websites · Page '+(page+1)+' of '+totalPages;
    const shown=list.slice(page*per,(page+1)*per);
    body.innerHTML=shown.length?shown.map(r=>{const icons={CBD:'<img class="cbd-leaf-icon" src="https://cdn-icons-png.flaticon.com/512/7632/7632077.png" width="12" height="12" alt="" loading="lazy" style="display:block;width:12px;height:12px;max-width:12px;max-height:12px;object-fit:contain;flex:0 0 12px;">',Gambling:'<img class="cbd-leaf-icon" src="https://cdn-icons-png.flaticon.com/512/612/612307.png" width="12" height="12" alt="" loading="lazy" style="display:block;width:12px;height:12px;max-width:12px;max-height:12px;object-fit:contain;flex:0 0 12px;">',Pharma:'💊',Crypto:'₿',Dating:'💘',Banner:'📣',Homepage:'🏡'};const labels={CBD:'CBD content: accepted',Gambling:'Gambling content: accepted',Pharma:'Pharma content: accepted',Crypto:'Crypto content: accepted',Dating:'Dating content: accepted',Banner:'Banner placement: accepted',Homepage:'Homepage placement: accepted'};const tags=Object.entries(icons).filter(([k])=>yes(get(r.flags,[k]))).map(([k,v])=>'<span class="niche-pill" title="'+labels[k]+'" aria-label="'+labels[k]+'">'+v+'</span>').join('');const site=String(r.domain||'').trim();const href=/^https?:\/\//i.test(site)?site:'https://'+site;return '<tr><td><a href="'+escapeHtml(href)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(site)+'</a></td><td><span class="catalog-price">'+escapeHtml(formatPrice(r.whitePrice,r.currency))+'</span></td><td data-gambling-price><span class="catalog-price">'+escapeHtml(formatPrice(r.gamblingPrice,r.currency))+'</span></td><td>'+escapeHtml(r.niche||'—')+'</td><td>'+escapeHtml(r.geo)+'</td><td>'+r.dr+'</td><td>'+r.traffic.toLocaleString()+'</td><td>'+r.rd.toLocaleString()+'</td><td>'+r.ld.toLocaleString()+'</td><td>'+escapeHtml(r.type)+' ('+r.linksCount+')</td><td><span class="niche-icons">'+(tags||'—')+'</span></td></tr>';}).join(''):'<tr><td colspan="11" class="empty-state">No websites match these filters.</td></tr>';
    setGamblingVisibility();$('prev-page').disabled=page===0;$('next-page').disabled=page>=totalPages-1;
  }
  function formatPrice(value,currency){const raw=String(value??'').trim();if(!raw)return '—';const code=String(currency||'').trim().toUpperCase();const symbols={EUR:'€',EURO:'€',USD:'$',GBP:'£',POUND:'£',CAD:'C$',AUD:'A$',NZD:'NZ$',CHF:'CHF',PLN:'zł',UAH:'₴',JPY:'¥',CNY:'¥',INR:'₹',TRY:'₺',AED:'د.إ'};const symbol=symbols[code]||String(currency||'').trim();if(!symbol)return raw;if(raw.includes(symbol))return raw;return symbol+' '+raw;}
  function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  const gamblingToggle=$('toggle-gambling-price');function setGamblingVisibility(){const visible=!!(gamblingToggle&&gamblingToggle.checked);document.querySelectorAll('[data-gambling-price],[data-gambling-controls]').forEach(el=>{el.hidden=!visible;});}if(gamblingToggle){gamblingToggle.addEventListener('change',setGamblingVisibility);setGamblingVisibility();}
  fields.forEach(id=>{const el=$(id);if(el)el.addEventListener('input',()=>{page=0;render();});});
  $('reset-filters').addEventListener('click',()=>{fields.forEach(id=>{const el=$(id);if(el)el.value=id==='perpage'?'25':id==='sort'?'traffic':'';});page=0;render();});
  $('prev-page').addEventListener('click',()=>{page=Math.max(0,page-1);render();});
  $('next-page').addEventListener('click',()=>{page++;render();});
  async function load(){
    if(!url){body.innerHTML='<tr><td colspan="11" class="empty-state">The public catalog is not connected yet. Please contact us for a custom shortlist.</td></tr>';$('catalog-count').textContent='Catalog setup pending';return;}
    try{const res=await fetch(url,{cache:'no-store'});if(!res.ok)throw new Error('CSV unavailable');rows=safeRows(csvParse(await res.text()));const geos=[...new Set(rows.map(r=>r.geo).filter(Boolean))].sort();$('geo').innerHTML='<option value="">All GEO</option>'+geos.map(g=>'<option value="'+escapeHtml(g)+'">'+escapeHtml(g)+'</option>').join('');render();}
    catch(e){body.innerHTML='<tr><td colspan="11" class="empty-state">Catalog data could not be loaded. Please try again later or contact us.</td></tr>';$('catalog-count').textContent='Catalog temporarily unavailable';}
  }
  load();
})();