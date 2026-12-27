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
    en:['Ask Hu Meng','No password needed','Full portfolio','Tissue engineering','Nanomedicine','Pathology',
      'A microfluidic chip with a tissue section, a laser-written scaffold and nanoparticles.',
      'Opening the research assistant…','The chat could not load. Check your connection and try again.','Try again','Close chat'],
    zh:['问问 Hu Meng','无需密码','完整作品集','组织工程','纳米医学','病理学',
      '微流控芯片中的组织切片、激光打印支架与纳米颗粒。',
      '正在打开科研助手…','暂时无法加载对话，请检查网络后重试。','重试','关闭对话'],
    de:['Hu Meng fragen','Ohne Passwort','Gesamtes Portfolio','Gewebezüchtung','Nanomedizin','Pathologie',
      'Mikrofluidikchip mit Gewebeschnitt, lasergeschriebener Gerüststruktur und Nanopartikeln.',
      'Assistent wird geladen…','Der Chat konnte nicht geladen werden. Bitte Verbindung prüfen.','Erneut versuchen','Chat schließen'],
    fr:['Demander à Hu Meng','Sans mot de passe','Portfolio complet','Ingénierie tissulaire','Nanomédecine','Pathologie',
      'Puce microfluidique avec coupe tissulaire, échafaudage imprimé au laser et nanoparticules.',
      'Ouverture du dialogue…','Chargement impossible. Veuillez vérifier votre connexion.','Réessayer','Fermer le dialogue'],
    es:['Preguntar a Hu Meng','Sin contraseña','Portafolio completo','Ingeniería tisular','Nanomedicina','Patología',
      'Chip microfluídico con un corte de tejido, un andamio impreso por láser y nanopartículas.',
      'Abriendo el chat…','No se pudo cargar el chat. Comprueba tu conexión.','Reintentar','Cerrar el chat']
  };
  let frame, timer, ready = false, failed = false;
  const words = () => copy[picker.value] || copy.en;
  const language = () => picker.value === 'zh' ? 'zh' : 'en';
  // The frame has an opaque origin. Only these fixed UI commands cross the sandbox.
  const command = value => frame?.contentWindow?.postMessage('snug:' + value, '*');
  function localize() {
    if (!ask.isConnected) return;
    const t = words();
    ['ask-name','ask-note','access-label','label-tissue','label-nano','label-pathology']
      .forEach((id,i) => byId(id).textContent = t[i]);
    document.querySelector('.scene img').alt = t[6];
    for (const meta of document.querySelectorAll('meta[property="og:image:alt"],meta[name="twitter:image:alt"]'))
      meta.content = t[6];
    dialog.setAttribute('aria-label',t[0]);
    if (frame) frame.title = t[0];
    status.textContent = t[failed ? 8 : 7];
    retry.textContent = t[9];
    close.setAttribute('aria-label',t[10]);
  }
  function onError() {
    clearTimeout(timer);
    failed = true;
    ready = false;
    frame?.remove();
    frame = undefined;
    dialog.removeAttribute('data-ready');
    retry.hidden = false;
    localize();
    if (dialog.open) retry.focus({preventScroll:true});
  }
  function loadPanel() {
    failed = false;
    retry.hidden = true;
    localize();
    frame = document.createElement('iframe');
    frame.title = words()[0];
    frame.setAttribute('sandbox','allow-scripts');
    frame.referrerPolicy = 'no-referrer';
    // Use the panel build ID to avoid cached pre-integration landing pages.
    frame.src = 'assistant/?v=bb2146deed64#' + language();
    frame.addEventListener('error',onError,{once:true});
    timer = setTimeout(onError, 25000);
    dialog.append(frame);
  }
  function openChat() {
    if (dialog.open || !ask.isConnected) return;
    const music = byId('music-toggle');
    if (music.dataset.playing === 'true' || music.getAttribute('aria-busy') === 'true') music.click();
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
      ready = true;
      dialog.setAttribute('data-ready','');
      if (dialog.open) frame.focus({preventScroll:true});
      else command('hide');
    }
    if (event.data === 'snug:fault') onError();
    if (event.data === 'snug:closed' && dialog.open) hideChat();
  });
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
  },{once:true});
})();
