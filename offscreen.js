chrome.runtime.onMessage.addListener((msg,sender,respond)=>{
 if(sender.id!==chrome.runtime.id||msg.target!=='offscreen'||msg.type!=='playSound')return;
 const audio=document.getElementById('chime');audio.pause();audio.currentTime=0;audio.volume=Math.min(1,Math.max(0,Number(msg.volume)/100));
 audio.play().then(()=>respond({ok:true}),()=>respond({ok:false,error:'O navegador bloqueou o áudio.'}));return true;
});
