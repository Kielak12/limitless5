// Dynamic overrides for lead form -> POST to /api/quotes (Cloudflare Pages Functions + D1)
(function(){
  const form = document.getElementById('lead-form');
  const statusEl = document.getElementById('form-status') || (function(){
    const el = document.createElement('div');
    el.id = 'form-status';
    el.style.marginTop = '.5rem';
    el.style.color = 'var(--muted)';
    form && form.appendChild(el);
    return el;
  })();

  function serializeForm(form){
    const fd = new FormData(form);
    const data = {};
    for(const [k,v] of fd.entries()){ data[k] = v; }
    return data;
  }

  // Capture-phase listener to override any earlier handlers
  form && form.addEventListener('submit', async function(e){
    e.preventDefault();
    e.stopImmediatePropagation(); // prevent other listeners
    statusEl.textContent = 'Wysyłanie…';
    const data = serializeForm(form);
    try{
      const resp = await fetch('/api/quotes', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data)
      });
      const j = await resp.json();
      if(resp.ok && j.ok){
        statusEl.textContent = 'Dziękujemy! Odezwiemy się w 24h.';
        form.reset();
        const plan = document.getElementById('selected-plan'); if(plan) plan.value='';
      }else{
        statusEl.textContent = 'Ups, błąd zapisu — sprawdź połączenie lub napisz do nas bezpośrednio.';
      }
    }catch(err){
      statusEl.textContent = 'Błąd sieci — spróbuj ponownie lub napisz e‑mail.';
    }
  }, true);
})();
