(() => {
  'use strict';
  const base = new URL('./', document.currentScript.src);
  const payloadUrl = new URL('portfolio-fcdca7e8f6462550.bin', base);
  const $ = id => document.getElementById(id);
  const form = $('unlock'), pass = $('pass'), toggle = $('reveal'), submit = $('open'), message = $('gate-message');
  // History changes from nested aliases must not rebase the restored sign-in artwork.
  for (const el of document.querySelectorAll('link[href], .locked img[src], .locked source[srcset]')) {
    const attr = el.matches('link') ? 'href' : el.matches('img') ? 'src' : 'srcset';
    const file = el.getAttribute(attr);
    if (file.startsWith('../')) el.setAttribute(attr, new URL(file,location.href).href);
  }
  const locked = document.body.cloneNode(true);
  const label = document.title;
  let opened = null, displayed = null;
  const strings = {
    en: {
      lock:'Lock', lockTitle:'Lock portfolio', music:'Music', listen:'Play music', silence:'Pause music', next:'Next track', failed:'Audio unavailable. Try the next track.',
      tracks:['Afterglow · Piano','Chamber Waltz · Classical','Ignition · Electronic'],
      title:'Hu Meng · Private portfolio', brand:'Private portfolio',
      guide:'Enter your password to access the portfolio.', password:'Password',
      reveal:'Show password', hide:'Hide password', open:'Unlock portfolio', busy:'Unlocking…',
      shield:'AES-256 encrypted', motion:'Motion', move:'Background motion',
      play:'Resume motion', pause:'Pause motion', languages:'Language',
      required:'Enter your password to continue.',
      invalid:'Unable to unlock. Check your password and try again.',
      unavailable:'Unable to load the portfolio. Please reload and try again.',
      secure:'Open this portfolio at its secure HTTPS address.'
    },
    de: {
      title:'Hu Meng · Privates Portfolio', brand:'Privates Portfolio',
      guide:'Bitte geben Sie Ihr Passwort ein.', password:'Passwort',
      reveal:'Passwort anzeigen', hide:'Passwort ausblenden', open:'Portfolio öffnen', busy:'Wird geöffnet…',
      shield:'AES-256-verschlüsselt', motion:'Animation', move:'Hintergrundanimation',
      play:'Animation fortsetzen', pause:'Animation anhalten', languages:'Sprache',
      required:'Bitte geben Sie Ihr Passwort ein.',
      invalid:'Öffnen fehlgeschlagen. Bitte prüfen Sie Ihr Passwort.',
      unavailable:'Laden fehlgeschlagen. Bitte laden Sie die Seite neu.',
      secure:'Öffnen Sie das Portfolio über die sichere HTTPS-Adresse.',
      lock:'Sperren', lockTitle:'Portfolio sperren', music:'Musik', listen:'Musik abspielen', silence:'Musik anhalten', next:'Nächstes Stück', failed:'Audio nicht verfügbar. Nächstes Stück versuchen.',
      tracks:['Nachglühen · Klavier','Kammerwalzer · Klassik','Zündfunke · Elektronik']
    },
    fr: {
      title:'Hu Meng · Portfolio privé', brand:'Portfolio privé',
      guide:'Saisissez votre mot de passe.', password:'Mot de passe',
      reveal:'Afficher le mot de passe', hide:'Masquer le mot de passe', open:'Ouvrir le portfolio', busy:'Ouverture…',
      shield:'Chiffrement AES-256', motion:'Animation', move:'Animation de fond',
      play:'Reprendre l’animation', pause:'Suspendre l’animation', languages:'Langue',
      required:'Veuillez saisir votre mot de passe.',
      invalid:'Accès impossible. Vérifiez votre mot de passe et réessayez.',
      unavailable:'Chargement impossible. Veuillez actualiser la page.',
      secure:'Ouvrez ce portfolio à son adresse HTTPS sécurisée.',
      lock:'Verrouiller', lockTitle:'Verrouiller le portfolio', music:'Musique', listen:'Lire la musique', silence:'Suspendre la musique', next:'Morceau suivant', failed:'Audio indisponible. Essayez le morceau suivant.',
      tracks:['Rémanence · Piano','Valse de chambre · Classique','Étincelle · Électronique']
    },
    es: {
      title:'Hu Meng · Portafolio privado', brand:'Portafolio privado',
      guide:'Introduzca su contraseña para acceder.', password:'Contraseña',
      reveal:'Mostrar contraseña', hide:'Ocultar contraseña', open:'Abrir portafolio', busy:'Abriendo…',
      shield:'Cifrado AES-256', motion:'Animación', move:'Animación de fondo',
      play:'Reanudar la animación', pause:'Pausar la animación', languages:'Idioma',
      required:'Introduzca su contraseña.',
      invalid:'No se pudo abrir. Revise su contraseña e inténtelo de nuevo.',
      unavailable:'No se pudo cargar el portafolio. Recargue la página.',
      secure:'Abra el portafolio desde su dirección HTTPS segura.',
      lock:'Bloquear', lockTitle:'Bloquear portafolio', music:'Música', listen:'Reproducir música', silence:'Pausar música', next:'Siguiente pista', failed:'Audio no disponible. Pruebe la pista siguiente.',
      tracks:['Resplandor · Piano','Vals de cámara · Clásica','Chispa · Electrónica']
    },
    zh: {
      lock:'锁定', lockTitle:'锁定作品集', music:'音乐', listen:'播放音乐', silence:'暂停音乐', next:'下一首', failed:'音频不可用，请尝试下一首。',
      tracks:['余晖 · 钢琴','室内圆舞曲 · 古典','启程 · 电子'],
      title:'Hu Meng · 私人作品集', brand:'私人作品集',
      guide:'请输入密码，访问我的作品集。', password:'密码',
      reveal:'显示密码', hide:'隐藏密码', open:'解锁作品集', busy:'正在解锁…',
      shield:'AES-256 加密', motion:'动效', move:'背景动效',
      play:'开启动效', pause:'暂停动效', languages:'语言',
      required:'请输入密码。',
      invalid:'无法解锁，请检查密码后重试。',
      unavailable:'作品集加载失败，请刷新页面后重试。',
      secure:'请使用安全的 HTTPS 网址访问作品集。'
    }
  };
  let language = 'en', feedback = '', busy = false;
  const words = () => strings[language];
  const say = key => {
    feedback = key;
    message.textContent = words()[key] || '';
  };
  const updateEye = () => {
    toggle.title = pass.type === 'text' ? words().hide : words().reveal;
    toggle.setAttribute('aria-label',toggle.title);
  };
  const hide = () => { pass.type = 'password'; updateEye(); };
  const motion = $('motion'), controls = $('reader-controls'), picker = $('language');
  const musicButton = $('music-toggle'), skipButton = $('music-next');
  // Only non-sensitive display preferences live in the current history entry.
  let muted = history.state?.quiet === true;
  const preferences = () => ({lang:language,quiet:muted});
  const remember = () => history.replaceState(preferences(),'',location.href);
  const player = new Audio();
  player.volume = .24;
  player.preload = 'none';
  const tracks = ['afterglow','waltz','ignition'];
  let track = -1, queue = [], pending = false, waiting = false, error = false, attempt = 0;
  function drawPlayer() {
    const text = words();
    const playing = !player.paused && !player.ended;
    const description = error ? text.failed : playing ? text.silence : text.listen;
    musicButton.dataset.playing = String(playing);
    musicButton.title = description+' · '+text.tracks[track];
    musicButton.setAttribute('aria-label',musicButton.title);
    $('music-label').textContent = text.music;
    skipButton.title = text.next;
    skipButton.setAttribute('aria-label',text.next);
  }
  function selectTrack() {
    if (!queue.length) {
      do {
        queue = tracks.map((_,i)=>i);
        for (let i=queue.length-1; i>0; i--) {
          const j = Math.floor(Math.random()*(i+1));
          [queue[j],queue[i]] = [queue[i],queue[j]];
        }
      } while (queue[0] === track);
    }
    track = queue.shift();
    player.src = new URL('music/'+tracks[track]+'.mp3', base).href;
    error = false;
  }
  async function playMusic() {
    if (muted || pending) return;
    const ticket = ++attempt;
    pending = true;
    error = false;
    waiting = false;
    try {
      await player.play();
    } catch (e) {
      if (ticket !== attempt) return;
      waiting = e.name === 'NotAllowedError';
      error = !waiting && e.name !== 'AbortError';
    } finally {
      if (ticket === attempt) {
        pending = false;
        if (controls.isConnected) drawPlayer();
      }
    }
  }
  function advance() {
    pending = false;
    selectTrack();
    drawPlayer();
    playMusic();
  }
  musicButton.addEventListener('click',()=>{
    if (!player.paused || pending) {
      muted = true;
      attempt++;
      pending = false;
      waiting = false;
      player.pause();
      drawPlayer();
    } else {
      muted = false;
      playMusic();
    }
    remember();
  });
  skipButton.addEventListener('click',()=>{muted=false; remember(); advance();});
  player.addEventListener('ended',()=>{if (!muted) advance();});
  for (const event of ['playing','pause','error']) {
    player.addEventListener(event,()=>{
      if(event==='error') error=true;
      if(controls.isConnected)drawPlayer();
    });
  }
  // Autoplay can require a real gesture. A deliberate pause always wins.
  function retryOnGesture(e) {
    if (!waiting || muted || !e.isTrusted || e.target.closest?.('.player')) return;
    playMusic();
  }
  for (const type of ['pointerup','keydown','click','change']) {
    document.addEventListener(type,retryOnGesture,true);
  }
  window.addEventListener('pagehide',()=>player.pause());
  selectTrack();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const setMotion = active => {
    if (!motion.isConnected) return;
    document.body.classList.toggle('playing',active);
    motion.setAttribute('aria-pressed',String(active));
    motion.title = active ? words().pause : words().play;
  };
  // These bindings are made only after authentication, directly on the existing
  // page. Switching languages keeps filter choices, links and contact drafts intact.
  let bindings = [];
  function translate(s) {
    if (!opened || language==='en') return s;
    const key = s.trim().replace(/\s+/g,' ');
    const exact = opened.locales[key]?.[language];
    if (exact) {
      const text = key===', and' && language!=='zh' ? ' '+exact : exact;
      if(language==='zh')return text;
      return s.replace(/\S(?:[\s\S]*\S)?/,text);
    }
    if (key.includes(': ')) {
      const split = key.indexOf(': ');
      return translate(key.slice(0,split))+(language==='zh'?'：':' – ')+translate(key.slice(split+2));
    }
    if (key.includes(' / ')) return key.split(' / ').map(translate).join(' / ');
    if (language==='zh' && key==='.')return '。';
    if (language==='zh' && key===',')return '、';
    return s;
  }
  function bindPage() {
    bindings = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node=walker.nextNode(); node; node=walker.nextNode()) {
      if (!node.nodeValue.trim() || node.parentElement.closest('script,style,[data-map-summary],[data-map-focus]')) continue;
      bindings.push([node,null,node.nodeValue]);
    }
    for(const el of document.querySelectorAll('[title],[aria-label],[placeholder],[alt]')) {
      for(const attr of ['title','aria-label','placeholder','alt']) {
        if(el.hasAttribute(attr))bindings.push([el,attr,el.getAttribute(attr)]);
      }
    }
  }
  function localizePage() {
    for(const [node,attr,source] of bindings) {
      const value=translate(source);
      if(attr) node.setAttribute(attr,value);
      else node.nodeValue=value;
    }
    document.title=opened.pages[displayed].title.split(' | ').map(translate).join(' | ');
    const lock=$('portfolio-lock');
    lock.textContent=words().lock;
    lock.setAttribute('aria-label',words().lockTitle);
    $('research-map')?.refreshLabels?.();
  }
  const setLanguage = next => {
    language = Object.hasOwn(strings,next) ? next : 'en';
    const text = words();
    document.documentElement.lang = language === 'zh' ? 'zh-Hans' : language;
    picker.value=language;
    picker.setAttribute('aria-label',text.languages);
    $('language-name').textContent=picker.selectedOptions[0].textContent;
    drawPlayer();
    if (opened) {localizePage(); return;}
    document.title = text.title;
    $('brand-name').textContent = text.brand;
    $('gate-guide').textContent = text.guide;
    $('password-label').textContent = text.password;
    pass.placeholder = text.password;
    $('action-text').textContent = busy ? text.busy : text.open;
    $('assurance-text').textContent = text.shield;
    $('motion-name').textContent = text.motion;
    motion.setAttribute('aria-label',text.move);
    motion.title = motion.getAttribute('aria-pressed') === 'true' ? text.pause : text.play;
    updateEye();
    say(feedback);
  };
  picker.addEventListener('change',()=>{setLanguage(picker.value);remember();});
  setLanguage(history.state?.lang);
  playMusic();
  motion.addEventListener('click', () => setMotion(motion.getAttribute('aria-pressed') !== 'true'));
  reduced.addEventListener('change', e => setMotion(!e.matches));

  // Only the independent particles move. Keep the art and text stationary.
  const phone = window.matchMedia('(max-aspect-ratio:9/10)');
  const field = $('motes');
  function arrangeMotes() {
    if (!field.isConnected) return;
    const particles = document.createDocumentFragment();
    const narrow = phone.matches;
    const range = (low,high) => low + Math.random() * (high-low);
    for(let i=0; i<(narrow ? 30 : 68); i++) {
      const dot = document.createElement('i');
      const x = narrow ? range(3,97) : range(34,99);
      const y = narrow ? range(12,50) : range(5,100);
      dot.style.setProperty('--x', x+'%');
      dot.style.setProperty('--y', y+'%');
      dot.style.setProperty('--diameter', range(.9,2.45)+'px');
      dot.style.setProperty('--luma', x>51 || narrow ? range(.3,.87) : .22);
      dot.style.setProperty('--period', range(6,14)+'s');
      dot.style.setProperty('--drift', range(-17,24)+'px');
      dot.style.setProperty('--phase', range(-15,0)+'s');
      particles.appendChild(dot);
    }
    field.replaceChildren(particles);
  }
  phone.addEventListener('change',arrangeMotes);
  arrangeMotes();
  setMotion(!reduced.matches);
  const close = () => {
    player.pause();
    remember();
    opened = null;
    bindings = [];
    displayed = null;
    pass.value = '';
    document.body.replaceWith(locked.cloneNode(true));
    document.getElementById('protected-styles')?.remove();
    document.title = label;
    location.reload();
  };

  // Never save the password, decrypted content or a key to browser storage.
  async function unlock(bytes, password) {
    const header = new TextEncoder().encode('Portfolio-v1');
    const input = new Uint8Array(bytes);
    if (input.length < header.length + 44 || !header.every((b,i) => b === input[i])) throw new Error('Incomplete file');
    const salt = input.slice(header.length, header.length + 16);
    const iv = input.slice(header.length + 16, header.length + 28);
    const cipher = input.slice(header.length + 28);
    const encoded = new TextEncoder().encode(password);
    const material = await crypto.subtle.importKey('raw',encoded,'PBKDF2',false,['deriveKey']);
    encoded.fill(0);
    const key = await crypto.subtle.deriveKey(
      {name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'}, material,
      {name:'AES-GCM',length:256},false,['decrypt']
    );
    const plain = new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:header,tagLength:128},key,cipher));
    try { return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(plain)); }
    finally { plain.fill(0); }
  }

  function resolvePage(url) {
    if (!opened || url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return null;
    let relative = url.pathname.slice(base.pathname.length);
    if (relative === '') relative = 'index.html';
    if (Object.hasOwn(opened.pages,relative)) return relative;
    const alias = relative.replace(/\/(?:index\.html)?$/,'');
    return Object.hasOwn(opened.aliases,alias) ? opened.aliases[alias] : null;
  }

  function position(url) {
    if (url.hash) {
      let id = url.hash.slice(1);
      try { id = decodeURIComponent(id); } catch {}
      const target = document.getElementById(id);
      if (target) {
        if (target.matches('details')) target.open = true;
        const parent = target.closest('details');
        if (parent) parent.open = true;
        target.scrollIntoView();
        if (target.matches('main')) {
          target.tabIndex = -1;
          target.focus({preventScroll:true});
        }
        return;
      }
    }
    window.scrollTo(0,0);
  }

  function render() {
    const url = new URL(location.href);
    const route = resolvePage(url);
    if (!route) { close(); return; }
    // The original pages use relative links from the site's root.
    if (url.pathname.slice(base.pathname.length).includes('/')) {
      url.pathname = base.pathname + route;
      history.replaceState(preferences(),'',url);
    }
    if (route !== displayed) {
      const current = opened.pages[route];
      const template = document.createElement('template');
      template.innerHTML = current.body;
      document.body.replaceChildren(template.content);
      document.body.removeAttribute('class');
      document.title = current.title;
      displayed = route;
      const brand = document.querySelector('.site-header .brand');
      const row = document.createElement('div');
      row.className = 'protected-top';
      brand.before(row);
      const lock = document.createElement('button');
      lock.type = 'button';
      lock.id = 'portfolio-lock';
      lock.textContent = 'Lock';
      lock.setAttribute('aria-label','Lock portfolio');
      lock.addEventListener('click',close);
      if (route === 'profile.html') {
        $('research-map').translateLabel = translate;
        const script = document.createElement('script');
        script.textContent = opened.map;
        document.body.append(script);
        script.remove();
      }
      bindPage();
      row.append(brand,controls,lock);
      localizePage();
      const main = document.querySelector('main');
      main.tabIndex = -1;
      main.focus({preventScroll:true});
    }
    position(url);
  }

  toggle.addEventListener('click', () => {
    if (pass.type === 'password') {
      pass.type = 'text';
      updateEye();
    } else hide();
    pass.focus();
  });
  pass.addEventListener('input', () => { say(''); pass.removeAttribute('aria-invalid'); });
  document.addEventListener('click', e => {
    if (!opened || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    const url = new URL(a.href,location.href);
    if (!resolvePage(url)) return;
    e.preventDefault();
    if (location.href !== url.href) history.pushState(preferences(),'',url);
    render();
  });
  window.addEventListener('popstate', () => { if (opened) render(); });
  window.addEventListener('pagehide', () => {
    pass.value = '';
    if (!opened) return;
    opened = null;
    bindings = [];
    displayed = null;
    document.body.replaceWith(locked.cloneNode(true));
    document.getElementById('protected-styles')?.remove();
    document.title = label;
  });
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (submit.disabled) return;
    if (!pass.value) {
      say('required');
      pass.setAttribute('aria-invalid','true');
      pass.focus();
      return;
    }
    busy = true;
    submit.disabled = true;
    toggle.disabled = true;
    $('action-text').textContent = words().busy;
    hide();
    say('');
    let secret = pass.value;
    pass.value = '';
    pass.disabled = true;
    let loading = true;
    try {
      const response = await fetch(payloadUrl,{credentials:'omit',cache:'no-store',redirect:'error'});
      if (!response.ok) throw new Error('Unavailable release');
      const binary = await response.arrayBuffer();
      loading = false;
      const content = await unlock(binary,secret);
      secret = '';
      opened = content;
      field.replaceChildren();
      const style = document.createElement('style');
      style.id = 'protected-styles';
      style.textContent = opened.style;
      document.head.appendChild(style);
      render();
    } catch {
      if (opened) { close(); return; }
      pass.disabled = false;
      pass.setAttribute('aria-invalid', 'true');
      say(loading ? 'unavailable' : 'invalid');
      pass.focus();
    } finally {
      secret = '';
      busy = false;
      if (submit.isConnected) $('action-text').textContent = words().open;
      submit.disabled = false;
      toggle.disabled = false;
    }
  });
  if (!window.isSecureContext || !globalThis.crypto?.subtle || location.protocol === 'file:') {
    say('secure');
    return;
  }
  say('');
  submit.disabled = false;
})();
