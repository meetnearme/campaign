const campaign={{ campaign | dump | safe }};
const query=new URLSearchParams(location.search);
let selected=!zipError(query.get('zip')||'') ? query.get('zip') : '76701';
const initialTier=campaign.tiers.find(t=>t.amount===Number(query.get('amount')))?.amount||100;
let pledge=null;
const sampleListings=Object.values(campaign.examples).reduce((a,b)=>a+b,0);
const national=[
  [campaign.goal, 'The first edition', 'Publish a free, searchable guide with at least 2,500 local listings.'],
  [30000, 'Take the guide with you', 'Download your local dates to a phone or desktop calendar.'],
  [35000, 'Family plans', 'Add age ranges and a family filter wherever hosts supply details.'],
  [40000, 'Backers’ choice', 'Vote on the next guide: open mics, outdoor clubs or tabletop games.'],
  [45000, 'Accessibility notes', 'Show step-free entry and seating details when venues confirm them.'],
  [50000, 'The neighborhood noticeboard', 'Give libraries and cafés printable editions with a link to the latest listings.'],
  [55000, 'Geared for beginners', 'Highlight tryouts, introductory classes and meetups that welcome first-timers.'],
  [60000, 'Backers’ choice, round two', 'Vote for a national collection on volunteering, dance or local history.'],
  [65000, 'Host interviews', 'Publish five short profiles of local organizers nominated by backers.']
];
function localLadder(total){
  const steps=[
    [10, 'First pin', 'Your first verified event goes on the map.'],
    [100, 'Local guide', 'Ten listings unlock a shareable page just for your ZIP.'],
    [250, 'Free things to do', 'At 25 listings, we’ll make a collection of free events.'],
    [500, 'Weekend edition', 'At 50 listings, we’ll publish a weekend roundup for your area.'],
    [1000, 'Neighbors’ choice', 'At 100 listings, vote on a local theme for the next collection.'],
    [1500, 'Meet a group', 'At 150 listings, get a guide to recurring clubs that welcome new members.'],
    [2000, 'A day out', 'At 200 listings, get a one-day itinerary built around local events.'],
    [2500, 'Venue directory', 'At 250 listings, get a directory of the places hosting them.']
  ];
  if(total>=2500){
    const next=2500+(Math.floor((total-2500)/1000)+1)*1000;
    if(next>3500) steps.push([next-1000,'Bonus collections',`${(next-3500)/1000} additional backer votes unlocked.`]);
    steps.push([next,'Another local vote','Every 100 additional listings unlocks another themed collection.']);
  }
  return steps;
}
function drawLadder(selector,steps,total){
  let upcoming=steps.find(([n])=>n>total);
  $(selector).innerHTML=steps.map(([n,name,copy])=>{
    const status=n<=total?'done':n===upcoming?.[0]?'up':'';
    const flag=status==='done'?'<span class="stamp">Unlocked</span>':status==='up'?'<em>Next up</em>':'';
    return `<li class="${status}"><span class="amt">${money(n)} ${flag}</span><div><strong>${name}</strong>${copy}</div></li>`;
  }).join('');
  return upcoming;
}
function render(){
  const examples={...campaign.examples};
  if(pledge) examples[pledge.zip]=(examples[pledge.zip]||0)+pledge.amount/10;
  const listings=sampleListings+(pledge?.amount||0)/10;
  const zips=Object.keys(examples).length;
  const count=examples[selected]||0, total=count*10;
  $('#raised').textContent=money(listings*10);
  $('#backers').textContent=(campaign.backers+(pledge?1:0)).toLocaleString('en-US');
  $('#listings').textContent=listings.toLocaleString('en-US');
  $('#socialCount').textContent=zips+' / 75';
  $('#zipCount').textContent=zips;
  $('#area').textContent=$('#goalArea').textContent=areaName(selected);
  $('#localCount').textContent=count?`${money(total)} raised · ${count} event listing${count!==1?'s':''} funded`:'Be the first to put this ZIP on the map.';
  const localSteps=localLadder(total);
  const [target,feature]=drawLadder('#localGoals',localSteps,total);
  const previous=(campaign.examples[selected]||0)*10;
  const unlocked=localSteps.filter(([n])=>n>previous&&n<=total);
  const nationalUnlocks=national.filter(([n])=>n>sampleListings*10&&n<=listings*10);
  $('#unlocked').hidden=!unlocked.length&&!nationalUnlocks.length;
  $('#unlocked').innerHTML=[...unlocked,...nationalUnlocks].map(([,title,description])=>`<div><strong>Unlocked: ${title}</strong>${description}</div>`).join('');
  $('.track i').style.width=(total/target*100)+'%';
  const needed=(target-total)/10;
  $('#next').textContent=`${money(target-total)} to unlock “${feature}” at ${money(target)}. That’s ${needed} more $10 pledge${needed===1?'':'s'}.`;
  $('#backZip').textContent=pledge?.zip===selected?'Edit pledge':`Back ${selected}`;
  const pending=drawLadder('#nationalGoals',national.slice(0,6+nationalUnlocks.length),listings*10);
  $('#nationalNext').textContent=pending?`${money(pending[0]-listings*10)} left to unlock “${pending[1]}” for every ZIP.`:'All announced goals unlocked!';
  $('#nationalGoals').insertAdjacentHTML('beforeend',`<li><span class="amt">???</span><div><strong>${pending?'More to come':'Backers choose what’s next'}</strong>${pending?'We’ll reveal another goal when we reach '+money(pending[0])+'.':'We’ll collect suggestions in the next update.'}</div></li>`);
  $('.mock-status').hidden=!pledge;
  if(pledge) $('.mock-status span').textContent=`Your preview: ${money(pledge.amount)} for ${pledge.zip}.`;
  $$('.fund [data-back],.rail .wide').forEach(b=>b.textContent=pledge?'Edit preview pledge':'Back this project');
  $('.rail .short').textContent=pledge?'Edit':'Pledge';
  plot(selected,examples);
}
function selectZip(z){
  selected=z;
  $('#findZip').value='';
  $('#zipWarning').textContent='';
  render();
}
$('#lookup').onsubmit=e=>{
  e.preventDefault();
  const z=$('#findZip').value.trim(), error=zipError(z);
  if(error){$('#zipWarning').textContent=error;$('#findZip').focus();return}
  selectZip(z);
};
$$('[data-zip]').forEach(b=>b.onclick=()=>{
  selectZip(b.dataset.zip);
  if(b.closest('#updates'))location.hash='coverage';
});
$('.pins').addEventListener('click',e=>{
  if(e.target.dataset.point)selectZip(e.target.dataset.point);
});
render();

// A single hypothetical pledge per page. No sign-up, tracking or payment requests.
const dialog=$('#pledge'), form=$('#pledgeForm'), zipInput=$('#pledgeZip'), amountInput=$('#pledgeMoney');
$$('dialog:not(#film)').forEach(d=>{
  d.querySelector('.close').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) d.close();
  });
});
function preview(){
  const zip=zipInput.value.trim(), amount=Number(amountInput.value), tier=Number(form.elements.reward.value);
  const error=zipError(zip)||(!Number.isSafeInteger(amount)||amount<tier||amount%10||amount>10000?'Enter a multiple of $10 from '+money(tier)+' to $10,000.':'');
  const n=amount/10, local=(campaign.examples[zip]||0)+n;
  $('#preview').classList.toggle('error',Boolean(error));
  $('#preview').textContent=error||`+${n} listing${n===1?'':'s'} for ${areaName(zip)} → ${local} total.`;
  if(error)return null;
  return {zip,amount,tier};
}
$$('[data-back],[data-tier]').forEach(b=>b.onclick=()=>{
  const tier=Number(b.dataset.tier)||pledge?.tier||initialTier;
  form.elements.reward.value=String(tier);
  amountInput.min=String(tier);
  amountInput.value=b.dataset.tier?tier:(pledge?.amount||tier);
  zipInput.value=pledge&&b.id!=='backZip'&&!b.dataset.tier?pledge.zip:selected;
  $('#pledgeTitle').textContent=pledge?'Edit preview pledge':'Back this project';
  preview();
  dialog.showModal();
  dialog.scrollTop=0;
});
form.oninput=e=>{
  if(e.target.name==='reward') amountInput.min=amountInput.value=e.target.value;
  preview();
};
form.onsubmit=e=>{
  e.preventDefault();
  const result=preview();
  if(!result){(zipError(zipInput.value.trim())?zipInput:amountInput).focus();return}
  pledge=result;
  selectZip(pledge.zip);
  dialog.close();
  history.replaceState(null,'','#coverage');
  $('.result').scrollIntoView({block:'center'});
  $('#backZip').focus({preventScroll:true});
};
$('#reset').onclick=()=>{
  pledge=null;
  render();
  $('#backZip').focus({preventScroll:true});
};
const saved=$('#save');
function showSaved(value){
  saved.setAttribute('aria-pressed',String(value));
  saved.setAttribute('aria-label',value?'Unsave this project':'Save this project');
  saved.querySelector('span').textContent=value?'Saved':'Save';
}
try{showSaved(localStorage.getItem('mnm-saved')==='1')}catch{}
saved.onclick=()=>{
  const value=saved.getAttribute('aria-pressed')!=='true';
  showSaved(value);
  try{localStorage.setItem('mnm-saved',value?'1':'0')}catch{}
};
$$('[data-share]').forEach(b=>b.onclick=()=>{
  const hosted=/^https?:$/.test(location.protocol);
  const url=new URL(location.href);
  url.search='?zip='+selected;
  url.hash='coverage';
  const regional=!!b.closest('.result');
  const milestone=regional?' In the preview, '+$('#next').textContent.replace(' to unlock',' more will unlock'):'';
  $('#invite').value=`${campaign.title}\n\nI’d love to spend more time with neighbors and keep more money in town. Meet Near Me is building a free events guide with local publishers. Every $10 from ${regional?'ZIP '+selected:'your ZIP'} funds another verified listing.${milestone} Want to put our neighborhood on the map?`+(hosted?'\n\nCampaign preview: '+(regional?url.href:new URL('index.html',url).href):'');
  $('#copyStatus').textContent='';
  $('#shareDialog').showModal();
});
$('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('#invite').value);
    $('#copyStatus').textContent='Invitation copied.';
  }catch{
    $('#invite').select();
    $('#copyStatus').textContent='Invitation selected. Use your device’s Copy command.';
  }
};
const links=$$('.rail nav a');
function activate(){
  const offsets=links.map(a=>[a,$(a.hash).getBoundingClientRect().top]);
  const requested=offsets.find(([a,y])=>a.hash===location.hash&&y>=45&&y<=100);
  const closest=offsets.filter(([a,y])=>y<=110&&(a.hash!=='#rewards'||innerWidth<=760)).sort((a,b)=>b[1]-a[1])[0];
  const current=window.scrollY+innerHeight>=document.documentElement.scrollHeight-2?links.at(-1):requested?.[0]||closest?.[0]||links[0];
  if(current.classList.contains('active'))return;
  links.forEach(a=>{
    a.classList.toggle('active',a===current);
    if(a===current)a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  const container=current.parentElement;
  container.scrollLeft=current.offsetLeft-container.offsetLeft-(container.clientWidth-current.offsetWidth)/2;
}
addEventListener('scroll',activate,{passive:true});
addEventListener('hashchange',activate);
activate();
