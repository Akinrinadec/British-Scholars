(() => {
  const root = document.querySelector('[data-budget-calculator]');
  if (!root) return;
  const get = id => document.getElementById('budget-'+id);
  const fields = ['rate','frequency','duration','weeks'].map(get);
  const money = n => new Intl.NumberFormat('en-AE',{style:'currency',currency:'AED',minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
  function render() {
    const result = get('results');
    const link = get('whatsapp');
    if (!fields.every(f=>f.checkValidity() && Number.isFinite(f.valueAsNumber))) {
      result.textContent='Enter your estimated hourly budget and valid lesson details to see your costs.';
      link.href='https://wa.me/971585123370';
      return;
    }
    const [rate,frequency,duration,weeks]=fields.map(f=>f.valueAsNumber);
    const weekly=rate*frequency*duration, term=weekly*weeks, fee=get('matching').checked?200:0;
    const lines=['Weekly tuition: '+money(weekly),'Average monthly tuition: '+money(weekly*52/12),weeks+'-week tuition: '+money(term),'One-off matching fee included in plan: '+money(fee),'Total for selected plan'+(fee?' including matching fee':' excluding matching fee')+': '+money(term+fee)];
    result.replaceChildren(...lines.map((line,i)=>{const p=document.createElement('p');const el=i===4?document.createElement('strong'):p;el.textContent=line;if(el!==p)p.append(el);return p;}));
    link.href='https://wa.me/971585123370?text='+encodeURIComponent('Hello British Scholars, I would like a personalised quote for '+frequency+' lesson(s) per week, '+duration+' hour(s) each, over '+weeks+' weeks.');
  }
  root.addEventListener('input',render);
  root.addEventListener('change',()=>window.gtag?.('event','cost_estimate_used',{page_path:location.pathname}));
  render();
})();