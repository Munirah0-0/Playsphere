/* PLAYSPHERE IMMERSIVE MODE: a full-screen, head-to-toe showcase of the character being viewed in the Avatar Studio, saved or not.
   Left: hero selection and details. The rest: the character. The stage is sized from the space that is really free (container units),
   so the whole figure always fits and nothing scrolls. The picture comes from PlayAvatarStudio.stage(), the same code as the Studio preview.
   It exists only while open: closing removes its content, listener, animations and sound. Styles: css/studio.css (.show) */
(()=>{
const dlg=document.getElementById('showcase');if(!dlg)return;
const q=s=>dlg.querySelector(s),studio=()=>window.PlayAvatarStudio,ALL=PlayAvatar.heroes;
const I=d=>`<svg class="st-i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
let draw=null,shownCat='';
function shell(){
 shownCat='';
 dlg.innerHTML=`<div class="sh-side"><p class="sh-kick" id="shState"></p><h2 id="shName"></h2><p class="sh-role" id="shRole"></p><p class="sh-desc" id="shDesc"></p>
  <div class="sh-pick"><div class="sh-cats" role="group" aria-label="Choose your hero">${PlayAvatar.cats.map(c=>`<button type="button" data-cat="${c.id}">${c.name}</button>`).join('')}</div><div class="sh-list" id="shList" role="group" aria-label="Choose your design"></div></div>
  <div class="sh-acts"><button type="button" class="sh-btn" data-a="random">Random</button><button type="button" class="sh-btn" data-a="sound" id="shSound"></button><button type="button" class="sh-btn pri" data-a="save" id="shSave"></button></div></div>
 <div class="sh-mid"><button type="button" class="sh-btn sh-arrow" data-a="prev" aria-label="Previous character">${I('M15 5l-7 7 7 7')}</button><div class="sh-fit"><div class="sh-stage" id="shStage"></div></div><button type="button" class="sh-btn sh-arrow" data-a="next" aria-label="Next character">${I('M9 5l7 7-7 7')}</button></div>
 <button type="button" class="sh-btn sh-close" data-a="close" autofocus>${I('M6 6l12 12M18 6L6 18')}Close</button>`;
}
function render(){
 const v=studio().view(),h=PlayAvatar.char(v.hero),d=studio().dirty(),on=!!PS.d.set.realmAudio;
 draw(v);
 q('#shName').textContent=h.name;q('#shRole').textContent=`${PlayAvatar.cat(h.cat).name} \u00b7 ${h.role}`;q('#shDesc').textContent=h.desc;q('#shState').textContent=d?'Preview, not saved yet':'Your character';
 if(h.cat!==shownCat){shownCat=h.cat;q('#shList').innerHTML=ALL.filter(x=>x.cat===h.cat).map(x=>`<button type="button" data-hero="${x.id}" aria-label="${x.name}" title="${x.name}"><img src="${PlayAvatar.thumb(x.id)}" alt=""></button>`).join('');dlg.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cat===h.cat))}
 dlg.querySelectorAll('[data-hero]').forEach(b=>{if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',b.dataset.hero===h.id)});
 const s=q('#shSave');s.disabled=!d;s.textContent=d?'Save this character':'Saved';
 q('#shSound').textContent=on?'Ambience on':'Ambience off';q('#shSound').setAttribute('aria-pressed',on);if(on)tune(v.realm);
}
function step(n){const i=ALL.findIndex(h=>h.id===studio().view().hero);studio().select(ALL[(i+n+ALL.length)%ALL.length].id)}
const ACT={close:()=>dlg.close(),prev:()=>step(-1),next:()=>step(1),save:()=>studio().save(),random:()=>step(1+Math.floor(Math.random()*(ALL.length-1))),
 sound(){PS.d.set.realmAudio=!PS.d.set.realmAudio;PS.save();PS.d.set.realmAudio?play():hush();render()}};
function open(){
 if(!studio()||dlg.open)return;shell();draw=studio().stage(q('#shStage'));render();
 dlg.showModal();document.documentElement.style.overflow='hidden';document.addEventListener('studiochange',render);if(PS.d.set.realmAudio){play();tune(studio().view().realm)}
}
dlg.addEventListener('close',()=>{if(dlg.open)return; // reopened before this late event arrived
 document.removeEventListener('studiochange',render);hush();draw=null;dlg.innerHTML='';document.documentElement.style.overflow=''});
dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.a)ACT[d.a]();else if(d.hero)studio().select(d.hero);else if(d.cat&&d.cat!==shownCat)studio().select(ALL.find(h=>h.cat===d.cat).id)});
dlg.addEventListener('keydown',e=>{const n={ArrowLeft:-1,ArrowRight:1}[e.key];if(n){e.preventDefault();step(n)}});
document.addEventListener('click',e=>{if(e.target.closest('[data-show-open]'))open()});

/* optional quiet pad generated with WebAudio (no music files); off unless the user turned it on */
const PAD=[1,1.5,2,2.997];let au=null;
function play(){if(au)return;try{const c=new (window.AudioContext||window.webkitAudioContext)(),out=c.createGain(),f=c.createBiquadFilter();out.gain.value=0;f.type='lowpass';f.frequency.value=900;f.connect(out);out.connect(c.destination);
 au={c,out,osc:PAD.map((m,i)=>{const o=c.createOscillator(),g=c.createGain();o.type=i%2?'sine':'triangle';o.frequency.value=131*m;o.detune.value=(i-1.5)*6;g.gain.value=.22/(i+1);o.connect(g);g.connect(f);o.start();return o})};
 out.gain.setTargetAtTime(.07,c.currentTime,.8)}catch(e){au=null}}
function tune(id){if(!au)return;const root={radiant:196,nature:146.8,shadow:110,arcane:164.8,warrior:123.5,grove:174.6}[id]||130.8;PAD.forEach((m,i)=>au.osc[i].frequency.setTargetAtTime(root*m,au.c.currentTime,1.2))}
function hush(){if(!au)return;const a=au;au=null;a.out.gain.setTargetAtTime(0,a.c.currentTime,.15);setTimeout(()=>a.c.close(),700)}
})();
