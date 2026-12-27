// Read-only stock review. Never request affiliate click URLs or follow redirects.
import { writeFileSync, appendFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { setTimeout as pause } from 'node:timers/promises';
const fi = createRequire(import.meta.url)('../idea-affiliate-links.js');
const queue = new Map(), week = Math.floor(Date.now()/604800000);
const merchants = new Set(['coolgift.com','hobbybox.fi','proshop.fi','mulletoi.com','hairlust.se','hairlust.nl',
  'cityquizwalks.se','thermae.nl','ditverzinjeniet.nl','cadeau.nl','scandinavianoutdoor.fi','partyking.fi',
  'nordicnest.fi','kahvikaveri.fi','younameit.fi','coolstuff.fi','elamyslahjat.fi','hersecret.fi','nanso.com',
  'kicks.fi','finlayson.fi','tassboxen.se','spelskapet.se','sodersgourmet.se','unsolved.se','unsolved.nl',
  'liveit.se','999games.nl','coolblue.nl','hema.nl','outsideescape.nl','belevenissen.nl','fotofabriek.nl']);
function add(site,id,raw,priority) {
  if(!raw?.startsWith('https://'))return;
  const url = new URL(raw);
  if(!merchants.has(url.hostname.replace(/^www\./,''))||url.port||url.username||url.password||url.pathname==='/') return;
  const row=queue.get(url.href) || {url:url.href,ids:[],priority:0};
  row.priority=Math.max(priority,row.priority);
  row.ids.push(site+'/'+id);
  queue.set(url.href,row);
}
for (const [id,x] of Object.entries(fi)) {
  if(!x.checked||x.unavailableSince||!x.url)continue;
  const q = new URL(x.url).searchParams;
  add('FI',id,x.sourceUrl||q.get('url')||q.get('u'),x.regularPrice||x.shop==='Hobbybox'?3:1);
}
const options=()=>({redirect:'manual',signal:AbortSignal.timeout(10000),headers:{'user-agent':'GiftCatalogueReview/1.0 (+https://lahjaideaamo.fi/)'}});
for (const [site,src] of [['SE','https://presentklok.se/presenter.json'],['NL','https://cadeauvonk.nl/cadeaus.json']]){
  const res=await fetch(src,options());
  if(!res.ok)throw Error(site+' catalogue '+res.status);
  const items=await res.json();
  if(!items.length)throw Error(site+' catalogue empty');
  for(const x of items){
    if(x.retired||x.linkUnavailable)continue;
    const o=x.shopping||x.offer;
    if(!o?.href)continue;
    const q=new URL(o.href).searchParams;
    let target=q.get('u')||q.get('url')||q.get('ued');
    if(q.get('si')==='11710')target='https://www.thermae.nl/'+q.get('dl');
    if(q.get('si')==='11208')target='https://www.ditverzinjeniet.nl/'+q.get('dl');
    add(site,x.id,target,x.shopCard&&x.sameDay?3:o.shop==='CoolGift'?2:1);
  }
}
function status(code,html){
  if(code>=300&&code<400)return 'redirect';
  if(code<200||code>=400)return 'HTTP '+code;
  const stock=/schema\.org.{1,6}InStock|property="product:availability" content="in stock"/i.test(html);
  const out=/schema\.org.{1,6}(OutOfStock|Discontinued|PreOrder)|property="product:availability" content="out of stock"/i.test(html);
  if(out)return stock?'mixed variants':'check stock';
  if(stock)return 'available signal';
  return /Geen voorraad|Ej i lager|Slut i lager|Uitverkocht|Loppuunmyyty/i.test(html)?'check text':'unknown';
}
const selected=[...queue.values()].filter((x,i)=>x.priority>=2 || i%4===week%4)
  .sort((a,b)=>b.priority-a.priority).slice(0,Number(process.argv[2]||500));
const results=[];
for(const item of selected) {
  let state;
  try{
    const res=await fetch(item.url,options());
    state=status(res.status,await res.text());
  }catch{state='connection error';}
  results.push({...item,state});
  await pause(900);
}
writeFileSync('availability.json',JSON.stringify(results,null,2));
const issues=results.filter(r=>!['available signal','unknown'].includes(r.state));
const message=['## Weekly gift check',selected.length+' of '+queue.size+' distinct eligible links checked. '+issues.length+' flagged for review. Unknown stock is not a pass. No catalogue changes.',
  ...issues.map(x=>'- '+x.state+' · '+x.ids.join(', '))].join('\n');
console.log(message);
if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,message+'\n');
