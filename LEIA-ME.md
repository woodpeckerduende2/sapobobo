# Sapobobo — versão 0.6.3

Extensão local para Brave e Chrome no computador. Lembretes de cuidado, Pomodoro e resumo de foco, com os sapos do projeto. Não precisa de Java, Python, Node, conta ou servidor para funcionar.

## Instalar ou atualizar

1. Extraia o ZIP e mantenha a pasta `lembrete-brave` em um local permanente.
2. Para atualizar, substitua os arquivos dentro da mesma pasta usada na instalação anterior. Isso preserva as configurações e o estado local do temporizador.
3. Abra `brave://extensions` e clique em **Recarregar** no cartão do Sapobobo. A versão será 0.6.3.
4. Na primeira instalação, ative **Modo de desenvolvedor**, clique em **Carregar sem compactação** e selecione a pasta que contém `manifest.json`.
5. Fixe o ícone do Sapobobo na barra. Atualize os sites já abertos após atualizar a extensão.

No Chrome, use `chrome://extensions`. O ZIP não deve ser selecionado diretamente na janela de carregamento: extraia e selecione a pasta.

## Novidades desta versão

- Dias e horários de funcionamento para lembretes programados.
- Contador com quatro posições e botões de pausar/continuar, começar e parar.
- Som curto opcional com controle de volume e teste.
- Avanço automático ou manual das etapas do Pomodoro.
- Resumo do foco de hoje e dos últimos sete dias.
- Aviso central simples: imagem e mensagem. Controles concentrados no painel; ações do sistema permanecem disponíveis quando compatíveis.
- Sapos diferentes nas etapas de foco e descanso, usando as duas imagens do projeto.
- Erros apresentados em português e preservação das configurações existentes.

## Lembretes programados

Em **Personalizar lembretes**, selecione **Lembretes programados**. Ajuste os intervalos mínimo e máximo. A cada aviso um novo intervalo é sorteado. Valores iguais criam um intervalo fixo. A faixa de maior frequência continua disponível.

As 12 frases do Sapobobo são sorteadas sem repetir imediatamente a anterior. A notificação e o aviso central usam a mesma frase. Desmarque **Sortear frases do Sapobobo** para usar uma mensagem fixa. O título também pode ser personalizado.

**Adiar 1 min** e **Adiar 5 min** substituem o próximo horário do lembrete. Se o modo estiver pausado, esses botões o reativam. **Testar agora**, no rodapé, mostra um aviso imediatamente sem mudar o próximo horário.

### Dias e horários

Ative **Limitar os lembretes a dias e horários** e escolha os dias e a faixa de funcionamento. O horário é o do computador. Por exemplo: segunda a sexta, 09:00 a 18:00. Fora da faixa não há alertas programados; o próximo intervalo é sorteado quando a faixa reabre. Um adiamento que cair fora da faixa é levado para a próxima abertura.

Faixas que atravessam a meia-noite pertencem ao dia de início: sexta, 22:00 a 02:00, inclui sábado até 02:00. Pelo menos um dia precisa estar marcado. O teste manual continua disponível fora desses horários.

Essa restrição pertence ao modo de lembretes. Um Pomodoro iniciado por você segue seu próprio ciclo, inclusive fora desses horários.

## Pomodoro

Selecione **Pomodoro — foco e pausas**, configure e salve. Os padrões continuam sendo 25 minutos de foco, pausas curtas de 5 e longa de 15 após quatro focos. Os modos de lembretes e Pomodoro são alternativos; não executam duas agendas simultâneas.

- **Pausar / Continuar** preserva e retoma o tempo restante.
- **Parar** cancela o temporizador e zera a contagem do ciclo. O resumo diário permanece.
- **Iniciar / Reiniciar Pomodoro** começa um foco completo.
- **Adiar 1 min / 5 min** acrescenta tempo à etapa que está em andamento.
- Alterar modo ou durações reinicia o ciclo. Alterar texto, som, posição, imagens ou outras opções preserva a etapa.
- O teste visual não conclui foco, não inicia um ciclo parado e não altera o resumo.

### Avanço manual

Por padrão, as etapas continuam avançando automaticamente. Se marcar **Eu inicio a próxima etapa**, cada conclusão prepara a próxima fase e aguarda você. O tempo dessa próxima etapa só começa ao clicar em **Começar**, disponível no painel e ao expandir os controles do contador. A espera não conta como tempo de foco.

O aviso central desaparece após 12 segundos e não possui botões de ação. Fechar o aviso não inicia o relógio: comece depois pelo painel ou pelos controles recolhidos do contador. O ícone mostra **GO** enquanto aguarda.

### Contador e controles

O ícone fixado mostra minutos restantes, como **25m**, atualizados aproximadamente a cada 30 segundos. **II** indica pausa manual. O indicador não é um relógio de segundos.

O contador compacto nas páginas HTTP/HTTPS mostra **MM:SS** e a etapa. Escolha o canto superior ou inferior, direito ou esquerdo. O contador mostra apenas etapa e tempo. Expanda o menu ⋯ para pausar/continuar, iniciar a etapa pendente ou parar. O botão × desse menu oculta o contador; reative **Mostrar contador com controles na página** nas configurações. Ocultar não interrompe a contagem.

Os tempos são calculados pelo prazo salvo: trocar de aba ou atualizar a página não reinicia a etapa. O contador respeita a pausa manual. Ao parar ou sair do modo Pomodoro, ele desaparece.

### Sapos por etapa

Com **Usar sapos diferentes no foco e no descanso** marcado, o sapo amarelo representa foco e o sapo boboca representa descanso. As imagens existentes são usadas no painel e nos avisos. Desmarque para manter o aviso com o Sapobobo habitual.

## Som

O som vem **desativado**. Ative **Tocar um som curto nos alertas**, ajuste o volume e salve. **Ouvir teste** permite experimentar o volume selecionado sem alterar a agenda. Volume zero é silêncio.

A extensão inclui um pequeno áudio próprio e usa um documento de áudio em segundo plano; não abre abas para reproduzi-lo. O volume do sistema também se aplica. Se o navegador bloquear a reprodução, uma mensagem aparece no painel. O áudio não é obtido da internet.

## Resumo diário

Abra Resumo de foco no painel para ver focos concluídos e minutos cronometrados de hoje, além de uma tabela dos últimos sete dias. Focos parciais entram no tempo, mesmo se você pausar ou parar; só um foco finalizado aumenta a quantidade de focos concluídos. Descanso e espera pelo início não contam como foco.

O tempo é dividido pelo dia local quando atravessa a meia-noite. Recomeçar o ciclo não apaga o resumo. Os dados ficam apenas no armazenamento local da extensão, com retenção de até 90 dias. A contagem começa com esta atualização; ciclos de versões anteriores não podem ser reconstruídos.

Isso mede o tempo decorrido do temporizador, não sua atividade ou produtividade. Não lê páginas para avaliar se você estava estudando/trabalhando.

## Aviso central e controles

O aviso no centro da página mostra somente o sapo, a mensagem e o × para fechar. Sempre desaparece após 12 segundos. A tecla Esc também fecha. Os botões de adiar ficam no painel do modo de lembretes; os controles do Pomodoro ficam no cartão principal desse modo. Acrescentar minutos e reiniciar um ciclo em andamento ficam em Mais controles.

As notificações do sistema ainda podem ter até dois botões, conforme suporte do sistema operacional. Clicar no corpo da notificação tenta mostrar o sapo na aba ativa.

## Organização do painel

Personalizar lembretes mostra modo, ativação, durações ou intervalo e escolha das frases. A mensagem fixa só aparece quando o sorteio é desmarcado. Abra Outras opções para frequência por faixa, dias/horários, som, contador e aparência. As seções começam recolhidas. Resumo de foco também fica recolhido, preservando o espaço do cartão principal. Testar agora permanece no rodapé.

## Se não aparecer

1. Confirme que a extensão está ativa e tem acesso ao site em **Detalhes → Acesso ao site**.
2. Abra uma página HTTP/HTTPS comum e clique em **Testar agora** pelo ícone fixado.
3. Abas internas (`brave://`, `chrome://`), lojas de extensões e outras páginas protegidas não permitem inserir o aviso ou o contador. Nelas, o indicador da barra e as notificações continuam disponíveis.
4. Atualize o site depois de recarregar a extensão.
5. Confira as permissões de notificações do Brave no sistema e o modo Não perturbe. O aviso pode ir para a central de notificações.
6. Confira o texto apresentado no painel para identificar um bloqueio de acesso, imagem ou som.

## Fechamento e suspensão

A extensão não acorda o computador e não funciona como aplicativo independente quando o navegador está totalmente encerrado. Os alarmes podem atrasar. O estado é preservado localmente.

Ao retomar uma etapa vencida, ela é concluída uma única vez; não são simulados vários ciclos perdidos. A próxima fase começa naquele momento no modo automático ou aguarda você no modo manual. O tempo de foco é limitado ao prazo da etapa: horas extras de suspensão não são somadas. Como se trata de um temporizador, o tempo decorrido até esse prazo pode incluir o período com o computador suspenso ou o navegador fechado.

## Arquivos

- `manifest.json`: registro, permissões e scripts.
- `common.js`: padrões, validação, horários e cálculos.
- `background.js`: agenda, ações, fases, estatísticas, notificações e som.
- `popup.html`, `popup.js`, `styles.css`: painel e configurações.
- `content.js`: aviso central com ações.
- `pomodoro-timer.js`: contador nas páginas.
- `offscreen.html`, `offscreen.js`, `chime.wav`: reprodução do áudio opcional.
- `reminder.png`, `frog-overlay.png`, `icons/`: imagens e ícones do projeto.

A permissão adicional `offscreen` serve para o áudio opcional. O acesso aos sites é o mesmo necessário para desenhar os avisos e o contador. Não há servidor, conta, rastreamento, envio de dados nem dependências externas. Remover a extensão apaga os dados locais.

## Verificações realizadas

Análise de sintaxe, referências do pacote e testes automatizados com APIs/DOM simulados: atualização de configurações antigas; dias úteis e faixas noturnas; frases sincronizadas; ações; pausas e avanço manual/automático; tempo parcial; virada do dia; etapa vencida após suspensão; som/volume; posições e formulário. A apresentação e a reprodução real do áudio devem ser conferidas no Brave do usuário.

Referências oficiais:
- https://developer.chrome.com/docs/extensions/reference/api/alarms
- https://developer.chrome.com/docs/extensions/reference/api/action
- https://developer.chrome.com/docs/extensions/reference/api/offscreen
- https://developer.chrome.com/docs/extensions/reference/api/notifications

## Revisão 0.6.1
Simplifica a interface da versão 0.6.0 sem remover as regras de agendamento, estatísticas, som ou controles do Pomodoro. O aviso central não possui mais botões duplicados, e o contador começa compacto. Não há novas permissões.

## Organização 0.6.2
Resumo de foco aparece apenas com o modo Pomodoro ativo e fica antes de Personalizar lembretes. Outras opções tem fundo verde sálvia, borda e título destacado para mostrar que agrupa as subseções. As subseções visíveis seguem ordem alfabética: Aviso na página, Contador e etapas (Pomodoro), Dias e horários (lembretes), Frequência por horário (lembretes), Som. O funcionamento permanece igual.

## Imagens — versão 0.6.3
O leitor com livro e óculos substitui a imagem anterior no painel. Com a opção de sapos por etapa ativada, os avisos de início de foco usam o leitor, e os avisos de foco concluído/entrada nas pausas usam o sapo amarelo que antes ficava no painel. Os demais lembretes mantêm o Sapobobo habitual. O arquivo frog-reader.png é PNG com transparência, preparado a partir da imagem enviada. O ícone da barra e a lógica do temporizador são mantidos.

## Som por modo — versão 0.6.4
Lembretes programados começam com chime ativado e volume em 60%. No Pomodoro, o som começa desativado e pode ser ativado opcionalmente (volume inicial 30%). Cada modo guarda independentemente a escolha e o volume. A atualização separa as preferências de som uma única vez: aplica esses padrões às instalações anteriores, preservando todas as outras configurações. Depois, suas escolhas de som são mantidas. Troque de modo em Personalizar lembretes e salve para aplicar; as opções de som mostram os valores desse modo.

## Correção do fechamento do contador — versão 0.6.5
O × do contador passa a ocultá-lo temporariamente somente naquela página, sem desmarcar Mostrar contador. Ele reaparece ao pausar/retomar, mudar de etapa, acrescentar tempo, reiniciar o ciclo ou atualizar a página. A primeira atualização reativa uma vez a opção que versões antigas podiam ter desmarcado pelo ×. Depois disso, desmarcar explicitamente Mostrar contador nas configurações continua sendo uma escolha persistente. Fechar nunca pausa nem altera o relógio.

## Imagem de descanso — versão 0.6.6
As pausas curtas e longas do Pomodoro passam a usar frog-rest.png, o sapo com travesseiro e touca azul em PNG transparente, no painel e no aviso da página. A alternância segue a opção Sapos diferentes no foco e descanso. O leitor continua representando foco, e o sapo amarelo do painel de lembretes permanece igual.

## Imagens fixas — versão 0.6.7
O painel da extensão sempre exibe o sapo amarelo original, em qualquer modo. Nos avisos centrais, as imagens são fixas pelo contexto: pirulito nos lembretes, livro no foco e travesseiro nas pausas curta e longa. A opção Sapos diferentes no foco e descanso foi retirada. Escolhas antigas dessa opção não interferem na seleção das imagens.

## Títulos dos alertas — versão 0.6.8
Lembretes passam a usar Larga esse youtube! como título. Esse título é aplicado uma vez às configurações existentes e continua editável no painel. Ao terminar uma pausa curta ou longa e retornar ao foco, o título será A pausa acabou. O início das pausas continua identificado como Pausa curta ou Pausa longa. As mensagens sorteadas, imagens e durações são preservadas.

## Pausas e ciclos — versão 0.6.9
Os alertas de descanso mostram apenas Pausa curta ou Pausa longa, sem o prefixo Pomodoro. Focos por ciclo passa a se chamar Focos até a pausa longa: define quantos focos completos acontecem antes de uma pausa longa. Com 1, todas as pausas são longas. Com 4, a sequência é foco/curta, foco/curta, foco/curta, foco/longa, repetindo até você parar. O painel mostra o progresso 1/4, 2/4 etc. Configure durações distintas se quiser perceber a diferença entre as pausas, salve e inicie o Pomodoro. A regra de contagem existente foi preservada e testada.


Versão 0.7.0
- Contador por padrão no canto inferior direito (posição ajustável).
- Som do Pomodoro opcional, com volume padrão de 30%; lembretes mantêm 60%.
- Aviso central sem botão de fechar, com duração de 6 segundos. Escape também fecha o aviso.
- Testar lembrete e Testar alerta do Pomodoro ficam nas opções de cada método. Usam os ajustes do formulário sem salvar nem alterar a sessão, o agendamento ou o resumo de foco.


Versão 0.7.1
- Pomodoro possui 12 frases próprias: seis para foco e seis para descanso, sorteadas sem repetição imediata na mesma categoria.
- Personalização de mensagem e Aviso na página ficam exclusivos dos lembretes. Avisos centrais do Pomodoro aparecem automaticamente.
- Títulos dos testes alinhados aos alertas reais.
