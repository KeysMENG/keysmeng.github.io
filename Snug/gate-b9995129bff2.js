(() => {
  'use strict';
  const base = new URL('./', document.currentScript.src);
  const payloadUrl = new URL('portfolio-9c9edb4013cab866.bin', base);
  const $ = id => document.getElementById(id);
  const form = $('unlock'), pass = $('pass'), toggle = $('reveal'), submit = $('open'), message = $('gate-message');
  // Keep the lock screen independent of the active reader view.
  for (const el of document.querySelectorAll('link[href], .locked img[src], .locked source[srcset]')) {
    const attr = el.matches('link') ? 'href' : el.matches('img') ? 'src' : 'srcset';
    const file = el.getAttribute(attr);
    if (!file.startsWith('https://')) el.setAttribute(attr, new URL(file,location.href).href);
  }
  const locked = document.body.cloneNode(true);
  const label = document.title;
  const ownerName = $('gate-title').textContent.trim();
  let opened = null, displayed = null;
  let allowAuto;
  const detachExtras = () => $('institutions')?.dispose?.();
  const strings = {
    en: {
      lock:'Lock', lockTitle:'Lock portfolio', music:'Music', listen:'Play music', silence:'Pause music', next:'Next track', failed:'Audio unavailable. Try the next track.',
      tracks:['Afterglow · Piano','Chamber Waltz · Classical','Ignition · Electronic'],

      password:'Password',
      reveal:'Show password', hide:'Hide password', open:'Unlock portfolio', busy:'Unlocking…',
      shield:'AES-256 encrypted', motion:'Motion', move:'Background motion',
      play:'Resume motion', pause:'Pause motion', languages:'Language',
      required:'Enter your password to continue.',
      invalid:'Unable to unlock. Check your password and try again.',
      loading:'Loading portfolio…', slow:'Still loading. This may take a moment.', cancel:'Cancel',
      unavailable:'Download interrupted. Check your connection and try again.',
      secure:'Open this portfolio at its secure HTTPS address.'
    },
    de: {

      password:'Passwort',
      reveal:'Passwort anzeigen', hide:'Passwort ausblenden', open:'Portfolio öffnen', busy:'Wird geöffnet…',
      shield:'AES-256-verschlüsselt', motion:'Animation', move:'Hintergrundanimation',
      play:'Animation fortsetzen', pause:'Animation anhalten', languages:'Sprache',
      required:'Bitte geben Sie Ihr Passwort ein.',
      invalid:'Öffnen fehlgeschlagen. Bitte prüfen Sie Ihr Passwort.',
      loading:'Portfolio wird geladen…', slow:'Das Laden dauert etwas länger.', cancel:'Abbrechen',
      unavailable:'Download unterbrochen. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
      secure:'Öffnen Sie das Portfolio über die sichere HTTPS-Adresse.',
      lock:'Sperren', lockTitle:'Portfolio sperren', music:'Musik', listen:'Musik abspielen', silence:'Musik anhalten', next:'Nächstes Stück', failed:'Audio nicht verfügbar. Nächstes Stück versuchen.',
      tracks:['Nachglühen · Klavier','Kammerwalzer · Klassik','Zündfunke · Elektronik']
    },
    fr: {

      password:'Mot de passe',
      reveal:'Afficher le mot de passe', hide:'Masquer le mot de passe', open:'Ouvrir le portfolio', busy:'Ouverture…',
      shield:'Chiffrement AES-256', motion:'Animation', move:'Animation de fond',
      play:'Reprendre l’animation', pause:'Suspendre l’animation', languages:'Langue',
      required:'Veuillez saisir votre mot de passe.',
      invalid:'Accès impossible. Vérifiez votre mot de passe et réessayez.',
      loading:'Chargement du portfolio…', slow:'Le chargement prend un peu de temps.', cancel:'Annuler',
      unavailable:'Téléchargement interrompu. Vérifiez votre connexion et réessayez.',
      secure:'Ouvrez ce portfolio à son adresse HTTPS sécurisée.',
      lock:'Verrouiller', lockTitle:'Verrouiller le portfolio', music:'Musique', listen:'Lire la musique', silence:'Suspendre la musique', next:'Morceau suivant', failed:'Audio indisponible. Essayez le morceau suivant.',
      tracks:['Rémanence · Piano','Valse de chambre · Classique','Étincelle · Électronique']
    },
    es: {

      password:'Contraseña',
      reveal:'Mostrar contraseña', hide:'Ocultar contraseña', open:'Abrir portafolio', busy:'Abriendo…',
      shield:'Cifrado AES-256', motion:'Animación', move:'Animación de fondo',
      play:'Reanudar la animación', pause:'Pausar la animación', languages:'Idioma',
      required:'Introduzca su contraseña.',
      invalid:'No se pudo abrir. Revise su contraseña e inténtelo de nuevo.',
      loading:'Cargando el portafolio…', slow:'La carga tarda un poco más.', cancel:'Cancelar',
      unavailable:'Se interrumpió la descarga. Compruebe su conexión y vuelva a intentarlo.',
      secure:'Abra el portafolio desde su dirección HTTPS segura.',
      lock:'Bloquear', lockTitle:'Bloquear portafolio', music:'Música', listen:'Reproducir música', silence:'Pausar música', next:'Siguiente pista', failed:'Audio no disponible. Pruebe la pista siguiente.',
      tracks:['Resplandor · Piano','Vals de cámara · Clásica','Chispa · Electrónica']
    },
    zh: {
      lock:'锁定', lockTitle:'锁定作品集', music:'音乐', listen:'播放音乐', silence:'暂停音乐', next:'下一首', failed:'音频不可用，请尝试下一首。',
      tracks:['余晖 · 钢琴','室内圆舞曲 · 古典','启程 · 电子'],

      password:'密码',
      reveal:'显示密码', hide:'隐藏密码', open:'解锁作品集', busy:'正在解锁…',
      shield:'AES-256 加密', motion:'动效', move:'背景动效',
      play:'开启动效', pause:'暂停动效', languages:'语言',
      required:'请输入密码。',
      invalid:'无法解锁，请检查密码后重试。',
      loading:'正在加载作品集…', slow:'仍在加载，请稍候。', cancel:'取消',
      unavailable:'作品集下载中断，请检查网络后重试。',
      secure:'请使用安全的 HTTPS 网址访问作品集。'
    }
  };
  const cancelDownload = $('cancel-download');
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
  // Keep reader paths in memory only. A history entry carries an opaque number.
  const views = new Map();
  let sequence = 0, view = 0;
  let muted = history.state?.quiet === true;
  const preferences = () => ({lang:language,quiet:muted,view});
  const remember = () => {
    try { history.replaceState(preferences(),'',base); }
    catch (e) { if(e.name!=='SecurityError')throw e; }
  };
  // Keep a single, gesture-authorized media element alive through unlock and navigation.
  const player = new Audio();
  const tracks = ["music/afterglow-d305cb7117fe.mp3","music/waltz-5d6cbf6802d0.mp3","music/ignition-5c3e79f31def.mp3"];
  player.volume = .29;
  player.preload = muted ? 'none' : 'auto';
  const cache = new Map(), inflight = new Map();
  let track = -1, queue = [], pending = false, waiting = false, error = false;
  let attempt = 0, switching = false, offline = false, advancing = 0;
  function drawPlayer() {
    const text = words();
    const playing = !player.paused && !player.ended && !error;
    const busy = (pending || (playing && player.readyState < 3)) && !muted;
    const description = error ? text.failed : (playing || pending) ? text.silence : text.listen;
    musicButton.dataset.playing = String(playing || pending);
    musicButton.setAttribute('aria-busy', String(busy));
    musicButton.title = description+' · '+text.tracks[track];
    musicButton.setAttribute('aria-label',musicButton.title);
    $('music-label').textContent = text.music;
    skipButton.title = text.next;
    skipButton.setAttribute('aria-label',text.next);
    skipButton.setAttribute('aria-busy',String(switching));
  }
  function fillQueue() {
    if (queue.length) return;
    do {
      queue = tracks.map((_,i)=>i);
      for (let i=queue.length-1; i>0; i--) {
        const j = Math.floor(Math.random()*(i+1));
        [queue[j],queue[i]] = [queue[i],queue[j]];
      }
    } while (queue[0] === track);
  }
  const trackUrl = n => new URL(tracks[n],base).href;
  // Limit speculative bytes on slow connections. Only the three existing music
  // files are eligible. Speech and the offline player use their native path.
  let musicFeed;
  function attachMusicFeed() {
    if (musicFeed || player.src.startsWith('blob:') || !document.body.classList.contains('locked') ||
        !window.MediaSource?.isTypeSupported?.('audio/mpeg')) return;
    const url = trackUrl(track), source = new MediaSource(), objectURL = URL.createObjectURL(source);
    const events = new AbortController(), options = {signal:events.signal};
    let buffer, position = 0, total = Infinity, request;
    function stopRequest() {
      request?.abort();
      request = null;
    }
    function dispose() {
      events.abort();
      stopRequest();
      URL.revokeObjectURL(objectURL);
      musicFeed = undefined;
    }
    function nativePlayback() {
      if (events.signal.aborted) return;
      const time = player.currentTime;
      dispose();
      player.src = url;
      if (time > 0) player.currentTime = time;
      if (!muted && !offline) player.play().catch(() => {});
    }
    async function fill() {
      if (events.signal.aborted || muted || offline || player.paused || request ||
          source.readyState !== 'open' || !buffer || buffer.updating) return;
      if (position === total) { source.endOfStream(); return; }
      const ranges = player.buffered;
      if (ranges.length && ranges.end(ranges.length - 1) - player.currentTime > 6) return;
      const next = Math.min(position + 131072, total) - 1;
      const active = request = new AbortController();
      const timer = setTimeout(() => active.abort(), 25000);
      try {
        const result = await fetch(url, {
          credentials:'omit', redirect:'error', priority:'low', signal:active.signal,
          headers:{Range:'bytes=' + position + '-' + next}
        });
        const range = /^bytes (\d+)-(\d+)\/(\d+)$/.exec(result.headers.get('content-range'));
        if (result.status !== 206 || !range || +range[1] !== position ||
            +range[2] !== next || +range[3] >= 4000000 || +range[3] <= next ||
            (position && total !== +range[3])) {
          active.abort();
          if (request === active) nativePlayback();
          return;
        }
        const bytes = await result.arrayBuffer();
        if (request !== active || active.signal.aborted) return;
        if (bytes.byteLength !== next + 1 - position) return nativePlayback();
        total = +range[3];
        buffer.appendBuffer(bytes);
        position += bytes.byteLength;
      } catch {
        if (request === active) nativePlayback();
      } finally {
        clearTimeout(timer);
        if (request === active) request = null;
      }
    }
    source.addEventListener('sourceopen',() => {
      try {
        buffer = source.addSourceBuffer('audio/mpeg');
        buffer.addEventListener('updateend',fill,options);
        buffer.addEventListener('error',nativePlayback,options);
        fill();
      } catch { nativePlayback(); }
    },{...options,once:true});
    player.addEventListener('timeupdate',fill,options);
    player.addEventListener('play',fill,options);
    musicFeed = {dispose,stopRequest,complete:() => position === total};
    player.src = objectURL;
  }
  function selectTrack() {
    musicFeed?.dispose();
    fillQueue();
    track=queue.shift();
    error=false;
    player.src=cache.get(track)||trackUrl(track);
    fillQueue();
  }
  // The first track streams. Preload the next complete recording once, then reuse
  // its bytes for that visit. Only the three public tracks are eligible.
  function prepareNext() {
    const id = queue[0];
    if (offline || muted || cache.has(id) || inflight.has(id)) return;
    const ctrl = new AbortController();
    const limit = setTimeout(()=>ctrl.abort(),30000);
    const ready=fetch(trackUrl(id),{signal:ctrl.signal,credentials:'omit',redirect:'error',priority:'low'})
      .then(async res=>{
        if(res.status!==200) return;
        const bytes=await res.blob();
        if(!offline && bytes.size>100000 && bytes.size<4000000 && bytes.type.startsWith('audio/')) {
          cache.set(id,URL.createObjectURL(bytes));
        }
      })
      .catch(()=>{}) // On a failed preload the media element still has its streaming URL.
      .finally(()=>{clearTimeout(limit);inflight.delete(id)});
    inflight.set(id,{ready,ctrl});
  }
  let interrupted = null;
  async function playMusic() {
    if (offline || muted || pending) return;
    const ticket = ++attempt;
    pending = true;
    error = waiting = false;
    if (interrupted && !player.hasAttribute('src')) {
      player.src=cache.get(track)||trackUrl(track);
      if (interrupted.track===track && interrupted.position>0) player.currentTime=interrupted.position;
    }
    if (player.error) {
      musicFeed?.dispose();
      player.src=trackUrl(track);
    } else if (!interrupted) {
      try { attachMusicFeed(); }
      catch { musicFeed?.dispose(); player.src=trackUrl(track); }
    }
    interrupted=null;
    player.preload='auto';
    try {
      const promise=player.play();
      drawPlayer();
      await promise;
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
  function pauseMusic() {
    attempt++;
    advancing++;
    pending = waiting = switching = false;
    player.pause();
    musicFeed?.stopRequest();
    // An HTML media pause alone can keep downloading the entire soundtrack.
    for (const item of inflight.values()) item.ctrl.abort();
    if (!offline && player.hasAttribute('src') && player.networkState===player.NETWORK_LOADING &&
        !player.src.startsWith('blob:')) {
      interrupted={track,position:player.currentTime};
      player.removeAttribute('src');
      player.preload='none';
      player.load();
    }
    if (controls.isConnected) drawPlayer();
  }
  async function advance() {
    if (switching || offline || muted) return;
    const ticket=++advancing;
    const warming=inflight.get(queue[0]);
    // A quick tap on Next during startup shouldn't interrupt the current music
    // while the next recording is still downloading.
    if(warming && !player.paused && !player.ended && !error && !cache.has(queue[0])) {
      switching=true;
      drawPlayer();
      await warming.ready;
      if(offline || muted || ticket!==advancing) return;
    }
    switching = pending = false;
    attempt++;
    selectTrack();
    playMusic();
  }
  musicButton.addEventListener('click',()=>{
    if ((!player.paused && !error) || pending || switching) {
      muted=true;
      pauseMusic();
    } else {
      muted=false;
      playMusic();
    }
    remember();
  });
  skipButton.addEventListener('click',()=>{muted=false;remember();advance()});
  player.addEventListener('ended',()=>{if(!muted) advance()});
  // Warm the next track only near the end of the current one.
  let preparedAttempt=-1;
  player.addEventListener('timeupdate',()=>{
    if ((!musicFeed || musicFeed.complete()) && !player.paused && !muted && !offline &&
        player.duration-player.currentTime<12 &&
        preparedAttempt!==attempt) {
      preparedAttempt=attempt;
      prepareNext();
    }
  });
  for(const event of ['playing','pause','error','waiting','canplay']) {
    player.addEventListener(event,()=>{
      if(event==='error' && player.error) error=true;
      if(controls.isConnected)drawPlayer();
    });
  }
  function retryOnGesture(e) {
    if (offline || muted || pending || !e.isTrusted || e.target.closest?.('.player')) return;
    if (waiting || (player.paused && !error && !player.ended)) playMusic();
  }
  for (const type of ['pointerup','keydown','click','change']) {
    document.addEventListener(type,retryOnGesture,true);
  }
  function releasePlayer() {
    offline=true;
    pauseMusic();
    musicFeed?.dispose();
    for(const job of inflight.values())job.ctrl.abort();
    for(const url of cache.values())URL.revokeObjectURL(url);
    cache.clear();
  }
  window.addEventListener('pagehide',releasePlayer);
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
    if (!opened) return s;
    const key = s.trim().replace(/\s+/g,' ');
    const exact = opened.editorial?.[key]?.[language] ?? opened.locales[key]?.[language];
    if (language==='en' && !exact) return s;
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
    for(const heading of document.querySelectorAll('.welcome-card h1,.site-header .brand,.footer strong')){
      heading.textContent=ownerName;
    }
    const navButton=$('reader-menu');
    if(navButton)navButton.textContent=({en:'Menu',de:'Menü',fr:'Menu',es:'Menú',zh:'菜单'})[language];
    const lock=$('portfolio-lock');
    lock.textContent=words().lock;
    lock.setAttribute('aria-label',words().lockTitle);
    $('research-map')?.refreshLabels?.();
    $('institutions')?.refreshLabels?.();
  }
  // Independent of unlock, navigation and audio. Only a visible, locked entry
  // can initiate a visit. No URL, form value, identifier or referrer is submitted.
  const audienceView = (() => {
    const host = $('audience');
    if (!host || base.href !== 'https://keysmeng.github.io/Snug/' || window.top !== window.self) return null;
    const endpoint = 'https://jdqkitgmjnprmurubcro.supabase.co/rest/v1/rpc/';
    const client = 'sb_publishable_BqWcV34Xu9cc2I6QJIJURQ_sL4Ryug2';
    const labels = {
      "en": [
        "Portfolio visits",
        "Countries and regions",
        "Locations appear after five visits from the same country or region.",
        "Counts by location round down to the nearest five.",
        "How visits are counted",
        "We estimate one visit per browser and network each day (UTC). Supabase processes the network address and browser information to identify repeat visits and estimate the country. The counter uses no tracking cookies and receives no passwords or private page details.",
        "Close",
        "Loading…",
        "Count unavailable",
        "View the total without counting this visit"
      ],
      "de": [
        "Besuche im Portfolio",
        "Länder und Regionen",
        "Länder und Regionen erscheinen ab fünf Besuchen.",
        "Die Werte je Standort sind auf das nächste Vielfache von fünf abgerundet.",
        "Wie wir Besuche zählen",
        "Pro Browser und Netzwerk zählen wir schätzungsweise einen Besuch am Tag (UTC). Supabase verarbeitet die IP-Adresse und Browserdaten, um wiederholte Besuche zu erkennen und das Land zu schätzen. Der Zähler verwendet keine Tracking-Cookies und erhält weder Passwörter noch Angaben zu privaten Seiten.",
        "Schließen",
        "Wird geladen…",
        "Anzahl nicht verfügbar",
        "Gesamtzahl anzeigen, ohne diesen Besuch zu zählen"
      ],
      "fr": [
        "Visites du portfolio",
        "Pays et régions",
        "Les pays et régions apparaissent à partir de cinq visites.",
        "Les chiffres par lieu sont arrondis au multiple de cinq inférieur.",
        "Comment les visites sont comptées",
        "Nous estimons une visite par navigateur et par réseau chaque jour (UTC). Supabase traite l’adresse IP et les données du navigateur pour repérer les visites répétées et estimer le pays. Le compteur n’utilise aucun cookie de suivi et ne reçoit ni mot de passe ni information sur les pages privées.",
        "Fermer",
        "Chargement…",
        "Nombre indisponible",
        "Voir le total sans compter cette visite"
      ],
      "es": [
        "Visitas al portafolio",
        "Países y regiones",
        "Cada país o región aparece a partir de cinco visitas.",
        "Las cifras por ubicación se redondean hacia abajo a múltiplos de cinco.",
        "Cómo contamos las visitas",
        "Estimamos una visita por navegador y red al día (UTC). Supabase procesa la dirección IP y los datos del navegador para detectar visitas repetidas y estimar el país. El contador no usa cookies de seguimiento ni recibe contraseñas o datos de páginas privadas.",
        "Cerrar",
        "Cargando…",
        "Recuento no disponible",
        "Ver el total sin contar esta visita"
      ],
      "zh": [
        "作品集访问量",
        "国家和地区",
        "同一国家或地区累计达到 5 次访问后才会显示。",
        "各地访问量按 5 次为一组向下取整。",
        "访问量如何统计",
        "同一网络和浏览器每天（UTC）估算为一次访问。Supabase 处理网络地址和浏览器信息，用于识别重复访问并估算所在国家或地区。计数器不使用跟踪 Cookie，也不会接收密码或私密页面信息。",
        "关闭",
        "正在加载…",
        "暂时无法获取访问量",
        "仅查看总数，不计入本次访问"
      ]
    };
    const trigger = host.querySelector('summary');
    const box = $('audience-panel'), info = $('audience-help'), exit = $('audience-close');
    const total = $('audience-count'), stat = $('audience-stat'), list = $('audience-list');
    const muted = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
    let state = muted ? 'private' : 'loading', report = null, started = false, disposed = false;
    const controller = new AbortController(), opts = {signal:controller.signal};
    const canShow = () => !disposed && host.isConnected && !opened && document.body.classList.contains('locked');
    function draw() {
      if (!canShow()) return;
      const [title,places,empty,bands,why,policy,close,pending,unavailable,privateNotice] = labels[language];
      const locale = document.documentElement.lang;
      const n = new Intl.NumberFormat(locale);
      $('audience-heading').textContent=title;
      $('audience-place').textContent=places;
      exit.setAttribute('aria-label',close);
      info.querySelector('span').textContent=why;
      info.querySelector('p').textContent=policy;
      $('audience-geography').hidden=!report;
      const split=$('visit-split'), source=$('wix-audit');
      if (split && source) {
        const {wix,current,wixReports,wixViews}=report||{};
        const verified=[wix,current,wixReports,wixViews].every(v=>Number.isSafeInteger(v)&&v>=0)
          && wixReports>0 && wixViews>=wix && wix+current===report.total;
        split.hidden=source.hidden=!verified;
        if (verified) {
          $('wix-count').textContent=n.format(wix);
          $('snug-count').textContent=n.format(current);
          $('report-number').textContent=n.format(wixReports);
          $('wix-view-number').textContent=n.format(wixViews);
        }
      }
      const text=report?n.format(report.total):state==='private'?privateNotice:state==='loading'?pending:unavailable;
      trigger.setAttribute('aria-label',title+' · '+text);
      trigger.title=title+' · '+text;
      total.textContent=report ? (report.total>=10000 ?
        new Intl.NumberFormat(locale,{notation:'compact',maximumFractionDigits:1}).format(report.total) : text) : '–';
      if (!report) {stat.textContent=text;return}
      const digits=document.createElement('strong');
      digits.textContent=text;
      stat.replaceChildren(digits);
      let names;
      try {names=new Intl.DisplayNames([locale],{type:'region',fallback:'none'})} catch {}
      const rows=[];
      for (const [code,visits] of report.countries) {
        const row=document.createElement('li'),caption=document.createElement('span');
        const location=document.createElement('b'),value=document.createElement('em'),bar=document.createElement('i');
        location.textContent=names?.of(code)||code;
        value.textContent=n.format(visits)+'+';
        caption.append(location,value);
        bar.setAttribute('aria-hidden','true');
        bar.style.setProperty('--share',String(100*visits/report.countries[0][1])+'%');
        row.append(caption,bar);
        rows.push(row);
      }
      list.replaceChildren(...rows);
      $('audience-rule').textContent=rows.length?bands:empty;
    }
    function validate(value){
      if(!Number.isSafeInteger(value?.total)||value.total<0||!Array.isArray(value.countries)||value.countries.length>250) throw Error();
      const seen=new Set();
      let remaining=value.total,last=remaining;
      for(const row of value.countries){
        if(!Array.isArray(row)||row.length!==2)throw Error();
        const [code,v]=row;
        if(typeof code!=='string'||!/^[A-Z]{2}$/.test(code)||seen.has(code)||!Number.isSafeInteger(v)||v<5||v%5||v>last||v>remaining) throw Error();
        seen.add(code); remaining-=v; last=v;
      }
      return value;
    }
    async function load(readOnly) {
      if(started || !canShow() || document.visibilityState!=='visible')return;
      started=true;state='loading';draw();
      const request=new AbortController();
      const timer=setTimeout(()=>request.abort(),7200);
      controller.signal.addEventListener('abort',()=>request.abort(),{once:true});
      try{
        const res=await fetch(endpoint+(readOnly?'portfolio_summary':'portfolio_visit'),{
          method:'POST',headers:{apikey:client,'Content-Type':'application/json'},body:'{}',mode:'cors',
          referrerPolicy:'no-referrer',credentials:'omit',redirect:'error',cache:'no-store',
          priority:'low',signal:request.signal
        });
        if(!res.ok||!res.headers.get('Content-Type')?.includes('application/json'))throw Error();
        const raw=await res.text();
        if(raw.length>8192)throw Error();
        report=validate(JSON.parse(raw));
        state='ready';
      }catch{state='unavailable'}
      finally{clearTimeout(timer);draw()}
    }
    function collapse(){host.open=false;trigger.focus({preventScroll:true})}
    host.addEventListener('toggle',()=>{
      if(host.open){if(muted)load(true)}
      else {info.open=false;box.scrollTop=0}
    },opts);
    exit.addEventListener('click',collapse,opts);
    document.addEventListener('pointerdown',e=>{if(host.open&&!host.contains(e.target))host.open=false},opts);
    document.addEventListener('focusin',e=>{if(host.open&&!host.contains(e.target))host.open=false},opts);
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&host.open){e.preventDefault();collapse()}},opts);
    const start=()=>{if(!muted)load(false)};
    document.addEventListener('visibilitychange',start,opts);
    function release(){disposed=true;controller.abort();report=null}
    window.addEventListener('pagehide',release,{once:true,signal:controller.signal});
    host.hidden=false;
    return {draw,start,release};
  })();
  const publication = {"en":{"biomaterials":"Biomaterials","microfluidics":"Microfluidics","tissues":"Tissue models","title":"Keys Tiger Hu MENG | Research Portfolio","description":"Official research portfolio of Keys Tiger Hu MENG, covering biomaterials, microfluidics and tissue models. A password is required for full access.","brand":"Research portfolio","guide":"Enter the password shared with you.","password":"Password","reveal":"Show password","open":"Unlock portfolio","music":"Music","listen":"Play music","next":"Next track","languages":"Language","shield":"AES-256 encrypted","motion":"Motion","move":"Background motion","nojs":"Enable JavaScript to unlock this portfolio.","alt":"A silhouette with a luminous DNA helix","locale":"en_US","topics":"Biomaterials · Microfluidics · Tissue models"},"de":{"biomaterials":"Biomaterialien","microfluidics":"Mikrofluidik","tissues":"Gewebemodelle","title":"Keys Tiger Hu MENG | Forschungsportfolio","description":"Das Forschungsportfolio von Keys Tiger Hu MENG zu Biomaterialien, Mikrofluidik und Gewebemodellen. Der vollständige Inhalt ist passwortgeschützt.","brand":"Forschung","guide":"Geben Sie das erhaltene Passwort ein.","password":"Passwort","reveal":"Passwort anzeigen","open":"Portfolio öffnen","music":"Musik","listen":"Musik abspielen","next":"Nächstes Stück","languages":"Sprache","shield":"AES-256-verschlüsselt","motion":"Animation","move":"Hintergrundanimation","nojs":"Zum Öffnen des Portfolios JavaScript aktivieren.","alt":"Silhouette mit leuchtender DNA-Helix","locale":"de_DE","topics":"Biomaterialien · Mikrofluidik · Gewebemodelle"},"fr":{"biomaterials":"Biomatériaux","microfluidics":"Microfluidique","tissues":"Modèles tissulaires","title":"Keys Tiger Hu MENG | Travaux de recherche","description":"Travaux de recherche de Keys Tiger Hu MENG sur les biomatériaux, la microfluidique et les modèles tissulaires. Un mot de passe donne accès au contenu complet.","brand":"Recherche","guide":"Saisissez le mot de passe reçu.","password":"Mot de passe","reveal":"Afficher le mot de passe","open":"Ouvrir le portfolio","music":"Musique","listen":"Lire la musique","next":"Morceau suivant","languages":"Langue","shield":"Chiffrement AES-256","motion":"Animation","move":"Animation de fond","nojs":"Activez JavaScript pour ouvrir ce portfolio.","alt":"Silhouette devant une hélice d’ADN lumineuse","locale":"fr_FR","topics":"Biomatériaux · Microfluidique · Modèles tissulaires"},"es":{"biomaterials":"Biomateriales","microfluidics":"Microfluídica","tissues":"Modelos de tejidos","title":"Keys Tiger Hu MENG | Investigación","description":"Investigación de Keys Tiger Hu MENG sobre biomateriales, microfluídica y modelos de tejidos. El acceso completo requiere contraseña.","brand":"Investigación","guide":"Introduzca la contraseña que recibió.","password":"Contraseña","reveal":"Mostrar contraseña","open":"Abrir portafolio","music":"Música","listen":"Reproducir música","next":"Siguiente pista","languages":"Idioma","shield":"Cifrado AES-256","motion":"Animación","move":"Animación de fondo","nojs":"Active JavaScript para abrir el portafolio.","alt":"Silueta junto a una hélice de ADN luminosa","locale":"es_ES","topics":"Biomateriales · Microfluídica · Modelos de tejidos"},"zh":{"biomaterials":"生物材料","microfluidics":"微流控","tissues":"组织模型","title":"Keys Tiger Hu MENG | 科研作品集","description":"Keys Tiger Hu MENG 的科研作品集，涵盖生物材料、微流控与组织模型。查看完整内容需要访问密码。","brand":"科研作品集","guide":"请输入收到的访问密码。","password":"密码","reveal":"显示密码","open":"解锁作品集","music":"音乐","listen":"播放音乐","next":"下一首","languages":"语言","shield":"AES-256 加密","motion":"动效","move":"背景动效","nojs":"请启用 JavaScript 以解锁作品集。","alt":"人物剪影与发光的 DNA 双螺旋","locale":"zh_CN","topics":"生物材料 · 微流控 · 组织模型"}};
  function translateMetadata(){
    const copy=publication[language];
    const illustration=document.querySelector('.scene img');
    if(illustration) illustration.alt=copy.alt;
    const fields = {
      'description':copy.description,'og:title':copy.title,'og:description':copy.description,
      'og:locale':copy.locale,'og:image:alt':copy.alt,'twitter:title':copy.title,
      'twitter:description':copy.description,'twitter:image:alt':copy.alt
    };
    for (const [k,v] of Object.entries(fields)) {
      const meta=document.querySelector('meta[name="'+k+'"],meta[property="'+k+'"]');
      if (meta) meta.content=v;
    }
    const schema=document.querySelector('script[type="application/ld+json"]');
    const profile=JSON.parse(schema.textContent);
    Object.assign(profile,{name:copy.title,inLanguage:document.documentElement.lang,description:copy.description});
    profile.mainEntity.knowsAbout=[copy.biomaterials,copy.microfluidics,copy.tissues];
    schema.textContent=JSON.stringify(profile);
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
    document.title = publication[language].title;
    translateMetadata();
    audienceView?.draw();
    $('brand-name').textContent = publication[language].brand;
    $('gate-guide').textContent = publication[language].topics;
    $('reader-note').textContent = publication[language].guide;
    $('password-label').textContent = text.password;
    pass.placeholder = text.password;
    $('action-text').textContent = busy ? text.busy : text.open;
    cancelDownload.textContent = text.cancel;
    $('assurance-text').textContent = text.shield;
    $('motion-name').textContent = text.motion;
    motion.setAttribute('aria-label',text.move);
    motion.title = motion.getAttribute('aria-pressed') === 'true' ? text.pause : text.play;
    updateEye();
    say(feedback);
  };
  picker.addEventListener('change',()=>{setLanguage(picker.value);remember();});
  setLanguage(history.state?.lang || picker.value);
  remember();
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
    detachExtras();
    releasePlayer();
    views.clear();
    view=0;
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
    if (!relative) return 'index.html';
    if (Object.hasOwn(opened.pages,relative)) return relative;
    const alias = relative.replace(/\/(?:index\.html)?$/,'');
    return Object.hasOwn(opened.aliases,alias) ? opened.aliases[alias] : null;
  }

  // Private destinations are valid only in this unlocked tab. A copied link
  // or a new tab must use the public address and ask for the password again.
  const readerLinks = new WeakMap();
  function prepareNavigation(fragment) {
    for (const a of fragment.querySelectorAll('a[href]:not([download])')) {
      const raw = a.getAttribute('href');
      if (raw.startsWith('#')) continue;
      const url = new URL(raw,base);
      const route = resolvePage(url);
      if (!route) continue;
      readerLinks.set(a,{route,hash:url.hash});
      a.href = base.href;
    }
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

  function navigate(route,hash='',replace=false) {
    const prev=views.get(view);
    if (!prev || prev.route!==route || prev.hash!==hash) {
      view=++sequence;
      views.set(view,{route,hash});
      if (replace) remember();
      else history.pushState(preferences(),'',base);
    }
    render();
  }
  function render() {
    const url=views.get(view) || {route:'index.html',hash:''};
    const route=url.route;
    if (route !== displayed) {
      detachExtras();
      const current = opened.pages[route];
      const template = document.createElement('template');
      template.innerHTML = current.body;
      prepareNavigation(template.content);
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
      const nav=document.querySelector('.site-header nav');
      const toggleNav=document.createElement('button');
      toggleNav.id='reader-menu';
      toggleNav.type='button';
      nav.id='reader-nav';
      toggleNav.setAttribute('aria-controls',nav.id);
      toggleNav.setAttribute('aria-expanded','false');
      row.append(brand,toggleNav,controls,lock);
      const more=nav.querySelector('details');
      const setMenu=on=>{
        toggleNav.setAttribute('aria-expanded',String(on));
        nav.classList.toggle('menu-open',on);
        if(!on && more) more.open=false;
      };
      toggleNav.addEventListener('click',e=>{
        const opening=!nav.classList.contains('menu-open');
        setMenu(opening);
        if(opening && !e.detail)nav.querySelector('a')?.focus();
      });
      row.parentElement.addEventListener('keydown',e=>{
        if(e.key!=='Escape')return;
        if(more?.open) {
          more.open=false;
          more.querySelector('summary').focus();
        } else if(nav.classList.contains('menu-open')) {
          setMenu(false);
          toggleNav.focus();
        }
      });
      nav.addEventListener('click',e=>{
        if(e.target.closest('a'))setMenu(false);
      });
      localizePage();
      const section = $('institutions');
      if (route==='index.html' && section && opened.readerExtras) {
        section.translateLabel = translate;
        section.assetRoot = base.href;
        section.edition = opened.edition;
        section.initialPlay = allowAuto ?? (motion.getAttribute('aria-pressed')==='true' && !reduced.matches);
        section.rememberPlay = value => { allowAuto = value; };
        const script = document.createElement('script');
        script.textContent = opened.readerExtras;
        document.body.append(script);
        script.remove();
      }
      const main = document.querySelector('main');
      main.tabIndex = -1;
      main.focus({preventScroll:true});
    }
    position(url);
  }

  document.addEventListener('pointerdown',event=>{
    const menu=document.querySelector('.site-header nav details[open]');
    if(menu && !menu.contains(event.target))menu.open=false;
  });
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
    const dest = readerLinks.get(a);
    const url = dest || new URL(a.href,base);
    const route = dest?.route || (a.getAttribute('href').startsWith('#') ? displayed : resolvePage(url));
    if (!route) return;
    e.preventDefault();
    navigate(route,url.hash);
  });
  window.addEventListener('popstate', e => {
    if (opened) {
      view=views.has(e.state?.view) ? e.state.view : 0;
      render();
    } else if (e.state?.lang) setLanguage(e.state.lang);
  });
  window.addEventListener('pagehide', () => {
    detachExtras();
    pass.value = '';
    if (!opened) return;
    views.clear();
    opened = null;
    bindings = [];
    displayed = null;
    document.body.replaceWith(locked.cloneNode(true));
    document.getElementById('protected-styles')?.remove();
    document.title = label;
  });
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
  // Only the encrypted release is requested. The password stays on this device.
  async function downloadPortfolio() {
    const request = new AbortController();
    const cancel = () => request.abort();
    const slow = setTimeout(() => say('slow'), 8000);
    const limit = setTimeout(cancel, 90000);
    let cancelled = false;
    cancelDownload.hidden = false;
    cancelDownload.onclick = () => { cancelled = true; cancel(); };
    window.addEventListener('pagehide', cancel, {once:true});
    say('loading');
    try {
      const response = await fetch(payloadUrl, {
        signal:request.signal, priority:'high', credentials:'omit', cache:'no-store', redirect:'error'
      });
      if (!response.ok) throw new Error('Unavailable release');
      const binary = await response.arrayBuffer();
      // Do not label a partial or stale response as a password error.
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',binary));
      const hex = Array.from(digest,b => b.toString(16).padStart(2,'0')).join('');
      if (request.signal.aborted || hex !== '9c9edb4013cab8669fbe05e2ac5ba2de0ee4a9460b17663246311616d41307f9') throw new Error('Incomplete release');
      return binary;
    } catch (error) {
      if (cancelled) return null;
      throw error;
    } finally {
      clearTimeout(slow);
      clearTimeout(limit);
      window.removeEventListener('pagehide', cancel);
      cancelDownload.hidden = true;
      cancelDownload.onclick = null;
    }
  }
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
    submit.setAttribute('aria-busy','true');
    submit.disabled = true;
    pauseMusic();
    toggle.disabled = true;
    $('action-text').textContent = words().busy;
    hide();
    pass.removeAttribute('aria-invalid');
    let secret = pass.value;
    pass.value = '';
    pass.disabled = true;
    let loading = true;
    try {
      const binary = await downloadPortfolio();
      if (!binary) {
        say('');
        pass.disabled = false;
        pass.focus();
        return;
      }
      loading = false;
      say('busy');
      const content = await unlock(binary,secret);
      secret = '';
      audienceView?.release();
      opened = content;
      if (!muted && player.paused && !pending) playMusic();
      field.replaceChildren();
      const style = document.createElement('style');
      style.id = 'protected-styles';
      style.textContent = opened.style;
      document.head.appendChild(style);
      navigate('index.html','',true);
    } catch {
      if (opened) { close(); return; }
      pass.disabled = false;
      if (!loading) pass.setAttribute('aria-invalid', 'true');
      say(loading ? 'unavailable' : 'invalid');
      pass.focus();
    } finally {
      secret = '';
      busy = false;
      submit.removeAttribute('aria-busy');
      if (submit.isConnected) {
        $('action-text').textContent = words().open;
        if (!muted && player.paused && !pending) playMusic();
      }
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
  audienceView?.start();
})();
