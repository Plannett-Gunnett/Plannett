{
  // Drinks on the fridge shelves
  const cols = ['#fc4d16', '#d1c360', '#feb7b8', '#6b2138', '#8fbcf0'];
  let s = '';
  for (let r = 0; r < 3; r++) {
    const y = 140 + r * 80;
    for (let i = 0; i < 11; i++) {
      const x = 106 + i * 28, c = cols[(i + r * 2) % 5];
      s += `<path d="M${x + 7} ${y - 56}h8v12q6 5 6 12v32H${x + 1}v-32q0-7 6-12z" fill="${c}"/><path d="M${x + 1} ${y - 24}h20v11H${x + 1}z" fill="#fff"/>`;
    }
    s += `<path d="M96 ${y}h320v6H96z" fill="#4c4241"/>`;
  }
  document.getElementById('shelves').innerHTML = s;

  const fridge = document.getElementById('fridge'), door = document.getElementById('doorBtn');
  door.addEventListener('click', () => {
    const on = fridge.dataset.door === 'off';
    fridge.dataset.door = on ? 'on' : 'off';
    door.textContent = on ? 'Take the door off' : 'Put a door on it';
    fridge.querySelectorAll('b').forEach(b => { b.textContent = on ? b.dataset.on : b.dataset.off; });
  });

  const copy = document.getElementById('copyBtn');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('siera@plannettgunnett.com'); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Select the address above to copy it'; }
  });
}
