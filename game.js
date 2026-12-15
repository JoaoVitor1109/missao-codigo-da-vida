// =====================================================================
//  MISSÃO CÓDIGO DA VIDA — lógica do jogo
//  Projeto de Antônio Cauan
// =====================================================================
'use strict';

const app = document.getElementById('app');
const aviso = document.getElementById('aviso');
const PADRAO = { estrelas: {}, diario: [], semTempo: false, fonte: false, som: true };
const salvo = carregar();
aplicarOpcoes();

function carregar() {
  try { return Object.assign({}, PADRAO, JSON.parse(localStorage.getItem('codigo-vida') || '{}')); }
  catch (e) { return Object.assign({}, PADRAO); }
}
function salvar() {
  try { localStorage.setItem('codigo-vida', JSON.stringify(salvo)); } catch (e) { /* sem armazenamento */ }
}
function aplicarOpcoes() {
  document.documentElement.classList.toggle('fonte-grande', salvo.fonte);
}

// ---------------------------------------------------------------------
//  Som (gerado na hora, sem arquivos)
// ---------------------------------------------------------------------
let actx = null;
function bip(freq, dur = 0.12, tipo = 'sine', vol = 0.08, atraso = 0) {
  if (!salvo.som) return;
  try {
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime + atraso;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(actx.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch (e) { /* navegador sem áudio */ }
}
const som = {
  certo: () => { bip(660, 0.1); bip(880, 0.14, 'sine', 0.08, 0.07); },
  erro: () => bip(170, 0.25, 'square', 0.04),
  fim: () => [523, 659, 784, 1047].forEach((f, i) => bip(f, 0.2, 'triangle', 0.09, i * 0.12)),
};

// ---------------------------------------------------------------------
//  Utilidades
// ---------------------------------------------------------------------
const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];
const embaralhar = (lista) => lista.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
const complemento = (seq, tabela) => seq.split('').map((b) => tabela[b]).join('');

function anunciar(txt) {
  aviso.textContent = '';
  setTimeout(() => { aviso.textContent = txt; }, 30);
}

let relogio = null;
let teclas = null;
document.addEventListener('keydown', (e) => {
  if (teclas && !document.getElementById('tabela').open && !e.ctrlKey && !e.metaKey && !e.altKey) teclas(e);
});

function tela(html) {
  clearInterval(relogio);
  relogio = null;
  teclas = null;
  app.innerHTML = html;
  window.scrollTo(0, 0);
  const titulo = app.querySelector('h1, h2');
  if (titulo) { titulo.tabIndex = -1; titulo.focus({ preventScroll: true }); }
}

function ligar(acoes) {
  app.querySelectorAll('[data-acao]').forEach((b) => {
    b.addEventListener('click', () => acoes[b.dataset.acao] && acoes[b.dataset.acao](b));
  });
}

// ---------------------------------------------------------------------
//  Desenho das peças (SVG)
//  Purinas são altas (2 anéis); pirimidinas são baixas (1 anel).
//  Os "dentes" são as pontes de hidrogênio: 2 para A/T/U, 3 para G/C.
// ---------------------------------------------------------------------
const ALT_PURINA = 62;
const ALT_PIRIMIDINA = 38;
const altura = (b) => (BASES[b].tipo === 'purina' ? ALT_PURINA : ALT_PIRIMIDINA);

function hexagono(cx, cy, r) {
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    pts.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1));
  }
  return `<polygon points="${pts.join(' ')}" fill="none" stroke="currentColor" stroke-width="1.6" opacity="0.55"/>`;
}

function peca(b, dentesEmCima) {
  const info = BASES[b];
  const w = 46;
  const h = altura(b);
  const dente = 7;
  const y0 = dentesEmCima ? dente : 0;
  const n = info.pontes;
  const tw = 6;
  const espaco = (w - 12 - n * tw) / (n - 1);
  let dentes = '';
  for (let k = 0; k < n; k++) {
    const x = 6 + k * (tw + espaco);
    const y = dentesEmCima ? 0 : h - 1;
    dentes += `<rect x="${x.toFixed(1)}" y="${y}" width="${tw}" height="${dente + 1}" rx="2" fill="${info.cor}" stroke="#0d1326" stroke-width="1.5"/>`;
  }
  // anéis ficam do lado oposto aos dentes; a letra fica perto dos dentes
  const purina = info.tipo === 'purina';
  const r = purina ? 7 : 6;
  const ay = dentesEmCima ? y0 + h - (purina ? 13 : 9) : y0 + (purina ? 13 : 9);
  const aneis = purina ? hexagono(16, ay, r) + hexagono(30, ay, r) : hexagono(23, ay, r);
  const textoY = dentesEmCima ? y0 + (purina ? 27 : 19) : y0 + h - (purina ? 16 : 5);
  return `<svg class="peca" width="${w}" height="${h + dente}" viewBox="0 0 ${w} ${h + dente}" role="img" aria-label="${info.nome} (${b}), ${info.tipo}, ${n} pontes de hidrogênio" style="color:${info.texto}">
    ${dentes}
    <rect x="1" y="${y0 + 1}" width="${w - 2}" height="${h - 2}" rx="9" fill="${info.cor}" stroke="#0d1326" stroke-width="2"/>
    ${aneis}
    <text x="${w / 2}" y="${textoY}" text-anchor="middle" font-size="19" font-weight="800" fill="currentColor">${b}</text>
  </svg>`;
}

function chip(b) {
  return `<span class="chip" style="background:${BASES[b].cor};color:${BASES[b].texto}">${b}</span>`;
}

function aminoChip(letra, extra = '') {
  const [abr, nome] = AMINO[letra];
  return `<span class="amino ${letra === '*' ? 'pare' : ''} ${extra}" title="${nome}">${abr}</span>`;
}

function helice() {
  let caminho1 = '';
  let caminho2 = '';
  let degraus = '';
  for (let x = 0; x <= 320; x += 4) {
    const y1 = 50 + Math.sin(x / 26) * 32;
    const y2 = 50 - Math.sin(x / 26) * 32;
    caminho1 += (x ? 'L' : 'M') + x + ',' + y1.toFixed(1);
    caminho2 += (x ? 'L' : 'M') + x + ',' + y2.toFixed(1);
    if (x % 20 === 0 && x > 0 && x < 320) {
      const cor = ['#E69F00', '#56B4E9', '#009E73', '#CC79A7'][(x / 20) % 4];
      degraus += `<line x1="${x}" y1="${y1.toFixed(1)}" x2="${x}" y2="${y2.toFixed(1)}" stroke="${cor}" stroke-width="5" stroke-linecap="round"/>`;
    }
  }
  return `<svg viewBox="-6 10 332 80" class="helice" aria-hidden="true">${degraus}<path d="${caminho1}" stroke="#7ee8d8" stroke-width="5" fill="none"/><path d="${caminho2}" stroke="#a9b8ff" stroke-width="5" fill="none"/></svg>`;
}

// ---------------------------------------------------------------------
//  Tabela de códons (ferramenta do laboratório)
// ---------------------------------------------------------------------
const dlgTabela = document.getElementById('tabela');
document.getElementById('fechar-tabela').addEventListener('click', () => dlgTabela.close());
(function montarTabela() {
  let html = '<table><thead><tr><th scope="col">1ª \\ 2ª</th>';
  for (const b2 of ORDEM) html += `<th scope="col">${chip(b2)}</th>`;
  html += '</tr></thead><tbody>';
  for (const b1 of ORDEM) {
    html += `<tr><th scope="row">${chip(b1)}</th>`;
    for (const b2 of ORDEM) {
      html += '<td>';
      for (const b3 of ORDEM) {
        const c = b1 + b2 + b3;
        const aa = traduzCodon(c);
        html += `<div class="cel ${aa === '*' ? 'pare' : aa === 'M' ? 'inicio' : ''}"><code>${c}</code> ${AMINO[aa][0]}</div>`;
      }
      html += '</td>';
    }
    html += '</tr>';
  }
  html += '</tbody></table><p class="tabela-ajuda">AUG (Met) é o códon de início. PARE = códon de parada.</p>';
  document.getElementById('tabela-corpo').innerHTML = html;
})();
function abrirTabela() { dlgTabela.showModal(); }

// ---------------------------------------------------------------------
//  Telas de menu
// ---------------------------------------------------------------------
function telaInicio() {
  tela(`<section class="inicio">
    ${helice()}
    <h1>Missão Código da Vida</h1>
    <p class="sub">Entre no laboratório de genética, decifre o DNA e ajude seus pacientes.</p>
    <p class="autor">Projeto de <strong>Antônio Cauan</strong></p>
    <div class="botoes">
      <button class="btn principal grande" data-acao="mapa">Jogar</button>
      <button class="btn" data-acao="diario">Diário do cientista</button>
      <button class="btn" data-acao="opcoes">Opções</button>
    </div>
  </section>`);
  ligar({ mapa: telaMapa, diario: telaDiario, opcoes: telaOpcoes });
}

function idMissao(e, m) { return e + '-' + m; }

function liberada(e, m) {
  if (e === 0 && m === 0) return true;
  const ant = m > 0 ? idMissao(e, m - 1) : idMissao(e - 1, ESTACOES[e - 1].missoes.length - 1);
  return !!salvo.estrelas[ant];
}

function estrelasTxt(n) {
  return `<span class="estrelas" aria-label="${n} de 3 estrelas">${'★'.repeat(n)}${'☆'.repeat(3 - n)}</span>`;
}

function telaMapa() {
  let total = 0;
  let html = `<section>
    <div class="topo"><button class="btn" data-acao="inicio">← Início</button><h2>Laboratório</h2><button class="btn" data-acao="diario">Diário</button></div>
    <div class="estacoes">`;
  ESTACOES.forEach((est, ei) => {
    html += `<article class="estacao"><div class="est-cab"><span class="num">${ei + 1}</span><div><h3>${est.nome}</h3><p>${est.resumo}</p></div></div><div class="missoes">`;
    est.missoes.forEach((m, mi) => {
      const id = idMissao(ei, mi);
      const ok = liberada(ei, mi);
      const n = salvo.estrelas[id] || 0;
      total += n;
      html += `<button class="missao" data-m="${id}" ${ok ? '' : 'disabled'}>
        <span class="m-titulo">${ei + 1}.${mi + 1} ${m.titulo}</span>
        ${ok ? estrelasTxt(n) : '<span class="cadeado">🔒 bloqueada</span>'}
      </button>`;
    });
    html += '</div></article>';
  });
  html += `</div><p class="total">Estrelas: ${total} de 36</p></section>`;
  tela(html);
  ligar({ inicio: telaInicio, diario: telaDiario });
  app.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => {
    const [e, m] = b.dataset.m.split('-').map(Number);
    telaBriefing(e, m);
  }));
}

function telaBriefing(e, m) {
  const est = ESTACOES[e];
  const def = est.missoes[m];
  const tempo = def.tempo && !salvo.semTempo ? `${def.tempo} segundos` : 'sem limite';
  tela(`<section class="cartao briefing">
    <p class="rotulo">Estação ${e + 1} · ${est.nome}</p>
    <h2>${e + 1}.${m + 1} ${def.titulo}</h2>
    <p class="caso">${def.caso}</p>
    <div class="dica"><strong>Dica do laboratório:</strong> ${def.dica}</div>
    <p class="info">Tempo: ${tempo}</p>
    <div class="botoes">
      <button class="btn principal grande" data-acao="comecar">Começar</button>
      <button class="btn" data-acao="mapa">Voltar</button>
    </div>
  </section>`);
  ligar({ comecar: () => iniciarMissao(e, m), mapa: telaMapa });
}

function telaDiario() {
  const chaves = Object.keys(DIARIO);
  const abertas = chaves.filter((k) => salvo.diario.includes(k)).length;
  let html = `<section>
    <div class="topo"><button class="btn" data-acao="voltar">← Voltar</button><h2>Diário do cientista</h2><span class="info">${abertas}/${chaves.length}</span></div>
    <div class="diario">`;
  for (const k of chaves) {
    if (salvo.diario.includes(k)) {
      html += `<article class="entrada"><h3>${DIARIO[k].titulo}</h3><p>${DIARIO[k].texto}</p></article>`;
    } else {
      const onde = ESTACOES.flatMap((est, e) => est.missoes.map((m, i) => ({ m, nome: `${e + 1}.${i + 1}` }))).find((x) => x.m.diario.includes(k));
      html += `<article class="entrada bloqueada"><h3>🔒 ???</h3><p>Complete a missão ${onde ? onde.nome : ''} para descobrir.</p></article>`;
    }
  }
  html += '</div></section>';
  tela(html);
  ligar({ voltar: telaMapa });
}

function telaOpcoes() {
  const item = (chave, titulo, desc) => `<button class="opcao" data-op="${chave}" aria-pressed="${salvo[chave]}">
      <span><strong>${titulo}</strong><br><small>${desc}</small></span><span class="interruptor">${salvo[chave] ? 'LIGADO' : 'DESLIGADO'}</span></button>`;
  tela(`<section class="cartao">
    <div class="topo"><button class="btn" data-acao="inicio">← Início</button><h2>Opções</h2><span></span></div>
    ${item('semTempo', 'Modo sem tempo', 'Tira o cronômetro de todas as missões.')}
    ${item('fonte', 'Letra grande', 'Aumenta o tamanho dos textos.')}
    ${item('som', 'Som', 'Efeitos sonoros de acerto e erro.')}
    <button class="btn perigo" data-acao="zerar">Apagar progresso</button>
  </section>`);
  ligar({ inicio: telaInicio, zerar: (b) => {
    if (b.dataset.confirma) {
      Object.assign(salvo, { estrelas: {}, diario: [] });
      salvar();
      telaOpcoes();
      anunciar('Progresso apagado.');
    } else {
      b.dataset.confirma = '1';
      b.textContent = 'Clique de novo para confirmar';
    }
  } });
  app.querySelectorAll('[data-op]').forEach((b) => b.addEventListener('click', () => {
    salvo[b.dataset.op] = !salvo[b.dataset.op];
    salvar();
    aplicarOpcoes();
    telaOpcoes();
  }));
}

// ---------------------------------------------------------------------
//  Motor das missões
// ---------------------------------------------------------------------
let M = null;

function iniciarMissao(e, m) {
  const est = ESTACOES[e];
  const def = est.missoes[m];
  M = { e, m, def, tipo: est.tipo, erros: 0, fim: false, restante: def.tempo && !salvo.semTempo ? def.tempo : 0 };
  ({ rep: jogoPareamento, trans: jogoPareamento, trad: jogoTraducao, mut: jogoMutacao })[est.tipo]();
  if (M.restante) {
    relogio = setInterval(() => {
      if (M.fim) return;
      M.restante = Math.max(0, M.restante - 0.1);
      const el = document.getElementById('tempo');
      if (el) {
        el.textContent = Math.ceil(M.restante) + 's';
        el.classList.toggle('alerta', M.restante < 10);
      }
      if (M.restante <= 0) falhar();
    }, 100);
  }
}

function cabecalho(extra = '') {
  return `<div class="hud">
    <button class="btn" data-acao="sair">✕ Sair</button>
    <h2>${M.e + 1}.${M.m + 1} ${M.def.titulo}</h2>
    <div class="hud-dados">
      ${extra}
      <span>Erros: <strong id="erros">0</strong></span>
      ${M.restante ? `<span>Tempo: <strong id="tempo">${M.restante}s</strong></span>` : ''}
    </div>
  </div>`;
}

function marcarErro(msg) {
  M.erros++;
  document.getElementById('erros').textContent = M.erros;
  som.erro();
  feedback(msg, 'erro');
}

function feedback(msg, tipo) {
  const el = document.getElementById('feedback');
  el.className = 'feedback ' + tipo;
  el.innerHTML = msg;
  anunciar(el.textContent);
}

function tremer(el) {
  if (!el) return;
  el.classList.remove('tremer');
  void el.offsetWidth;
  el.classList.add('tremer');
}

// ----- Estações 1 e 2: pareamento (replicação e transcrição) ---------
function jogoPareamento() {
  const rna = M.tipo === 'trans';
  M.rna = rna;
  M.molde = Array.from({ length: M.def.tamanho }, () => sortear('ATCG'.split(''))).join('');
  M.pos = 0;
  const paleta = rna ? 'AUCGT' : 'ATCG';
  const rotCima = rna ? "DNA molde 3' → 5'" : "DNA molde 5' → 3'";
  const rotBaixo = rna ? "RNA mensageiro 5' → 3'" : "Fita nova 3' → 5'";

  let pares = '';
  for (let i = 0; i < M.molde.length; i++) {
    const b = M.molde[i];
    pares += `<div class="par" id="par-${i}">
      <div class="cima">${peca(b, false)}</div>
      <div class="pontes" id="pt-${i}"></div>
      <div class="baixo"><div class="slot" id="slot-${i}" style="height:${ALT_PURINA + ALT_PIRIMIDINA - altura(b) + 7}px"></div></div>
    </div>`;
  }
  const botoes = paleta.split('').map((b, i) => `<button class="base-btn" data-base="${b}" aria-label="${BASES[b].nome} (${b})" aria-keyshortcuts="${b}">${peca(b, true)}<span>${BASES[b].nome}</span></button>`).join('');

  tela(`<section class="jogo">
    ${cabecalho()}
    <p class="instrucao">${rna ? 'Monte o RNA mensageiro complementar à fita molde.' : 'Complete a fita nova com as bases complementares.'}</p>
    <div class="fitas">
      <div class="rotulo-fita">${rotCima}</div>
      <div class="pares">${pares}</div>
      <div class="rotulo-fita">${rotBaixo}</div>
    </div>
    <div class="paleta" role="group" aria-label="Bases disponíveis">${botoes}</div>
    <div id="feedback" class="feedback" role="status">Escolha a base que pareia com a peça destacada.</div>
  </section>`);
  ligar({ sair: telaMapa });
  app.querySelectorAll('[data-base]').forEach((b) => b.addEventListener('click', () => escolherBase(b.dataset.base)));
  teclas = (e) => {
    const k = e.key.toUpperCase();
    if (paleta.includes(k) && k.length === 1) { e.preventDefault(); escolherBase(k); }
  };
  destacar();
}

function destacar() {
  app.querySelectorAll('.par.atual').forEach((p) => p.classList.remove('atual'));
  const p = document.getElementById('par-' + M.pos);
  if (p) {
    p.classList.add('atual');
    p.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }
}

function explicaPar(esc, molde) {
  const a = BASES[esc];
  const m = BASES[molde];
  if (M.rna && esc === 'T') return '<strong>O RNA não usa timina (T)!</strong> No lugar dela entra a uracila (U).';
  if (a.tipo === m.tipo) {
    const quem = esc === molde ? `Duas peças de ${a.nome}` : `${a.nome} e ${m.nome}`;
    return a.tipo === 'purina'
      ? `<strong>Não cabe!</strong> ${quem}: são duas purinas (dois anéis cada). Juntas, ficam largas demais para o espaço entre as fitas.`
      : `<strong>Não alcança!</strong> ${quem}: são duas pirimidinas (um anel cada). Juntas, ficam curtas demais e sobra um buraco.`;
  }
  return `<strong>O tamanho encaixa, mas as pontes não.</strong> ${m.nome} faz ${m.pontes} pontes de hidrogênio e ${a.nome} faz ${a.pontes}.`;
}

function escolherBase(b) {
  if (M.fim) return;
  const i = M.pos;
  const molde = M.molde[i];
  const certo = M.rna ? PAR_RNA[molde] : PAR_DNA[molde];
  if (b !== certo) {
    marcarErro(explicaPar(b, molde));
    tremer(document.getElementById('slot-' + i));
    return;
  }
  const slot = document.getElementById('slot-' + i);
  slot.outerHTML = `<div class="encaixe">${peca(b, true)}</div>`;
  document.getElementById('pt-' + i).innerHTML = '<i></i>'.repeat(BASES[b].pontes);
  document.getElementById('par-' + i).classList.add('feito');
  som.certo();
  feedback(`<strong>Certo!</strong> ${molde}–${b}: ${BASES[b].pontes} pontes de hidrogênio.`, 'certo');
  M.pos++;
  if (M.pos >= M.molde.length) concluir();
  else destacar();
}

// ----- Estação 3: tradução -------------------------------------------
function geneAleatorio(n) {
  const sentido = [];
  for (const b1 of ORDEM) for (const b2 of ORDEM) for (const b3 of ORDEM) {
    const c = b1 + b2 + b3;
    if (traduzCodon(c) !== '*' && c !== 'AUG') sentido.push(c);
  }
  const gene = ['AUG'];
  for (let i = 0; i < n - 2; i++) gene.push(sortear(sentido));
  gene.push(sortear(['UAA', 'UAG', 'UGA']));
  return gene;
}

function opcoesTRNA(codon) {
  const ehParada = traduzCodon(codon) === '*';
  const certo = complemento(codon, PAR_ANTI);
  const opcoes = new Set(ehParada ? [] : [certo]);
  let tentativas = 0;
  while (opcoes.size < (ehParada ? 3 : 4) && tentativas++ < 200) {
    const p = Math.floor(Math.random() * 3);
    const nova = certo.slice(0, p) + sortear('AUCG'.replace(certo[p], '').split('')) + certo.slice(p + 1);
    // só existem tRNAs para códons que não são de parada
    if (traduzCodon(complemento(nova, PAR_ANTI)) !== '*') opcoes.add(nova);
  }
  return embaralhar([...opcoes]);
}

function jogoTraducao() {
  M.codons = geneAleatorio(M.def.codons);
  M.pos = 0;
  M.cadeia = [];
  const cods = M.codons.map((c, i) => `<div class="codon" id="cd-${i}">
      <div class="bases">${c.split('').map(chip).join('')}</div>
      <div class="aa-slot" id="aa-${i}"></div>
    </div>`).join('');

  tela(`<section class="jogo">
    ${cabecalho('<button class="btn pequeno" data-acao="tabela">Tabela de códons</button>')}
    <p class="instrucao">Escolha o tRNA cujo anticódon pareia com o códon destacado.</p>
    <div class="cadeia-box"><span class="rotulo-fita">Proteína em construção</span><div class="cadeia" id="cadeia"><span class="vazio">vazia</span></div></div>
    <div class="rotulo-fita">RNA mensageiro 5' → 3'</div>
    <div class="codons">${cods}</div>
    <div class="ribossomo">
      <div class="trnas" id="trnas" role="group" aria-label="tRNAs disponíveis"></div>
      <button class="btn liberar" data-acao="liberar" aria-keyshortcuts="L">Liberar proteína (L)</button>
    </div>
    <div id="feedback" class="feedback" role="status">O primeiro códon é sempre AUG, o códon de início.</div>
  </section>`);
  ligar({ sair: telaMapa, tabela: abrirTabela, liberar: liberarProteina });
  teclas = (e) => {
    if (/^[1-4]$/.test(e.key)) {
      const b = app.querySelectorAll('.trna')[Number(e.key) - 1];
      if (b) b.click();
    } else if (e.key.toLowerCase() === 'l') liberarProteina();
  };
  mostrarTRNAs();
}

function mostrarTRNAs() {
  app.querySelectorAll('.codon.atual').forEach((c) => c.classList.remove('atual'));
  const atual = document.getElementById('cd-' + M.pos);
  atual.classList.add('atual');
  atual.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  const ops = opcoesTRNA(M.codons[M.pos]);
  document.getElementById('trnas').innerHTML = ops.map((anti, i) => {
    const aa = traduzCodon(complemento(anti, PAR_ANTI));
    return `<button class="trna" data-anti="${anti}" aria-label="tRNA ${i + 1}: anticódon ${anti.split('').join(' ')}, leva ${AMINO[aa][1]}">
      <span class="tecla">${i + 1}</span>
      ${aminoChip(aa)}
      <span class="haste"></span>
      <span class="anti">${anti.split('').map(chip).join('')}</span>
      <small>anticódon 3' → 5'</small>
    </button>`;
  }).join('');
  app.querySelectorAll('.trna').forEach((b) => b.addEventListener('click', () => escolherTRNA(b.dataset.anti, b)));
}

function escolherTRNA(anti, botao) {
  if (M.fim) return;
  const codon = M.codons[M.pos];
  const aaCodon = traduzCodon(codon);
  if (aaCodon === '*') {
    tremer(botao);
    marcarErro(`<strong>${codon} é um códon de parada.</strong> Nenhum tRNA pareia com ele: é hora de liberar a proteína.`);
    return;
  }
  const certo = complemento(codon, PAR_ANTI);
  if (anti !== certo) {
    const pareiaCom = complemento(anti, PAR_ANTI);
    const aa = AMINO[traduzCodon(pareiaCom)][1];
    tremer(botao);
    marcarErro(`<strong>Não pareia.</strong> Esse anticódon (${anti}) combina com o códon ${pareiaCom}, que é ${aa}. Para ${codon}, o anticódon precisa ser ${certo}.`);
    return;
  }
  som.certo();
  M.cadeia.push(aaCodon);
  document.getElementById('aa-' + M.pos).innerHTML = aminoChip(aaCodon);
  document.getElementById('cd-' + M.pos).classList.add('feito');
  document.getElementById('cadeia').innerHTML = M.cadeia.map((a) => aminoChip(a)).join('<span class="ligacao"></span>');
  feedback(`<strong>Certo!</strong> ${codon} pareia com ${anti} e traz ${AMINO[aaCodon][1]} (${AMINO[aaCodon][0]}).`, 'certo');
  M.pos++;
  mostrarTRNAs();
}

function liberarProteina() {
  if (M.fim || M.tipo !== 'trad') return;
  const codon = M.codons[M.pos];
  const aa = traduzCodon(codon);
  if (aa !== '*') {
    tremer(app.querySelector('.liberar'));
    marcarErro(`<strong>Ainda não!</strong> ${codon} codifica ${AMINO[aa][1]}. A proteína só é liberada num códon de parada (UAA, UAG ou UGA).`);
    return;
  }
  document.getElementById('cd-' + M.pos).classList.add('feito');
  document.getElementById('aa-' + M.pos).innerHTML = aminoChip('*');
  concluir();
}

// ----- Estação 4: detetive de mutações -------------------------------
function efeitoDe(orig, novo) {
  const a = traduzCodon(orig);
  const b = traduzCodon(novo);
  if (a === b) return 'silenciosa';
  if (b === '*') return 'parada';
  return 'troca';
}

function proteina(codons) {
  const out = [];
  for (const c of codons) {
    const aa = traduzCodon(c);
    if (aa === '*') break;
    out.push(aa);
  }
  return out;
}

function jogoMutacao() {
  let gene;
  let k;
  let p;
  let novo;
  for (let t = 0; t < 2000; t++) {
    gene = geneAleatorio(M.def.codons);
    k = 1 + Math.floor(Math.random() * (gene.length - 2));
    p = Math.floor(Math.random() * 3);
    const b = sortear('AUCG'.replace(gene[k][p], '').split(''));
    novo = gene[k].slice(0, p) + b + gene[k].slice(p + 1);
    if (efeitoDe(gene[k], novo) === M.def.efeito) break;
  }
  M.saudavel = gene;
  M.mutado = gene.slice();
  M.mutado[k] = novo;
  M.k = k;
  M.p = p;
  M.fase = 'achar';

  const linhaSaudavel = gene.map((c) => `<div class="codon feito"><div class="bases">${c.split('').map(chip).join('')}</div><div class="aa-slot">${aminoChip(traduzCodon(c))}</div></div>`).join('');
  const linhaPaciente = M.mutado.map((c, i) => `<div class="codon"><div class="bases">${c.split('').map((b, j) => `<button class="chip-btn" data-i="${i}" data-j="${j}" aria-label="Códon ${i + 1}, base ${j + 1}: ${BASES[b].nome}">${chip(b)}</button>`).join('')}</div><div class="aa-slot" id="maa-${i}"></div></div>`).join('');

  tela(`<section class="jogo">
    ${cabecalho('<button class="btn pequeno" data-acao="tabela">Tabela de códons</button>')}
    <p class="instrucao" id="instrucao"><strong>Passo 1:</strong> compare as duas sequências e clique na base trocada no gene do paciente.</p>
    <div class="rotulo-fita">Gene saudável (RNA mensageiro)</div>
    <div class="codons">${linhaSaudavel}</div>
    <div class="rotulo-fita">Gene do paciente</div>
    <div class="codons" id="paciente">${linhaPaciente}</div>
    <div id="perguntas"></div>
    <div id="feedback" class="feedback" role="status">Dica: compare códon por códon, da esquerda para a direita.</div>
  </section>`);
  ligar({ sair: telaMapa, tabela: abrirTabela });
  app.querySelectorAll('.chip-btn').forEach((b) => b.addEventListener('click', () => clicarBase(Number(b.dataset.i), Number(b.dataset.j), b)));
}

function clicarBase(i, j, botao) {
  if (M.fim || M.fase !== 'achar') return;
  if (i !== M.k || j !== M.p) {
    tremer(botao);
    marcarErro(`<strong>Essa base é igual à do gene saudável.</strong> Continue comparando códon por códon.`);
    return;
  }
  som.certo();
  botao.classList.add('achou');
  M.fase = 'efeito';
  const orig = M.saudavel[M.k];
  const novo = M.mutado[M.k];
  feedback(`<strong>Achou!</strong> O códon ${M.k + 1} mudou de ${orig} para ${novo}.`, 'certo');
  document.getElementById('instrucao').innerHTML = `<strong>Passo 2:</strong> o que essa troca causa na proteína? Use a tabela de códons para conferir ${novo}.`;
  const ops = [
    ['silenciosa', 'Nada muda: mesmo aminoácido (silenciosa)'],
    ['troca', 'Troca um aminoácido (sentido trocado)'],
    ['parada', 'A proteína termina antes da hora (sem sentido)'],
  ];
  document.getElementById('perguntas').innerHTML = `<div class="escolhas" role="group" aria-label="Efeito da mutação">${ops.map(([v, t], n) => `<button class="btn escolha" data-ef="${v}">${n + 1}. ${t}</button>`).join('')}</div>`;
  app.querySelectorAll('[data-ef]').forEach((b) => b.addEventListener('click', () => escolherEfeito(b.dataset.ef, b)));
  teclas = (e) => {
    if (/^[1-3]$/.test(e.key)) app.querySelectorAll('[data-ef]')[Number(e.key) - 1].click();
  };
}

function escolherEfeito(ef, botao) {
  if (M.fim) return;
  const orig = M.saudavel[M.k];
  const novo = M.mutado[M.k];
  const a = traduzCodon(orig);
  const b = traduzCodon(novo);
  const fatos = `Na tabela: ${orig} = ${AMINO[a][1]} e ${novo} = ${b === '*' ? 'códon de parada' : AMINO[b][1]}.`;
  if (ef !== M.def.efeito) {
    tremer(botao);
    marcarErro(`<strong>Confira de novo.</strong> ${fatos}`);
    return;
  }
  M.fase = 'fim';
  const fimPaciente = proteina(M.mutado).length;
  M.mutado.forEach((c, i) => {
    const aa = traduzCodon(c);
    const cortada = i > fimPaciente;
    document.getElementById('maa-' + i).innerHTML = cortada ? '<span class="amino vazio">—</span>' : aminoChip(aa, i === M.k ? 'mudou' : '');
  });
  const s = proteina(M.saudavel).map((x) => AMINO[x][0]).join('-');
  const pc = proteina(M.mutado).map((x) => AMINO[x][0]).join('-');
  const texto = {
    silenciosa: 'A base mudou, mas o aminoácido é o mesmo. A proteína fica igual, e por isso o paciente é saudável.',
    troca: 'Um aminoácido diferente pode mudar o formato da proteína e atrapalhar a função dela.',
    parada: 'O códon de parada apareceu no meio do gene, e a tradução terminou antes da hora.',
  }[ef];
  feedback(`<strong>Diagnóstico certo!</strong> ${fatos} ${texto}<br><span class="comparacao">Saudável: ${s}<br>Paciente: ${pc}</span>`, 'certo');
  document.getElementById('perguntas').innerHTML = '<button class="btn principal grande" data-acao="concluir">Concluir caso</button>';
  ligar({ concluir });
  teclas = null;
}

// ----- Fim de missão -------------------------------------------------
function concluir() {
  M.fim = true;
  clearInterval(relogio);
  som.fim();
  const estrelas = M.erros === 0 ? 3 : M.erros <= 2 ? 2 : 1;
  const id = idMissao(M.e, M.m);
  salvo.estrelas[id] = Math.max(salvo.estrelas[id] || 0, estrelas);
  const novas = M.def.diario.filter((k) => !salvo.diario.includes(k));
  salvo.diario.push(...novas);
  salvar();

  const proxima = M.m + 1 < ESTACOES[M.e].missoes.length ? [M.e, M.m + 1] : M.e + 1 < ESTACOES.length ? [M.e + 1, 0] : null;
  const ultima = !proxima;
  const resumoDiario = novas.length
    ? `<div class="novidades"><h3>Novo no diário</h3>${novas.map((k) => `<article class="entrada"><h4>${DIARIO[k].titulo}</h4><p>${DIARIO[k].texto}</p></article>`).join('')}</div>`
    : '';
  const extra = M.tipo === 'trad'
    ? `<p class="info">Proteína montada: ${M.cadeia.map((a) => AMINO[a][0]).join('-')}</p>` : '';

  setTimeout(() => {
    tela(`<section class="cartao resultado">
      <p class="rotulo">Missão ${M.e + 1}.${M.m + 1} concluída</p>
      <h2>${ultima ? 'Você completou o laboratório!' : 'Missão cumprida!'}</h2>
      <div class="grandes-estrelas" aria-label="${estrelas} de 3 estrelas">${'★'.repeat(estrelas)}<span>${'☆'.repeat(3 - estrelas)}</span></div>
      <p class="info">Erros: ${M.erros} · 3 estrelas = nenhum erro</p>
      ${extra}
      ${resumoDiario}
      ${ultima ? '<p class="caso">Você foi do DNA à proteína e ainda virou detetive de mutações. Parabéns, cientista!</p>' : ''}
      <div class="botoes">
        ${proxima ? '<button class="btn principal grande" data-acao="proxima">Próxima missão</button>' : ''}
        <button class="btn" data-acao="repetir">Repetir</button>
        <button class="btn" data-acao="mapa">Laboratório</button>
      </div>
    </section>`);
    ligar({
      proxima: () => telaBriefing(proxima[0], proxima[1]),
      repetir: () => telaBriefing(M.e, M.m),
      mapa: telaMapa,
    });
  }, 700);
}

function falhar() {
  M.fim = true;
  clearInterval(relogio);
  som.erro();
  tela(`<section class="cartao resultado">
    <p class="rotulo">Missão ${M.e + 1}.${M.m + 1}</p>
    <h2>O tempo acabou</h2>
    <p class="caso">Sem problema: cientistas repetem experimentos o tempo todo. Tente de novo. Se preferir jogar com calma, ligue o <strong>modo sem tempo</strong> nas opções.</p>
    <div class="botoes">
      <button class="btn principal grande" data-acao="repetir">Tentar de novo</button>
      <button class="btn" data-acao="opcoes">Opções</button>
      <button class="btn" data-acao="mapa">Laboratório</button>
    </div>
  </section>`);
  ligar({ repetir: () => iniciarMissao(M.e, M.m), opcoes: telaOpcoes, mapa: telaMapa });
}

telaInicio();

// Acesso para testes automáticos
window.__cv = { get M() { return M; }, salvo, iniciarMissao, telaMapa };
