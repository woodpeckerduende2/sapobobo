/* Aviso visual. Textos são inseridos como texto, sem executar HTML recebido. */
(()=>{
 if(globalThis.__umaPausaOverlayLoaded)return;globalThis.__umaPausaOverlayLoaded=true;
 let host=null,timer=null;
 function close(){clearTimeout(timer);host?.remove();host=null;document.removeEventListener('keydown',escape);}
 function escape(e){if(e.key==='Escape')close();}
 globalThis.__umaPausaShow=async msg=>{
  close();host=document.createElement('div');
  host.style.cssText='all:initial!important;position:fixed!important;inset:0!important;z-index:2147483647!important;pointer-events:none!important;display:grid!important;place-items:center!important;';
  const root=host.attachShadow({mode:'closed'}),style=document.createElement('style');
  style.textContent=`:host{color-scheme:light}*{box-sizing:border-box}.notice{position:relative;width:min(350px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;pointer-events:auto;font:14px/1.5 system-ui,sans-serif;color:#423d32;text-align:center}.frog{display:block;width:100%;height:min(260px,40vh);object-fit:contain;filter:drop-shadow(0 6px 12px #0003);border-radius:16px}.message{background:#fff7e6;border:1px solid #d8ccb2;border-radius:18px;padding:16px;box-shadow:0 12px 40px #0002}h2{margin:0 0 6px;font-size:19px}p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}`;
  const card=document.createElement('section');card.className='notice';card.setAttribute('role','status');card.setAttribute('aria-live','polite');
  const img=document.createElement('img');img.className='frog';img.src=msg.image||chrome.runtime.getURL('frog-overlay.png');img.alt=msg.phase==='focus'?'Sapo em modo de foco':'Sapobobo descansando';
  const message=document.createElement('div');message.className='message';
  const title=document.createElement('h2');title.textContent=msg.title||'Sapobobo';
  const text=document.createElement('p');text.textContent=msg.message||'';
  message.append(title,text);card.append(img,message);root.append(style,card);document.documentElement.append(host);
  document.addEventListener('keydown',escape);timer=setTimeout(close,6000);
  await Promise.race([img.decode(),new Promise((_,reject)=>setTimeout(()=>reject(Error('A imagem não carregou. Atualize a página e tente de novo.')),5000))]);
  const rect=card.getBoundingClientRect();if(!host?.isConnected||rect.width<1||rect.height<1)throw Error('O site não deixou o aviso visível.');
  return{ok:true,width:Math.round(rect.width),height:Math.round(rect.height)};
 };
 chrome.runtime.onMessage.addListener((msg,sender,respond)=>{if(sender.id!==chrome.runtime.id||msg.type!=='frog:show')return;globalThis.__umaPausaShow(msg).then(respond,e=>respond({ok:false,error:e.message}));return true;});
})();
