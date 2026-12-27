{
const d=document.getElementById('dough'),bs=d.querySelectorAll('button');
bs.forEach(b=>b.addEventListener('click',()=>{d.dataset.q=b.dataset.q;bs.forEach(x=>x.setAttribute('aria-pressed',x===b))}));
// Worry tiles turn over to show what I’d do about it.
document.querySelectorAll('button.tile').forEach(b=>b.addEventListener('click',()=>b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')!=='true')));
// The studio video plays quietly behind its section while it is on screen. Keyboard users can pause it, and reduced motion keeps it still.
const v=document.querySelector('.film video'),p=document.getElementById('play');let held=matchMedia('(prefers-reduced-motion: reduce)').matches,near=false;
const run=()=>{held||!near?v.pause():v.play().catch(()=>{});p.textContent=held?'Play background video':'Pause background video'};
p.addEventListener('click',()=>{held=!held;run()});run();
if(window.IntersectionObserver)new IntersectionObserver(e=>{near=e.at(-1).isIntersecting;run()},{rootMargin:'200px'}).observe(v);else{near=true;run()}
const c=document.getElementById('copyBtn');
c.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('siera@plannettgunnett.com');c.textContent='Copied'}catch{c.textContent='Select the address to copy it'}setTimeout(()=>c.textContent='Copy email address',2500)});

// The letter: write it, seal it, and it opens in the reader's own email app. Nothing is sent from this page.
const f=document.getElementById('letter'),s=document.getElementById('sealed'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const val=k=>f.elements[k].value.trim(),text=()=>`Dear Siera,\n\nMy name is ${val('name')||'...'} and I’m writing about ${val('topic')}.\n\nHere’s what’s going on: ${val('story')||'...'}\n\nYours,\n${val('name')||'...'}`;
f.elements.name.addEventListener('input',()=>document.getElementById('sign').textContent=val('name'));
['copyLetter','copyLetter2'].forEach(id=>{const b=document.getElementById(id);b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(text());b.textContent='Copied'}catch{b.textContent='Copying is blocked here'}setTimeout(()=>b.textContent='Copy my letter',2500)})});
const swap=on=>{s.hidden=!on;f.inert=on;f.style.visibility=on?'hidden':''};
f.addEventListener('submit',async e=>{e.preventDefault();if(f.inert)return;f.inert=true;
if(!still&&f.animate)await f.animate([{clipPath:'inset(0 0 0 0)',transform:'rotate(-.8deg)'},{clipPath:'inset(0 0 34% 0)',transform:'translateY(6%)',offset:.35},{clipPath:'inset(33% 0 34% 0)',transform:'none',offset:.65},{clipPath:'inset(33% 0 34% 0)',transform:'scale(.6)',opacity:0}],{duration:850,easing:'ease-in-out'}).finished.catch(()=>{});
swap(true);s.focus({preventScroll:true});
if(!still&&s.animate){s.querySelector('.mini').animate([{transform:'translateY(60px) rotate(3deg)',opacity:0},{}],{duration:450,easing:'cubic-bezier(.2,.8,.2,1)'});s.querySelector('.stamp').animate([{scale:'1.8',opacity:0},{}],{duration:350,delay:350,fill:'backwards',easing:'cubic-bezier(.3,1.5,.5,1)'});s.querySelector('.cancel').animate([{scale:'1.5',opacity:0},{}],{duration:300,delay:700,fill:'backwards',easing:'cubic-bezier(.3,1.5,.5,1)'})}
setTimeout(()=>location.href=`mailto:siera@plannettgunnett.com?subject=${encodeURIComponent(`A letter from ${val('name')}`)}&body=${encodeURIComponent(text())}`,still?0:1000)});
document.getElementById('reopen').addEventListener('click',()=>{swap(false);f.elements.name.focus()});
}
