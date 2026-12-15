// =====================================================================
//  MISSÃO CÓDIGO DA VIDA — dados científicos e missões
//  Projeto de Antônio Cauan
//  Tudo o que é conteúdo de Biologia fica neste arquivo, para ser fácil
//  de conferir e corrigir.
// =====================================================================
'use strict';

// Bases nitrogenadas. Cores escolhidas para funcionar com daltonismo.
const BASES = {
  A: { nome: 'Adenina', tipo: 'purina', pontes: 2, cor: '#E69F00', texto: '#1b1b2f' },
  G: { nome: 'Guanina', tipo: 'purina', pontes: 3, cor: '#009E73', texto: '#ffffff' },
  C: { nome: 'Citosina', tipo: 'pirimidina', pontes: 3, cor: '#CC79A7', texto: '#1b1b2f' },
  T: { nome: 'Timina', tipo: 'pirimidina', pontes: 2, cor: '#56B4E9', texto: '#1b1b2f' },
  U: { nome: 'Uracila', tipo: 'pirimidina', pontes: 2, cor: '#F0E442', texto: '#1b1b2f' },
};

const PAR_DNA = { A: 'T', T: 'A', G: 'C', C: 'G' };   // DNA molde -> DNA novo
const PAR_RNA = { A: 'U', T: 'A', G: 'C', C: 'G' };   // DNA molde -> RNA
const PAR_ANTI = { A: 'U', U: 'A', G: 'C', C: 'G' };  // códon <-> anticódon

// Código genético padrão. Ordem das bases: U, C, A, G.
// Índice = 1ª base * 16 + 2ª base * 4 + 3ª base. '*' = códon de parada.
const ORDEM = 'UCAG';
const CODIGO = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';

const AMINO = {
  F: ['Phe', 'Fenilalanina'], L: ['Leu', 'Leucina'], S: ['Ser', 'Serina'],
  Y: ['Tyr', 'Tirosina'], C: ['Cys', 'Cisteína'], W: ['Trp', 'Triptofano'],
  P: ['Pro', 'Prolina'], H: ['His', 'Histidina'], Q: ['Gln', 'Glutamina'],
  R: ['Arg', 'Arginina'], I: ['Ile', 'Isoleucina'], M: ['Met', 'Metionina'],
  T: ['Thr', 'Treonina'], N: ['Asn', 'Asparagina'], K: ['Lys', 'Lisina'],
  V: ['Val', 'Valina'], A: ['Ala', 'Alanina'], D: ['Asp', 'Ácido aspártico'],
  E: ['Glu', 'Ácido glutâmico'], G: ['Gly', 'Glicina'], '*': ['PARE', 'Códon de parada'],
};

function traduzCodon(c) {
  return CODIGO[ORDEM.indexOf(c[0]) * 16 + ORDEM.indexOf(c[1]) * 4 + ORDEM.indexOf(c[2])];
}

// ---------------------------------------------------------------------
//  Diário do cientista: os conceitos que o aluno vai desbloqueando
// ---------------------------------------------------------------------
const DIARIO = {
  bases: {
    titulo: 'Nucleotídeos e bases nitrogenadas',
    texto: 'O DNA e o RNA são feitos de nucleotídeos. Cada nucleotídeo tem um açúcar, um grupo fosfato e uma base nitrogenada. No DNA, as bases são adenina (A), guanina (G), citosina (C) e timina (T).',
  },
  purinas: {
    titulo: 'Purinas e pirimidinas',
    texto: 'Adenina e guanina são purinas: têm dois anéis. Citosina, timina e uracila são pirimidinas: têm um anel só. No DNA, uma purina sempre pareia com uma pirimidina. Por isso a dupla hélice tem a mesma largura do começo ao fim.',
  },
  pontes: {
    titulo: 'Pontes de hidrogênio',
    texto: 'As bases das duas fitas se ligam por pontes de hidrogênio. A pareia com T usando 2 pontes, e G pareia com C usando 3. Trechos com muito G–C são mais difíceis de separar.',
  },
  antiparalelas: {
    titulo: 'Fitas antiparalelas',
    texto: 'As duas fitas do DNA correm em sentidos opostos: uma vai de 5\' para 3\' e a outra de 3\' para 5\'. Os números indicam as pontas da molécula de açúcar.',
  },
  replicacao: {
    titulo: 'Replicação semiconservativa',
    texto: 'Na replicação, as duas fitas se separam e cada uma serve de molde para uma fita nova, montada pela DNA polimerase. Cada DNA novo fica com uma fita antiga e uma nova. Por isso a replicação é chamada de semiconservativa.',
  },
  chargaff: {
    titulo: 'Regra de Chargaff',
    texto: 'Como A sempre pareia com T e G com C, no DNA de fita dupla a quantidade de A é igual à de T, e a quantidade de G é igual à de C.',
  },
  rna: {
    titulo: 'DNA x RNA',
    texto: 'O RNA usa uracila (U) no lugar da timina (T), tem o açúcar ribose em vez de desoxirribose e normalmente tem uma fita só.',
  },
  transcricao: {
    titulo: 'Transcrição',
    texto: 'Na transcrição, a RNA polimerase lê a fita molde do DNA e monta um RNA mensageiro complementar. Onde o molde tem A, o RNA recebe U. Nas células com núcleo, isso acontece dentro do núcleo.',
  },
  codon: {
    titulo: 'Códons',
    texto: 'O RNA mensageiro é lido de três em três bases. Cada trinca se chama códon e indica um aminoácido. A leitura acontece no ribossomo.',
  },
  trna: {
    titulo: 'tRNA e anticódon',
    texto: 'O RNA transportador (tRNA) leva um aminoácido até o ribossomo. Ele tem um anticódon, três bases complementares ao códon do RNA mensageiro.',
  },
  inicio: {
    titulo: 'Início e parada',
    texto: 'AUG é o códon de início e codifica a metionina. UAA, UAG e UGA são códons de parada: nenhum tRNA pareia com eles, e a proteína é liberada.',
  },
  degenerado: {
    titulo: 'Código degenerado',
    texto: 'Com 4 bases há 4 × 4 × 4 = 64 códons para apenas 20 aminoácidos. Por isso vários códons diferentes podem codificar o mesmo aminoácido.',
  },
  mutacao: {
    titulo: 'Mutação por substituição',
    texto: 'Mutação é uma mudança na sequência do DNA. Na substituição, uma base é trocada por outra. Quando isso troca o aminoácido, chamamos de mutação de sentido trocado. Um único aminoácido diferente pode mudar o formato e a função da proteína.',
  },
  silenciosa: {
    titulo: 'Mutação silenciosa',
    texto: 'Às vezes a base muda, mas o novo códon codifica o mesmo aminoácido. A proteína fica igual. Isso só é possível porque o código genético é degenerado.',
  },
  'sem-sentido': {
    titulo: 'Mutação sem sentido',
    texto: 'Se a troca cria um códon de parada no meio do gene, a tradução termina antes da hora e a proteína sai incompleta. Em geral, ela não funciona.',
  },
  simplificacoes: {
    titulo: 'O que o jogo simplificou',
    texto: 'Para caber no jogo, deixamos de fora os promotores, os íntrons e o processamento do RNA, e usamos genes bem curtos. Genes de verdade têm centenas ou milhares de bases.',
  },
};

// ---------------------------------------------------------------------
//  Estações e missões
// ---------------------------------------------------------------------
const ESTACOES = [
  {
    tipo: 'rep',
    nome: 'Replicação',
    resumo: 'Copie o DNA encaixando as bases certas.',
    missoes: [
      {
        titulo: 'Primeiro dia no laboratório', tamanho: 8, tempo: 0,
        caso: 'Uma célula da pele vai se dividir e precisa de uma cópia do seu DNA. A fita de cima é o molde. Complete a fita nova encaixando as bases certas.',
        dica: 'Repare no formato: purinas (A e G) são peças altas, de dois anéis. Pirimidinas (C e T) são peças baixas, de um anel. Os dentinhos são as pontes de hidrogênio. O espaço vazio mostra o tamanho da peça que falta.',
        diario: ['bases', 'purinas', 'pontes'],
      },
      {
        titulo: 'Divisão acelerada', tamanho: 12, tempo: 60,
        caso: 'Um ferimento está cicatrizando e precisa de muitas células novas. Copie o DNA antes que o tempo acabe.',
        dica: 'Atalho: aperte as teclas A, T, C e G.',
        diario: ['antiparalelas'],
      },
      {
        titulo: 'Cópia completa', tamanho: 16, tempo: 75,
        caso: 'A fita agora é maior. Cada erro custa estrelas, então use os formatos e os dentinhos para acertar de primeira.',
        dica: 'Purina sempre pareia com pirimidina. A–T têm 2 pontes, G–C têm 3.',
        diario: ['replicacao', 'chargaff'],
      },
    ],
  },
  {
    tipo: 'trans',
    nome: 'Transcrição',
    resumo: 'Transforme o DNA em RNA mensageiro.',
    missoes: [
      {
        titulo: 'A mensagem', tamanho: 9, tempo: 0,
        caso: 'O DNA não sai do núcleo, mas a receita da proteína precisa chegar ao ribossomo. Monte o RNA mensageiro a partir da fita molde.',
        dica: 'Atenção: o RNA tem uma base diferente do DNA. Olhe bem a paleta.',
        diario: ['rna', 'transcricao'],
      },
      {
        titulo: 'Mensagem urgente', tamanho: 12, tempo: 60,
        caso: 'Uma célula do fígado precisa produzir uma enzima rápido. Transcreva o gene antes que o tempo acabe.',
        dica: 'Atalho: a tecla U coloca uracila.',
        diario: [],
      },
      {
        titulo: 'Mensagem longa', tamanho: 15, tempo: 70,
        caso: 'Um gene maior chegou ao laboratório. Transcreva tudo sem errar.',
        dica: 'No molde, A vira U no RNA. T vira A. G vira C. C vira G.',
        diario: [],
      },
    ],
  },
  {
    tipo: 'trad',
    nome: 'Tradução',
    resumo: 'Leia os códons e monte a proteína.',
    missoes: [
      {
        titulo: 'Primeira proteína', codons: 4, tempo: 0,
        caso: 'O RNA mensageiro chegou ao ribossomo. Leia de três em três bases e escolha o tRNA certo para cada códon.',
        dica: 'O anticódon do tRNA é complementar ao códon: A com U, G com C. Quando aparecer um códon de parada, aperte "Liberar proteína".',
        diario: ['codon', 'trna', 'inicio'],
      },
      {
        titulo: 'Hormônio em produção', codons: 6, tempo: 90,
        caso: 'O pâncreas precisa de mais proteína. Traduza o RNA antes que o tempo acabe.',
        dica: 'Atalho: teclas 1 a 4 escolhem o tRNA, e L libera a proteína.',
        diario: [],
      },
      {
        titulo: 'Linha de montagem', codons: 8, tempo: 110,
        caso: 'Um gene mais longo. Repare que códons diferentes podem trazer o mesmo aminoácido.',
        dica: 'Confira cada base do anticódon antes de escolher.',
        diario: ['degenerado'],
      },
    ],
  },
  {
    tipo: 'mut',
    nome: 'Detetive de mutações',
    resumo: 'Ache a base trocada e descubra o efeito.',
    missoes: [
      {
        titulo: 'Caso 1: a proteína estranha', codons: 6, efeito: 'troca', tempo: 0,
        caso: 'Um paciente produz uma proteína que não funciona direito. Compare o gene dele com o gene saudável, ache a base trocada e descubra o efeito.',
        dica: 'Use a tabela de códons para ver qual aminoácido cada códon codifica.',
        diario: ['mutacao'],
      },
      {
        titulo: 'Caso 2: nada mudou?', codons: 6, efeito: 'silenciosa', tempo: 0,
        caso: 'Um exame achou uma mutação num paciente que está perfeitamente saudável. Descubra por quê.',
        dica: 'Compare o aminoácido do códon antigo com o do códon novo.',
        diario: ['silenciosa'],
      },
      {
        titulo: 'Caso 3: proteína cortada', codons: 7, efeito: 'parada', tempo: 0,
        caso: 'A proteína deste paciente sai pequena demais. Encontre a mutação responsável.',
        dica: 'Lembre dos códons de parada: UAA, UAG e UGA.',
        diario: ['sem-sentido', 'simplificacoes'],
      },
    ],
  },
];
