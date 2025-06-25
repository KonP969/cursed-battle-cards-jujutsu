import { runBattle } from './battle-engine.js';

/** Play battle animation in #battle-root */
export async function playBattle(a, b) {
  const anime = await import('https://raw.githubusercontent.com/juliangarnier/anime/master/lib/anime.esm.js');
  const { gsap } = await import('https://raw.githubusercontent.com/greensock/GSAP/master/dist/gsap.min.js');
  const root = document.getElementById('battle-root');
  root.innerHTML = '';
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.className = 'w-full h-48';
  root.appendChild(svg);
  const createSprite = (c, x) => {
    const img = document.createElementNS(svgNS, 'image');
    img.setAttribute('href', c.img);
    img.setAttribute('width', '80');
    img.setAttribute('height', '120');
    img.setAttribute('x', x);
    img.classList.add('animate-bounce');
    svg.appendChild(img);
    return img;
  };
  const sA = createSprite(a, -80);
  const sB = createSprite(b, 260);
  const barA = document.createElement('div');
  const barB = document.createElement('div');
  for (const bar of [barA, barB]) {
    bar.className = 'bg-green-500 h-2 transition-all';
    root.appendChild(bar);
  }
  barA.style.width = '100%';
  barB.style.width = '100%';
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const urls = {
    punch: 'https://raw.githubusercontent.com/mdn/webaudio-examples/main/audio-analyser/viper.mp3',
    slash: 'https://raw.githubusercontent.com/mdn/webaudio-examples/main/audio-param/viper.mp3',
    whoosh: 'https://raw.githubusercontent.com/mdn/webaudio-examples/main/multi-track/clav.mp3',
    kanji: 'https://raw.githubusercontent.com/mdn/webaudio-examples/main/multi-track/bassguitar.mp3'
  };
  const load = n => fetch(urls[n]).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b));
  const sfx = {
    punch: load('punch'),
    slash: load('slash'),
    whoosh: load('whoosh'),
    kanji: load('kanji')
  };
  const play = n => sfx[n].then(buf=>{const s=ctx.createBufferSource();s.buffer=buf;s.connect(ctx.destination);s.start();});
  return new Promise(res => {
    const hp = { [a.id]: 100 + a.stats.defense, [b.id]: 100 + b.stats.defense };
    anime.default({targets: sA, translateX: [ -80, 20 ], duration:500});
    anime.default({targets: sB, translateX: [260, 160], duration:500});
    runBattle(a, b, ev => {
      switch(ev.type){
        case 'attack':
          anime.default({targets: ev.attacker===a.id?sA:sB, translateX:'+=10', direction:'alternate', duration:100});
          if(ev.defender===a.id){hp[a.id]=ev.hp;barA.style.width=(hp[a.id]/(100+a.stats.defense))*100+'%';}else{hp[b.id]=ev.hp;barB.style.width=(hp[b.id]/(100+b.stats.defense))*100+'%';}
          play('punch');
          break;
        case 'crit':
          gsap.to(root,{x:-5,duration:0.05,yoyo:true,repeat:5});
          root.classList.add('bg-red-500/30');
          setTimeout(()=>root.classList.remove('bg-red-500/30'),100);
          play('slash');
          break;
        case 'ability':
          const t=document.createElement('div');
          t.textContent=ev.ability; t.className='absolute inset-0 flex items-center justify-center text-white text-3xl';
          root.appendChild(t);
          gsap.fromTo(t,{scale:0},{scale:1.2,opacity:0,duration:0.6,onComplete:()=>t.remove()});
          play('kanji');
          break;
        case 'ko':
          (ev.loser===a.id?sA:sB).setAttribute('transform','scale(-1,1)');
          (ev.loser===a.id?sA:sB).style.opacity=0.3;
          (ev.winner===a.id?sA:sB).style.transform='scale(1.2)';
          play('whoosh');
          break;
        case 'end':
          res(ev.winner);
          break;
      }
    });
  });
}
