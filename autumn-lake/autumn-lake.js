(() => {
  const base = document.currentScript.src;
  const maple = new Path2D('M0 7 L-7 8 -6 5 -12 1 -9 0 -10 -5 -4 -2 -5 -9 -2 -7 0 -14 3 -6 5 -9 4 -2 10 -6 9 0 12 1 6 5 7 8 1 7 2 13 1 13 Z');
  const colors = ['#ce5622','#ffae36','#b94521','#ea8025','#e6a137'];
  const random = (a,b) => a + Math.random()*(b-a);

  class AutumnLake extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({mode:'open'}).innerHTML = `
        <style>
          :host {display:block;aspect-ratio:680/512;position:relative;overflow:hidden}
          .stage {position:absolute;left:50%;top:50%;width:680px;height:512px;
            transform:translate(-50%,-50%) scale(var(--zoom,1));overflow:hidden}
          img,canvas,video {position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
          video {left:192px;top:248px;width:272px;height:264px;
            mask-image:linear-gradient(90deg,transparent,#000 9%,#000 92%,transparent);
            clip-path:polygon(0 28%,35% 0,75% 0,100% 30%,100% 100%,0 100%)}
          button {position:absolute;right:16px;bottom:16px;width:44px;height:44px;
            border:1px solid #fff6;border-radius:50%;background:#19262f88;color:white;
            cursor:pointer;opacity:0;transition:opacity .2s;font-size:15px}
          :host(:hover) button,button:focus-visible,button.paused {opacity:1}
          @media (hover:none) {button {opacity:.85}}
        </style>
        <div class="stage">
          <img alt="A girl overlooking a sunlit lake under autumn maples">
          <video muted playsinline loop preload="none" aria-hidden="true"></video>
          <canvas width="1360" height="1024" aria-hidden="true"></canvas>
        </div><button type="button"></button>`;
      const part = s => this.shadowRoot.querySelector(s);
      part('img').src = new URL('lake.webp',base);
      const video = part('video');
      video.muted = true;
      video.src = new URL('breeze.mp4',base);
      const ctx = part('canvas').getContext('2d');
      ctx.scale(2,2);
      const button = part('button');
      const motion = matchMedia('(prefers-reduced-motion: reduce)');
      let paused = motion.matches, visible = false, frame, last, time = 0, gust = 0;
      let focusX = 340, focusY = 256;
      const glints = Array.from({length:350}, () => {
        const x = random(0,680);
        const y = Math.random()<.55 ? random(185,201) :
          x>515 ? random(206,282+(x-515)*.54) : random(180,193);
        return {x,y,phase:random(0,7),rate:random(1.3,4),size:random(.6,2.8)};
      });
      function leaf(initial) {
        const depth = Math.random();
        return {x:random(0,930),y:initial?random(-40,510):-30,
          depth,phase:random(0,7),spin:random(-2,2),
          color:colors[Math.floor(random(0,colors.length))]};
      }
      const leaves = Array.from({length:18},()=>leaf(true));
      function draw(now) {
        const dt = Math.min((now-last)/1000,.05);
        last = now;
        time += dt;
        gust *= Math.exp(-dt*1.65);
        ctx.clearRect(0,0,680,512);
        ctx.fillStyle = '#fffae4';
        for (const s of glints) {
          const t = s.phase+time*s.rate;
          const light = Math.max(0,Math.cos(t))**6;
          if (light<.02) continue;
          ctx.globalAlpha = light*.94;
          const x = s.x+Math.sin(t)*2;
          const w = s.size*(1+light);
          ctx.beginPath();
          ctx.ellipse(x,s.y,w,w*.35,0,0,7);
          ctx.fill();
          if (light>.86) ctx.fillRect(x-.45,s.y-w*.8,.9,w*1.6);
        }
        const wind = 34+16*Math.sin(time*1.6);
        for (const l of leaves) {
          const t = time*2+l.phase;
          const z = .5+l.depth;
          const impulse = gust*Math.exp(-Math.hypot(l.x-focusX,l.y-focusY)/200);
          l.x -= dt*z*(wind+26*Math.sin(t)+impulse*340);
          l.y += dt*z*(39+24*Math.cos(t)-impulse*110);
          if (l.y>550 || l.x < -40) Object.assign(l,leaf(false));
          ctx.save();
          ctx.translate(l.x,l.y);
          ctx.rotate(t*l.spin+.5*Math.sin(t));
          const scale = .17+.85*l.depth**3;
          ctx.scale(scale,scale*Math.sin(t*1.45));
          ctx.globalAlpha = .72+.25*l.depth;
          ctx.fillStyle = l.color;
          ctx.fill(maple);
          ctx.restore();
        }
        frame = requestAnimationFrame(draw);
      }
      const sync = () => {
        cancelAnimationFrame(frame);
        button.textContent = paused ? '▶' : 'Ⅱ';
        button.classList.toggle('paused',paused);
        button.setAttribute('aria-label',paused?'Play scene':'Pause scene');
        if (paused || !visible || document.hidden || !this.isConnected) {
          video.pause();
          return;
        }
        last = performance.now();
        frame = requestAnimationFrame(draw);
        video.play().catch(error => {
          if (error.name === 'NotAllowedError') {paused = true; sync()}
        });
      };
      button.onclick = () => {paused = !paused; sync()};
      const blow = e => {
        if (paused) return;
        const rect = part('canvas').getBoundingClientRect();
        focusX = (e.clientX-rect.left)*680/rect.width;
        focusY = (e.clientY-rect.top)*512/rect.height;
        gust = e.type==='pointerdown'?3:Math.min(2,gust+.1);
      };
      part('.stage').onpointermove = part('.stage').onpointerdown = blow;
      this.resize = new ResizeObserver(() => {
        const w = this.clientWidth, h = this.clientHeight;
        // Keep the face in view even on panoramic displays.
        const zoom = Math.max(w/680,h/512);
        part('.stage').style.setProperty('--zoom',zoom);
        part('.stage').style.top = (h/2-Math.min(54*zoom,(512*zoom-h)/2))+'px';
      });
      this.observe = new IntersectionObserver(([entry]) => {visible = entry.isIntersecting; sync()});
      const preference = () => {paused = motion.matches; sync()};
      this.start = () => {
        this.resize.observe(this);
        this.observe.observe(this);
        document.addEventListener('visibilitychange',sync);
        motion.addEventListener('change',preference);
        preference();
      };
      this.stop = () => {
        this.resize.disconnect();
        this.observe.disconnect();
        document.removeEventListener('visibilitychange',sync);
        motion.removeEventListener('change',preference);
        visible = false;
        sync();
      };
    }
    connectedCallback() {this.start()}
    disconnectedCallback() {this.stop()}
  }
  customElements.define('autumn-lake',AutumnLake);
})();
