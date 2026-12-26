// Only read the page's language preference. Chat never needs a password.
(() => {
  const picker=document.getElementById('language');
  const link=document.getElementById('ask-hu-meng');
  const labels={
    en:['Ask Hu Meng','AI · No password needed','Public research AI, no password needed'],
    zh:['问问 Hu Meng','AI 助手 · 无需密码','公开科研问答助手，无需密码'],
    de:['Hu Meng fragen','KI · Ohne Passwort','Öffentlicher KI-Chat über Forschung, ohne Passwort'],
    fr:['Parler à Hu Meng','IA · Accès libre','Assistant IA de recherche, accès libre'],
    es:['Pregunta a Hu Meng','IA · Acceso libre','Asistente de investigación con IA, acceso libre']
  };
  function refresh(){
    const lang=picker.value;
    const [name,note,description]=labels[lang]||labels.en;
    link.href=lang==='zh'?'assistant/#zh':'assistant/#en';
    link.setAttribute('aria-label',name+', '+description);
    document.getElementById('ask-name').textContent=name;
    document.getElementById('ask-note').textContent=note;
  }
  picker.addEventListener('change',refresh);
  window.addEventListener('pageshow',refresh);
  refresh();
})();
