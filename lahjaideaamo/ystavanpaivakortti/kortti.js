import { jpegToPdf, canvasBlob } from '../tulostettava-lahjakortti/lahjakortti-export.mjs';

const $ = id => document.getElementById(id);
const canvas = document.querySelector('.studio-sheet canvas');
const status = document.querySelector('[role=status]');
const greetings = ['', 'Hyvää ystävänpäivää!', 'Kiitos, että vastaat vielä neljänteenkin ääniviestiin.', 'Välitunnilla nähdään! Kiva, että ollaan kavereita.', 'Valitsisin sinut uudelleen. Myös sohvan paremmalle puolelle.', 'Tulit tänään mieleen. Oispa tässä toinenkin kuppi ja sinä siinä.', 'Kiitos, kun kysyit toisen kerran, mitä minulle oikeasti kuuluu.', 'Kaksi jälkeä lumessa,\nyksi nauru pakkasessa.\nHyvä kulkea yhdessä.'];
// Each illustration has a 600 × 360 coordinate space. Outlines double as colouring sheets.
const heart='M0 64C-7 54-91 4-65-43C-49-70-12-60 0-33C14-61 47-70 65-43C91 4 7 54 0 64Z';
const petal='M0 0C-72 -28 -30 -112 0 -107C34 -106 67 -29 0 0Z';
const leaf='M0 0Q-12 -80 85 -87Q96 -8 0 0Z';
const star='M0 -63Q6 -8 50 0Q6 10 0 63Q-8 9 -50 0Q-6 -9 0 -63Z';
const designs = [
  ['Sydänpostia','#fff2ed','#77213e','#ec5064','#ffa88d'],
  ['Kukkakimppu','#fdf7df','#204934','#f36443','#f1b338'],
  ['Kaksi kuppia','#e3edf8','#25345d','#f5894c','#829cda'],
  ['Tähtitaivas','#262449','#ffedc1','#fea4b6','#f6be57'],
  ['Kirsikat','#f4eafa','#492464','#c83258','#ff8299'],
  ['Ystäväkisut','#ffe8d9','#4f3027','#dc844d','#f4bd63'],
  ['Aurinko','#fff4d1','#71311d','#ff8d48','#ffcb44'],
  ['Sydänilmapallot','#e2f4f1','#174f54','#e0555a','#fbad80'],
  ['Kaksi lintua','#efeefe','#30366b','#717adc','#fb896c'],
  ['Vesillä','#163f45','#fff6db','#ff9269','#97d4c8']
];
function art(c, i, mono) {
  const [,bg,ink,a,b] = mono ? ['', '#fff','#111','#fff','#fff'] : designs[i];
  const white=mono?'#fff':'#fffdf7';
  c.fillStyle=bg; c.fillRect(0,0,600,750);
  c.lineCap=c.lineJoin='round';
  function draw(d,x,y,fill,s=1,angle=0,w=4) {
    c.save(); c.translate(x,y); c.rotate(angle*Math.PI/180); c.scale(s,Math.abs(s));
    const path=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(path)}
    c.strokeStyle=ink;c.lineWidth=w/Math.abs(s);c.stroke(path);c.restore();
  }
  function dot(x,y,r,f){draw('M-'+r+' 0a'+r+' '+r+' 0 1 1 '+(r*2)+' 0a'+r+' '+r+' 0 1 1 -'+(r*2)+' 0',x,y,f,1,0,3)}
  function flower(x,y,s,color) {
    for(let j=0;j<7;j++) draw(petal,x,y,color,s,j*360/7,3);
    dot(x,y,25*s,b);
  }
  function face(x,y) {
    dot(x-17,y,3,ink);dot(x+17,y,3,ink);
    draw('M-8 9 Q0 20 8 9',x,y,null,1,0,3);
  }
  if(i===0){
    draw('M-150 0L0 -110L150 0V152H-150Z',300,163,b);
    draw(heart,300,149,a,1.3,-9);
    draw('M-150 0L0 98L150 0V152H-150Z',300,163,white);
    draw('M-150 76L0 -17L150 76Z',300,239,white);
    draw(heart,300,246,a,.38,0,3);
  } else if(i===1){
    draw('M0 0L-103 -157M0 0L10 -195M0 0L119 -144M-22 8L21 -15',300,324);
    draw(leaf,272,283,b,-.88,-15);draw(leaf,324,290,b,.8,14);
    flower(182,170,.71,a);flower(302,119,.84,white);flower(420,165,.68,a);
    draw('M0 0C-109 -52 -78 48 0 0C99 -51 83 44 0 0L-28 32M0 0L34 30',300,305,white);
  } else if(i===2){
    for(const s of [-1,1]){
      const x=300+96*s;
      draw('M0 0C102 -38 106 64 0 61Z',x+s*56,198,b,s);
      draw('M-79 -50H79Q77 90 0 90Q-77 90 -79 -50Z',x,211,s===1?a:b);
      draw(heart,x,218,white,.43);
      draw('M0 0Q-26 -21 0 -39T0 -75',x,137,null,1,0,4);
    }
    draw(heart,300,92,a,.45,10);
  } else if(i===3){
    draw('M40 -125A132 132 0 1 0 127 48Q40 108 -13 23Q-50 -54 40 -125Z',267,183,b);
    draw(star,380,153,a,1.48,10);draw(star,477,92,white,.5);draw(star,98,224,a,.45);draw(heart,390,279,a,.46,-12);
  } else if(i===4){
    draw('M-82 156Q-6 146 16 0Q74 66 87 154',291,75);
    draw(leaf,308,75,b,1.05,57);draw(leaf,307,76,a,-1,18);
    for(const x of [216,384]){dot(x,243,79,x===216?a:b);face(x,244);draw('M-45 -25Q-38 -45 -19 -48',x,243)}
  } else if(i===5){
    for(const s of [-1,1]){
      const x=300+89*s;
      draw('M-79 22L-76 -82L-24 -44Q0 -50 30 -44L78 -83L80 22C79 109 -79 109 -79 22Z',x,220,s===1?a:white,s,-s*10);
      face(x,238);
      draw('M-42 -6L-96 -18M-46 6L-99 11',x,250,null,-s,0,3);
    }
    draw(heart,300,89,a,.66,9);
  } else if(i===6){
    for(let j=0;j<16;j++)draw('M-11 -105L0 -148L11 -105Z',300,183,a,1,j*22.5,3);
    dot(300,183,92,b);face(300,180);
    draw(heart,103,114,a,.42,-14);draw(heart,494,252,a,.51,12);
  } else if(i===7){
    draw('M-82 -117Q20 -39 0 12L19 49M91 -75Q17 -62 0 12L-18 46',301,288);
    draw(heart,209,127,a,1.34,-15);draw(heart,405,161,b,1.27,19);
    draw('M0 0C-75 -48 -76 28 0 0C63 -43 78 27 0 0',300,298,white);
  } else if(i===8){
    for(const s of [-1,1]){
      const x=300+s*98;
      draw('M-24 61V102M4 62V102M-140 104H133',x,204,null,-s);
      draw('M-149 2Q-72 26 -56 -28C-29 -123 73 -88 74 -14C84 80 -42 147 -149 2Z',x,196,s>0?a:b,-s);
      draw('M-76 6Q-4 -1 -16 29Q-38 62 -76 6Z',x,196,white,-s);
      draw('M71 -35L95 -23L73 -14Z',x,196,b,-s);dot(x-s*38,161,5,ink);
    }
    draw(heart,300,87,a,.53);
  } else {
    dot(405,119,63,a);
    draw('M0 0V-211L-115 -22H0M15 -165L104 -22H15Z',279,265,white);
    draw('M-168 0H168L103 62H-115Z',300,259,a);
    for(let r=0;r<2;r++)draw('M0 0q25 -21 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0',75,318+r*17,null,1,0,4);
  }
  for(const [x,y,s] of [[85,78,.29],[506,296,.31],[501,167,.18],[99,288,.19]])draw(star,x,y,b,s,0,2.4);
  draw(heart,300,695,a,.23,0,2.5);
  draw('M-91 0H-32M32 0H91',300,695,null,1,0,2);
  return ink;
}
function wrap(c,text,max){
  const lines=[];
  for(const line of text.trim().split('\n')){
    let row='';
    for(const word of line.trim().split(/\s+/)){
      if(row && c.measureText(row+' '+word).width>max){ lines.push(row);row=''; }
      if(row)row+=' ';
      for(const ch of word){
        if(c.measureText(row+ch).width>max){lines.push(row);row=''}
        row+=ch;
      }
    }
    lines.push(row);
  }
  return lines;
}
function render(target,i,mono,msg='',name=''){
  const c=target.getContext('2d'), scale=target.width/600;
  c.setTransform(scale,0,0,scale,0,0);
  c.fillStyle=art(c,i,mono);
  c.textAlign='center';c.textBaseline='middle';
  let rows,size;
  for(size=51;size>=19;size--){
    c.font='bold '+size+'px Georgia, serif';
    rows=wrap(c,msg,502);
    if(rows.length*size*1.17<=225)break;
  }
  if(size<19)return false;
  const mid=name?474:506;
  rows.forEach((s,j)=>c.fillText(s,300,mid+(j-(rows.length-1)/2)*size*1.17));
  c.font='italic 29px Georgia, serif';
  c.fillText(name.trim(),300,627,490);
  return true;
}
const select=$('greeting');
const folded=select.hasAttribute('data-fold');
const filename=folded?'onnittelukortti':'ystavanpaivakortti';
let model=0,started=false;
function chooseGreeting(){
  if(!folded){ $('words').value=greetings[select.selectedIndex]; return; }
  const option=select.selectedOptions[0];
  $('words').value=option.dataset.text||'';
  if(option.dataset.model) model=Number(option.dataset.model);
  $('coloring').checked=select.value==='aiti';
}
if(folded){
  const key=new URLSearchParams(location.search).get('viesti');
  select.value=[...select.options].some(o=>o.value===key)?key:'synttarit';
  chooseGreeting();
}
const thumbs=designs.map(([name],i)=>{
  const button=document.createElement('button'), thumb=document.createElement('canvas');
  thumb.width=240;thumb.height=300;
  button.type='button';button.title=name;button.setAttribute('aria-label',name);
  button.append(thumb);document.querySelector('.studio-models').append(button);
  button.onclick=()=>{model=i;update();};
  return button;
});
const track=name=>window.LahjaEvents?.track(name);
function update(initial=false){
  if(initial!==true&&!started){started=true;track('tool_start')}
  thumbs.forEach((button,j)=>{
    button.setAttribute('aria-pressed',String(j===model));
    render(button.firstChild,j,$('coloring').checked,folded?'Onnea!':'Ystävälle');
  });
  const ok=render(canvas,model,$('coloring').checked,$('words').value,$('signed').value);
  canvas.setAttribute('aria-label',designs[model][0]+'. '+$('words').value+' '+$('signed').value);
  status.textContent=ok?'':'Lyhennä viestiä tai poista tyhjiä rivejä, jotta teksti mahtuu kortille.';
  for(const id of ['pdf','png','send'])$(id).disabled=!ok;
}
$('greeting').onchange=()=>{chooseGreeting();update()};
$('words').oninput=()=>{$('greeting').selectedIndex=0;update()};
$('signed').oninput=$('coloring').onchange=()=>update();
update(true);

function sheet(){
  const paper=document.createElement('canvas');
  paper.width=2100; paper.height=2970;
  const ctx=paper.getContext('2d');
  ctx.fillStyle='white';ctx.fillRect(0,0,2100,2970);
  if(folded){
    // Leave the upper half blank for the back of a folded A5 landscape card.
    ctx.drawImage(canvas,510,1552);
    ctx.fillStyle='#999';
    for(const x of [54,2016])ctx.fillRect(x,1484,30,2);
    return paper;
  }
  const piece=document.createElement('canvas');piece.width=912;piece.height=1140;
  for(let j=0;j<4;j++){
    const x=103+(j%2)*982,y=310+Math.floor(j/2)*1250;
    render(piece,(model+($('mixed').checked?j:0))%designs.length,$('coloring').checked,$('words').value,$('signed').value);
    ctx.drawImage(piece,x,y);
    ctx.strokeStyle='#777';ctx.lineWidth=2;
    for(const dx of [0,912])for(const dy of [0,1140]){
      const u=x+dx,v=y+dy;
      ctx.beginPath();ctx.moveTo(u+(dx?30:-30),v);ctx.lineTo(u,v);ctx.lineTo(u,v+(dy?30:-30));ctx.stroke();
    }
  }
  return paper;
}
$('send').hidden=!navigator.share||!navigator.canShare?.({files:[new File([''],'kortti.png',{type:'image/png'})]});
for(const id of ['png','send','pdf']) $(id).onclick=async()=>{
  status.textContent='Valmistellaan korttia…';
  try {
    let blob;
    if(id==='pdf'){
      const paper=sheet();
      const jpg=await canvasBlob(paper,'image/jpeg');
      blob=new Blob([jpegToPdf(new Uint8Array(await jpg.arrayBuffer()),paper.width,paper.height,true)],{type:'application/pdf'});
    } else blob=await canvasBlob(canvas,'image/png');
    if(id==='send'){
      await navigator.share({files:[new File([blob],filename+'.png',{type:'image/png'})]});
    } else {
      const url=URL.createObjectURL(blob), a=document.createElement('a');
      a.href=url;a.download=filename+'.'+id;document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);
    }
    track('card_'+id);
    status.textContent=id==='send'?'Kortti jaettu.':'Lataus käynnistetty.';
  } catch(e) {status.textContent=e.name==='AbortError'?'':'Tallennus ei onnistunut. Kokeile kuvan lataamista uudelleen.';}
};
