(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const safeRandomInt = (max) => {
    if (!Number.isSafeInteger(max) || max < 1) throw new RangeError('Virheellinen arvontaväli.');
    const range = 0x100000000;
    const cutoff = range - (range % max);
    const buf = new Uint32Array(1);
    do { crypto.getRandomValues(buf); } while (buf[0] >= cutoff);
    return buf[0] % max;
  };
  const shuffle = (list) => {
    const a=[...list];
    for(let i=a.length-1;i>0;i--){const j=safeRandomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}
    return a;
  };
  const parseLines = () => (($('[data-options]')?.value || '').split(/\r?\n/).map(x=>x.trim()).filter(Boolean));
  const setCount = () => {const n=parseLines().length;const c=$('[data-count]');if(c)c.textContent=n;};
  const setResult = (value, caption='Arvonnan tulos') => {
    const box=$('[data-result]');if(!box)return;
    const label=$('.winner-caption',box),result=$('[data-result-value]',box);
    if(label)label.textContent=caption;if(result)result.textContent=value;
  };
  const canvas=$('.wheel-canvas');
  let wheelRotation=0;
  const colors=['#7160d9','#ff8b78','#f6d164','#90d4b3','#a995e9','#edb2ca','#72b8d4','#f3a653'];
  const drawWheel = (items) => {
    if(!canvas)return;
    const ctx=canvas.getContext('2d'),size=canvas.width,center=size/2,radius=size/2-4;
    ctx.clearRect(0,0,size,size);
    if(!items.length){ctx.beginPath();ctx.arc(center,center,radius,0,Math.PI*2);ctx.fillStyle='#ece9f5';ctx.fill();ctx.fillStyle='#9994aa';ctx.font='700 18px Arial';ctx.textAlign='center';ctx.fillText('LISÄÄ VAIHTOEHTOJA',center,center+6);return;}
    const step=Math.PI*2/items.length;
    items.forEach((item,i)=>{
      const start=-Math.PI/2+i*step,end=start+step;
      ctx.beginPath();ctx.moveTo(center,center);ctx.arc(center,center,radius,start,end);ctx.closePath();ctx.fillStyle=colors[i%colors.length];ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
      if(items.length<=14){ctx.save();ctx.translate(center,center);ctx.rotate(start+step/2);ctx.textAlign='right';ctx.textBaseline='middle';ctx.fillStyle=i%4===2?'#493b0b':'#fff';ctx.font=`700 ${items.length>9?13:15}px Arial`;let label=item.length>17?item.slice(0,16)+'…':item;ctx.fillText(label,radius-22,0,Math.max(30,radius*.72));ctx.restore();}
    });
  };
  const updateWheel = () => {const items=parseLines();setCount();drawWheel(items);};
  const resultToCopy = () => {
    const val=$('[data-result-value]')?.textContent || $('[data-number-results] strong')?.textContent || '';
    return val;
  };
  const copyText = async (txt) => {
    try{await navigator.clipboard.writeText(txt);return true;}catch{
      const t=document.createElement('textarea');t.value=txt;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();return ok;
    }
  };
  const initWheel = () => {
    const input=$('[data-options]');if(!input)return;
    input.addEventListener('input',updateWheel);updateWheel();
    $$('[data-preset]').forEach(btn=>btn.addEventListener('click',()=>{
      const values={yesno:['Kyllä','Ei'],food:['Pizza','Sushi','Tacos','Kotiruoka','Salaatti'],numbers:Array.from({length:10},(_,i)=>String(i+1))};
      input.value=(values[btn.dataset.preset]||[]).join('\n');updateWheel();setResult('Sinun vuorosi pyöräyttää','Valmis pyöräytettäväksi');
    }));
    $('[data-action="clear"]')?.addEventListener('click',()=>{input.value='';wheelRotation=0;canvas.style.transform='rotate(0deg)';updateWheel();setResult('Sinun vuorosi pyöräyttää','Tulos ilmestyy tähän');input.focus();});
    $('[data-action="spin"]')?.addEventListener('click',()=>{
      const items=parseLines();if(items.length<2){setResult('Lisää vähintään kaksi vaihtoehtoa','Tarvitset vielä vaihtoehtoja');return;}
      const idx=safeRandomInt(items.length),slice=360/items.length,center=-90+(idx+.5)*slice,base=(((-90-center-wheelRotation)%360)+360)%360;
      wheelRotation+=360*6+base;canvas.style.transform=`rotate(${wheelRotation}deg)`;
      const btn=$('[data-action="spin"]');btn.disabled=true;btn.setAttribute('aria-busy','true');
      window.setTimeout(()=>{setResult(items[idx],'Valinta osui');btn.disabled=false;btn.removeAttribute('aria-busy');if($('[data-remove-winner]')?.checked){items.splice(idx,1);input.value=items.join('\n');updateWheel();}},3700);
    });
  };
  const initNames = () => {
    const input=$('[data-options]');if(!input)return;input.addEventListener('input',setCount);setCount();
    $('[data-action="clear"]')?.addEventListener('click',()=>{input.value='';setCount();setResult('Lisää nimet aloittaaksesi');input.focus();});
    $('[data-action="draw-names"]')?.addEventListener('click',()=>{
      const items=parseLines();setCount();if(!items.length){setResult('Lisää ensin nimiä','Lista on tyhjä');return;}
      const raw=Math.floor(Number($('[data-winner-count]')?.value||1));const count=Math.max(1,Math.min(100,raw||1));const unique=$('[data-unique]')?.checked;
      if(unique&&count>items.length){setResult(`Listalla on vain ${items.length} nimeä`,'Vähennä arvottavien määrää');return;}
      const chosen=shuffle(items).slice(0,Math.min(count,items.length));setResult(chosen.join(' · '),chosen.length===1?'Valittu nimi':'Valitut nimet');
    });
  };
  let groupMode='count';
  const initGroups = () => {
    const input=$('[data-options]');if(!input)return;input.addEventListener('input',setCount);setCount();
    $('[data-action="clear"]')?.addEventListener('click',()=>{input.value='';setCount();$('[data-groups]').innerHTML='<p class="empty-result">Ryhmät ilmestyvät tähän.</p>';input.focus();});
    $$('[data-group-mode]').forEach(btn=>btn.addEventListener('click',()=>{groupMode=btn.dataset.groupMode;$$('[data-group-mode]').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-pressed',String(b===btn));});$('[data-group-label]').textContent=groupMode==='count'?'Ryhmien määrä':'Ryhmän koko';$('[data-group-count]').value=groupMode==='count'?'4':'4';}));
    $('[data-action="make-groups"]')?.addEventListener('click',()=>{
      const people=parseLines();setCount();const n=Math.max(1,Math.min(40,Math.floor(Number($('[data-group-count]').value)||1)));const out=$('[data-groups]');
      if(people.length<2){out.innerHTML='<p class="empty-result">Lisää vähintään kaksi osallistujaa.</p>';return;}
      const groupCount=groupMode==='count'?Math.min(n,people.length):Math.ceil(people.length/n);const groups=Array.from({length:groupCount},()=>[]);
      shuffle(people).forEach((person,i)=>groups[i%groupCount].push(person));
      out.replaceChildren(...groups.map((members,i)=>{const card=document.createElement('article');card.className='group-card';const h=document.createElement('h3');h.textContent=`Ryhmä ${i+1}`;const ul=document.createElement('ul');members.forEach(name=>{const li=document.createElement('li');li.textContent=name;ul.append(li);});card.append(h,ul);return card;}));
    });
  };
  const initNumbers = () => {
    $('[data-action="draw-numbers"]')?.addEventListener('click',()=>{
      const min=Math.trunc(Number($('[data-min]').value)),max=Math.trunc(Number($('[data-max]').value));const count=Math.max(1,Math.min(100,Math.floor(Number($('[data-number-count]').value)||1)));const output=$('[data-number-results]');
      if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||min< -1e9||max>1e9||max<min){output.innerHTML='<span class="winner-caption">Tarkista väli</span><strong>Syötä kelvolliset kokonaisluvut</strong>';return;}
      const size=max-min+1,unique=$('[data-number-unique]').checked;
      if(unique&&count>size){output.innerHTML='<span class="winner-caption">Liian monta lukua</span><strong>Laajenna väliä tai vähennä lukumäärää</strong>';return;}
      let values=[];
      if(unique){const swaps=new Map();for(let i=0;i<count;i++){const j=i+safeRandomInt(size-i);const chosen=swaps.has(j)?swaps.get(j):j;const current=swaps.has(i)?swaps.get(i):i;swaps.set(j,current);values.push(min+chosen);}}else values=Array.from({length:count},()=>min+safeRandomInt(size));
      output.innerHTML='';const label=document.createElement('span');label.className='winner-caption';label.textContent=count===1?'Arvottu numero':'Arvotut numerot';const strong=document.createElement('strong');strong.textContent=values.join(' · ');if(count>1)strong.classList.add('multiple');output.append(label,strong);
    });
  };
  const initQuick = () => {
    $$('[data-quick]').forEach(btn=>btn.addEventListener('click',()=>{const type=btn.dataset.quick;const result=$(`[data-quick-result="${type}"]`);if(!result)return;if(type==='coin')result.textContent=safeRandomInt(2)?'Klaava!':'Kruuna!';if(type==='dice')result.textContent=`Tulos: ${safeRandomInt(6)+1}`;}));
  };
  const initCopy = () => {
    $('[data-action="copy"]')?.addEventListener('click',async e=>{const button=e.currentTarget;let txt='';const groups=$('[data-groups]');if(groups&&groups.querySelector('.group-card'))txt=$$('.group-card',groups).map(g=>`${$('h3',g).textContent}:\n${$$('li',g).map(li=>li.textContent).join('\n')}`).join('\n\n');else txt=resultToCopy();if(!txt||txt==='—')return;const ok=await copyText(txt);button.textContent=ok?'Kopioitu!':'Kopiointi ei onnistunut';window.setTimeout(()=>{button.textContent=groups?'Kopioi ryhmät':'Kopioi tulos';},1700);});
  };
  const tool=document.body.dataset.tool;
  if(tool==='wheel')initWheel();if(tool==='names')initNames();if(tool==='groups')initGroups();if(tool==='numbers')initNumbers();initQuick();initCopy();
})();
