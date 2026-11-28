export type Cells = Record<number, number[]>

export interface LessonStep {
  text: string
  area?: number[]
  focus?: number[]
  same?: number[]
  keep?: Cells
  drop?: Cells
  fill?: Record<number, number>
  notes?: Cells
}

export interface Lesson {
  id: string
  group: 'basic' | 'notes' | 'intermediate' | 'advanced'
  title: string
  summary: string
  values: number[]
  notes?: Cells
  steps: LessonStep[]
}

export const GROUPS = [
  { id: 'basic', title: 'Técnicas básicas', text: 'Resolvem os níveis Fácil e Médio' },
  { id: 'notes', title: 'Trabalhando com anotações', text: 'A base para os níveis mais difíceis' },
  { id: 'intermediate', title: 'Técnicas intermediárias', text: 'Necessárias no Difícil e no Especialista' },
  { id: 'advanced', title: 'Técnicas avançadas', text: 'Para os níveis Mestre e Extremo' },
] as const

const at = (r: number, c: number) => r * 9 + c

function grid(entries: [number, number, number][]) {
  const g = Array(81).fill(0)
  for (const [r, c, v] of entries) g[at(r, c)] = v
  return g
}

function notes(entries: [number, number, number[]][]): Cells {
  const n: Cells = {}
  for (const [r, c, d] of entries) n[at(r, c)] = d
  return n
}

const row = (r: number) => Array.from({ length: 9 }, (_, c) => at(r, c))
const col = (c: number) => Array.from({ length: 9 }, (_, r) => at(r, c))
const box = (b: number) => Array.from({ length: 9 }, (_, k) => at(Math.floor(b / 3) * 3 + Math.floor(k / 3), (b % 3) * 3 + (k % 3)))

const lastFree = grid([
  [0, 0, 5], [0, 1, 3], [1, 0, 6], [1, 1, 9], [1, 2, 8], [2, 0, 1], [2, 1, 4], [2, 2, 7],
  [0, 4, 7], [1, 5, 5], [4, 0, 8], [5, 1, 6], [3, 4, 6], [6, 6, 2], [7, 7, 3],
])

const lastRemaining = grid([
  [3, 0, 7], [5, 8, 7], [7, 3, 7], [0, 4, 7], [4, 4, 3], [3, 5, 2], [5, 3, 9], [1, 1, 5], [8, 6, 4], [2, 7, 1],
])

const lastPossible = grid([
  [4, 0, 1], [4, 1, 2], [4, 7, 3], [0, 4, 4], [2, 4, 5], [8, 4, 6], [3, 3, 7], [5, 5, 8], [1, 1, 9], [6, 6, 9], [7, 2, 4],
])

const pencil = grid([
  [0, 0, 5], [0, 1, 3], [0, 4, 7], [1, 0, 6], [1, 3, 1], [1, 4, 9], [1, 5, 5], [2, 1, 9], [2, 2, 8], [2, 7, 6],
  [3, 0, 8], [4, 0, 4], [5, 0, 7], [3, 1, 2], [6, 0, 1],
])

export const LESSONS: Lesson[] = [
  {
    id: 'ultima-celula-livre',
    group: 'basic',
    title: 'Última célula livre',
    summary: 'Quando falta só uma célula em um bloco, linha ou coluna.',
    values: lastFree,
    steps: [
      { text: 'Comece procurando blocos, linhas ou colunas quase completos. Olhe o bloco destacado: ele tem 8 dos 9 números.', area: box(0) },
      { text: 'Os números de 1 a 9 aparecem uma única vez em cada bloco. Aqui já estão 1, 3, 4, 5, 6, 7, 8 e 9. Só falta o 2.', area: box(0), focus: [at(0, 2)] },
      { text: 'Então a única célula livre do bloco só pode ser 2. É a técnica mais simples e vale também para linhas e colunas.', area: box(0), fill: { [at(0, 2)]: 2 } },
    ],
  },
  {
    id: 'ultima-celula-restante',
    group: 'basic',
    title: 'Última célula restante',
    summary: 'Um número só cabe em uma célula do bloco.',
    values: lastRemaining,
    steps: [
      { text: 'Escolha um bloco e um número que ainda falta nele. Vamos descobrir onde fica o 7 no bloco central.', area: box(4) },
      { text: 'Já existem 7 nas linhas 4 e 6. Como cada linha só pode ter um 7, nenhuma célula do bloco nessas linhas pode receber o 7.', area: [...row(3), ...row(5)], same: [at(3, 0), at(5, 8)] },
      { text: 'Também há 7 nas colunas 4 e 5, eliminando mais células do bloco.', area: [...row(3), ...row(5), ...col(3), ...col(4)], same: [at(3, 0), at(5, 8), at(7, 3), at(0, 4)] },
      { text: 'Sobrou apenas uma célula livre no bloco que não enxerga nenhum 7. O 7 tem que ir nela.', area: [...row(3), ...row(5), ...col(3), ...col(4)], same: [at(3, 0), at(5, 8), at(7, 3), at(0, 4)], fill: { [at(4, 5)]: 7 } },
    ],
  },
  {
    id: 'ultimo-numero-possivel',
    group: 'basic',
    title: 'Último número possível',
    summary: 'A linha, a coluna e o bloco eliminam todos os números menos um.',
    values: lastPossible,
    steps: [
      { text: 'Agora o foco é uma célula, e não um número. Vamos ver quais números podem ir na célula selecionada.', focus: [at(4, 4)] },
      { text: 'A linha dela já tem 1, 2 e 3.', focus: [at(4, 4)], area: row(4), same: [at(4, 0), at(4, 1), at(4, 7)] },
      { text: 'A coluna tem 4, 5 e 6, e o bloco tem 7 e 8.', focus: [at(4, 4)], area: [...row(4), ...col(4), ...box(4)], same: [at(4, 0), at(4, 1), at(4, 7), at(0, 4), at(2, 4), at(8, 4), at(3, 3), at(5, 5)] },
      { text: 'Os números de 1 a 8 estão descartados, então o único possível é o 9.', area: [...row(4), ...col(4), ...box(4)], fill: { [at(4, 4)]: 9 } },
    ],
  },
  {
    id: 'anotacoes',
    group: 'notes',
    title: 'Anotações (candidatos)',
    summary: 'Marque os números que ainda são possíveis em cada célula.',
    values: pencil,
    steps: [
      { text: 'Quando não há uma jogada óbvia, use as anotações. Toque em Anotações para ligar o modo e depois nos números para marcá-los em miniatura.' },
      { text: 'Para cada célula vazia, anote os números que não aparecem na sua linha, coluna e bloco. Esses são os candidatos.', area: box(0), notes: { [at(0, 2)]: [1, 2, 4] } },
      { text: 'Na célula destacada, linha, coluna e bloco já têm 1, 3, 4, 5, 6, 7, 8 e 9. Sobra só o candidato 2.', area: [...row(2), ...col(0), ...box(0)], focus: [at(2, 0)], notes: { [at(0, 2)]: [1, 2, 4], [at(2, 0)]: [2] } },
      { text: 'Com um único candidato, a célula está resolvida. Com "Remover anotações automaticamente" ligado, o 2 também some das anotações vizinhas.', area: box(0), fill: { [at(2, 0)]: 2 }, notes: { [at(0, 2)]: [1, 4] }, drop: { [at(0, 2)]: [2] } },
    ],
  },
  {
    id: 'candidato-oculto',
    group: 'notes',
    title: 'Candidato oculto',
    summary: 'Um candidato que aparece em uma só célula da linha, coluna ou bloco.',
    values: grid([[0, 3, 9], [0, 5, 3], [0, 7, 1]]),
    notes: notes([[0, 0, [2, 4, 8]], [0, 1, [2, 6, 8]], [0, 2, [4, 8]], [0, 4, [2, 4]], [0, 6, [4, 5, 7, 8]], [0, 8, [2, 5, 7]]]),
    steps: [
      { text: 'Observe as anotações desta linha. Cada célula tem vários candidatos, então nenhuma parece resolvida.', area: row(0) },
      { text: 'Agora procure um número que apareça uma única vez nas anotações da linha. O 6 só aparece em uma célula.', area: row(0), keep: { [at(0, 1)]: [6] } },
      { text: 'Como a linha precisa ter um 6 e só essa célula aceita o 6, ela é 6, mesmo tendo outros candidatos.', area: row(0), fill: { [at(0, 1)]: 6 } },
    ],
  },
  {
    id: 'pares-obvios',
    group: 'intermediate',
    title: 'Pares óbvios',
    summary: 'Duas células com os mesmos dois candidatos.',
    values: grid([[4, 2, 3], [4, 4, 4], [4, 6, 6], [4, 8, 8]]),
    notes: notes([[4, 0, [1, 2, 5]], [4, 1, [2, 7]], [4, 3, [2, 5, 7, 9]], [4, 5, [2, 7]], [4, 7, [1, 7, 9]]]),
    steps: [
      { text: 'Na linha destacada, duas células têm exatamente os mesmos dois candidatos: 2 e 7.', area: row(4), keep: { [at(4, 1)]: [2, 7], [at(4, 5)]: [2, 7] } },
      { text: 'Uma delas será 2 e a outra 7. Ainda não sabemos qual é qual, mas o 2 e o 7 desta linha certamente estão nessas duas células.', area: row(4), focus: [at(4, 1), at(4, 5)], keep: { [at(4, 1)]: [2, 7], [at(4, 5)]: [2, 7] } },
      { text: 'Por isso, podemos remover 2 e 7 das anotações de todas as outras células da linha.', area: row(4), keep: { [at(4, 1)]: [2, 7], [at(4, 5)]: [2, 7] }, drop: { [at(4, 0)]: [2], [at(4, 3)]: [2, 7], [at(4, 7)]: [7] } },
      { text: 'As outras células ficam com menos candidatos, o que abre caminho para novas jogadas.', area: row(4), notes: notes([[4, 0, [1, 5]], [4, 1, [2, 7]], [4, 3, [5, 9]], [4, 5, [2, 7]], [4, 7, [1, 9]]]) },
    ],
  },
  {
    id: 'pares-ocultos',
    group: 'intermediate',
    title: 'Pares ocultos',
    summary: 'Dois números que só cabem nas mesmas duas células.',
    values: grid([[1, 2, 2], [2, 0, 5], [2, 2, 7]]),
    notes: notes([[0, 0, [1, 4, 6, 9]], [0, 1, [4, 6, 8]], [0, 2, [3, 4]], [1, 0, [3, 6]], [1, 1, [1, 3, 9]], [2, 1, [4, 8]]]),
    steps: [
      { text: 'Neste bloco, procure números que aparecem em apenas duas células. O 1 e o 9 só aparecem nas mesmas duas células.', area: box(0), keep: { [at(0, 0)]: [1, 9], [at(1, 1)]: [1, 9] } },
      { text: 'O bloco precisa de um 1 e de um 9, e eles só cabem ali. Então essas duas células são, com certeza, 1 e 9.', area: box(0), focus: [at(0, 0), at(1, 1)], keep: { [at(0, 0)]: [1, 9], [at(1, 1)]: [1, 9] } },
      { text: 'Assim, os outros candidatos dessas duas células podem ser removidos.', area: box(0), keep: { [at(0, 0)]: [1, 9], [at(1, 1)]: [1, 9] }, drop: { [at(0, 0)]: [4, 6], [at(1, 1)]: [3] } },
      { text: 'O par oculto virou um par óbvio, e as eliminações seguem a partir dele.', area: box(0), notes: notes([[0, 0, [1, 9]], [0, 1, [4, 6, 8]], [0, 2, [3, 4]], [1, 0, [3, 6]], [1, 1, [1, 9]], [2, 1, [4, 8]]]) },
    ],
  },
  {
    id: 'triplas-obvias',
    group: 'intermediate',
    title: 'Triplas óbvias',
    summary: 'Três células que juntas só usam três candidatos.',
    values: grid([[2, 4, 2], [4, 4, 4], [6, 4, 7]]),
    notes: notes([[0, 4, [3, 6]], [1, 4, [1, 3, 5]], [3, 4, [3, 8]], [5, 4, [5, 6, 9]], [7, 4, [6, 8]], [8, 4, [1, 8, 9]]]),
    steps: [
      { text: 'Na coluna destacada, três células têm candidatos formados apenas por 3, 6 e 8: {3, 6}, {3, 8} e {6, 8}.', area: col(4), keep: { [at(0, 4)]: [3, 6], [at(3, 4)]: [3, 8], [at(7, 4)]: [6, 8] } },
      { text: 'Três células, três números: os números 3, 6 e 8 desta coluna precisam estar nessas três células. Nem toda célula precisa ter os três candidatos.', area: col(4), focus: [at(0, 4), at(3, 4), at(7, 4)], keep: { [at(0, 4)]: [3, 6], [at(3, 4)]: [3, 8], [at(7, 4)]: [6, 8] } },
      { text: 'Remova 3, 6 e 8 das outras células da coluna.', area: col(4), keep: { [at(0, 4)]: [3, 6], [at(3, 4)]: [3, 8], [at(7, 4)]: [6, 8] }, drop: { [at(1, 4)]: [3], [at(5, 4)]: [6], [at(8, 4)]: [8] } },
      { text: 'O mesmo raciocínio vale para quatro células com quatro candidatos (quadras óbvias).', area: col(4), notes: notes([[0, 4, [3, 6]], [1, 4, [1, 5]], [3, 4, [3, 8]], [5, 4, [5, 9]], [7, 4, [6, 8]], [8, 4, [1, 9]]]) },
    ],
  },
  {
    id: 'apontadores',
    group: 'intermediate',
    title: 'Apontadores',
    summary: 'Um candidato preso a uma linha dentro do bloco.',
    values: grid([[0, 1, 3], [1, 1, 5], [2, 0, 7], [2, 1, 8], [1, 4, 1], [1, 8, 3]]),
    notes: notes([[0, 0, [1, 2]], [0, 2, [1, 2, 9]], [1, 0, [4, 9]], [1, 2, [4, 6]], [2, 2, [6, 9]], [1, 5, [4, 6]], [1, 7, [2, 4, 8]], [1, 3, [2, 7]], [1, 6, [7, 9]]]),
    steps: [
      { text: 'No bloco destacado, o candidato 4 só aparece em células da mesma linha.', area: box(0), keep: { [at(1, 0)]: [4], [at(1, 2)]: [4] } },
      { text: 'O bloco precisa de um 4, e ele estará em uma dessas duas células. De qualquer jeito, o 4 desta linha fica dentro do bloco.', area: [...box(0), ...row(1)], keep: { [at(1, 0)]: [4], [at(1, 2)]: [4] } },
      { text: 'Então o 4 pode ser removido do restante da linha, fora do bloco. Funciona igual para colunas.', area: [...box(0), ...row(1)], keep: { [at(1, 0)]: [4], [at(1, 2)]: [4] }, drop: { [at(1, 5)]: [4], [at(1, 7)]: [4] } },
      { text: 'Aqui uma célula da linha ficou com um único candidato: 6.', area: row(1), notes: notes([[0, 0, [1, 2]], [0, 2, [1, 2, 9]], [1, 0, [4, 9]], [1, 2, [4, 6]], [2, 2, [6, 9]], [1, 5, [6]], [1, 7, [2, 8]], [1, 3, [2, 7]], [1, 6, [7, 9]]]), keep: { [at(1, 5)]: [6] } },
    ],
  },
  {
    id: 'reducao-bloco-linha',
    group: 'intermediate',
    title: 'Redução bloco/linha',
    summary: 'Um candidato da linha preso dentro de um único bloco.',
    values: grid([[6, 1, 4], [6, 3, 1], [6, 5, 7], [6, 7, 9], [6, 8, 6], [7, 0, 3], [8, 2, 8]]),
    notes: notes([[6, 0, [2, 5]], [6, 2, [2, 5]], [6, 4, [2, 3]], [6, 6, [3, 8]], [7, 1, [1, 5]], [7, 2, [5, 6, 7]], [8, 0, [5, 9]], [8, 1, [6, 7]]]),
    steps: [
      { text: 'É o inverso dos apontadores. Na linha destacada, o candidato 5 só aparece dentro de um bloco.', area: row(6), keep: { [at(6, 0)]: [5], [at(6, 2)]: [5] } },
      { text: 'A linha precisa de um 5, e ele estará em uma dessas células. Logo, o 5 deste bloco também ficará nesta linha.', area: [...row(6), ...box(6)], keep: { [at(6, 0)]: [5], [at(6, 2)]: [5] } },
      { text: 'Remova o 5 das outras células do bloco que estão fora da linha.', area: [...row(6), ...box(6)], keep: { [at(6, 0)]: [5], [at(6, 2)]: [5] }, drop: { [at(7, 1)]: [5], [at(7, 2)]: [5], [at(8, 0)]: [5] } },
      { text: 'Duas células do bloco ficaram resolvidas: 1 e 9.', area: box(6), notes: notes([[6, 0, [2, 5]], [6, 2, [2, 5]], [6, 4, [2, 3]], [6, 6, [3, 8]], [7, 1, [1]], [7, 2, [6, 7]], [8, 0, [9]], [8, 1, [6, 7]]]), keep: { [at(7, 1)]: [1], [at(8, 0)]: [9] } },
    ],
  },
  {
    id: 'x-wing',
    group: 'advanced',
    title: 'X-Wing',
    summary: 'Um candidato forma um retângulo em duas linhas.',
    values: grid([[1, 1, 4], [1, 3, 6], [7, 0, 2], [7, 4, 1]]),
    notes: notes([[1, 0, [1, 7]], [1, 2, [3, 5]], [1, 4, [2, 7]], [1, 6, [3, 8]], [7, 2, [3, 9]], [7, 3, [4, 5]], [7, 6, [3, 7]], [7, 8, [5, 9]], [4, 2, [3, 8]], [3, 6, [1, 3]], [5, 6, [3, 5, 9]], [0, 2, [1, 9]]]),
    steps: [
      { text: 'Observe o candidato 3. Na linha 2 ele só pode estar em duas células, e na linha 8 também, exatamente nas mesmas duas colunas.', area: [...row(1), ...row(7)], keep: { [at(1, 2)]: [3], [at(1, 6)]: [3], [at(7, 2)]: [3], [at(7, 6)]: [3] } },
      { text: 'Os quatro cantos formam um retângulo. Se a linha 2 tiver o 3 à esquerda, a linha 8 terá à direita, e vice-versa. Nos dois casos, as duas colunas recebem um 3 nessas linhas.', area: [...col(2), ...col(6)], focus: [at(1, 2), at(1, 6), at(7, 2), at(7, 6)], keep: { [at(1, 2)]: [3], [at(1, 6)]: [3], [at(7, 2)]: [3], [at(7, 6)]: [3] } },
      { text: 'Portanto, o 3 pode ser removido de todas as outras células dessas duas colunas.', area: [...col(2), ...col(6)], keep: { [at(1, 2)]: [3], [at(1, 6)]: [3], [at(7, 2)]: [3], [at(7, 6)]: [3] }, drop: { [at(4, 2)]: [3], [at(3, 6)]: [3], [at(5, 6)]: [3] } },
      { text: 'Duas células ficaram resolvidas: 8 e 1. O X-Wing também funciona trocando linhas por colunas.', area: [...col(2), ...col(6)], notes: notes([[1, 0, [1, 7]], [1, 2, [3, 5]], [1, 4, [2, 7]], [1, 6, [3, 8]], [7, 2, [3, 9]], [7, 3, [4, 5]], [7, 6, [3, 7]], [7, 8, [5, 9]], [4, 2, [8]], [3, 6, [1]], [5, 6, [5, 9]], [0, 2, [1, 9]]]), keep: { [at(4, 2)]: [8], [at(3, 6)]: [1] } },
    ],
  },
  {
    id: 'y-wing',
    group: 'advanced',
    title: 'Y-Wing',
    summary: 'Três células de dois candidatos que se enxergam em cadeia.',
    values: grid([[1, 3, 3], [2, 4, 9], [0, 7, 4]]),
    notes: notes([[1, 1, [2, 7]], [1, 6, [2, 5]], [2, 0, [5, 7]], [2, 7, [1, 5, 8]], [2, 6, [3, 8]], [1, 2, [1, 5, 6]], [0, 0, [1, 6]]]),
    steps: [
      { text: 'Encontre uma célula com dois candidatos, chamada pivô. Aqui o pivô tem 2 e 7.', focus: [at(1, 1)], keep: { [at(1, 1)]: [2, 7] } },
      { text: 'O pivô enxerga duas células também com dois candidatos: {2, 5} na mesma linha e {5, 7} no mesmo bloco. As duas compartilham o 5.', area: [...row(1), ...box(0)], focus: [at(1, 1)], keep: { [at(1, 1)]: [2, 7], [at(1, 6)]: [2, 5], [at(2, 0)]: [5, 7] } },
      { text: 'Se o pivô for 2, a célula {2, 5} vira 5. Se for 7, a célula {5, 7} vira 5. Em qualquer caso, uma das duas pontas é 5.', focus: [at(1, 6), at(2, 0)], keep: { [at(1, 6)]: [5], [at(2, 0)]: [5] } },
      { text: 'Logo, nenhuma célula que enxergue as duas pontas pode ser 5. Remova o 5 dessas células.', area: [...row(2), ...box(2), ...row(1), ...box(0)], focus: [at(1, 6), at(2, 0)], keep: { [at(1, 6)]: [5], [at(2, 0)]: [5] }, drop: { [at(2, 7)]: [5], [at(1, 2)]: [5] } },
    ],
  },
  {
    id: 'swordfish',
    group: 'advanced',
    title: 'Swordfish',
    summary: 'A versão do X-Wing com três linhas e três colunas.',
    values: grid([[0, 0, 1], [4, 2, 2], [8, 8, 5]]),
    notes: notes([[0, 1, [6, 9]], [0, 4, [2, 6]], [4, 4, [6, 8]], [4, 7, [1, 6]], [8, 1, [3, 6]], [8, 7, [6, 7]], [2, 1, [4, 6]], [6, 4, [5, 6]], [3, 7, [2, 6, 9]], [5, 1, [6, 8]]]),
    steps: [
      { text: 'Observe o candidato 6 nas linhas 1, 5 e 9. Em cada uma delas, ele só aparece em duas ou três células.', area: [...row(0), ...row(4), ...row(8)], keep: { [at(0, 1)]: [6], [at(0, 4)]: [6], [at(4, 4)]: [6], [at(4, 7)]: [6], [at(8, 1)]: [6], [at(8, 7)]: [6] } },
      { text: 'Todas essas células estão em apenas três colunas: 2, 5 e 8. As três linhas vão colocar seus três 6 exatamente nessas três colunas.', area: [...col(1), ...col(4), ...col(7)], focus: [at(0, 1), at(0, 4), at(4, 4), at(4, 7), at(8, 1), at(8, 7)], keep: { [at(0, 1)]: [6], [at(0, 4)]: [6], [at(4, 4)]: [6], [at(4, 7)]: [6], [at(8, 1)]: [6], [at(8, 7)]: [6] } },
      { text: 'Cada uma dessas colunas já terá seu 6 dentro das três linhas. Remova o 6 das demais células dessas colunas.', area: [...col(1), ...col(4), ...col(7)], keep: { [at(0, 1)]: [6], [at(0, 4)]: [6], [at(4, 4)]: [6], [at(4, 7)]: [6], [at(8, 1)]: [6], [at(8, 7)]: [6] }, drop: { [at(2, 1)]: [6], [at(5, 1)]: [6], [at(6, 4)]: [6], [at(3, 7)]: [6] } },
      { text: 'Três células foram resolvidas: 4, 8 e 5. Com quatro linhas e quatro colunas, a técnica se chama Jellyfish.', area: [...col(1), ...col(4), ...col(7)], notes: notes([[0, 1, [6, 9]], [0, 4, [2, 6]], [4, 4, [6, 8]], [4, 7, [1, 6]], [8, 1, [3, 6]], [8, 7, [6, 7]], [2, 1, [4]], [6, 4, [5]], [3, 7, [2, 9]], [5, 1, [8]]]), keep: { [at(2, 1)]: [4], [at(5, 1)]: [8], [at(6, 4)]: [5] } },
    ],
  },
]

export const lessonById = (id: string) => LESSONS.find((l) => l.id === id)
