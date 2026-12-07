/* Configurações e cálculos compartilhados. Sem acesso à rede. */
globalThis.Reminder=(()=>{
 const defaults={
  enabled:true,mode:'reminders',showTimer:true,timerPosition:'bottom-right',
  focusMinutes:25,shortBreak:5,longBreak:15,cycles:4,manualAdvance:false,
  soundEnabled:true,volume:60,
  reminderSoundEnabled:true,reminderVolume:30,pomodoroSoundEnabled:true,pomodoroVolume:30,
  workSchedule:false,weekdays:[1,2,3,4,5],windowStart:'09:00',windowEnd:'18:00',
  title:'Larga esse youtube!',message:'Respire, alongue-se e beba um pouco de água.',
  min:30,max:60,boost:false,start:'14:00',end:'17:00',boostMin:5,boostMax:15,
  autoOpen:true,randomMessages:true,image:''
 };
 const soundKeys=['reminderSoundEnabled','reminderVolume','pomodoroSoundEnabled','pomodoroVolume'];
 const timeOK=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
 const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
 function validate(input){
  const s={...defaults,...input};
  for(const key of ['enabled','showTimer','manualAdvance','soundEnabled','reminderSoundEnabled','pomodoroSoundEnabled','workSchedule','boost','autoOpen','randomMessages'])
   if(typeof s[key]!=='boolean')throw Error('Revise as opções marcadas nas configurações.');
  if(!['reminders','pomodoro'].includes(s.mode))throw Error('Escolha um modo de funcionamento válido.');
  if(!['top-right','top-left','bottom-right','bottom-left'].includes(s.timerPosition))throw Error('Escolha uma posição válida para o contador.');
  for(const key of ['focusMinutes','shortBreak','longBreak','cycles']){
   s[key]=Number(s[key]);if(!Number.isInteger(s[key])||s[key]<1||s[key]>(key==='cycles'?12:180))throw Error('Use durações de 1 a 180 minutos e de 1 a 12 focos por ciclo.');
  }
  for(const key of ['volume','reminderVolume','pomodoroVolume']){s[key]=Number(s[key]);if(!Number.isFinite(s[key])||s[key]<0||s[key]>100)throw Error('O volume deve ficar entre 0 e 100.');}
  // Cada modo guarda sua escolha; os campos abaixo representam o modo ativo.
  s.soundEnabled=s.mode==='pomodoro'?s.pomodoroSoundEnabled:s.reminderSoundEnabled;
  s.volume=s.mode==='pomodoro'?s.pomodoroVolume:s.reminderVolume;
  if(!Array.isArray(s.weekdays)||s.weekdays.some(n=>!Number.isInteger(n)||n<0||n>6))throw Error('Escolha dias da semana válidos.');
  s.weekdays=[...new Set(s.weekdays)];if(s.workSchedule&&!s.weekdays.length)throw Error('Selecione pelo menos um dia de funcionamento.');
  for(const key of ['start','end','windowStart','windowEnd'])if(!timeOK(s[key]))throw Error('Preencha os horários no formato hora:minuto.');
  if(s.boost&&s.start===s.end)throw Error('O início e o fim da faixa de maior frequência devem ser diferentes.');
  if(s.workSchedule&&s.windowStart===s.windowEnd)throw Error('O início e o fim do horário de funcionamento devem ser diferentes.');
  s.title=String(s.title).trim();s.message=String(s.message).trim();
  if(!s.title||s.title.length>80||!s.message||s.message.length>250)throw Error('Preencha título (até 80) e mensagem (até 250 caracteres).');
  for(const key of ['min','max','boostMin','boostMax']){s[key]=Number(s[key]);if(!Number.isFinite(s[key])||s[key]<1||s[key]>1440)throw Error('Os intervalos devem ficar entre 1 e 1440 minutos.');}
  if(s.min>s.max||s.boostMin>s.boostMax)throw Error('O intervalo mínimo não pode superar o máximo.');
  if(typeof s.image!=='string')s.image='';
  return Object.fromEntries(Object.keys(defaults).map(k=>[k,s[k]]));
 }
 function boosted(s,date){const n=date.getHours()*60+date.getMinutes(),a=minutes(s.start),b=minutes(s.end);return s.boost&&(a<b?n>=a&&n<b:n>=a||n<b);}
 function boundary(s,date){if(!s.boost)return Infinity;return Math.min(...[s.start,s.end].map(t=>{const d=new Date(date);d.setHours(Math.floor(minutes(t)/60),minutes(t)%60,0,0);if(d<=date)d.setDate(d.getDate()+1);return+d;}));}
 function allowed(s,date){
  if(!s.workSchedule)return true;
  const n=date.getHours()*60+date.getMinutes(),a=minutes(s.windowStart),b=minutes(s.windowEnd);
  if(a<b)return s.weekdays.includes(date.getDay())&&n>=a&&n<b;
  if(n>=a)return s.weekdays.includes(date.getDay());
  return n<b&&s.weekdays.includes((date.getDay()+6)%7);
 }
 function nextOpening(s,date){
  if(allowed(s,date))return+date;
  for(let i=0;i<=8;i++){const d=new Date(date);d.setDate(d.getDate()+i);d.setHours(Math.floor(minutes(s.windowStart)/60),minutes(s.windowStart)%60,0,0);if(+d>=+date&&s.weekdays.includes(d.getDay()))return+d;}
  throw Error('Revise os dias de funcionamento.');
 }
 function next(s,date=new Date(),random=Math.random){
  if(!allowed(s,date))return{when:nextOpening(s,date),kind:'window'};
  const active=boosted(s,date),lo=active?s.boostMin:s.min,hi=active?s.boostMax:s.max;
  const due=+date+(lo+(hi-lo)*random())*60000,change=boundary(s,date);
  const result=change<due?{when:change,kind:'boundary'}:{when:due,kind:'reminder'};
  return allowed(s,new Date(result.when))?result:{when:nextOpening(s,new Date(result.when)),kind:'window'};
 }
 const phrases=Object.freeze(["Respire, alongue-se e beba um pouco de água.", "Respire fundo, solte os ombros e tome uma água.", "Uma pequena pausa também faz parte do progresso.", "Descanse os olhos e olhe um pouco além da tela.", "Levante um pouquinho. Seu corpo também precisa de atenção.", "Você não precisa resolver tudo agora. Faça uma pausa.", "Entre uma tarefa e outra, lembre de cuidar de você.", "Seu próximo avanço pode ser só levantar e buscar água.", "Sapobobo recomenda: menos tensão nos ombros e mais água no copo.", "Até Sapobobo parou um pouquinho. Pode descansar também.", "Pisque, respire e dê uma folguinha para os olhos.", "Procede com calma. Um intervalo curto pode fazer bem."]);
 const pomodoroPhrases=Object.freeze([{"phase": "focus", "message": "Um passo de cada vez. Escolha uma tarefa e comece."}, {"phase": "focus", "message": "Sapobobo já abriu o livro. Hora de voltar ao foco!"}, {"phase": "focus", "message": "Volte com calma. Seu próximo avanço começa agora."}, {"phase": "focus", "message": "Deixe as distrações de lado e cuide de uma tarefa por vez."}, {"phase": "focus", "message": "A pausa renovou as ideias. Vamos dar o próximo passo?"}, {"phase": "focus", "message": "Você não precisa fazer tudo agora. Dedique este tempo ao que importa."}, {"phase": "rest", "message": "Mais uma etapa concluída. Solte os ombros e respire."}, {"phase": "rest", "message": "Sapobobo pegou o travesseiro. Aproveite sua pausa também!"}, {"phase": "rest", "message": "Seu esforço merece um intervalo. Afaste os olhos da tela."}, {"phase": "rest", "message": "Hora de levantar, esticar o corpo e buscar uma água."}, {"phase": "rest", "message": "Deixe a próxima tarefa para depois da pausa. Agora, descanse."}, {"phase": "rest", "message": "Um pouco de descanso também faz parte do progresso."}]);
 function pickPomodoroMessage(phase,last='',random=Math.random){const group=phase==='focus'?'focus':'rest',candidates=pomodoroPhrases.filter(item=>item.phase===group&&item.message!==last);return candidates[Math.floor(random()*candidates.length)].message;}
 function pickMessage(s,last='',random=Math.random){if(!s.randomMessages)return s.message;const candidates=phrases.filter(message=>message!==last);return candidates[Math.floor(random()*candidates.length)];}
 function advancePomodoro(p,s){if(p.phase==='focus'){const completed=p.completed+1;return{phase:completed%s.cycles===0?'long':'short',completed};}return{phase:'focus',completed:p.completed};}
 function phaseMinutes(p,s){return p.phase==='focus'?s.focusMinutes:p.phase==='long'?s.longBreak:s.shortBreak;}
 const phaseName=p=>({focus:'Foco',short:'Pausa curta',long:'Pausa longa'})[p?.phase]||'Pomodoro';
 function clock(ms){const sec=Math.ceil(Math.max(0,ms)/1000);return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');}
 function dayKey(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
 function splitFocus(start,end){const pieces={};while(start<end){const d=new Date(start),nextDay=new Date(d);nextDay.setHours(24,0,0,0);const stop=Math.min(end,+nextDay);pieces[dayKey(d)]=(pieces[dayKey(d)]||0)+stop-start;start=stop;}return pieces;}
 return{defaults,soundKeys,validate,boosted,next,allowed,nextOpening,phrases,pickMessage,pomodoroPhrases,pickPomodoroMessage,advancePomodoro,phaseMinutes,phaseName,clock,dayKey,splitFocus};
})();
