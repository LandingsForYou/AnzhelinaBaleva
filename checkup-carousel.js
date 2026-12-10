(() => {
  const root = document.querySelector('[data-research-slider]');
  if (!root) return;
  const track = root.querySelector('.cards-slider__track');
  const cards = [...track.children];
  const toggle = root.querySelector('[data-autoplay]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !motion.matches, hovered = false, focused = false, visible = false, touching = false;
  const max = () => Math.max(0, track.scrollWidth - track.clientWidth);
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const move = direction => {
    const x = track.scrollLeft;
    const target = direction > 0 && x >= max()-3 ? 0 : direction < 0 && x <= 3 ? max() : Math.max(0, Math.min(max(), x + direction * step()));
    track.scrollTo({left: target, behavior: motion.matches ? 'instant' : 'smooth'});
  };
  const dots = root.querySelector('.research-dots');
  let buttons = [];
  const positions = () => [...new Set(cards.map(c => Math.min(max(), c.offsetLeft - cards[0].offsetLeft)))];
  const update = () => {
    const points = positions();
    if (buttons.length !== points.length) {
      dots.querySelectorAll("button").forEach(button => button.remove());
      buttons = points.map((_, i) => {
        const button = document.createElement('button');
        button.type = 'button'; button.setAttribute('aria-label', `Слайд ${i+1}`);
        button.addEventListener('click', () => track.scrollTo({left:positions()[i], behavior:motion.matches?'instant':'smooth'}));
        dots.append(button); return button;
      });
    }
    const active = points.reduce((best, x, i) => Math.abs(x-track.scrollLeft)<Math.abs(points[best]-track.scrollLeft)?i:best,0);
    dots.querySelector("span").style.transform = `scaleX(${(active+1)/points.length})`;
    buttons.forEach((button,i) => button.setAttribute('aria-current', String(i===active)));
  };
  const state = () => { toggle.textContent = playing ? 'Ⅱ' : '▶'; toggle.setAttribute('aria-pressed', String(playing)); };
  toggle.addEventListener('click', () => { playing = !playing; state(); });
  track.addEventListener('scroll', update, {passive:true});
  root.addEventListener('pointerenter', e => { if(e.pointerType==='mouse') hovered=true; });
  root.addEventListener('pointerleave', () => hovered=false);
  root.addEventListener('focusin', () => focused=true);
  root.addEventListener('focusout', e => focused=root.contains(e.relatedTarget));
  track.addEventListener('touchstart', () => touching=true, {passive:true});
  track.addEventListener('touchend', () => touching=false, {passive:true});
  track.addEventListener('touchcancel', () => touching=false, {passive:true});
  track.addEventListener('keydown', e => { if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1);} });
  new IntersectionObserver(([entry]) => visible=entry.isIntersecting, {threshold:.3}).observe(root);
  window.addEventListener('resize', update);
  setInterval(() => { if(playing && visible && !hovered && !focused && !touching && !document.hidden) move(1); }, 4500);
  state(); update();
})();
