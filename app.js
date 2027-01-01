// HomeBase phone prototype by Marcin Pociask. Screens are SVG exports of the Figma frames; this file adds links and state.
// makeProto(root, role) runs one phone inside root, so a page can hold several.
window.makeProto=(root,role,main)=>{
const NS='http://www.w3.org/2000/svg',$=s=>root.querySelector(s),api={};
const fresh=role=>({role,screen:'home',hist:[],kitchen:20,night:false,snack:null,tries:0,scroll:0,added:false,ceil:40,hue:true,plug:role==='marek'?'none':'on',prev:null,room:'Living room',scenes:['Evening'],data:'normal',pills:0,extra:{},light:{},msg:null,before:null,read:false});const S=fresh(role);
const lit=()=>(S.ceil>0)+S.hue+(S.plug==='on'),off=()=>!lit(),extras=()=>Object.values(S.extra).filter(v=>v==='on').length,allOut=()=>{S.prev=[S.ceil,S.hue,S.plug,{...S.extra},{...S.light}];S.ceil=0;S.hue=false;if(S.plug==='on')S.plug='off'},undo=()=>{[S.ceil,S.hue,S.plug,S.extra,S.light]=S.prev||[40,true,S.plug==='none'?'none':'on',S.extra,S.light];S.night=false;S.snack=null},evening=()=>{S.prev=null;undo()};
// The power button on a room card switches lights and plugs. Heating and blinds stay as they are.
const KEEP=['ceil','hue','plug','extra','light','night','prev'],copy=()=>JSON.parse(JSON.stringify(Object.fromEntries(KEEP.map(k=>[k,S[k]])))),isOn=r=>r==='Living room'?!off():S.light[r]==='on'||S.extra[r]==='on';
function power(r){const b=copy(),on=isOn(r);let detail='';
 if(r==='Living room'){if(on){allOut();detail=S.night?'':'Heating stays on'}else{const p=S.prev;[S.ceil,S.hue,S.plug]=p&&(p[0]||p[1]||p[2]==='on')?p:[40,true,S.plug==='none'?'none':'on'];S.night=false}}
 else if(on){delete S.light[r];if(S.extra[r])S.extra[r]='off';if(r==='Kitchen')detail='Heating stays on'}else S.light[r]='on';
 S.before=b;S.msg=[r==='Living room'||on?`${r} is ${on?'off':'on'}`:`${r} light is on`,detail];S.snack='power';draw()}
const unpower=()=>{Object.assign(S,S.before||{});S.before=null;S.snack=null;draw()};
const files={home:()=>S.data==='offline'?'offline':S.role==='marek'?'adv':S.night?'home-night':off()?'home-off':'home',rooms:()=>S.data==='empty'?'rooms-empty':S.data==='many'?'rooms-many':off()?S.night?'rooms-night':'rooms-off':S.snack==='power'&&Object.keys(S.light).length?'rooms-on':S.snack==='added'?'rooms-added':'rooms',living:()=>off()?'room-off':S.plug==='off'?'room-added':'room',kitchen:()=>'kitchen',scenes:()=>S.data==='empty'?'scenes-empty':S.night?'scenes-night':'scenes',energy:()=>'energy',activity:()=>'activity',scan:()=>'add-scan',connect:()=>'add-connect',error:()=>'add-error',setup:()=>'add-setup',device:()=>'device',door:()=>'door',notifications:()=>'notifications'};
const names={home:'Home',rooms:'Rooms',living:'Living room',kitchen:'Kitchen',scenes:'Scenes',energy:'Energy',activity:'Activity',scan:'Add device, scan',connect:'Add device, connect',error:'Add device, connection error',setup:'Add device, set up',device:'Hallway motion sensor',door:'Front door',notifications:'Notifications'};
const maxScroll={home:()=>S.role==='marek'&&S.data!=='offline'?949:0,scenes:()=>S.data==='empty'?0:96,activity:()=>144,kitchen:()=>S.extra.Kitchen?60:0};
const cache={};const get=f=>cache[f]??=fetch('screens/'+f+'.svg').then(r=>r.text());
const log=[];const emit=(type,d={})=>{log.push({t:Date.now(),type,screen:S.screen,...d});if(main)window.dispatchEvent(new CustomEvent('proto',{detail:log.at(-1)}))};
Object.assign(api,{log,S,names,screen:()=>S.screen,label:()=>names[S.screen],file:()=>files[S.screen]()});
let svg;const norm=s=>{try{return decodeURIComponent(escape(s))}catch{return s}};
const all=(id,w)=>[...(w||svg).querySelectorAll('[id]')].filter(e=>norm(e.id).replace(/_\d+$/,'')===id);
const el=(id,n=0,w)=>all(id,w)[n];
const mk=(t,a,txt)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e};
const text=(e,s,a)=>{if(!e)return console.error('missing text',s);const b=e.getBBox(),m=/^M[\d.]+ ([\d.]+)V/.exec(e.getAttribute('d')||'');e.replaceWith(mk('text',{x:b.x,y:m&&+m[1]>b.y+b.height/2?+m[1]:b.y+b.height,'font-family':'Manrope','font-weight':600,...a},s))};
const amber='#f2a93b',green='#5af691',light='#eff5f1',grey='#919e96';
const pol=(a,r=111)=>[201+r*Math.cos(a*Math.PI/180),250+r*Math.sin(a*Math.PI/180)],ang=t=>143.25+12.675*(t-10);
function dial(cur,tgt){const arc=(id,a,z)=>{const o=el(id),s=pol(a),f=pol(z),q=mk('path',{d:`M${s}A111 111 0 ${Math.abs(z-a)>180?1:0} ${z>=a?1:0} ${f}`,stroke:o.dataset.c||o.getAttribute('fill'),'stroke-width':26,id});q.dataset.c=q.getAttribute('stroke');o.replaceWith(q);return q};
 const c=arc('current',150,ang(Math.min(cur,tgt)));tgt>cur?arc('to-target',ang(cur)-.5,ang(tgt)):el('to-target').remove();const s=pol(150);c.before(mk('circle',{cx:s[0],cy:s[1],r:13,fill:'#269657'}));
 const k=el('target-knob');k.removeAttribute('filter');const [x,y]=pol(ang(tgt)),q=k.querySelector('circle');q.setAttribute('cx',x);q.setAttribute('cy',y)}
function slider(row,v,labelText){const f=el('fill',0,row).querySelector('rect')||el('fill',0,row),k=el('knob',0,row);const w=Math.max(0,v/100*100);f.setAttribute('width',w);k.setAttribute('cx',259+v);k.setAttribute('fill',v?green:grey);labelText&&text(labelText,v?v+'%':'Off',{'font-size':13,fill:v?light:grey,x:219})}
const patch={
 kitchen(){if(S.extra.Kitchen)kitchenPlug();if(S.light.Kitchen)toggleOn(el('device/Light'),'icon/bulb');const k=S.kitchen;if(k===20)return;dial(17,k);text(el('Target 24°'),`Target ${k}°`,{'font-size':13,fill:amber,x:175});text(el('21°'),k+'°',{'font-size':15,fill:green,x:318});
  if(k<=17)text(el('Heating active'),'Heating idle',{'font-size':12,fill:grey});
  text(el('Detail'),k<=17?'Already at or above the target':`About ${Math.round((k-17)*40/3/5)*5} min to ${k}°`,{'font-size':12,'font-weight':500,fill:grey})},
 living(){if(off()){if(S.night){dial(21,18);text(el('Target 24°'),'Target 18°',{'font-size':13,fill:amber,x:175});text(el('24°'),'18°',{'font-size':15,fill:green,x:318});text(el('Heating active'),'Heating idle',{'font-size':12,fill:grey});text(el('All off · Heating stays on'),'Scene: Night',{'font-size':12,'font-weight':500,fill:grey})}}
  else{if(S.ceil!==40)slider(el('device/Ceiling light'),S.ceil,el('50%'));if(!S.hue){const r=el('device/Hue accent');r.append(mk('rect',{x:308,y:483,width:58,height:34,fill:'#1a1c1b'}),mk('rect',{x:312,y:485,width:52,height:30,rx:15,fill:'#2b2e2c'}),mk('circle',{cx:327,cy:500,r:10,fill:grey}))}}
  if(S.plug==='none'){el('device/Floor lamp plug').remove();el('device/Radiator valve').setAttribute('transform','translate(0 -53)');const l=el('device-list').querySelector('rect');l.setAttribute('height',+l.getAttribute('height')-53);el('room-scenes').setAttribute('transform','translate(0 -53)')}},
 rooms(){if(S.data!=='empty')extraChips();if(S.data!=='many')lightChips();if(S.data!=='normal')return;const t=(e,v,a)=>text(e,v,{'font-size':12,'font-weight':500,...a});if(S.kitchen!==20)t(el('chip 2',0,el('room/Kitchen')).querySelector('[id^="Label"]'),`to ${S.kitchen}°`,{fill:amber,x:133});
  if(off()){if(S.plug==='none')el('chip 4',0,el('room/Living room'))?.remove();return}const c=[...el('room/Living room').querySelectorAll('[id^="chip "]')],set=(g,v)=>{const o=v!=='Off';t(g.querySelector('[id^="Label"]'),v,{fill:o?green:grey});if(!o){const b=g.querySelector('rect');b.setAttribute('fill','white');b.setAttribute('fill-opacity',.06);tint(g.querySelector('[id^="icon"]'),grey);}};
  if(S.ceil!==40)set(c[0],S.ceil?S.ceil+'%':'Off');if(!S.hue)set(c[1],'Off');if(S.plug==='off')set(c[3],'Off');if(S.plug==='none'){c[3].remove()}},
 home(){if(S.data==='offline')return;if(S.read)el('dot',0,el('icon-button/bell'))?.remove();const n=lit()+extras()+Object.keys(S.light).length;if(n!==(/^(home|adv)$/.test(files.home())?3:0))text([...el('status/Lights').querySelectorAll('path')].at(-1),n?n+' on':'All off',{'font-size':13,fill:'#0F1712'});for(const r in S.light)lightIcon(el('room/'+r));for(const r in S.extra)if(S.extra[r]==='on')tint(all('power/off',el('room/'+r))[0],green);if(S.kitchen!==20){const f=(re,s,x)=>{const e=[...svg.querySelectorAll('[id]')].filter(e=>re.test(e.id)&&e.getBBox().width<70).at(-1);text(e,s,{'font-size':12,fill:amber,x})};f(/^17.+20/,`17° → ${S.kitchen}°`,276);f(/^to 20/,`to ${S.kitchen}°`,306)}},
 notifications(){const k=S.kitchen,n=el('notification');if(k!==20){text(el('Title',0,n),k>17?`Kitchen is warming up to ${k}°`:'Kitchen heating is idle',{'font-size':14,fill:light});text(el('Detail',0,n),k>17?`The window was open, about ${Math.round((k-17)*40/3/5)*5} min left`:`It is 17°, the target is ${k}°`,{'font-size':12,'font-weight':500,fill:grey})}
  if(S.read){all('unread dot').forEach(e=>e.remove());el('button/Mark all as read').remove();text(el('2 new'),'All read',{'font-size':12,'font-weight':500,fill:grey})}},
 setup(){const paint=(list,on)=>{const g=svg.querySelector('#chip rect').getAttribute('fill');list.forEach(([n,id])=>{const c=svg.querySelector('#'+id);if(!c)return;const o=on(n),r=c.querySelector('rect');r.setAttribute('fill',o?'#4be36f':'white');r.setAttribute('fill-opacity',o?1:.06);c.querySelectorAll('path').forEach(p=>{for(const k of['stroke','fill'])if(p.hasAttribute(k)&&p.getAttribute(k)!=='none')p.setAttribute(k,o?'#0F1712':grey)})})};
  if(S.room!=='Living room')paint(ROOMS,n=>n===S.room);if(S.scenes.join()!=='Evening')paint(SC,n=>S.scenes.includes(n))}
};
// The Figma export cuts the scene row at the edge of the phone, so the last pill is drawn here and the row can be dragged.
const MOON='M19.75 12.33C18.55 12.97 17.18 13.33 15.73 13.33C11 13.33 7.17 9.50003 7.17 4.77003C7.17 3.32003 7.53 1.95003 8.17 0.750031C3.92 1.75003 0.75 5.57003 0.75 10.12C0.75 15.44 5.06 19.75 10.38 19.75C14.93 19.75 18.75 16.58 19.75 12.33Z',SUN='M10.25 7.25V0.75M13.25 4.5L10.25 7.25L7.25 4.5M3.25 8.75L4.55 10.05M17.25 8.75L15.95 10.05M0.75 15.25H2.75M17.75 15.25H19.75M0.75 18.75H19.75M6.25 15.25C6.25 13.04 8.04 11.25 10.25 11.25C12.46 11.25 14.25 13.04 14.25 15.25';
const hasPills=()=>S.screen==='home'&&S.role!=='marek'&&S.data!=='offline';
function pillRow(){if(!hasPills())return;const row=el('quick-scenes');if(!row)return console.error('missing quick-scenes');const g=mk('g',{id:'px-pills'});g.append(...row.childNodes);
 const [n,x,w,d]=S.night?['Evening',409,129,SUN]:['Night',425,113,MOON],p=mk('g',{id:'scene/'+n}),k=el('scene/Focus',0,g).querySelectorAll('rect')[1].cloneNode();
 k.setAttribute('transform',`translate(${x+4-k.getAttribute('x')} 0)`);const s=mk('g',{transform:`translate(${x+26-8.54} ${318-8.54}) scale(.833)`});s.append(mk('path',{d,stroke:'#0F1712','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round'}));
 p.append(mk('rect',{x,y:292,width:w,height:52,rx:26,fill:'#1A1C1B'}),k,s,mk('text',{x:x+58,y:323,'font-family':'Manrope','font-weight':500,'font-size':14,fill:light},n));g.append(p);row.append(g);slide()}
const slide=()=>{S.pills=Math.max(0,Math.min(160,S.pills));el('px-pills')?.setAttribute('transform',`translate(${-S.pills} 0)`)};
const ROOMS=[['Living room','chip'],['Kitchen','chip_2'],['Bedroom','chip_3'],['Bathroom','chip_4']],SC=[['Evening','chip_6'],['Night','chip_7'],['Focus','chip_8'],['Morning','chip_9']];
// A device added to another room than the living room: a plug chip on the room card, a row on the Kitchen screen, and the message on Rooms.
const tint=(g,c)=>g.querySelectorAll('path').forEach(p=>p.hasAttribute('stroke')?p.setAttribute('stroke',c):p.setAttribute('fill',c));
function extraChips(){for(const r in S.extra){const card=el('room/'+r),src=el('icon/plug',0,el('room/Bathroom'))?.parentNode;if(!card||!src)continue;const on=S.extra[r]==='on',chips=[...card.querySelectorAll('[id^="chip "]')],q=chips.at(-1).querySelector('rect'),o=src.querySelector('rect'),g=src.cloneNode(true);
  g.id='chip-added';g.setAttribute('transform',`translate(${+q.getAttribute('x')+ +q.getAttribute('width')+6-o.getAttribute('x')} ${q.getAttribute('y')-o.getAttribute('y')})`);chips.at(-1).after(g);
  if(on){const b=g.querySelector('rect');b.setAttribute('fill',green);b.setAttribute('fill-opacity',.16);tint(g,green);text(g.querySelector('[id^="Label"]'),'On',{'font-size':12,'font-weight':500,fill:green});tint(el('power',0,card),green)}}
 const c=[...svg.querySelectorAll('[id]')].find(e=>/^\d+ rooms . \d+ devices$/.test(norm(e.id))),k=Object.keys(S.extra).length-(S.data!=='many'&&S.plug==='none');if(c&&k)text(c,norm(c.id).replace(/\d+(?= devices)/,n=>+n+k),{'font-size':13,fill:grey})}
const soft=b=>{b.setAttribute('fill',green);b.setAttribute('fill-opacity',.16)};
function lightChips(){for(const r in S.light){const card=el('room/'+r),g=el('chip 1',0,card);soft(g.querySelector('rect'));tint(g,green);text(g.querySelector('[id^="Label"]'),'On',{'font-size':12,'font-weight':500,fill:green});tint(el('power',0,card),green)}}
function lightIcon(card){const g=el('status/bulb/off',0,card),b=g.getBBox(),q=mk('rect',{x:b.x+b.width/2-12,y:b.y+b.height/2-12,width:24,height:24,rx:12});soft(q);g.firstElementChild.removeAttribute('opacity');tint(g,green);g.prepend(q);tint(el('power/off',0,card),green)}
function toggleOn(g,icon){const t=el('toggle',0,g),k=t.querySelector('circle');t.querySelector('rect').setAttribute('fill',green);k.setAttribute('cx',347);k.setAttribute('fill','#0F1712');tint(el(icon,0,g),green)}
const part=async(file,id)=>{const d=new DOMParser().parseFromString((await get(file)).replace(/(\w+?)_61358_19338/g,'$1_'+file),'image/svg+xml');return[document.importNode(d.querySelector('defs'),true),document.importNode(d.querySelector(`[id="${id}"]`),true)]};
// Marek's Home has no drawn version with the living room off, so the card comes from Anna's.
async function advCard(my){const[d,c]=await part('home-off','room/Living room');if(my!==seq)return;const o=el('room/Living room'),y=e=>+e.querySelector('rect').getAttribute('y');c.setAttribute('transform',`translate(0 ${y(o)-y(c)})`);o.replaceWith(c);svg.append(d)}
async function powerMessage(my){const[m,detail]=S.msg||['Living room is off','Heating stays on'],[d,g]=await part(detail?'rooms-off':'rooms-on','Snackbar');if(my!==seq)return;el('Snackbar')?.remove();svg.append(d,g);if(m!==(detail?'Living room is off':'Bedroom light is on'))text(el('Message'),m,{'font-size':14,fill:light})}
function kitchenPlug(){const on=S.extra.Kitchen==='on',row=el('device/Extractor fan'),g=row.cloneNode(true),l=el('device-list').querySelector('rect');g.id='device/Floor lamp plug';g.setAttribute('transform','translate(0 53)');row.after(g);text(el('Floor lamp (Matter)',0,g),'Floor lamp plug',{'font-size':15,'font-weight':500,fill:light});
 if(on)toggleOn(g,'icon/plug');
 l.setAttribute('height',+l.getAttribute('height')+53);el('room-scenes').setAttribute('transform','translate(0 53)')}
async function addedMessage(my){const[d,g]=await part('rooms-added','Snackbar');if(my!==seq)return;el('Snackbar')?.remove();svg.append(d,g);
 if(S.room!=='Kitchen')text(el('Detail'),`In ${S.room}, off for now`,{'font-size':12,'font-weight':500,fill:grey})}
let timer,seq=0;
async function draw(){const my=++seq,f=files[S.screen](),msg=S.screen==='rooms'&&S.snack==='added',src=await get(/^rooms-(added|on)$/.test(f)?'rooms':f);await Promise.all([msg&&get('rooms-added'),S.snack==='power'&&get('rooms-off'),S.snack==='power'&&get('rooms-on'),f==='adv'&&off()&&get('home-off')]);if(my!==seq)return;const host=$('#px-phone');host.innerHTML=src;svg=host.querySelector('svg');
 if(f==='adv'&&off())await advCard(my);if(my!==seq)return;patch[S.screen]?.();pillRow();if(msg)await addedMessage(my);else if(S.snack==='power')await powerMessage(my);if(my!==seq)return;const snack=el('Snackbar');if(snack&&!S.snack)snack.remove();
 const full=+svg.getAttribute('height');if(full>874){svg.querySelectorAll('clipPath rect[height="874"]').forEach(r=>r.setAttribute('height',full));svg.setAttribute('viewBox','0 0 402 874');svg.setAttribute('height',874);for(const n of['fade','tab-bar','Home Indicator'])el(n).setAttribute('transform',`translate(0 ${874-full})`)}
 if(maxScroll[S.screen]?.()){const st=svg.querySelector('[id^="Status bar"]');const g=mk('g',{id:'px-scrim',opacity:0});g.innerHTML='<rect width="402" height="60" fill="#0d1a13"/>';st.parentNode.append(g,st);if(el('tab-bar')){const b=el('tab-bar');b.parentNode.append(...[el('fade'),b,el('Home Indicator')].filter(Boolean));const sn=el('Snackbar');sn&&sn.parentNode.append(sn)}}
 applyScroll();svg.setAttribute('role','img');svg.setAttribute('aria-label',names[S.screen]);const w=$('#px-where');if(w)w.textContent=names[S.screen];host.dataset.ready=S.screen;emit('screen',{state:snap()})}
const snap=()=>JSON.parse(JSON.stringify({kitchen:S.kitchen,night:S.night,snack:S.snack,scroll:S.scroll,added:S.added,ceil:S.ceil,hue:S.hue,plug:S.plug,room:S.room,scenes:S.scenes,data:S.data,pills:S.pills,extra:S.extra,light:S.light,msg:S.msg}));
function applyScroll(){const m=maxScroll[S.screen]?.()||0;S.scroll=Math.max(0,Math.min(m,S.scroll));if(!m)return;el('content-area').setAttribute('transform',`translate(0 ${-S.scroll})`);svg.querySelector('#px-scrim').setAttribute('opacity',S.scroll>4?1:0)}
function note(s){const n=$('#px-note');n.textContent=s;n.classList.add('on');clearTimeout(note.t);note.t=setTimeout(()=>n.classList.remove('on'),4000)}
function go(s,o={}){clearTimeout(timer);if(s!==S.screen&&!o.keep)S.snack=null;if(!o.back&&!o.tab&&s!==S.screen)S.hist.push([S.screen,S.scroll]);if(o.tab)S.hist=[];S.screen=s;S.scroll=o.scroll||0;draw();if(s==='connect'){const next=()=>{if(api.hold){timer=setTimeout(next,300);return}S.tries++;go(S.tries===1?'error':'setup',{back:1})};timer=setTimeout(next,4000)}}
const back=()=>{const [s,y]=S.hist.pop()||['home',0];go(s,{back:1,scroll:y})};
const exitAdd=()=>{S.hist=[];S.tries=0;go('rooms',{tab:1})};
const NB='not_built',R=(id,f,n=0)=>({id,f,n}),X=(x,y,w,h,f,id)=>({box:[x,y,w,h],f,id}),nav=s=>()=>go(s);
const tabs=['Home','Rooms','Scenes','Energy','Activity'];
const roomCards=[R('Kitchen power',NB)];
const cards=()=>[...['Living room','Kitchen','Bedroom','Bathroom'].map(r=>({id:'room/'+r,power:1,f:r==='Kitchen'?nav('kitchen'):r==='Living room'?nav('living'):NB}))];
const adds=nav('scan');
const map={
 home:()=>S.data==='offline'?[R('btn/bell',nav('notifications')),R('button/Try again',()=>{S.data='normal';draw()})]:[R('icon-button/bell',nav('notifications')),R('icon-button/user',()=>{S.role=S.role==='marek'?'anna':'marek';S.pills=0;S.scroll=0;S.snack=null;draw()}),R('home-chip',null),R('status/Kitchen',nav('kitchen')),R('status/Lights',null),R('status/Blinds',null),
  ...(S.role==='marek'?[R('health/Devices',NB),R('health/Automations',NB),R('health/Geofencing',NB),R('health/Firmware',NB),X(24,688,354,62,nav('energy'),'Alert: Heating used 30% more'),X(24,498,354,190,NB,'Needs attention alert'),X(330,765,60,32,NB,'Edit scenes'),X(320,1270,60,34,()=>go('activity',{tab:1}),'See all activity'),X(24,1510,354,66,nav('device'),'Hallway light on, 30%'),X(24,1313,354,195,NB,'Activity row'),X(320,945,60,32,()=>go('rooms',{tab:1}),'See all rooms')]:[X(318,358,64,30,()=>go('rooms',{tab:1}),'See all rooms')]),
  R('scene/Evening',()=>{if(!S.night)return null;evening();S.pills=0;draw()}),R('scene/Night',S.role==='marek'?NB:()=>{if(S.night)return null;allOut();for(const r in S.extra)S.extra[r]='off';S.light={};S.night=true;S.snack='night';S.pills=0;draw()}),R('scene/Morning',NB),R('scene/Focus',NB),...cards(),R('energy/Today',()=>go('energy',{tab:1})),R('energy/Month',()=>go('energy',{tab:1})),R('energy/Top use',()=>go('energy',{tab:1}))],
 rooms:()=>S.data==='empty'?[R('btn/bell',nav('notifications')),R('btn/plus',adds),R('button/Add device',adds)]:[R('btn/bell',nav('notifications')),R('btn/plus',adds),X(24,126,34,36,null,'Filter All'),X(62,126,240,36,NB,'Room filter'),...cards(),R('room/Master bedroom with ',NB),R('room/Home office',NB),R('button/Add device',adds)],
 living:()=>[R('icon-button/back',back),R('icon-button/dotsv',NB),R('device/Ceiling light',p=>{if(p.x<215&&p.x>70)return NB;S.ceil=p.x<=70?(S.ceil?0:40):Math.max(0,Math.min(100,Math.round((p.x-259)/10)*10));S.snack=null;draw()}),R('device/Hue accent',()=>{S.hue=!S.hue;S.snack=null;draw()}),R('device/Blinds',NB),R('device/Floor lamp plug',()=>{S.plug=S.plug==='on'?'off':'on';S.snack=null;draw()}),R('device/Radiator valve',NB),R('scene/Evening',()=>{if(!off())return null;evening();draw()}),R('scene/Movie night',NB),R('scene/All off',()=>{allOut();S.snack='off';draw()}),R('dial',NB)],
 kitchen:()=>[R('icon-button/back',back),R('icon-button/dotsv',NB),R('device/Light',()=>{if(S.light.Kitchen)delete S.light.Kitchen;else S.light.Kitchen='on';draw()}),R('device/Heating',NB),R('device/Extractor fan',NB),R('device/Floor lamp plug',()=>{S.extra.Kitchen=S.extra.Kitchen==='on'?'off':'on';draw()}),R('warning-reason',null),R('scene/Evening',null),R('scene/All off',NB),R('status-chip',null),R('readout',null)],
 scenes:()=>S.data==='empty'?[R('btn/bell',nav('notifications')),R('btn/plus',NB),R('button/Create scene',NB)]:[R('btn/plus',NB),R('scene/Night',()=>{if(S.night)return null;allOut();for(const r in S.extra)S.extra[r]='off';S.light={};S.night=true;S.snack='night';draw()}),R('scene/Evening',()=>{if(!S.night)return null;evening();draw()}),R('scene/Morning',NB),R('scene/Focus',NB),X(320,405,64,34,NB,'See all automations'),X(24,452,354,210,NB,'Automation row'),X(24,718,354,129,NB,'Activity row')],
 energy:()=>[R('btn/more',NB),X(24,130,116,48,NB,'Day'),X(262,130,116,48,NB,'Month'),R('chart',null),R('breakdown',null),R('anomaly',NB)],
 activity:()=>[R('btn/bell',nav('notifications')),X(62,126,240,36,NB,'Filter'),X(24,528,354,58,nav('device'),'Motion hallway rule paused'),X(24,588,354,58,nav('device'),'Hallway light on, 30%'),X(24,214,354,60,nav('door'),'Visitor at the front door'),X(24,276,354,250,NB,'Event row'),X(24,704,354,190,NB,'Event row')],
 notifications:()=>[R('icon-button/back',back),R('button/Mark all as read',()=>{S.read=true;draw()}),X(24,166,354,62,nav('kitchen'),'Kitchen is warming up'),X(24,228,354,60,nav('device'),'Hallway light rule is paused'),X(24,288,354,62,()=>go('energy',{tab:1}),'Heating used 30% more'),X(290,360,90,36,()=>go('activity',{tab:1}),'See activity'),X(24,406,354,62,nav('door'),'Visitor at the front door'),X(24,468,354,62,NB,'Away mode was turned on')],
 door:()=>[R('icon-button/x',back),R('icon-button/dotsv',NB),R('icon-button/camera',NB),R('icon-button/expand',NB),R('door-status',null),R('action/Mute',NB),R('action/Talk',NB),R('action/Open',NB)],
 device:()=>[R('btn/back',back),R('btn/more',NB),R('automation',NB)],
 scan:()=>[R('btn/back',back),R('viewfinder',nav('connect')),R('Text field',()=>'The code from the box is already filled in.'),R('button/Continue',nav('connect'))],
 connect:()=>[R('btn/back',back),R('button/Cancel',exitAdd)],
 error:()=>[R('btn/back',back),R('button/Try again',()=>go('connect',{back:1})),X(130,795,142,45,exitAdd,'Cancel setup')],
 setup:()=>[R('btn/back',back),...ROOMS.map(([n,id])=>({raw:id,id:'Room '+n,f:()=>{S.room=n;draw()}})),{raw:'chip_5',id:'New room',f:NB},...SC.map(([n,id])=>({raw:id,id:'Scene '+n,f:()=>{S.scenes=S.scenes.includes(n)?S.scenes.filter(x=>x!==n):[...S.scenes,n];draw()}})),X(24,362,354,60,NB,'Device name'),R('button/Finish setup',()=>{S.added=true;S.tries=0;if(S.data==='empty')S.data='normal';if(S.room==='Living room'){S.plug='off';S.snack='added';S.hist=[['rooms',0]];go('living',{back:1,keep:1})}else{S.extra[S.room]='off';S.snack='added';S.hist=[];go('rooms',{tab:1,keep:1})}})]
};
const toSvg=e=>{const r=svg.getBoundingClientRect();return{x:(e.clientX-r.left)*402/r.width,y:(e.clientY-r.top)*874/r.height}};
const inb=(p,b,pad=2)=>p.x>=b[0]-pad&&p.x<=b[0]+b[2]+pad&&p.y>=b[1]-pad&&p.y<=b[1]+b[3]+pad;
const boxOf=e=>{const r=e.getBoundingClientRect(),q=svg.getBoundingClientRect(),k=402/q.width;return[(r.left-q.left)*k,(r.top-q.top)*k,r.width*k,r.height*k]};
function hit(p){
 const sn=el('Snackbar');if(sn){const b=boxOf(sn);if(inb(p,b)){if(p.x>332)return{id:'Snackbar close',f:()=>{S.snack=null;draw()}};if(p.x>264)return S.snack==='power'?{id:'Snackbar Undo',f:unpower}:S.snack==='added'?{id:'Snackbar Test it',f:()=>{S.snack=null;if(S.screen==='rooms')S.extra[S.room]='on';else S.plug='on';draw()}}:{id:'Snackbar Undo',f:()=>{undo();draw()}};return{id:'Snackbar',f:null}}}
 if(el('tab-bar'))for(const t of tabs){const e=all('tab/'+t)[0]||all('tab/'+t+'/active')[0];if(e&&inb(p,boxOf(e)))return{id:'Tab '+t,f:()=>go(t.toLowerCase(),{tab:1})}}
 if(p.y>776&&el('tab-bar'))return null;
 const extra=S.scroll;
 for(const h of map[S.screen]()){let b;if(h.box)b=[h.box[0],h.box[1]-extra,h.box[2],h.box[3]];else{const e=h.raw?svg.querySelector('#'+h.raw):el(h.id,h.n||0);if(!e)continue;b=boxOf(e);if(h.id.startsWith('device/'))b=[24,b[1]-7,354,b[3]+14]}
  if(!inb(p,b))continue;if(h.power&&p.x>b[0]+b[2]-62&&p.y<b[1]+60)return{id:h.id+' power button',f:S.data==='many'?NB:()=>power(h.id.slice(5))};return h}
 return null}
function act(p){$('#px-note').classList.remove('on');const h=hit(p);let r=null,out='nothing';const from=S.screen;if(h){r=h.f===NB?NB:h.f?(q=>q===undefined?'ok':q)(h.f(p)):null;out=r===NB?'not_built':r===null?'nothing':'ok';if(r===NB)note('This part is not in the prototype yet.');else if(r&&r!=='ok')note(r)}
 emit('tap',{from,x:Math.round(p.x),y:Math.round(p.y),target:h?h.id:null,result:out});if(out==='ok')ripple(p)}
function ripple(p){const d=document.createElement('i');d.style.cssText=`left:${p.x/4.02}%;top:${p.y/8.74}%`;$('#px-taps').append(d);setTimeout(()=>d.remove(),500)}
let down=null,mode;const host=$('#px-phone');
const tOf=p=>{let a=Math.atan2(p.y-250+S.scroll,p.x-201)*180/Math.PI;if(a<90)a+=360;return Math.max(10,Math.min(30,Math.round((a-143.25)/12.675+10)))};
host.addEventListener('pointerdown',e=>{if(!svg)return;const p=toSvg(e),k=el('target-knob');down={p,s:S.scroll,t:S.kitchen,l:S.pills};mode=null;if(S.screen==='kitchen'&&k){const b=boxOf(k);const r=Math.hypot(p.x-201,p.y-250+S.scroll);if(inb(p,b,12))mode='dial';else if(r>90&&r<132)mode='ring'}host.setPointerCapture(e.pointerId);e.preventDefault()});
host.addEventListener('pointermove',e=>{if(!down)return;const p=toSvg(e);if(mode==='dial'){const t=tOf(p);if(t!==S.kitchen){S.kitchen=t;redial()}}else if(mode==='row'||mode===null&&hasPills()&&down.p.y>284&&down.p.y<352&&Math.abs(p.x-down.p.x)>8){mode='row';S.pills=down.l+down.p.x-p.x;slide()}else if(Math.abs(p.y-down.p.y)>8&&maxScroll[S.screen]?.()){mode='scroll';S.scroll=down.s+down.p.y-p.y;applyScroll()}});
let rq;const redial=()=>{cancelAnimationFrame(rq);rq=requestAnimationFrame(draw)};
host.addEventListener('pointerup',e=>{if(!down)return;const p=toSvg(e),d=down;down=null;const far=Math.hypot(p.x-d.p.x,p.y-d.p.y);
 if(mode==='dial'){emit('drag',{from:S.screen,x:Math.round(d.p.x),y:Math.round(d.p.y),x2:Math.round(p.x),y2:Math.round(p.y),target:'Temperature knob',result:S.kitchen!==d.t?'ok':'nothing'});return}
 if(mode==='row'){emit('drag',{from:S.screen,x:Math.round(d.p.x),y:Math.round(d.p.y),x2:Math.round(p.x),y2:Math.round(p.y),target:'Scene row',result:S.pills!==d.l?'ok':'nothing'});return}
 if(mode==='scroll'){emit('scroll',{from:S.screen,by:Math.round(S.scroll-d.s)});return}
 if(far>12){const h=hit(d.p),pill=S.screen==='home'&&h&&/^scene/.test(h.id);if(pill)note('This part is not in the prototype yet.');emit('drag',{from:S.screen,x:Math.round(d.p.x),y:Math.round(d.p.y),x2:Math.round(p.x),y2:Math.round(p.y),target:h?h.id:null,result:pill?'not_built':'nothing'});return}
 if(mode==='ring'){S.kitchen=tOf(p);emit('tap',{from:S.screen,x:Math.round(p.x),y:Math.round(p.y),target:'Temperature ring',result:'ok'});draw();return}
 act(p)});
host.addEventListener('wheel',e=>{if(hasPills()&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();S.pills+=e.deltaX;slide();return}if(!maxScroll[S.screen]?.())return;e.preventDefault();const a=S.scroll;S.scroll+=e.deltaY;applyScroll();if(a!==S.scroll)emit('scroll',{from:S.screen,by:Math.round(S.scroll-a)})},{passive:false});
// Opens a screen in a given state (used by the link test)
api.show=(screen,state,r)=>{clearTimeout(timer);if(r)S.role=r;Object.assign(S,state||{});S.screen=screen;return draw()};
api.reset=r=>{Object.assign(S,fresh(r||S.role));clearTimeout(timer);return draw()};
document.fonts.load('600 12px Manrope').finally(()=>draw());
return api};
window.proto=makeProto(document,/marek$/.test(location.hash)?'marek':new URLSearchParams(location.search).get('role')||'anna',true);
