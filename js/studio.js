/* PLAYSPHERE AVATAR STUDIO (Profile > Avatar Studio). Choose a hero class, choose a complete character design, save it.
   Tabs: Characters | Glow | Backdrop. In code and saved data Glow = aura, Backdrop = realm. Changing character keeps both.
   Nothing is stored until Save, which goes through PlayAvatar.save. js/showcase.js (Immersive mode) draws this same preview. Styles: css/studio.css */
(()=>{
const root=document.getElementById('studio');if(!root||typeof PlayAvatar==='undefined')return;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const $=s=>root.querySelector(s),$$=s=>root.querySelectorAll(s);
const CATS=PlayAvatar.cats,HEROES=PlayAvatar.heroes,TABS=[['chars','Characters'],['glow','Glow'],['backdrop','Backdrop']];
const short=r=>r.id==='none'?'None':r.name.replace(/ Realm$/,'');
const char=id=>PlayAvatar.char(id),catName=h=>PlayAvatar.cat(h.cat).name,kind=h=>catName(h)+(h.of?' \u00b7 '+h.of:'');
const S={hero:'',aura:'',realm:'',tab:'chars',cat:'all',hist:[]};let saved={},ready=false,own=false,draw;
const view=()=>({hero:S.hero,aura:S.aura,realm:S.realm});
const load=()=>{const l=PlayAvatar.loadout();saved={hero:l.char,aura:l.aura,realm:l.realm}};
const adopt=()=>{Object.assign(S,saved);S.hist=[]};
const dirty=()=>S.hero!==saved.hero||S.aura!==saved.aura||S.realm!==saved.realm;

/* ---------- backdrop scenery: light SVG silhouettes, one per realm id; colours come from css/studio.css (.bd-<id>) ---------- */
const mirror=s=>s+`<g transform="matrix(-1 0 0 1 600 0)">${s}</g>`;
const pillar=x=>`<path class="h2" d="M${x} 118h64v14h-8v400h-48v-400h-8z"/><path class="h1" d="M${x+20} 134h5v396h-5zM${x+38} 134h5v396h-5z"/>`;
const tree=(x,y,k,c)=>`<g class="${c}" transform="translate(${x} ${y}) scale(${k})"><path d="M-7 0h14l4 190h-22z"/><ellipse cy="-20" rx="62" ry="74"/><ellipse cx="-38" cy="22" rx="44" ry="42"/><ellipse cx="40" cy="20" rx="46" ry="44"/></g>`;
const gem=(x,y,w,h,c)=>`<path class="${c}" d="M${x} ${y}l${w/2} ${h*.24}v${h}h-${w}v-${h}z"/><path class="lt" opacity=".22" d="M${x} ${y}l${w/2} ${h*.24}v${h}h-${w/2}z"/>`;
const flower=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path class="h3" d="M-2 0h4v90h-4z"/><g class="lt">${[0,72,144,216,288].map(a=>`<ellipse cy="-13" rx="8" ry="13" transform="rotate(${a})"/>`).join('')}</g><circle r="6" class="h1"/></g>`;
const ground='<path class="h3" d="M0 560Q150 520 300 530T600 555V700H0z"/>';
const SCENES={
 radiant:`<circle class="lt" cx="300" cy="220" r="118" opacity=".55"/><g class="lt" opacity=".22">${[-60,-36,-14,14,36,60].map(a=>`<path d="M288 220l-26-420h76l-26 420z" transform="rotate(${a} 300 220)"/>`).join('')}</g>${mirror(pillar(24)+pillar(116))}<path class="h2" d="M0 520h600v30H0z"/>${ground}`,
 nature:`<circle class="lt" cx="430" cy="130" r="64" opacity=".7"/><path class="h1" d="M0 420Q120 330 260 400T600 350V700H0z"/>${tree(70,300,1.25,'h2')+tree(545,290,1.35,'h2')+tree(170,370,.8,'h1')+tree(450,380,.72,'h1')}${ground}`,
 shadow:`<circle class="lt" cx="300" cy="200" r="118" opacity=".6"/><circle class="h1" cx="342" cy="176" r="96" opacity=".35"/>${mirror(gem(52,250,62,290,'h2')+gem(112,350,46,200,'h1')+gem(14,360,44,190,'h1'))}<g class="lt" opacity=".25"><ellipse cx="140" cy="520" rx="210" ry="22"/><ellipse cx="470" cy="495" rx="190" ry="18"/></g>${ground}`,
 arcane:`<g fill="none" class="ls" stroke-width="3" opacity=".75"><circle cx="300" cy="250" r="190"/><circle cx="300" cy="250" r="172" stroke-dasharray="5 13"/><circle cx="300" cy="250" r="122"/><path d="M300 78l149 258H151zM300 422L151 164h298z"/></g>${mirror(gem(70,170,34,64,'h2')+gem(126,400,26,50,'h2')+gem(36,330,24,44,'h1'))}<path class="h2" d="M0 520Q90 470 190 520T420 510T600 500V700H0z"/>${ground}`,
 warrior:`<circle class="lt" cx="300" cy="300" r="110" opacity=".6"/><path class="h1" d="M0 420L110 230l70 100 90-160 110 190 80-110L600 400V700H0z"/><path class="h2" d="M0 500L90 400l90 90 120-60 130 70 90-100 80 80V700H0z"/>${mirror('<path class="h3" d="M66 190h7v360h-7z"/><path class="h3" opacity=".8" d="M73 200h62l-16 44 16 46H73z"/>')}${ground}`,
 grove:`<circle class="lt" cx="170" cy="130" r="54" opacity=".7"/><path class="h1" d="M0 440Q160 360 320 420T600 390V700H0z"/>${mirror('<path class="h2" d="M-10 560Q40 380 6 150Q-6 60 90 20L120 44Q58 90 66 170Q84 390 60 560z"/><path class="h1" opacity=".7" d="M60 40q70 60 60 190q-22-70-32-130q-6 90-20 120z"/>')}${ground}${flower(96,500,1)+flower(146,528,.7)+flower(500,506,.95)+flower(448,534,.66)}<g class="lt">${[[120,300,6],[470,260,8],[500,390,5],[90,410,5],[440,140,5]].map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`).join('')}</g>`
};
const scene=id=>`<svg viewBox="0 0 600 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${id==='none'?'':SCENES[id]||ground}</svg>`;
const ICON={undo:'<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>',reset:'<path d="M4 12a8 8 0 108-8 8 8 0 00-6 2.7M5 3v4.5h4.5"/>',none:'<circle cx="12" cy="12" r="8"/><path d="M6.4 17.6L17.6 6.4"/>',arch:'<path d="M5 21V11a7 7 0 0114 0v10zM12 8.2l1.2 2.6 2.6 1.2-2.6 1.2-1.2 2.6-1.2-2.6L8.2 12l2.6-1.2z"/>'};
const icon=n=>`<svg class="st-i" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

/* ---------- the picture: backdrop + glow + character. Used by the Studio and by Immersive mode, so both always match ---------- */
function makeStage(box){
 box.innerHTML='<div class="st-bds" aria-hidden="true"></div><div class="st-glow" aria-hidden="true"></div><div class="st-fig"><img alt="" width="864" height="1152" hidden><p class="st-miss" hidden>This artwork could not be loaded.</p></div>';
 const [bds,glow,fig]=box.children,img=fig.firstChild,miss=fig.lastChild;let tok=0,glowKey='',bdKey='';
 return v=>{
  if(v.realm!==bdKey){const old=[...bds.children],n=document.createElement('div');n.className='st-bd bd-'+v.realm+(bdKey?' in':'');n.innerHTML=scene(v.realm);bds.append(n);bdKey=v.realm;setTimeout(()=>old.forEach(o=>o.remove()),650)}
  const a=PlayAvatar.aura(v.aura),k=a?a.id:'';
  if(k!==glowKey){glowKey=k;glow.className='st-glow'+(a?' on fx-'+a.fx:'');glow.innerHTML='';
   if(a){glow.style.setProperty('--gc',a.c);glow.style.setProperty('--gc2',a.c2);
    glow.innerHTML=Array.from({length:12},(_,i)=>`<i style="left:${14+(i*37+11)%72}%;top:${12+(i*53+7)%74}%;--s:${8+(i*5)%9}px;--d:${5+(i*7)%5}s;--dl:-${(i*.9).toFixed(1)}s"></i>`).join('')}}
  if(img.dataset.hero===v.hero&&!img.hidden){tok++;return}
  const t=++tok,h=char(v.hero),next=new Image(),show=ok=>{if(t!==tok)return;      // a newer choice is already on its way
   miss.hidden=ok;const first=img.hidden;img.hidden=!ok;if(!ok){delete img.dataset.hero;return}   // never leave the previous character on screen
   img.src=next.src;img.alt=`${h.name}, ${h.role}`;img.dataset.hero=v.hero;img.classList.remove('swap');if(!first){void img.offsetWidth;img.classList.add('swap')}};
  next.onload=()=>show(true);next.onerror=()=>show(false);next.src=PlayAvatar.src(v.hero);
 }}

function shell(){
 root.className='studio';
 root.innerHTML=`<div class="st-stage" role="group" aria-label="Character preview"><div class="st-pic" id="stPic"></div>
  <button class="st-imm" type="button" data-show-open aria-label="Immersive mode" title="See this character in a full-screen showcase">${icon('arch')}<span>Immersive mode</span></button>
  <div class="st-plate" id="stPlate" aria-live="polite"></div></div>
 <div class="st-panel"><div class="st-tabs" role="tablist" aria-label="Avatar Studio">${TABS.map(t=>`<button type="button" role="tab" id="stTab-${t[0]}" data-tab="${t[0]}" aria-controls="stBody">${t[1]}</button>`).join('')}</div>
  <div class="st-body" id="stBody" role="tabpanel"></div></div>
 <div class="st-bar"><p class="st-state" id="stState" role="status"></p><div class="st-acts"><button class="st-btn" id="stUndo" type="button" title="Take back your last change">${icon('undo')}Undo</button><button class="st-btn" id="stReset" type="button" title="Go back to your saved character">${icon('reset')}Reset</button><button class="st-btn pri" id="stSave" type="button">Save</button></div></div>`;
 draw=makeStage($('#stPic'));
}
function renderStage(){
 const h=char(S.hero),r=PlayAvatar.realm(S.realm),a=PlayAvatar.aura(S.aura);draw(view());
 $('#stPlate').innerHTML=`<h2>${esc(h.name)}</h2><p>${esc(kind(h))} &middot; ${esc(h.role)}</p><p class="st-tags"><span><i style="background:${a?a.c:'transparent'}"></i>Glow: ${a?esc(a.name):'None'}</span><span><i style="background:${r.id==='none'?'transparent':r.c1}"></i>Backdrop: ${esc(short(r))}</span></p>`;
}

/* ---------- panel ---------- */
const opt=(cls,attrs,label,inner,name)=>`<button type="button" class="st-opt ${cls}" ${attrs} aria-label="${esc(label)}">${inner}<span>${esc(name)}</span></button>`;
const grp=(title,cls,body)=>`<div class="st-grp" role="group" aria-label="${title}"><h3>${title}</h3><div class="${cls}">${body}</div></div>`;
const cards=()=>HEROES.filter(h=>S.cat==='all'||h.cat===S.cat).map(h=>`<button type="button" class="st-card" data-hero="${h.id}"><b data-i="${esc(h.name[0])}"><img src="${PlayAvatar.thumb(h.id)}" alt="" width="240" height="320" loading="lazy"></b><span>${esc(h.name)}</span><small>${esc(kind(h))}</small><em></em></button>`).join('');
const chip=(id,name,n)=>`<button type="button" data-cat="${id}">${name} <small>${n}</small></button>`;
const BODY={
 chars:()=>grp('Choose your hero','st-filter',chip('all','All',HEROES.length)+CATS.map(c=>chip(c.id,esc(c.name),HEROES.filter(h=>h.cat===c.id).length)).join(''))+grp('Choose your design','st-cards',cards()),
 glow:()=>grp('Choose a glow','st-glows',opt('gl','data-glow=""','No glow',`<b>${icon('none')}</b>`,'None')+PlayAvatar.auras.map(x=>opt('gl',`data-glow="${x.id}"`,'Glow: '+x.name,`<b style="--gc:${x.c};--gc2:${x.c2}"></b>`,x.name)).join('')),
 backdrop:()=>grp('Choose a backdrop','st-bdps',PlayAvatar.realms.map(x=>opt('bdp',`data-realm="${x.id}"`,'Backdrop: '+short(x),`<b class="bd-${x.id}">${scene(x.id)}</b>`,short(x))).join('')+opt('bdp','data-realm="none"','No backdrop',`<b class="bd-none">${icon('none')}</b>`,'None'))
};
/* bring the selected card into view inside its own list */
function reveal(){const on=$('.st-card[aria-pressed=true]'),b=$('#stBody');if(!on)return;const row=on.parentNode;
 const y=on.offsetTop-b.clientHeight/2+on.offsetHeight/2;b.scrollTop=y<on.offsetHeight?0:y;row.scrollLeft=on.offsetLeft-row.offsetLeft-row.clientWidth/2+on.offsetWidth/2}
function openTab(t,anim){S.tab=t;const b=$('#stBody');b.innerHTML=BODY[t]();b.setAttribute('aria-labelledby','stTab-'+t);b.scrollTop=0;
 $$('[role=tab]').forEach(x=>{const on=x.dataset.tab===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1});
 if(anim){b.classList.remove('in');void b.offsetWidth;b.classList.add('in')}mark();reveal()}
/* update selected states in place, so keyboard focus and scroll position survive every choice */
function mark(){
 const set=(b,on)=>b.setAttribute('aria-pressed',on);
 $$('[data-glow]').forEach(b=>set(b,S.aura===b.dataset.glow));$$('[data-realm]').forEach(b=>set(b,S.realm===b.dataset.realm));$$('[data-cat]').forEach(b=>set(b,S.cat===b.dataset.cat));
 $$('.st-card').forEach(b=>{const h=char(b.dataset.hero),yours=h.id===saved.hero;set(b,h.id===S.hero);b.querySelector('em').textContent=yours?'Yours':'';b.setAttribute('aria-label',`${h.name}, ${kind(h)}${yours?', your saved character':''}`)});
}
function update(){
 mark();renderStage();const d=dirty(),st=$('#stState');st.textContent=d?'Unsaved changes':`${char(saved.hero).name} is your character`;st.classList.toggle('dirty',d);
 $('#stUndo').disabled=!S.hist.length;$('#stReset').disabled=!d;const b=$('#stSave');b.disabled=!d;b.textContent=d?'Save':'Saved';
 document.dispatchEvent(new CustomEvent('studiochange'));
}

/* ---------- actions ---------- */
function choose(k,v){if(S[k]===v||(k==='hero'&&!PlayAvatar.has(v)))return;S.hist.push(view());if(S.hist.length>60)S.hist.shift();S[k]=v;update()}
function undo(){const e=S.hist.pop();if(e){Object.assign(S,e);update();reveal()}}
function reset(){if(!dirty())return;S.hist.push(view());Object.assign(S,saved);update();reveal()}
function save(){
 const h=char(S.hero),was=saved.hero;own=true;try{PlayAvatar.save(h.id,{aura:S.aura,realm:S.realm})}finally{own=false}
 let ok=false;try{const st=JSON.parse(localStorage.getItem('ps_state2'));ok=PlayAvatar.get()===h.id&&st.looks[h.id].ts===PS.d.looks[h.id].ts}catch(e){}
 if(!ok){toast('Your browser blocked saving, so this choice will be lost when you leave.');return}
 load();adopt();update();toast(was!==h.id?`Saved! ${h.name} is now your character across PlaySphere.`:`Saved! ${h.name}'s new look is on your profile.`)
}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.tab){if(d.tab!==S.tab)openTab(d.tab,true)}
 else if(d.cat){if(d.cat!==S.cat){S.cat=d.cat;$('.st-cards').innerHTML=cards();$('.st-cards').scrollLeft=0;mark()}}
 else if(d.hero)choose('hero',d.hero);else if('glow' in d)choose('aura',d.glow);else if(d.realm)choose('realm',d.realm);
 else if(b.id==='stUndo')undo();else if(b.id==='stReset')reset();else if(b.id==='stSave')save()});
root.addEventListener('keydown',e=>{if(!e.target.matches('[role=tab]'))return;const i=TABS.findIndex(t=>t[0]===S.tab),n={ArrowRight:i+1,ArrowLeft:i-1+TABS.length,Home:0,End:TABS.length-1}[e.key];if(n==null)return;
 e.preventDefault();openTab(TABS[n%TABS.length][0],true);$('#stTab-'+S.tab).focus()});
/* a missing thumbnail shows the character's initial instead of a broken image */
root.addEventListener('error',e=>{if(e.target.matches('.st-card img')){e.target.parentNode.classList.add('noimg');e.target.remove()}},true);
/* a character was saved in another tab: follow it, unless this tab has unsaved changes */
['avatarchange','avatarremote'].forEach(ev=>document.addEventListener(ev,()=>{if(own||!ready)return;
 const before=JSON.stringify(saved),keep=dirty();load();if(JSON.stringify(saved)===before)return;if(!keep)adopt();update()}));
addEventListener('beforeunload',e=>{if(ready&&dirty()){e.preventDefault();e.returnValue=''}});

load();adopt();shell();ready=true;
window.PlayAvatarStudio={view,dirty,save,select:id=>choose('hero',id),stage:makeStage};
/* draw only when the tab is first shown: other Profile tabs do not pay for the artwork */
const start=()=>{openTab(S.tab);update()},v=root.closest('.view');
if(!v||!v.hidden)start();else{const mo=new MutationObserver(()=>{if(!v.hidden){mo.disconnect();start()}});mo.observe(v,{attributes:true,attributeFilter:['hidden']})}
})();
