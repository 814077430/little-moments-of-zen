// Standalone website adapter. Keep the original site's saved data compatible.
(()=>{
  function get(key){try{return localStorage.getItem(key)}catch{return null}}
  function set(key,value){try{localStorage.setItem(key,value)}catch{}}
  function parse(value,fallback){try{return JSON.parse(value)??fallback}catch{return fallback}}
  function normalizeDone(value){return Array.isArray(value)?[...new Set(value.filter(n=>Number.isInteger(n)&&n>=0&&n<=45))]:[]}
  function lang(value){return ['zh','en','ru'].includes(value)?value:null}
  const preferred=(navigator.languages?.[0]||navigator.language||'en').toLowerCase().split('-')[0];
  window.zenPlatformLang=lang(preferred)||'en';
  window.zenSaved={done:normalizeDone(parse(get('relaxDone'),[])),language:lang(get('zenLanguage')),sound:parse(get('zenSound'),true)!==false};
  window.zenAudioEnabled=true;
  window.zenWelcome=true;
  window.zenPaused=document.hidden;
  window.zenReady=()=>{};
  window.zenSave=(keys,values)=>{
    const s=window.zenSaved;
    keys.forEach((key,i)=>{
      if(key==='done'){s.done=normalizeDone([...s.done,...normalizeDone(parse(values[i],[])),...normalizeDone(parse(get('relaxDone'),[]))]);set('relaxDone',JSON.stringify(s.done))}
      if(key==='language'){s.language=lang(values[i])||lang(parse(values[i],null))||s.language; if(s.language)set('zenLanguage',s.language)}
      if(key==='sound'){s.sound=parse(values[i],true)!==false;set('zenSound',JSON.stringify(s.sound))}
    });
    return Promise.resolve();
  };
  function update(paused){
    window.zenPaused=paused;
    window.zenApplyPlatformState?.();
    if(!paused)window.zenResumeGameplay?.();
  }
  window.addEventListener('blur',()=>update(true));
  window.addEventListener('focus',()=>update(document.hidden));
  document.addEventListener('visibilitychange',()=>update(document.hidden));
})();
