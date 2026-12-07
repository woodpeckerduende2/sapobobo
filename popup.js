const $=id=>document.getElementById(id);
let current={...Reminder.defaults},lastState=null,dirty=false,refreshing=null,acting=false,soundDraft=null,soundDraftMode=null;
async function send(type,extra={}){const result=await chrome.runtime.sendMessage({type,...extra});if(!result?.ok)throw Error(result?.error||'Não foi possível conversar com a extensão. Recarregue-a e tente novamente.');return result.value;}
function feedback(text){$('feedback').textContent=text;}
function syncSoundMode(){
 const mode=$('mode').value;
 if(!soundDraft)return;
 if(soundDraftMode!==mode){
  if(soundDraftMode)soundDraft[soundDraftMode]={enabled:$('soundEnabled').checked,volume:Number($('volume').value)};
  const next=soundDraft[mode];$('soundEnabled').checked=next.enabled;$('volume').value=next.volume;soundDraftMode=mode;
 }
}
function updateCycleHelp(){
 const n=Number($('cycles').value);
 $('cycleHelp').textContent=!Number.isInteger(n)||n<1||n>12?'Escolha de 1 a 12 focos.':n===1?'Com 1 foco, toda pausa é longa; a pausa curta não é usada.':`Pausa longa após ${n} focos; pausas curtas entre eles.`;
}
function modeFields(){
 updateCycleHelp();
 syncSoundMode();
 const pom=$('mode').value==='pomodoro';$('pomodoroFields').hidden=!pom;$('reminderFields').hidden=pom;$('pomodoroOptions').hidden=!pom;$('reminderOptions').hidden=pom;
 $('boostFields').hidden=!$('boost').checked;$('scheduleFields').hidden=!$('workSchedule').checked;
 $('volumeLabel').textContent=$('volume').value+'%';$('message').disabled=$('randomMessages').checked;$('fixedMessageField').hidden=pom||$('randomMessages').checked;$('randomMessagesField').hidden=pom;$('pageNoticeOptions').hidden=pom;$('soundFields').hidden=!$('soundEnabled').checked;
 $('saveHelp').textContent=pom?'Alterar as durações reinicia o ciclo.':'O próximo intervalo será recalculado.';
}
function fillForm(){
 soundDraft={reminders:{enabled:current.reminderSoundEnabled,volume:current.reminderVolume},pomodoro:{enabled:current.pomodoroSoundEnabled,volume:current.pomodoroVolume}};soundDraftMode=current.mode;
 for(const[key,value]of Object.entries(Reminder.defaults)){
  if(key==='image'||Reminder.soundKeys.includes(key))continue;
  if(key==='weekdays'){for(let i=0;i<7;i++)$('weekday'+i).checked=current.weekdays.includes(i);continue;}
  const el=$(key);if(typeof value==='boolean')el.checked=current[key];else el.value=current[key];
 }
 modeFields();
}
function readForm(){
 const s={image:''};for(const[key,value]of Object.entries(Reminder.defaults)){
  if(key==='image'||Reminder.soundKeys.includes(key))continue;
  if(key==='weekdays'){s.weekdays=Array.from({length:7},(_,i)=>i).filter(i=>$('weekday'+i).checked);continue;}
  const el=$(key);s[key]=typeof value==='boolean'?el.checked:typeof value==='number'?Number(el.value):el.value;
 }
 s.reminderSoundEnabled=soundDraft.reminders.enabled;s.reminderVolume=soundDraft.reminders.volume;s.pomodoroSoundEnabled=soundDraft.pomodoro.enabled;s.pomodoroVolume=soundDraft.pomodoro.volume;
 if(s.mode==='reminders'){s.reminderSoundEnabled=s.soundEnabled;s.reminderVolume=s.volume;}else{s.pomodoroSoundEnabled=s.soundEnabled;s.pomodoroVolume=s.volume;}
 return Reminder.validate(s);
}
function preview(){
 const p=lastState?.pomodoro,pom=current.mode==='pomodoro';
 $('preview').src='reminder.png';
$('previewTitle').textContent = pom
  ? (p?.stopped ? 'Pronto para focar' : Reminder.phaseName(p))
  : 'Inicie sua sessão de foco!';
 $('previewMessage').textContent=pom?(p?.stopped?'Inicie quando estiver pronto.':p?.waiting?'Comece a próxima etapa quando quiser.':p?.phase==='focus'?'Uma tarefa de cada vez.':'Aproveite sua pausa.'):($('randomMessages').checked?(lastState?.lastReminder?.message||Reminder.phrases[0]):$('message').value);
}
function draw(state,fill=false){
 lastState=state;current={...Reminder.defaults,...state.settings};$('dailySummary').hidden=current.mode!=='pomodoro';$('panelTitle').textContent=current.mode==='pomodoro'?'Temporizador Pomodoro':'Alertas personalizados';
 if(fill||!dirty)fillForm();preview();renderPomodoro();renderSummary();
 if(current.mode!=='pomodoro'){
  $('badge').textContent=current.enabled?'ATIVO':'PAUSADO';
  const due=state.alarm?.scheduledTime,kind=state.next?.kind;
  $('next').textContent=!current.enabled?'Lembretes pausados.':due?`${kind==='window'?'Horário de funcionamento':kind==='boundary'?'Reavaliar frequência':'Próximo lembrete'}: ${new Date(due).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}`:'Agendando…';
 }
 if(!dirty)feedback([...new Set([state.lastError,state.panelNote,current.soundEnabled?state.lastSoundError:''].filter(Boolean))].join(' '));
}
function renderPomodoro(){
 const el=$('pomodoroStatus'),pom=current.mode==='pomodoro';el.hidden=!pom;$('pomodoroActions').hidden=!pom;$('reminderActions').hidden=pom;
 if(!pom){$('snoozeOne').disabled=false;$('snooze').disabled=false;return;}
 const p=lastState?.pomodoro,stopped=Boolean(p?.stopped),waiting=Boolean(p?.waiting);
 $('pausePomodoro').textContent=current.enabled?'Pausar':'Continuar';$('pausePomodoro').disabled=stopped||waiting||!p;
 $('pomStageControls').hidden=stopped;$('stopPomodoro').disabled=stopped||!p;$('stopPomodoro').hidden=stopped;$('pausePomodoro').hidden=stopped||waiting;$('restartPomodoro').hidden=!stopped;$('restartPomodoro').textContent='Iniciar Pomodoro';$('extraTimerActions').hidden=stopped||waiting;$('pomSnoozeOne').disabled=stopped||waiting;$('pomSnooze').disabled=stopped||waiting;
 $('startNext').hidden=!waiting;$('startNext').textContent=`Começar ${p?.phase==='focus'?'foco':p?.phase==='long'?'pausa longa':'pausa curta'}`;
 $('snoozeOne').disabled=stopped||waiting;$('snooze').disabled=stopped||waiting;
 if(!p){el.textContent='Salve o modo para iniciar.';return;}
 if(stopped){$('badge').textContent='PARADO';el.textContent='Pomodoro parado • contagem do ciclo zerada';$('next').textContent='Clique em Iniciar Pomodoro quando quiser começar.';return;}
 const ms=waiting||!current.enabled?(p.remainingMs||0):Math.max(0,(p.due||Date.now())-Date.now());
 $('badge').textContent=waiting?'AGUARDA':current.enabled?'ATIVO':'PAUSADO';
 const position=p.phase==='focus'?(p.completed%current.cycles)+1:(Math.max(0,p.completed-1)%current.cycles)+1;
 el.textContent=p.phase==='focus'?`Foco ${position}/${current.cycles} • ${Reminder.clock(ms)}`:`${Reminder.phaseName(p)} • ${Reminder.clock(ms)} • ${position}/${current.cycles} focos`;
 $('next').textContent=waiting?'Etapa concluída. Clique em Começar quando estiver pronto.':!current.enabled?'Pausado — tempo restante preservado.':ms===0?'Concluindo etapa…':`Fim da etapa: ${new Date(p.due).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})}`;
}
function renderSummary(){
 const s=lastState?.summary;if(!s)return;
 $('todayCompleted').textContent=s.today.completed;$('todayMinutes').textContent=Math.floor(s.today.focusMs/60000)+' min';
 $('weekTotals').textContent=`${s.weekCompleted} focos • ${Math.floor(s.weekMs/60000)} min cronometrados`;
 $('weekRows').replaceChildren();for(const row of s.days){const tr=document.createElement('tr');for(const value of [new Date(row.day+'T12:00:00').toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}),row.completed,Math.floor(row.focusMs/60000)+' min']){const td=document.createElement('td');td.textContent=value;tr.append(td);}$('weekRows').append(tr);}
}
async function refresh(fill=false){if(refreshing)return refreshing;refreshing=send('state').then(state=>draw(state,fill)).catch(e=>feedback(e.message)).finally(()=>{refreshing=null;});return refreshing;}
async function action(type,extra={}){
 if(acting)return;acting=true;
 try{const result=await send(type,extra);if(type==='test'&&result.overlayShown){window.close();return;}await refresh();
  const messages={stopPomodoro:'Pomodoro parado. O resumo do dia foi preservado.',restartPomodoro:'Começou um período completo de foco.',startNext:'Próxima etapa iniciada.',togglePomodoroPause:current.enabled?'Pomodoro retomado.':'Pomodoro pausado; tempo preservado.',soundTest:'Som de teste enviado.'};
  if(type==='snooze')feedback(current.mode==='pomodoro'?`Etapa prorrogada em ${extra.minutes} minuto(s).`:`Próximo lembrete adiado por ${extra.minutes} minuto(s).`);else if(messages[type])feedback(messages[type]);
 }catch(e){feedback(e.message);}finally{acting=false;}
}
function testMethod(){try{action('test',{settings:readForm()});}catch(e){feedback(e.message);}}
$('testReminder').onclick=testMethod;$('testPomodoro').onclick=testMethod;$('snoozeOne').onclick=()=>action('snooze',{minutes:1});$('snooze').onclick=()=>action('snooze',{minutes:5});
$('pomSnoozeOne').onclick=()=>action('snooze',{minutes:1});$('pomSnooze').onclick=()=>action('snooze',{minutes:5});$('pomRestart').onclick=()=>action('restartPomodoro');
$('pausePomodoro').onclick=()=>action('togglePomodoroPause');$('stopPomodoro').onclick=()=>action('stopPomodoro');$('restartPomodoro').onclick=()=>action('restartPomodoro');$('startNext').onclick=()=>action('startNext');$('soundTest').onclick=()=>action('soundTest',{volume:Number($('volume').value)});
$('form').addEventListener('input',()=>{dirty=true;modeFields();preview();});
$('form').onsubmit=async e=>{e.preventDefault();$('save').disabled=true;try{await send('save',{settings:readForm()});dirty=false;await refresh(true);feedback('Configurações salvas.');}catch(error){feedback(error.message);}finally{$('save').disabled=false;}};
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&['settings','pomodoro','next','statsByDay','lastReminder'].some(k=>changes[k]))refresh();});
setInterval(renderPomodoro,1000);setInterval(()=>refresh(),15000);
(async()=>{await refresh(true);try{await send('ack');}catch(e){feedback(e.message);}})();
