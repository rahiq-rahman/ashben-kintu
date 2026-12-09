/* preview-only stand-in for the real core.js */
(function(){
function h(tag,props,...kids){const el=document.createElement(tag);props=props||{};
 for(const k in props){const v=props[k];if(v==null)continue;
  if(k==="class")el.className=v;else if(k==="style"){for(const s in v)el.style.setProperty(s,v[s]);}
  else if(k==="svg")el.innerHTML=v;else el.setAttribute(k,v);}
 const add=c=>{if(c==null||c===false)return;if(Array.isArray(c))return c.forEach(add);el.append(c.nodeType?c:document.createTextNode(c));};
 kids.forEach(add);return el;}
const D={lang:"en",emblem:"bismillah",people:[{name:"Ayesha",parents:"Mr & Mrs Rahman",rel:"Daughter of {p}"},{name:"Imran",parents:"Mr & Mrs Hossain",rel:"Son of {p}"}],
 wedding:{date:"2027-02-14",time:"19:00",venue:"The Grand Pavilion",address:"Gulshan, Dhaka"},events:[{name:"Mehndi"},{name:"Nikah"}],photos:[{},{}],
 reception:{enabled:true,note:"Walima",date:"2027-02-16",time:"20:00",place:"Radisson Blu, Dhaka",dress:"Emerald & ivory"},closingLine:"With love, the Rahman & Hossain families"};
const IC={h,L:()=>({tapDoors:"Tap the doors to open",together:"Together with their families",invite:"request the honour of your presence at their Nikah",saveDate:"Save the Date",lanternHint:"Tap the lantern",festivities:"Festivities",story:"Our Story",reception:"Walima Reception",dress:"Dress",location:"Location",closing:"We look forward to celebrating with you"}),
 people:d=>d.people,initials:d=>d.people.map(p=>p.name[0]),
 emblem:(d,c)=>h("div",{class:"emblem "+c},h("p",{class:"arabic"},"بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ")),
 type:(el,t,o)=>{setTimeout(()=>el.textContent=t,o.delay);return o.delay+t.length*o.speed;},
 fill:(r,p)=>r.replace("{p}",p),dateParts:()=>({weekday:"Sunday",day:"14",month:"February",year:"2027"}),
 fmtTime:t=>"7:00 PM",fmtDate:()=>"Tuesday, 16 February 2027",
 countdown:()=>h("div",{class:"cd"},["Days","Hours","Mins","Secs"].map((l,i)=>h("div",{class:"cd-cell"},h("b",null,String([67,4,22,9][i])),h("span",null,l)))),
 calendar:()=>null,carousel:(items,o)=>h("div",{class:"c3d "+o.variant},items),
 eventCard:e=>h("div",{class:"event-card"},h("h3",null,e.name)),photo:(p,c)=>h("div",{class:"photo "+c}),
 mapCard:()=>h("div",{class:"map"}),onShow:(el,cb)=>setTimeout(cb,300),onScroll:()=>{},
 fx:{rain(){},burst(){}},
 boot({intro,render}){document.addEventListener("DOMContentLoaded",()=>{const app=document.getElementById("app");render(D,app);
  if(location.hash!=="#nointro"){const i=document.getElementById("intro");i.append(intro(D,()=>{app.removeAttribute("aria-hidden");}));}
  else document.dispatchEvent(new Event("en:open"));});}
};window.IC=IC;})();
