const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.16,1,.3,1)';
const panels = '#dashboardView .card, #dashboardView .welcome-hero, #offersView .stat, #offersView .offer-card';

// Motion enhances visible content; no CSS hides content while waiting for JavaScript.
export function setupWorkspaceMotion() {
  const running = new Set();
  let seen = new WeakSet(), current = '', introPlayed = false, intro = null;
  const play = (node, frames, options) => {
    if (reduce.matches || !node.animate) return;
    const animation = node.animate(frames, {fill:'backwards', ...options});
    running.add(animation);
    const clear = () => running.delete(animation);
    animation.onfinish = clear; animation.oncancel = clear;
    return animation;
  };
  const stop = () => {
    for (const animation of running) animation.cancel();
    running.clear(); intro?.remove(); intro = null;
  };
  reduce.addEventListener('change', () => { if (reduce.matches) stop(); });
  // Interaction can always dismiss the decorative opening without blocking a control.
  for (const event of ['pointerdown', 'keydown']) document.addEventListener(event, () => {
    if (intro) {
      const overlay = intro;
      for (const animation of running) {
        if (overlay.contains(animation.effect?.target)) animation.cancel();
      }
      overlay.remove(); intro = null;
    }
  }, {capture:true});
  const observer = new IntersectionObserver(entries => {
    entries.filter(e => e.isIntersecting).sort((a,b) => a.boundingClientRect.top-b.boundingClientRect.top || a.boundingClientRect.left-b.boundingClientRect.left).forEach(({target}, index) => {
      observer.unobserve(target);
      play(target, [
        {opacity:0,transform:'perspective(1400px) translateY(48px) rotateX(14deg) scale(.95)'},
        {opacity:1,offset:.55},
        {opacity:1,transform:'none'}
      ], {duration:950,delay:(intro ? 1050 : 0)+Math.min(index,6)*70,easing:ease});
    });
  }, {threshold:.04});
  function scan() {
    document.querySelectorAll(panels).forEach(node => {
      if (!seen.has(node) && node.getClientRects().length) {
        seen.add(node); observer.observe(node);
      }
    });
  }
  new MutationObserver(scan).observe(document.querySelector('main') || document.body, {subtree:true,childList:true});
  function opening() {
    introPlayed = true;
    if (reduce.matches) return;
    intro = document.createElement('div'); intro.className = 'workspace-intro'; intro.setAttribute('aria-hidden','true');
    const stage = document.createElement('div'); stage.className = 'workspace-intro-stage';
    const logo = document.querySelector('#brandHome svg')?.cloneNode(true);
    if (logo) stage.append(logo);
    const title = document.createElement('strong'); title.textContent = 'Veille Emploi'; stage.append(title); intro.append(stage); document.body.append(intro);
    const overlay = intro;
    play(stage, [{opacity:0,transform:'translateY(18px) scale(.85)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0px)'}], {duration:650,easing:ease});
    play(stage, [{opacity:1},{opacity:0,transform:'scale(1.5)',filter:'blur(12px)'}], {duration:600,delay:950,easing:ease,fill:'forwards'});
    const exit = play(overlay, [{'--reveal-radius':'-80px',opacity:1},{'--reveal-radius':'150vmax',opacity:0}], {duration:1100,delay:1100,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'});
    // Remove even if the animation API fails or the tab is backgrounded.
    setTimeout(() => { overlay.remove(); if(intro===overlay) intro=null; }, 2300);
    if (exit) exit.finished.then(() => { overlay.remove(); if(intro===overlay) intro=null; }).catch(() => {});
    document.querySelectorAll('#bottomNav button').forEach((node,i) => play(node,[{opacity:0,transform:'translateX(-18px)'},{opacity:1,transform:'none'}],{duration:700,delay:1100+i*45,easing:ease}));
  }
  return function showWorkspace(view) {
    if (!view) {stop(); observer.disconnect(); current=''; return;}
    if (view !== current) {
      stop(); observer.disconnect(); seen = new WeakSet(); current=view;
      if (!introPlayed) opening();
      const heading = document.querySelector(view==='home' ? '.welcome-copy h2' : '#historyTitle');
      if (heading) play(heading,[{opacity:0,transform:'translateY(18px) rotate(2deg)',filter:'blur(10px)'},{opacity:1,transform:'none',filter:'blur(0px)'}],{duration:900,delay:intro?1250:100,easing:ease});
      scan();
    }
  };
}
