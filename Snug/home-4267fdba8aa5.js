// One public entrance. The sandbox can send UI state only; questions stay in the panel.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const ask = byId('ask-hu-meng'), dialog = byId('guest-panel'), picker = byId('language');
  const status = byId('guest-status'), retry = byId('guest-retry'), close = byId('guest-close');
  const legacy = /^#ask-(en|zh)$/.exec(location.hash);
  // The existing reader restores these preferences and normalizes the URL on startup.
  try {
    const prefs = {...history.state, quiet:true};
    if (legacy) prefs.lang = legacy[1];
    history.replaceState(prefs, '', location.href);
  } catch { /* The portfolio also supports restricted browser storage. */ }
  const copy = {
    en:['Ask Hu Meng','No password needed','Full portfolio',
      'Concept illustration of a microfluidic chip with a tissue section, a laser writing a porous scaffold, nanoparticles and a signal network.',
      'Opening the research assistant…','The chat could not load. Check your connection and try again.','Try again','Close chat'],
    zh:['问问 Hu Meng','无需密码','完整作品集',
      '概念图展示微流控芯片中的组织切片、激光成形的多孔支架、纳米颗粒和信号网络。',
      '正在打开科研助手…','暂时无法加载对话，请检查网络后重试。','重试','关闭对话'],
    de:['Hu Meng fragen','Ohne Passwort','Gesamtes Portfolio',
      'Illustration eines Mikrofluidikchips mit Gewebeschnitt, lasergeformtem Gerüst, Nanopartikeln und Signalnetz.',
      'Assistent wird geladen…','Der Chat konnte nicht geladen werden. Bitte Verbindung prüfen.','Erneut versuchen','Chat schließen'],
    fr:['Demander à Hu Meng','Sans mot de passe','Portfolio complet',
      'Illustration d’une puce microfluidique avec une coupe de tissu, une structure poreuse formée au laser, des nanoparticules et un réseau de signaux.',
      'Ouverture du dialogue…','Chargement impossible. Veuillez vérifier votre connexion.','Réessayer','Fermer le dialogue'],
    es:['Preguntar a Hu Meng','Sin contraseña','Portafolio completo',
      'Ilustración de un chip microfluídico con un corte de tejido, una estructura porosa formada con láser, nanopartículas y una red de señales.',
      'Abriendo el chat…','No se pudo cargar el chat. Comprueba tu conexión.','Reintentar','Cerrar el chat']
  };
  const visits = {
    en:['Wix history','SNUG','Only part of the Wix history is available.','Wix weekly reports','Page views',
      'The total includes sessions from available Wix reports issued in 2024 and 2026. Page views are shown separately. SNUG counts visits from 17 December 2026. The two services count visits differently.'],
    zh:['Wix 历史','SNUG','仅计入已找回的 Wix 历史记录。','Wix 周报','页面浏览量',
      '历史访问量按 2024 年和 2026 年已找回的 Wix 周报中的会话数计算。页面浏览量单独列出。SNUG 自 2026 年 12 月 17 日开始计数，统计方式与 Wix 有所不同。'],
    de:['Wix-Archiv','SNUG','Die Wix-Daten sind unvollständig.','Wix-Wochenberichte','Seitenaufrufe',
      'Die Summe enthält Sitzungen aus vorliegenden Wix-Berichten von 2024 und 2026. Seitenaufrufe stehen separat. SNUG zählt seit dem 17. Dezember 2026. Die Zählweisen unterscheiden sich.'],
    fr:['Historique Wix','SNUG','L’historique Wix est incomplet.','Rapports Wix','Pages vues',
      'Le total comprend les sessions des rapports hebdomadaires Wix disponibles de 2024 et 2026. Les pages vues figurent à part. SNUG compte les visites depuis le 17 décembre 2026, selon une autre méthode.'],
    es:['Historial de Wix','SNUG','El historial de Wix está incompleto.','Informes de Wix','Páginas vistas',
      'El total incluye las sesiones de los informes semanales de Wix disponibles de 2024 y 2026. Las páginas vistas se muestran aparte. SNUG cuenta visitas desde el 17 de diciembre de 2026 con un método distinto.']
  };
  const unlock = byId('open');
  const signingIn = () => unlock.getAttribute('aria-busy') === 'true';
  let yieldFilm = () => {};
  // Prepare the existing same-origin, sandboxed chat before a large transfer.
  // No recording is requested until the visitor presses a listening control.
  let afterPanel = () => {};
  function preparePanel() {
    if (ask.isConnected && !signingIn() && !frame && !dialog.open && !failed) loadPanel();
  }
  function startFilm() {
    const movie = byId('chip-motion'), toggle = byId('motion');
    const still = document.querySelector('.chip-art img');
    const connection = navigator.connection;
    const constrained = () => connection?.saveData || /^(slow-)?2g$/.test(connection?.effectiveType);
    const active = () => toggle.getAttribute('aria-pressed') === 'true';
    const sources = ['webm','mp4'].filter(ext => movie.canPlayType('video/' + ext) && movie.dataset[ext]);
    if (!sources.length) {
      if (active()) toggle.click();
      toggle.hidden = true;
      return;
    }
    let onScreen = !('IntersectionObserver' in window), leaving = false;
    let posterReady = still.complete, first = true;
    movie.defaultMuted = movie.muted = true;
    if (constrained() && active()) toggle.click();
    function eligible() {
      return movie.isConnected && document.body.classList.contains('locked') &&
        active() && onScreen && posterReady && !leaving && !signingIn() && !dialog.open && document.visibilityState === 'visible';
    }
    function pause() { movie.pause(); }
    let format, resumeAt = 0;
    function compactFilm() {
      // Use a small encode on narrow screens and when the poster arrived slowly.
      const poster = performance.getEntriesByName(still.currentSrc || still.src).at(-1);
      const slowPoster = poster?.transferSize > 0 && poster.duration > 1500;
      return Boolean(movie.dataset.compact && (
        movie.clientWidth <= 920 || waiting || slowPoster ||
        connection?.effectiveType === '3g' || (connection?.downlink > 0 && connection.downlink < 3)
      ));
    }
    yieldFilm = () => {
      pause();
      // Release an unfinished background transfer before requesting the guest document.
      if (movie.hasAttribute('src') && movie.networkState === movie.NETWORK_LOADING) {
        resumeAt = movie.currentTime;
        if (format) sources.unshift(format);
        first = true;
        movie.classList.remove('visible');
        movie.removeAttribute('src');
        movie.load();
      }
    };
    function sync() {
      if (!movie.isConnected || !document.body.classList.contains('locked')) {
        pause();
        observer.disconnect();
        view?.disconnect();
        events.abort();
        movie.removeAttribute('src');
        movie.load();
        return;
      }
      if (!eligible()) { pause(); return; }
      if (!movie.getAttribute('src')) {
        if (!constrained()) preparePanel();
        if (frame && !ready && !waiting) return;
        if (!sources.length) return;
        format = sources.shift();
        const file = format === 'webm' && compactFilm() ? 'compact' : format;
        movie.src = movie.dataset[file];
        if (resumeAt > 0) movie.currentTime = resumeAt;
        resumeAt = 0;
      }
      movie.play().catch(err => {
        // The user can resume playback if the browser blocked silent autoplay.
        if (err.name === 'NotAllowedError' && active()) toggle.click();
      });
    }
    afterPanel = sync;
    const events = new AbortController(), opts = {signal:events.signal};
    const observer = new MutationObserver(sync);
    observer.observe(toggle,{attributes:true,attributeFilter:['aria-pressed']});
    observer.observe(dialog,{attributes:true,attributeFilter:['open']});
    observer.observe(document.body,{attributes:true,attributeFilter:['class'],childList:true});
    const view = onScreen ? null : new IntersectionObserver(entries => {
      onScreen = entries[entries.length-1].isIntersecting;
      sync();
    });
    view?.observe(movie);
    const posterDone = () => {posterReady = true;sync();};
    if (!posterReady) {
      still.addEventListener('load',posterDone,{...opts,once:true});
      still.addEventListener('error',posterDone,{...opts,once:true});
    }
    movie.addEventListener('playing',() => {
      if (!eligible()) { pause(); return; }
      if (first) { movie.classList.add('visible'); first = false; }
    },opts);
    movie.addEventListener('error',() => {
      if (!movie.hasAttribute('src')) return;
      first = true;
      movie.classList.remove('visible');
      movie.removeAttribute('src');
      if (sources.length) sync();
      else {
        if (active()) toggle.click();
        toggle.hidden = true;
      }
    },opts);
    document.addEventListener('visibilitychange',sync,opts);
    window.addEventListener('pagehide',() => {leaving=true;pause();},opts);
    window.addEventListener('pageshow',() => {leaving=false;sync();},opts);
    connection?.addEventListener?.('change',() => {if (constrained() && active()) toggle.click();},opts);
    sync();
  }
  let frame, timer, ready = false, failed = false, waiting = false;
  const slowMessages = {
    en:'Still loading. You can wait or retry.',
    zh:'正在加载。你可以继续等待，或点击重试。',
    fr:'Le chargement continue. Vous pouvez attendre ou réessayer.',
    es:'La carga continúa. Puedes esperar o volver a intentarlo.',
    de:'Der Chat lädt noch. Du kannst warten oder es erneut versuchen.'
  };
  const words = () => copy[picker.value] || copy.en;
  const language = () => picker.value === 'zh' ? 'zh' : 'en';
  // The frame has an opaque origin. Only these fixed UI commands cross the sandbox.
  const command = value => frame?.contentWindow?.postMessage('snug:' + value, '*');
  function localize() {
    if (!ask.isConnected) return;
    const t = words();
    ['ask-name','ask-note','access-label']
      .forEach((id,i) => byId(id).textContent = t[i]);
    const details = visits[picker.value] || visits.en;
    ['wix-label','snug-label','history-limit','wix-week-label','wix-view-label','history-method']
      .forEach((id,i) => byId(id).textContent = details[i]);
    document.querySelector('.scene img').alt = t[3];
    for (const meta of document.querySelectorAll('meta[property="og:image:alt"],meta[name="twitter:image:alt"]'))
      meta.content = t[3];
    dialog.setAttribute('aria-label',t[0]);
    if (frame) frame.title = t[0];
    status.textContent = waiting ? (slowMessages[picker.value] || slowMessages.en) : t[failed ? 5 : 4];
    retry.textContent = t[6];
    close.setAttribute('aria-label',t[7]);
  }
  function onError() {
    clearTimeout(timer);
    waiting = false;
    failed = true;
    ready = false;
    frame?.remove();
    frame = undefined;
    dialog.removeAttribute('data-ready');
    retry.hidden = false;
    localize();
    if (dialog.open) retry.focus({preventScroll:true});
    afterPanel();
  }
  function loadPanel() {
    // Only an explicit retry replaces an unfinished request on a slow connection.
    clearTimeout(timer);
    frame?.remove();
    waiting = false;
    ready = false;
    failed = false;
    retry.hidden = true;
    localize();
    frame = document.createElement('iframe');
    frame.title = words()[0];
    frame.setAttribute('sandbox','allow-scripts');
    frame.referrerPolicy = 'no-referrer';
    // Use the panel build ID to avoid cached pre-integration landing pages.
    frame.src = 'assistant/?v=dee78dc26dd3#' + language();
    const loading = frame;
    frame.addEventListener('error',() => { if (frame === loading) onError(); },{once:true});
    timer = setTimeout(() => {
      if (frame !== loading || ready) return;
      waiting = true;
      retry.hidden = false;
      localize();
      afterPanel();
    }, 12000);
    dialog.append(frame);
  }
  function openChat() {
    if (dialog.open || !ask.isConnected) return;
    const music = byId('music-toggle');
    if (music.dataset.playing === 'true' || music.getAttribute('aria-busy') === 'true') music.click();
    yieldFilm();
    dialog.showModal();
    ask.setAttribute('aria-expanded','true');
    if (!frame) loadPanel();
    else if (ready) {
      frame.focus({preventScroll:true});
      command('open');
    }
  }
  function hideChat() {
    if (!dialog.open) return;
    if (ready) command('hide');
    dialog.close();
    ask.setAttribute('aria-expanded','false');
    ask.focus({preventScroll:true});
  }
  window.addEventListener('message', event => {
    if (!frame || event.source !== frame.contentWindow || event.origin !== 'null') return;
    if (event.data === 'snug:ready') {
      clearTimeout(timer);
      waiting = false;
      retry.hidden = true;
      ready = true;
      localize();
      dialog.setAttribute('data-ready','');
      if (dialog.open) frame.focus({preventScroll:true});
      else command('hide');
      afterPanel();
    }
    if (event.data === 'snug:fault') onError();
    if (event.data === 'snug:closed' && dialog.open) hideChat();
  });
  // Give the portfolio transfer priority. Preserve any existing conversation.
  const signInState = new MutationObserver(() => {
    if (!unlock.isConnected) { signInState.disconnect(); return; }
    ask.disabled = signingIn();
    if (!signingIn()) { afterPanel(); return; }
    yieldFilm();
    if (frame && !ready && !dialog.open) {
      clearTimeout(timer);
      frame.remove();
      frame = undefined;
      waiting = false;
    }
  });
  signInState.observe(unlock,{attributes:true,attributeFilter:['aria-busy']});
  ask.addEventListener('click',openChat);
  close.addEventListener('click',hideChat);
  retry.addEventListener('click',loadPanel);
  dialog.addEventListener('cancel',e => { e.preventDefault(); hideChat(); });
  dialog.addEventListener('click',event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) hideChat();
  });
  document.addEventListener('DOMContentLoaded', () => {
    localize();
    picker.addEventListener('change', () => {
      localize();
      if (ready && ask.isConnected) command(language());
    });
    if (legacy) openChat();
    const musicButton = byId('music-toggle');
    for (const event of ['pointerdown','keydown','click']) {
      musicButton.addEventListener(event, e => {
        if (event === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
        if (musicButton.dataset.playing !== 'true') preparePanel();
      },{capture:true});
    }
    startFilm();
  },{once:true});
})();
