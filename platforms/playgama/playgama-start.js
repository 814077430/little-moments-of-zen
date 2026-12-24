(async()=>{
  try{
    if(!window.bridge)throw new Error('Playgama Bridge unavailable');
    await bridge.initialize();
    window.zenBridge=bridge;
    window.zenAudioEnabled=bridge.platform.isAudioEnabled!==false;
    window.zenPaused=!!bridge.platform.isPaused;
    window.zenWelcome=true;
    const preferred=String(bridge.platform.language||"en").toLowerCase().split(/[-_]/)[0];
    window.zenPlatformLang=["zh","ru","en"].includes(preferred)?preferred:"en";
    window.zenSaved={done:[],language:null,sound:true,lastLevel:null};
    const storage=ZenStorage.create(bridge.storage);
    try{window.zenSaved=await storage.load()}
    catch(error){console.warn('Playgama progress restore failed',error)}
    window.zenSave=(keys,values)=>storage.save(keys,values);
    bridge.platform.on(bridge.EVENT_NAME.AUDIO_STATE_CHANGED,enabled=>{window.zenAudioEnabled=enabled!==false;window.zenApplyPlatformState?.()});
    bridge.platform.on(bridge.EVENT_NAME.PAUSE_STATE_CHANGED,paused=>{window.zenPaused=!!paused;window.zenApplyPlatformState?.();if(!paused)window.zenResumeGameplay?.()});
    bridge.advertisement.on(bridge.EVENT_NAME.INTERSTITIAL_STATE_CHANGED,state=>{
      if(state==='closed'||state==='failed')window.zenFinishAd?.();
    });
    let ready=false;
    window.zenReady=()=>{
      if(ready)return;ready=true;
      bridge.setGameLoadingProgress(100);
      requestAnimationFrame(()=>requestAnimationFrame(()=>bridge.platform.sendMessage('game_ready')));
    };
    bridge.setGameLoadingProgress(10);
    const shell=await fetch('game-shell.html?v=40');
    if(!shell.ok)throw new Error('Game shell unavailable');
    const doc=new DOMParser().parseFromString(await shell.text(),'text/html');
    for(const el of doc.head.querySelectorAll('style,link[rel="stylesheet"]'))document.head.append(document.importNode(el,true));
    document.body.removeAttribute('style');
    document.body.className=doc.body.className;
    document.body.innerHTML=doc.body.innerHTML;
    bridge.setGameLoadingProgress(35);
    for(const [i,name] of ['release.js?v=24','game.js?v=38','expansion.js?v=27','extra.js?v=42','welcome.js?v=13'].entries()){
      await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=name;script.onload=resolve;script.onerror=reject;document.body.append(script)});
      bridge.setGameLoadingProgress(45+i*10)
    }
    const img=new Image();img.src="sea.webp";await img.decode();
    window.zenApplyPlatformState?.();
    window.zenReady();
  }catch(error){
    console.error(error);
    document.body.textContent='Could not load the game. Please reload to try again.';
    document.body.style.cssText='background:#109ebc;color:white;font:18px sans-serif;padding:28px';
  }
})();

