(() => {
  const form=document.querySelector('.basket');
  const {theme,budget,message}=form.elements;
  const list=form.querySelector('.basket-items');
  const total=form.querySelector('output');
  const status=form.querySelector('[role=status]');
  const choices={
    aamu: {
      note:'Huomisaamuksi. Me hoidamme aamiaisen, te saatte etsiä kupit kaikessa rauhassa.',
      items:[['Leipä',4],['Hillo',3],['Kahvi',7],['Omenamehu',4],['Granola',6],['Pähkinät',5],['Kaksi mukia',20]]
    },
    ilta: {
      note:'Ensimmäiseen leffailtaan. Laatikot saavat odottaa huomiseen.',
      items:[['Popcornit',3],['Juomat',5],['Irtokarkit',5],['Nachot',4],['Salsa',3],['Leffavuokra',6],['Torkkupeitto',20]]
    }
  };
  const money=n=>(n/100).toLocaleString('fi-FI',{style:'currency',currency:'EUR'});
  // Preserve price edits when changing the budget or switching baskets.
  const drafts={};
  function show(){
    const choice=choices[theme.value];
    const draft=drafts[theme.value]??={note:choice.note,items:choice.items.map(([label,price])=>({label,price:String(price),include:true}))};
    message.value=draft.note;
    list.replaceChildren();
    for(const item of draft.items.slice(0,[3,6,7][budget.selectedIndex])){
      const row=document.createElement('div'), label=document.createElement('label');
      const check=document.createElement('input'), cost=document.createElement('input');
      row.className='basket-row';
      check.type='checkbox';check.checked=item.include;
      cost.type='number';cost.min='0';cost.max='999.99';cost.step='0.01';cost.required=true;
      cost.inputMode='decimal';cost.value=item.price;cost.disabled=!item.include;
      cost.setAttribute('aria-label',item.label+', hinta euroina');
      check.onchange=()=>{item.include=check.checked;cost.disabled=!item.include;update()};
      cost.oninput=()=>{item.price=cost.value;update()};
      label.append(check,item.label);row.append(label,cost);list.append(row);
    }
    message.oninput=()=>{draft.note=message.value;status.textContent=''};
    update();
  }
  function selected(){
    return [...list.children].filter(row=>row.querySelector('input').checked).map(row=>[
      row.textContent,Math.round(row.querySelector('[type=number]').valueAsNumber*100)
    ]);
  }
  function update(){
    status.textContent='';
    const sum=selected().reduce((n,[,cents])=>n+cents,0);
    const rest=parseInt(budget.value,10)*100-sum;
    total.toggleAttribute('data-over',rest<0);
    total.textContent=form.matches(':invalid')?'Tarkista valittujen tuotteiden hinnat.':
      'Yhteensä '+money(sum)+'. '+(rest<0?'Budjetti ylittyy '+money(-rest)+'.':'Jäljelle jää '+money(rest)+'.');
  }
  theme.onchange=budget.onchange=show;
  form.onsubmit=async event=>{
    event.preventDefault();
    const rows=selected();
    if(!rows.length){status.textContent='Valitse vähintään yksi ostos.';return}
    const paper=document.createElement('canvas');
    paper.width=1680;paper.height=2376;
    const c=paper.getContext('2d');
    c.fillStyle='white';c.fillRect(0,0,1680,2376);
    c.fillStyle='#252942';c.font='bold 80px Georgia, serif';
    c.fillText(theme.selectedOptions[0].textContent,140,225,1400);
    c.font='42px Arial, sans-serif';c.fillText('Ostoslista   /   '+budget.value,140,330);
    rows.forEach(([label,price],j)=>{
      const y=490+j*108;
      c.lineWidth=3;c.strokeRect(140,y-36,40,40);
      c.fillText(label,215,y);c.textAlign='right';c.fillText(money(price),1530,y);c.textAlign='left';
    });
    c.font='bold 44px Arial, sans-serif';c.fillText(total.textContent,140,1350);
    c.fillStyle='#40505c';c.font='34px Arial, sans-serif';
    c.fillText('Lahjaideaamo.fi     /     Leikkaa kortti irti katkoviivaa pitkin.',140,1550);
    c.setLineDash([12,10]);c.strokeRect(215,1650,1250,600);
    c.fillStyle='#e6f1e7';c.fillRect(232,1667,1216,566);
    c.fillStyle='#214d41';c.textAlign='center';c.font='bold 68px Georgia, serif';
    c.fillText('Onnea uuteen kotiin!',840,1815);
    c.font='46px Georgia, serif';
    const lines=[];
    let line='';
    for(const word of message.value.trim().split(/\s+/)){
      if(line && c.measureText(line+' '+word).width>1050){lines.push(line);line=''}
      for(const ch of (line?' ':'')+word){
        if(c.measureText(line+ch).width>1050){lines.push(line);line=''}
        line+=ch;
      }
    }
    lines.push(line);
    lines.forEach((value,i)=>c.fillText(value,840,2004+(i-(lines.length-1)/2)*Math.min(60,300/lines.length)));
    status.textContent='Valmistellaan tulostetta…';
    try{
      const {jpegToPdf,canvasBlob}=await import('../tulostettava-lahjakortti/lahjakortti-export.mjs');
      const jpeg=await canvasBlob(paper,'image/jpeg');
      const bytes=jpegToPdf(new Uint8Array(await jpeg.arrayBuffer()),paper.width,paper.height,true);
      const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
      const link=document.createElement('a');link.download='lahjakori.pdf';link.href=url;
      document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
      status.textContent='Lataus käynnistetty.';
    }catch{status.textContent='Tulosteen luominen ei onnistunut. Kokeile uudelleen.'}
  };
  show();form.hidden=false;
})();
