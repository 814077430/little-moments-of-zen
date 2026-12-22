(function(root){
  'use strict';
  const key='little_moments_of_zen_save_v2';
  const prefix='zen-v2:';
  const defaults=()=>({done:[],language:null,sound:true,lastLevel:null});
  function parse(value){
    for(let n=0;n<2&&typeof value==='string';n++){
      if(value.startsWith(prefix))value=value.slice(prefix.length);
      try{value=JSON.parse(value)}catch{return value}
    }
    return value;
  }
  function normalize(input){
    const data=input&&typeof input==='object'?input:{};
    const levels=parse(data.done);
    return {
      done:Array.isArray(levels)?[...new Set(levels.filter(n=>Number.isInteger(n)&&n>=0&&n<40))]:[],
      language:['zh','en','ru'].includes(data.language)?data.language:null,
      sound:parse(data.sound)!==false,
      lastLevel:Number.isInteger(parse(data.lastLevel))&&parse(data.lastLevel)>=0&&parse(data.lastLevel)<40?parse(data.lastLevel):null
    };
  }
  function restore(values){
    const [latest,done,language,sound]=Array.isArray(values)?values:
      [values?.[key],values?.done,values?.language,values?.sound];
    const current=parse(latest);
    if(current&&typeof current==='object'&&current.version===2)return normalize(current);
    return normalize({done,language,sound});
  }
  function create(storage){
    let state=defaults(), queue=Promise.resolve();
    async function load(){
      const values=await storage.get([key,'done','language','sound']);
      state=restore(values);
      return normalize(state);
    }
    function save(keys,values){
      for(let i=0;i<keys.length;i++){
        if(keys[i]==='done'){const old=state.done,next=parse(values[i]);state.done=[...new Set([...old,...(Array.isArray(next)?next:[])])]}
        else if(['language','sound','lastLevel'].includes(keys[i]))state[keys[i]]=parse(values[i]);
      }
      state=normalize(state);
      const encoded=prefix+JSON.stringify({version:2,...state});
      queue=queue.catch(()=>{}).then(async()=>{
        try{await storage.set([key],[encoded])}
        catch(firstError){
          await new Promise(resolve=>setTimeout(resolve,350));
          await storage.set([key],[encoded]);
        }
      });
      // Report a failure instead of silently discarding it; the next change retries.
      queue.catch(error=>console.warn('Playgama progress save failed',error));
      return queue;
    }
    return {load,save};
  }
  const api={key,normalize,restore,create};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.ZenStorage=api;
})(typeof window!=='undefined'?window:globalThis);
