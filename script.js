const elementos = [
  { nome: "Hidrogenio", simbolo: "H", grupo: "Nao metal", eletronegatividade: 2.2, raioAtomico: 53 },
  { nome: "Litio", simbolo: "Li", grupo: "Metal alcalino", eletronegatividade: 0.98, raioAtomico: 167 },
  { nome: "Sodio", simbolo: "Na", grupo: "Metal alcalino", eletronegatividade: 0.93, raioAtomico: 190 },
  { nome: "Potassio", simbolo: "K", grupo: "Metal alcalino", eletronegatividade: 0.82, raioAtomico: 243 },
  { nome: "Berilio", simbolo: "Be", grupo: "Alcalino-terroso", eletronegatividade: 1.57, raioAtomico: 112 },
  { nome: "Magnesio", simbolo: "Mg", grupo: "Alcalino-terroso", eletronegatividade: 1.31, raioAtomico: 145 },
  { nome: "Calcio", simbolo: "Ca", grupo: "Alcalino-terroso", eletronegatividade: 1.0, raioAtomico: 194 },
  { nome: "Fluor", simbolo: "F", grupo: "Halogenio", eletronegatividade: 3.98, raioAtomico: 42 },
  { nome: "Cloro", simbolo: "Cl", grupo: "Halogenio", eletronegatividade: 3.16, raioAtomico: 79 },
  { nome: "Bromo", simbolo: "Br", grupo: "Halogenio", eletronegatividade: 2.96, raioAtomico: 94 },
  { nome: "Iodo", simbolo: "I", grupo: "Halogenio", eletronegatividade: 2.66, raioAtomico: 115 },
  { nome: "Oxigenio", simbolo: "O", grupo: "Nao metal", eletronegatividade: 3.44, raioAtomico: 48 },
  { nome: "Nitrogenio", simbolo: "N", grupo: "Nao metal", eletronegatividade: 3.04, raioAtomico: 56 },
  { nome: "Carbono", simbolo: "C", grupo: "Nao metal", eletronegatividade: 2.55, raioAtomico: 67 },
  { nome: "Neonio", simbolo: "Ne", grupo: "Gas nobre", eletronegatividade: null, raioAtomico: 38 },
  { nome: "Argonio", simbolo: "Ar", grupo: "Gas nobre", eletronegatividade: null, raioAtomico: 71 }
];

const gruposValidos = ["Metal alcalino", "Alcalino-terroso", "Halogenio", "Gas nobre", "Nao metal"];

const estado = {
  xp: 0,
  nivel: 1,
  score: 0,
  streak: 0,
  pulos: 0,
  maxPulos: 3,
  rodada: 0,
  perguntaAtual: null,
  tempoBase: 30,
  tempoRestante: 30,
  tempoLeituraBase: 60,
  tempoLeituraRestante: 0,
  timer: null,
  timerLeitura: null,
  bloqueado: false,
  jogoAtivo: false,
  emExplicacao: false,
  selecionadosGrupo: new Set()
};

const dom = {
  startBtn: document.getElementById("start-btn"),
  exitBtn: document.getElementById("exit-btn"),
  skipBtn: document.getElementById("skip-btn"),
  xpValue: document.getElementById("xp-value"),
  levelValue: document.getElementById("level-value"),
  scoreValue: document.getElementById("score-value"),
  streakValue: document.getElementById("streak-value"),
  skipValue: document.getElementById("skip-value"),
  xpNext: document.getElementById("xp-next"),
  progress: document.getElementById("level-progress"),
  questionTitle: document.getElementById("question-title"),
  questionArea: document.getElementById("question-area"),
  feedback: document.getElementById("feedback"),
  timerValue: document.getElementById("timer-value"),
  roundIndicator: document.getElementById("round-indicator"),
  questionCard: document.querySelector(".question-card")
};

function iniciarJogo() {
  estado.xp = 0;
  estado.nivel = 1;
  estado.score = 0;
  estado.streak = 0;
  estado.pulos = 0;
  estado.rodada = 0;
  estado.perguntaAtual = null;
  estado.tempoBase = 30;
  estado.tempoRestante = 30;
  estado.tempoLeituraRestante = 0;
  estado.bloqueado = false;
  estado.jogoAtivo = true;
  estado.emExplicacao = false;
  estado.selecionadosGrupo.clear();

  limparTimer();
  limparTimerLeitura();
  dom.questionTitle.textContent = "Preparando desafio...";
  dom.feedback.textContent = "";
  atualizarUI();
  gerarPergunta();
}

function sairDoJogo() {
  limparTimer();
  limparTimerLeitura();
  estado.jogoAtivo = false;
  estado.bloqueado = false;
  estado.perguntaAtual = null;
  estado.tempoRestante = 0;
  estado.tempoLeituraRestante = 0;
  estado.emExplicacao = false;
  estado.selecionadosGrupo.clear();

  dom.questionTitle.textContent = "Partida encerrada. Revise o bloco de aprendizado e inicie novamente.";
  dom.questionArea.innerHTML = "";
  aplicarFeedback(false, "Voce saiu do jogo. Seu progresso desta partida foi encerrado.");
  dom.timerValue.textContent = "--";
  atualizarUI();
}

function perderPorPulos() {
  limparTimer();
  limparTimerLeitura();
  estado.jogoAtivo = false;
  estado.bloqueado = false;
  estado.perguntaAtual = null;
  estado.tempoRestante = 0;
  estado.tempoLeituraRestante = 0;
  estado.emExplicacao = false;
  estado.selecionadosGrupo.clear();

  dom.questionTitle.textContent = "Fim de jogo por excesso de pulos.";
  dom.questionArea.innerHTML = "";
  aplicarFeedback(false, "Você precisa estudar mais, nobre gafanhoto.");
  dom.timerValue.textContent = "--";
  atualizarUI();
}

function pularPergunta() {
  if (!estado.jogoAtivo || estado.bloqueado || !estado.perguntaAtual) return;

  limparTimer();
  estado.streak = 0;
  estado.pulos += 1;

  if (estado.pulos > estado.maxPulos) {
    perderPorPulos();
    return;
  }

  aplicarFeedback(false, `Pergunta pulada. Pulos: ${estado.pulos}/${estado.maxPulos}.`);
  atualizarUI();

  setTimeout(() => {
    gerarPergunta();
  }, 700);
}

function gerarPergunta() {
  if (!estado.jogoAtivo || estado.emExplicacao) return;

  estado.rodada += 1;
  estado.selecionadosGrupo.clear();
  dom.feedback.textContent = "";
  dom.feedback.className = "feedback";
  dom.questionCard.classList.remove("correct", "wrong");

  const perguntas = montarPerguntasPorDificuldade();
  const escolhida = perguntas[Math.floor(Math.random() * perguntas.length)];
  estado.perguntaAtual = escolhida;

  renderizarPergunta(escolhida);
  controlarTempo();
  atualizarUI();
}

function montarPerguntasPorDificuldade() {
  const nivel = estado.nivel;

  const base = [
    criarPerguntaSelecaoDireta("Clique nos metais alcalinos", "Metal alcalino", 6),
    criarPerguntaSelecaoDireta("Clique nos halogenios", "Halogenio", 8),
    criarPerguntaSelecaoDireta("Clique nos nao metais", "Nao metal", 8),
    criarPerguntaMultiplaEletronegatividade(),
    criarPerguntaMultiplaMenorEletronegatividade(),
    criarPerguntaMultiplaRaioAtomico(),
    criarPerguntaMultiplaMenorRaioAtomico(),
    criarPerguntaCompletarGrupo("Complete a familia dos halogenios", ["F", "Cl", "Br", "I"]),
    criarPerguntaCompletarGrupo("Complete a familia dos gases nobres", ["Ne", "Ar"]),
    criarPerguntaCompletarGrupo("Complete a familia dos metais alcalinos", ["Li", "Na", "K"]),
    criarPerguntaCompletarGrupo("Complete a familia dos alcalino-terrosos", ["Be", "Mg", "Ca"])
  ];

  if (nivel >= 3) {
    base.push(criarPerguntaMultiplaGrupo());
    base.push(criarPerguntaSelecaoDireta("Selecione os elementos alcalino-terrosos", "Alcalino-terroso", 9));
  }

  if (nivel >= 5) {
    base.push(criarPerguntaMultiplaEletronegatividade(true));
    base.push(criarPerguntaMultiplaRaioAtomico(true));
  }

  return base;
}

function criarPerguntaSelecaoDireta(enunciado, grupoCorreto, qtdOpcoes) {
  const corretos = elementos.filter((el) => el.grupo === grupoCorreto);
  const incorretos = elementos.filter((el) => el.grupo !== grupoCorreto);
  const alvo = corretos[Math.floor(Math.random() * corretos.length)];

  const pool = [alvo, ...embaralharArray(incorretos).slice(0, Math.max(0, qtdOpcoes - 1))];
  const opcoes = embaralharArray(pool);

  return {
    tipo: "selecao",
    pergunta: enunciado,
    opcoes,
    respostaCorreta: alvo.simbolo
  };
}

function criarPerguntaMultiplaEletronegatividade(modoDificil = false) {
  const candidatos = elementos.filter((e) => e.eletronegatividade !== null);
  const opcoes = embaralharArray(candidatos).slice(0, 4);
  const correta = opcoes.reduce((max, atual) => {
    if (atual.eletronegatividade > max.eletronegatividade) return atual;
    return max;
  });

  return {
    tipo: "multipla",
    pergunta: modoDificil
      ? "Qual elemento abaixo possui MAIOR eletronegatividade considerando o conjunto?"
      : "Qual elemento tem maior eletronegatividade?",
    opcoes: opcoes.map((el) => ({
      label: `${el.nome} (${el.simbolo})`,
      valor: el.simbolo
    })),
    respostaCorreta: correta.simbolo
  };
}

function criarPerguntaMultiplaRaioAtomico(modoDificil = false) {
  const opcoes = embaralharArray(elementos).slice(0, 4);
  const correta = opcoes.reduce((maior, atual) => (atual.raioAtomico > maior.raioAtomico ? atual : maior));

  return {
    tipo: "multipla",
    pergunta: modoDificil
      ? "No conjunto apresentado, qual possui maior raio atomico?"
      : "Qual elemento abaixo tem maior raio atomico?",
    opcoes: opcoes.map((el) => ({
      label: `${el.nome} (${el.simbolo})`,
      valor: el.simbolo
    })),
    respostaCorreta: correta.simbolo
  };
}

function criarPerguntaMultiplaMenorEletronegatividade() {
  const candidatos = elementos.filter((e) => e.eletronegatividade !== null);
  const opcoes = embaralharArray(candidatos).slice(0, 4);
  const correta = opcoes.reduce((min, atual) => {
    if (atual.eletronegatividade < min.eletronegatividade) return atual;
    return min;
  });

  return {
    tipo: "multipla",
    pergunta: "Qual elemento tem menor eletronegatividade?",
    opcoes: opcoes.map((el) => ({
      label: `${el.nome} (${el.simbolo})`,
      valor: el.simbolo
    })),
    respostaCorreta: correta.simbolo
  };
}

function criarPerguntaMultiplaMenorRaioAtomico() {
  const opcoes = embaralharArray(elementos).slice(0, 4);
  const correta = opcoes.reduce((menor, atual) => (atual.raioAtomico < menor.raioAtomico ? atual : menor));

  return {
    tipo: "multipla",
    pergunta: "Qual elemento abaixo tem menor raio atomico?",
    opcoes: opcoes.map((el) => ({
      label: `${el.nome} (${el.simbolo})`,
      valor: el.simbolo
    })),
    respostaCorreta: correta.simbolo
  };
}

function criarPerguntaMultiplaGrupo() {
  const grupo = gruposValidos[Math.floor(Math.random() * gruposValidos.length)];
  const candidatos = elementos.filter((el) => el.grupo === grupo);
  const correta = candidatos[Math.floor(Math.random() * candidatos.length)];

  const distratores = embaralharArray(elementos.filter((el) => el.grupo !== grupo)).slice(0, 3);
  const opcoes = embaralharArray([correta, ...distratores]);

  return {
    tipo: "multipla",
    pergunta: `Qual elemento pertence ao grupo ${grupo}?`,
    opcoes: opcoes.map((el) => ({
      label: `${el.nome} (${el.simbolo})`,
      valor: el.simbolo
    })),
    respostaCorreta: correta.simbolo
  };
}

function criarPerguntaCompletarGrupo(enunciado, simbolosCorretos) {
  const corretos = elementos.filter((el) => simbolosCorretos.includes(el.simbolo));
  const distratores = embaralharArray(elementos.filter((el) => !simbolosCorretos.includes(el.simbolo))).slice(0, 4);
  const opcoes = embaralharArray([...corretos, ...distratores]);

  return {
    tipo: "grupo",
    pergunta: enunciado,
    opcoes,
    respostaCorreta: simbolosCorretos,
    quantidadeEsperada: simbolosCorretos.length
  };
}

function renderizarPergunta(pergunta) {
  dom.questionTitle.textContent = pergunta.pergunta;
  dom.questionArea.innerHTML = "";

  if (pergunta.tipo === "multipla") {
    renderMultiplaEscolha(pergunta);
  }

  if (pergunta.tipo === "selecao") {
    renderSelecaoDireta(pergunta);
  }

  if (pergunta.tipo === "grupo") {
    renderCompletarGrupo(pergunta);
  }
}

function renderMultiplaEscolha(pergunta) {
  const grid = document.createElement("div");
  grid.className = "answer-grid";

  pergunta.opcoes.forEach((opcao) => {
    const btn = document.createElement("button");
    btn.className = "answer-btn";
    btn.textContent = opcao.label;
    btn.addEventListener("click", () => verificarResposta(opcao.valor));
    grid.appendChild(btn);
  });

  dom.questionArea.appendChild(grid);
}

function renderSelecaoDireta(pergunta) {
  const grid = document.createElement("div");
  grid.className = "selection-grid";

  pergunta.opcoes.forEach((el) => {
    const btn = document.createElement("button");
    btn.className = "element-chip";
    btn.textContent = `${el.nome} (${el.simbolo})`;
    btn.addEventListener("click", () => verificarResposta(el.simbolo));
    grid.appendChild(btn);
  });

  dom.questionArea.appendChild(grid);
}

function renderCompletarGrupo(pergunta) {
  const helper = document.createElement("p");
  helper.textContent = `Selecione ${pergunta.quantidadeEsperada} elementos e depois confirme.`;
  helper.style.color = "#b6c7de";
  helper.style.margin = "0";
  dom.questionArea.appendChild(helper);

  const grid = document.createElement("div");
  grid.className = "group-grid";

  pergunta.opcoes.forEach((el) => {
    const btn = document.createElement("button");
    btn.className = "group-chip";
    btn.textContent = `${el.nome} (${el.simbolo})`;
    btn.addEventListener("click", () => alternarSelecaoGrupo(btn, el.simbolo));
    grid.appendChild(btn);
  });

  const submitWrap = document.createElement("div");
  submitWrap.className = "submit-wrap";
  const submitBtn = document.createElement("button");
  submitBtn.className = "submit-btn";
  submitBtn.textContent = "Confirmar grupo";
  submitBtn.addEventListener("click", () => verificarResposta([...estado.selecionadosGrupo]));
  submitWrap.appendChild(submitBtn);

  dom.questionArea.appendChild(grid);
  dom.questionArea.appendChild(submitWrap);
}

function alternarSelecaoGrupo(botao, simbolo) {
  if (estado.bloqueado) return;

  if (estado.selecionadosGrupo.has(simbolo)) {
    estado.selecionadosGrupo.delete(simbolo);
    botao.classList.remove("selected");
    return;
  }

  estado.selecionadosGrupo.add(simbolo);
  botao.classList.add("selected");
}

function verificarResposta(respostaUsuario) {
  if (!estado.jogoAtivo || estado.bloqueado || !estado.perguntaAtual) return;

  estado.bloqueado = true;
  limparTimer();

  const pergunta = estado.perguntaAtual;
  let acertou = false;

  if (pergunta.tipo === "grupo") {
    acertou = compararListasSemOrdem(respostaUsuario, pergunta.respostaCorreta);
  } else {
    acertou = respostaUsuario === pergunta.respostaCorreta;
  }

  if (acertou) {
    estado.streak += 1;
    const bonusStreak = estado.streak * 2;
    const bonusTempo = Math.max(0, estado.tempoRestante);
    atualizarXP(10 + bonusStreak);
    estado.score += 20 + bonusStreak + bonusTempo;
    aplicarFeedback(true, `Correto! +${10 + bonusStreak} XP | Bonus tempo +${bonusTempo}`);
  } else {
    estado.streak = 0;
    estado.score = Math.max(0, estado.score - 12);
    aplicarFeedback(false, "Resposta incorreta. Revise a explicacao abaixo.");
    iniciarRevisaoErro(pergunta, respostaUsuario, false);
  }

  atualizarNivel();
  atualizarUI();

  if (acertou) {
    setTimeout(() => {
      estado.bloqueado = false;
      gerarPergunta();
    }, 1050);
  }
}

function atualizarXP(valor) {
  estado.xp += valor;
}

function atualizarNivel() {
  estado.nivel = Math.floor(estado.xp / 100) + 1;
}

function controlarTempo() {
  if (!estado.jogoAtivo || estado.emExplicacao) return;

  limparTimer();

  // Quanto maior o nivel, menor o tempo limite, com piso de 5s.
  const limite = Math.max(5, estado.tempoBase - Math.floor((estado.nivel - 1) / 2));
  estado.tempoRestante = limite;
  dom.timerValue.textContent = String(estado.tempoRestante);

  estado.timer = setInterval(() => {
    estado.tempoRestante -= 1;
    dom.timerValue.textContent = String(Math.max(0, estado.tempoRestante));

    if (estado.tempoRestante <= 0) {
      if (!estado.jogoAtivo) return;
      limparTimer();
      estado.streak = 0;
      estado.score = Math.max(0, estado.score - 10);
      aplicarFeedback(false, "Tempo esgotado! Revise a explicacao abaixo.");
      atualizarUI();
      iniciarRevisaoErro(estado.perguntaAtual, null, true);
    }
  }, 1000);
}

function iniciarRevisaoErro(pergunta, respostaUsuario, erroPorTempo) {
  if (!pergunta || !estado.jogoAtivo) return;

  limparTimer();
  limparTimerLeitura();
  estado.emExplicacao = true;
  estado.bloqueado = true;
  estado.tempoLeituraRestante = estado.tempoLeituraBase;

  const revisao = gerarExplicacaoErro(pergunta, respostaUsuario, erroPorTempo);
  dom.questionTitle.textContent = "Revisao da pergunta";
  dom.questionArea.innerHTML = "";

  const panel = document.createElement("div");
  panel.className = "explanation-panel";

  const correta = document.createElement("p");
  correta.className = "explanation-line";
  correta.innerHTML = `<strong>Resposta correta:</strong> ${revisao.respostaCorreta}`;

  const porqueErrou = document.createElement("p");
  porqueErrou.className = "explanation-line";
  porqueErrou.innerHTML = `<strong>Por que sua resposta estava errada:</strong> ${revisao.motivoErro}`;

  const porqueCerta = document.createElement("p");
  porqueCerta.className = "explanation-line";
  porqueCerta.innerHTML = `<strong>Por que a correta e essa:</strong> ${revisao.motivoCorreta}`;

  const timerLeitura = document.createElement("p");
  timerLeitura.className = "reading-timer";
  timerLeitura.id = "reading-timer";
  timerLeitura.textContent = `Tempo de leitura: ${formatarTempoLeitura(estado.tempoLeituraRestante)}`;

  const proxWrap = document.createElement("div");
  proxWrap.className = "submit-wrap";
  const proxBtn = document.createElement("button");
  proxBtn.className = "submit-btn";
  proxBtn.textContent = "Proxima pergunta";
  proxBtn.addEventListener("click", avancarAposRevisao);
  proxWrap.appendChild(proxBtn);

  panel.appendChild(correta);
  panel.appendChild(porqueErrou);
  panel.appendChild(porqueCerta);
  panel.appendChild(timerLeitura);
  panel.appendChild(proxWrap);
  dom.questionArea.appendChild(panel);

  dom.timerValue.textContent = String(estado.tempoLeituraRestante);
  iniciarTimerLeitura();
  atualizarUI();
}

function iniciarTimerLeitura() {
  limparTimerLeitura();

  estado.timerLeitura = setInterval(() => {
    estado.tempoLeituraRestante -= 1;
    const tempoAtual = Math.max(0, estado.tempoLeituraRestante);
    dom.timerValue.textContent = String(tempoAtual);

    const labelLeitura = document.getElementById("reading-timer");
    if (labelLeitura) {
      labelLeitura.textContent = `Tempo de leitura: ${formatarTempoLeitura(tempoAtual)}`;
    }

    if (tempoAtual <= 0) {
      avancarAposRevisao();
    }
  }, 1000);
}

function avancarAposRevisao() {
  if (!estado.jogoAtivo || !estado.emExplicacao) return;

  limparTimerLeitura();
  estado.emExplicacao = false;
  estado.bloqueado = false;
  dom.feedback.textContent = "";
  dom.feedback.className = "feedback";
  gerarPergunta();
}

function gerarExplicacaoErro(pergunta, respostaUsuario, erroPorTempo) {
  if (pergunta.tipo === "grupo") {
    const corretas = pergunta.respostaCorreta;
    const respondidas = Array.isArray(respostaUsuario) ? respostaUsuario : [];
    const faltaram = corretas.filter((item) => !respondidas.includes(item));
    const extras = respondidas.filter((item) => !corretas.includes(item));
    const respostaCerta = simbolosParaNome(curretasOuVazias(corretas));
    const motivoErroTempo = "Voce nao respondeu dentro do tempo limite, entao a pergunta foi marcada como erro.";
    const motivoErroSelecao = `Os simbolos esperados eram ${simbolosParaNome(corretas)}. Faltaram ${simbolosParaNomeOuNenhum(faltaram)} e houve selecoes indevidas: ${simbolosParaNomeOuNenhum(extras)}.`;

    return {
      respostaCorreta: respostaCerta,
      motivoErro: erroPorTempo ? motivoErroTempo : motivoErroSelecao,
      motivoCorreta: "Esses elementos pertencem a mesma familia quimica e compartilham propriedades periodicas semelhantes, por isso formam o grupo correto."
    };
  }

  const simboloCorreto = pergunta.respostaCorreta;
  const elementoCorreto = buscarElementoPorSimbolo(simboloCorreto);
  const elementoUsuario = buscarElementoPorSimbolo(respostaUsuario);

  const respostaCorreta = elementoCorreto
    ? `${elementoCorreto.nome} (${elementoCorreto.simbolo})`
    : String(simboloCorreto);

  let motivoErro = "Sua escolha nao corresponde ao criterio pedido na pergunta.";
  if (erroPorTempo) {
    motivoErro = "Voce nao respondeu dentro do tempo limite, entao a pergunta foi considerada errada.";
  } else if (elementoUsuario) {
    motivoErro = `Voce escolheu ${elementoUsuario.nome} (${elementoUsuario.simbolo}), mas esse elemento nao atende ao criterio principal desta pergunta.`;
  }

  const motivoCorreta = gerarMotivoCorretoPorPergunta(pergunta, elementoCorreto);

  return {
    respostaCorreta,
    motivoErro,
    motivoCorreta
  };
}

function gerarMotivoCorretoPorPergunta(pergunta, elementoCorreto) {
  if (!elementoCorreto) {
    return "A resposta correta foi definida pelos dados da pergunta e pelas propriedades periodicas utilizadas no jogo.";
  }

  const texto = pergunta.pergunta.toLowerCase();

  if (texto.includes("eletronegatividade")) {
    if (texto.includes("menor")) {
      return `${elementoCorreto.nome} possui a menor eletronegatividade entre as alternativas apresentadas, entao tem menor tendencia de atrair eletrons nesse conjunto.`;
    }
    return `${elementoCorreto.nome} possui a maior eletronegatividade entre as alternativas apresentadas, por isso atrai eletrons com maior intensidade.`;
  }

  if (texto.includes("raio atomico")) {
    if (texto.includes("menor")) {
      return `${elementoCorreto.nome} tem o menor raio atomico dentro das opcoes da rodada, conforme a comparacao pedida no enunciado.`;
    }
    return `${elementoCorreto.nome} tem o maior raio atomico dentro das opcoes da rodada, seguindo a comparacao direta proposta na pergunta.`;
  }

  if (texto.includes("grupo") || texto.includes("familia") || texto.includes("metais") || texto.includes("halogenios")) {
    return `${elementoCorreto.nome} pertence ao grupo ${elementoCorreto.grupo}, que e exatamente o grupo solicitado no enunciado.`;
  }

  return `${elementoCorreto.nome} satisfaz o criterio principal da pergunta com base em suas propriedades periodicas.`;
}

function buscarElementoPorSimbolo(simbolo) {
  if (!simbolo || typeof simbolo !== "string") return null;
  return elementos.find((el) => el.simbolo === simbolo) || null;
}

function simbolosParaNome(simbolos) {
  return simbolos
    .map((simbolo) => {
      const el = buscarElementoPorSimbolo(simbolo);
      return el ? `${el.nome} (${el.simbolo})` : simbolo;
    })
    .join(", ");
}

function simbolosParaNomeOuNenhum(simbolos) {
  if (!simbolos || simbolos.length === 0) return "nenhum";
  return simbolosParaNome(simbolos);
}

function curretasOuVazias(simbolos) {
  return Array.isArray(simbolos) ? simbolos : [];
}

function formatarTempoLeitura(segundos) {
  const min = Math.floor(segundos / 60);
  const sec = String(segundos % 60).padStart(2, "0");
  return `${min}:${sec}`;
}

function atualizarUI() {
  const xpNoNivel = estado.xp % 100;
  const progresso = (xpNoNivel / 100) * 100;

  dom.xpValue.textContent = String(estado.xp);
  dom.levelValue.textContent = String(estado.nivel);
  dom.scoreValue.textContent = String(estado.score);
  dom.streakValue.textContent = `🔥 ${estado.streak}`;
  dom.skipValue.textContent = `${estado.pulos} / ${estado.maxPulos}`;
  dom.xpNext.textContent = `${xpNoNivel} / 100 XP`;
  dom.progress.style.width = `${progresso}%`;
  dom.progress.parentElement.setAttribute("aria-valuenow", String(Math.round(progresso)));
  dom.roundIndicator.textContent = `Rodada: ${estado.rodada}`;
  dom.exitBtn.disabled = !estado.jogoAtivo;
  dom.skipBtn.disabled = !estado.jogoAtivo || estado.bloqueado;
}

function aplicarFeedback(acerto, mensagem) {
  dom.feedback.textContent = mensagem;
  dom.feedback.className = `feedback ${acerto ? "ok" : "error"}`;
  dom.questionCard.classList.remove("correct", "wrong");
  dom.questionCard.classList.add(acerto ? "correct" : "wrong");
}

function limparTimer() {
  if (estado.timer) {
    clearInterval(estado.timer);
    estado.timer = null;
  }
}

function limparTimerLeitura() {
  if (estado.timerLeitura) {
    clearInterval(estado.timerLeitura);
    estado.timerLeitura = null;
  }
}

function embaralharArray(arr) {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function compararListasSemOrdem(a, b) {
  if (!Array.isArray(a) || a.length !== b.length) return false;
  const arrA = [...a].sort();
  const arrB = [...b].sort();
  return arrA.every((item, idx) => item === arrB[idx]);
}

dom.startBtn.addEventListener("click", iniciarJogo);
dom.exitBtn.addEventListener("click", sairDoJogo);
dom.skipBtn.addEventListener("click", pularPergunta);
atualizarUI();
