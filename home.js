{
const d=document.getElementById('dough'),bs=d.querySelectorAll('button');
bs.forEach(b=>b.addEventListener('click',()=>{d.dataset.q=b.dataset.q;bs.forEach(x=>x.setAttribute('aria-pressed',x===b))}));
const v=document.querySelector('.vid video'),p=document.getElementById('play');
p.addEventListener('click',()=>{v.paused?v.play():v.pause()});
v.addEventListener('play',()=>p.textContent='Pause video');v.addEventListener('pause',()=>p.textContent='Play video');
const c=document.getElementById('copyBtn');
c.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('siera@plannettgunnett.com');c.textContent='Copied'}catch{c.textContent='Select the address to copy it'}setTimeout(()=>c.textContent='Copy email address',2500)});
}
