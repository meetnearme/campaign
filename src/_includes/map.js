const $=selector=>document.querySelector(selector), $$=selector=>[...document.querySelectorAll(selector)];
const names={'76701':'Waco, TX','12498':'Woodstock, NY','82520':'Lander, WY','07042':'Montclair, NJ','98101':'Seattle, WA','94103':'San Francisco, CA','80202':'Denver, CO','60601':'Chicago, IL','10001':'New York, NY','78701':'Austin, TX','37203':'Nashville, TN','55401':'Minneapolis, MN','30303':'Atlanta, GA','70116':'New Orleans, LA','96815':'Honolulu, HI','99501':'Anchorage, AK','02108':'Boston, MA','28801':'Asheville, NC','15222':'Pittsburgh, PA'};
const money=n=>'$'+n.toLocaleString('en-US');
const locations={};
// Little-endian packing of ZCTA, projected X and projected Y (five bytes).
const coords=atob('{% include "coords.txt" %}');
for(let i=0;i<coords.length;i+=5){
  let n=0;
  for(let j=4;j>=0;j--) n=256*n+coords.charCodeAt(i+j);
  locations[String(Math.floor(n/1048576)).padStart(5,'0')]=[Math.floor(n/1024)%1024,n%1024];
}
const areaName=z=>names[z]?`${names[z]} · ${z}`:`ZIP ${z}`;
const zipError=z=>!/^[0-9]{5}$/.test(z)?'Enter a five-digit US ZIP code.':!locations[z]?'That ZIP isn’t on this Census map. Try a nearby residential ZIP.':'';
function plot(z,points){
  $('.pins').innerHTML=Object.entries(points).filter(([code])=>code!==z&&locations[code]).map(([code,n])=>{
    const [x,y]=locations[code];
    return `<circle class="site" data-point="${code}" cx="${x}" cy="${y}" r="${Math.min(12,4+Math.sqrt(n)*.54)}"><title>${areaName(code)}</title></circle>`;
  }).join('');
  const [x,y]=locations[z];
  $('.marker').setAttribute('transform',`translate(${x} ${y}) scale(${y<70 ? .75 : 1})`);
  $('.map').setAttribute('aria-label','Map of the United States, highlighting '+areaName(z));
  $('.map').setAttribute('role','img');
}
