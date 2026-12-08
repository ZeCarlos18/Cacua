/**
 * Regras do estado do app (S4.1): o que muda quando entra um aviso, um custo, um preço ou uma
 * coleta. Cada função recebe o estado e devolve um novo, sem mexer no anterior. O dados.js é só
 * o ponto de partida; quem guarda o estado é o CacuaProvider (cacua.tsx).
 */

import { agenda, custos, precos, produtores, rota } from '@/data/dados';
import type { Aviso } from '@/utils/agenda';
import { caixasValem, motivoParaNaoMudar } from '@/utils/aviso';
import { diasDaSemana } from '@/utils/calendario';
import { chaveDaEntrega, type CaixasPorFruta, type Entregas } from '@/utils/coleta';
import {
  errosDoProdutor,
  motivoParaNaoApagar,
  novoProdutor,
  produtorEditado,
  type CamposDoProdutor,
} from '@/utils/novo-produtor';
import { ehDataValida } from '@/utils/preco-do-ceasa';
import { fracaoCombinadaValida } from '@/utils/produtores';
import type { Posicao } from '@/utils/rota';

export type Custos = typeof custos;

/** O dia do boletim do Ceasa no dados.js, para o preço salvo sem data (S8.1). */
const DATA_DO_BOLETIM = '2026-09-22';

/** Um produtor da região (S7.1): os 6 do dados.js e os que o coletor cadastra. */
export type Produtor = {
  id: number;
  nome: string;
  sitio: string;
  frutas: string[];
  /** "WhatsApp" ou "Ponto focal". */
  canal: string;
  /** Avisos cumpridos antes do app (S5.6); o produtor novo começa com 0 de 0. */
  cumpridos: number;
  avisos: number;
  /** O lugar do sítio no mapa ilustrativo. */
  posicao: Posicao;
  /** O texto da próxima colheita quando não tem aviso na agenda (S3.5). */
  previsao?: string;
  /**
   * O preço combinado com ele (S9.2): a fração do preço do Ceasa que ele recebe (0.85 = 85%). Sem
   * ela, vale a de Custos e preços (custos.pagoProdutor).
   */
  pagoProdutor?: number;
};

export type EstadoCacua = {
  agenda: typeof agenda;
  /** Os produtores da região (S7.1), que começam pelos 6 do dados.js. */
  produtores: Produtor[];
  custos: Custos;
  /** O preço da caixa no Ceasa e o dia em que ele foi atualizado, 'AAAA-MM-DD' (S8.1). */
  precos: Record<string, { preco: number; kg: number; data: string }>;
  /** Ids dos produtores já coletados em cada dia (S5.1), ex.: { '01/out': [3] }. */
  coletas: Record<string, number[]>;
  /** Datas dos dias com a coleta confirmada (S5.1), ex.: ['30/set']. */
  confirmados: string[];
  /** As caixas que vieram na coleta (S7.3), por dia, produtor e fruta: { '01/out': { '2:goiaba': 10 } }. */
  entregas: Entregas;
};

/** Os valores do dados.js. É o começo do app e o que o restaurarPadrao devolve. */
export function estadoInicial(): EstadoCacua {
  return {
    agenda,
    produtores,
    custos,
    precos,
    coletas: { [rota.data]: rota.coletados },
    confirmados: [],
    entregas: {},
  };
}

/**
 * Coloca o produtor novo no fim da lista (S7.1), com o id seguinte ao maior (o 7) e 0 de 0 avisos
 * cumpridos. Com erro nos campos (errosDoProdutor), nada muda.
 */
export function comProdutor(estado: EstadoCacua, campos: CamposDoProdutor): EstadoCacua {
  if (errosDoProdutor(campos, estado.produtores)) return estado;
  const id = Math.max(0, ...estado.produtores.map((produtor) => produtor.id)) + 1;
  return { ...estado, produtores: [...estado.produtores, novoProdutor(campos, id)] };
}

/**
 * Troca nome, sítio, frutas, canal e lugar do produtor (S9.1). Mantém o id, os avisos cumpridos, a
 * previsão, o preço combinado e a fruta sem preço do Ceasa que ele já tinha (produtorEditado). Com
 * erro nos campos (errosDoProdutor, em que o próprio produtor não conta como repetido), ou com um
 * produtor que não existe, nada muda.
 */
export function comProdutorEditado(estado: EstadoCacua, id: number, campos: CamposDoProdutor): EstadoCacua {
  if (!estado.produtores.some((produtor) => produtor.id === id)) return estado;
  if (errosDoProdutor(campos, estado.produtores, id)) return estado;
  return {
    ...estado,
    produtores: estado.produtores.map((produtor) => (produtor.id === id ? produtorEditado(produtor, campos) : produtor)),
  };
}

/**
 * Tira o produtor da lista (S9.1) e os restos dele nas coletas e nas entregas, para o id, que o
 * próximo produtor novo pode reaproveitar, não herdar nada. Com motivo para não apagar (aviso na
 * agenda ou o último produtor), nada muda.
 */
export function semProdutor(estado: EstadoCacua, id: number): EstadoCacua {
  if (motivoParaNaoApagar(estado, id)) return estado;

  // "2:" pega "2:goiaba" e "2:manga", mas não "21:goiaba".
  const doProdutor = chaveDaEntrega(id, '');
  const entregas: EstadoCacua['entregas'] = {};
  for (const [data, doDia] of Object.entries(estado.entregas)) {
    const restantes = Object.entries(doDia).filter(([chave]) => !chave.startsWith(doProdutor));
    if (restantes.length > 0) entregas[data] = Object.fromEntries(restantes);
  }

  return {
    ...estado,
    produtores: estado.produtores.filter((produtor) => produtor.id !== id),
    // Um dia que fica sem nenhum produtor coletado sai, como as entregas (revisão do Teogenes).
    coletas: Object.fromEntries(
      Object.entries(estado.coletas)
        .map(([data, ids]) => [data, ids.filter((coletado) => coletado !== id)] as const)
        .filter(([, ids]) => ids.length > 0),
    ),
    entregas,
  };
}

/** O produtor sem o preço combinado: volta a valer a porcentagem padrão de Custos e preços. */
function semPrecoCombinado(produtor: Produtor): Produtor {
  const copia = { ...produtor };
  delete copia.pagoProdutor;
  return copia;
}

/**
 * Combina com o produtor a porcentagem do preço do Ceasa que ele recebe (S9.2), por exemplo 0.85
 * (85%). A fração tem que ser maior que 0 e até 1 (100%); fora disso (0, 1.2, NaN), ou com um id
 * que não está na lista, nada muda. `null` tira o combinado, e ele volta para o padrão.
 */
export function comPrecoCombinado(estado: EstadoCacua, id: number, fracao: number | null): EstadoCacua {
  if (!estado.produtores.some((produtor) => produtor.id === id)) return estado;
  if (fracao !== null && !fracaoCombinadaValida(fracao)) return estado;
  return {
    ...estado,
    produtores: estado.produtores.map((produtor) => {
      if (produtor.id !== id) return produtor;
      return fracao === null ? semPrecoCombinado(produtor) : { ...produtor, pagoProdutor: fracao };
    }),
  };
}

/**
 * Começa a semana nova (S10.2): a agenda passa a ter os 7 dias a partir de `hoje` ('AAAA-MM-DD'),
 * todos sem avisos, e as coletas, as confirmações e as entregas começam vazias. Os produtores (com
 * o preço combinado), os custos e os preços ficam como estão.
 */
export function comSemanaNova(estado: EstadoCacua, hoje: string): EstadoCacua {
  return {
    ...estado,
    agenda: diasDaSemana(hoje).map((dia) => ({ ...dia, avisos: [] })),
    coletas: {},
    confirmados: [],
    entregas: {},
  };
}

function temDia(estado: EstadoCacua, data: string) {
  return estado.agenda.some((dia) => dia.data === data);
}

/** Coloca o aviso no dia (ex.: '30/set'). Se o dia não está na agenda, nada muda. */
export function comAviso(estado: EstadoCacua, data: string, aviso: Aviso): EstadoCacua {
  return {
    ...estado,
    agenda: estado.agenda.map((dia) =>
      dia.data === data ? { ...dia, avisos: [...dia.avisos, aviso] } : dia,
    ),
  };
}

/** Troca o aviso da posição (0, 1, 2…) na lista do dia pelo que a função devolver (null tira). */
function comAvisoDaPosicao(
  estado: EstadoCacua,
  data: string,
  posicao: number,
  trocar: (aviso: Aviso) => Aviso | null,
): EstadoCacua {
  return {
    ...estado,
    agenda: estado.agenda.map((dia) => {
      if (dia.data !== data) return dia;
      const avisos = dia.avisos.flatMap((aviso, i) => {
        if (i !== posicao) return [aviso];
        const novo = trocar(aviso);
        return novo ? [novo] : [];
      });
      return { ...dia, avisos };
    }),
  };
}

/**
 * O aviso da posição já não é o que a tela mostrou (outro produtor ou outra fruta): a lista do dia
 * mudou entre o que apareceu e o toque, como no segundo de dois toques em "Tirar". Sem `esperado`,
 * vale só a posição.
 */
function avisoMudou(estado: EstadoCacua, data: string, posicao: number, esperado?: Aviso) {
  if (!esperado) return false;
  const aviso = estado.agenda.find((dia) => dia.data === data)?.avisos[posicao];
  return aviso?.produtor !== esperado.produtor || aviso?.fruta !== esperado.fruta;
}

/**
 * Troca as caixas do aviso (S7.2), quando o produtor colheu mais ou menos. As caixas têm que ser
 * inteiras e maiores que zero, como no Registrar aviso. Com motivo para não mudar (dia confirmado
 * ou produtor já coletado), ou se o aviso da posição não é mais o `esperado`, nada muda.
 */
export function comCaixasDoAviso(
  estado: EstadoCacua,
  data: string,
  posicao: number,
  caixas: number,
  esperado?: Aviso,
): EstadoCacua {
  if (!caixasValem(caixas) || avisoMudou(estado, data, posicao, esperado) || motivoParaNaoMudar(estado, data, posicao)) {
    return estado;
  }
  return comAvisoDaPosicao(estado, data, posicao, (aviso) => ({ ...aviso, caixas }));
}

/**
 * Tira o aviso do dia (S7.2), quando o produtor não vai colher. O dia continua na agenda, mesmo
 * sem nenhum aviso. Com motivo para não mudar, ou se o aviso da posição não é mais o `esperado`,
 * nada muda.
 */
export function semAviso(estado: EstadoCacua, data: string, posicao: number, esperado?: Aviso): EstadoCacua {
  if (avisoMudou(estado, data, posicao, esperado) || motivoParaNaoMudar(estado, data, posicao)) return estado;
  return comAvisoDaPosicao(estado, data, posicao, () => null);
}

/** Muda só os custos enviados (ex.: { diesel: 7.5 }). */
export function comCustos(estado: EstadoCacua, mudancas: Partial<Custos>): EstadoCacua {
  return { ...estado, custos: { ...estado.custos, ...mudancas } };
}

/** Muda o preço da caixa. Fruta sem preço (como o coco) não entra, porque falta o peso da caixa. */
export function comPreco(estado: EstadoCacua, fruta: string, preco: number, hoje: string): EstadoCacua {
  const atual = estado.precos[fruta];
  if (!atual) return estado;
  // Desde o S8.1, o preço guarda o dia em que foi atualizado ('AAAA-MM-DD').
  return { ...estado, precos: { ...estado.precos, [fruta]: { ...atual, preco, data: hoje } } };
}

/**
 * Marca o produtor como coletado no dia, sem repetir. Se o dia não está na agenda, nada muda.
 * Desde o S7.3, recebe as caixas que vieram de cada fruta ({ goiaba: 10 }); sem elas, vale o que
 * foi avisado. Fruta que o produtor não avisou no dia fica de fora, e as caixas têm que ser
 * inteiras e maiores que zero (senão, nada muda).
 */
export function comColeta(
  estado: EstadoCacua,
  data: string,
  produtor: number,
  caixas?: CaixasPorFruta,
): EstadoCacua {
  const doDia = estado.coletas[data] ?? [];
  const dia = estado.agenda.find((item) => item.data === data);
  if (!dia || doDia.includes(produtor)) return estado;

  const avisadas = new Set(dia.avisos.filter((aviso) => aviso.produtor === produtor).map((aviso) => aviso.fruta));
  const vieram = Object.entries(caixas ?? {}).filter(([fruta]) => avisadas.has(fruta));
  if (!vieram.every(([, quantas]) => caixasValem(quantas))) return estado;

  const coletas = { ...estado.coletas, [data]: [...doDia, produtor] };
  if (vieram.length === 0) return { ...estado, coletas };

  const entregasDoDia = { ...estado.entregas[data] };
  for (const [fruta, quantas] of vieram) entregasDoDia[chaveDaEntrega(produtor, fruta)] = quantas;
  return { ...estado, coletas, entregas: { ...estado.entregas, [data]: entregasDoDia } };
}

/**
 * Desfaz a coleta registrada por engano (S7.3) e apaga as caixas que vieram do produtor naquele
 * dia. Em dia confirmado (primeiro desfaz a confirmação), ou se ele não foi coletado, nada muda.
 */
export function semColeta(estado: EstadoCacua, data: string, produtor: number): EstadoCacua {
  const doDia = estado.coletas[data] ?? [];
  if (estado.confirmados.includes(data) || !doDia.includes(produtor)) return estado;

  const coletas = { ...estado.coletas, [data]: doDia.filter((id) => id !== produtor) };
  // "2:" pega "2:goiaba" e "2:manga", mas não "21:goiaba".
  const doProdutor = chaveDaEntrega(produtor, '');
  const entregasDoDia = Object.fromEntries(
    Object.entries(estado.entregas[data] ?? {}).filter(([chave]) => !chave.startsWith(doProdutor)),
  );
  const entregas = { ...estado.entregas };
  if (Object.keys(entregasDoDia).length > 0) entregas[data] = entregasDoDia;
  else delete entregas[data];
  return { ...estado, coletas, entregas };
}

/** Confirma a coleta do dia, sem repetir. Se o dia não está na agenda, nada muda. */
export function comConfirmacao(estado: EstadoCacua, data: string): EstadoCacua {
  if (!temDia(estado, data) || estado.confirmados.includes(data)) return estado;
  return { ...estado, confirmados: [...estado.confirmados, data] };
}

/** Desfaz a confirmação do dia. Se ele não estava confirmado, nada muda. */
export function semConfirmacao(estado: EstadoCacua, data: string): EstadoCacua {
  if (!estado.confirmados.includes(data)) return estado;
  return { ...estado, confirmados: estado.confirmados.filter((confirmado) => confirmado !== data) };
}

/**
 * O estado guardado no celular (S4.5), a partir do texto salvo. Devolve null quando não há nada
 * salvo ou quando o texto não serve, e aí o app usa o dados.js. Custos e preços que faltarem no
 * salvo (um campo novo numa versão futura do app) vêm do dados.js. Desde o S5.1, as coletas de
 * cada dia têm que ser listas de ids e as confirmações, listas de datas; o formato antigo, com
 * `coletados`, não serve. Desde o S7.1, os produtores também ficam salvos; o salvo de antes, sem
 * `produtores` (ou sem nenhum que sirva), usa os 6 do dados.js e mantém o resto. Desde o S7.3, as
 * caixas que vieram também; o salvo sem `entregas` começa com {}. Desde o S8.1, o preço salvo sem
 * `data` fica com a do boletim ('2026-09-22').
 */
export function estadoDoSalvo(texto: string | null): EstadoCacua | null {
  if (!texto) return null;

  let salvo;
  try {
    salvo = JSON.parse(texto);
  } catch {
    return null;
  }

  const ehObjeto = (valor: unknown) => typeof valor === 'object' && valor !== null && !Array.isArray(valor);
  const ehListaDe = (valor: unknown, tipo: 'number' | 'string') =>
    Array.isArray(valor) && valor.every((item) => typeof item === tipo);
  if (
    !ehObjeto(salvo) ||
    !Array.isArray(salvo.agenda) ||
    !ehObjeto(salvo.custos) ||
    !ehObjeto(salvo.precos) ||
    !ehObjeto(salvo.coletas) ||
    !Object.values(salvo.coletas).every((doDia) => ehListaDe(doDia, 'number')) ||
    !ehListaDe(salvo.confirmados, 'string')
  ) {
    return null;
  }

  const padrao = estadoInicial();
  return {
    agenda: salvo.agenda,
    produtores: produtoresDoSalvo(salvo.produtores) ?? padrao.produtores,
    custos: { ...padrao.custos, ...salvo.custos },
    precos: precosDoSalvo(salvo.precos, padrao.precos),
    coletas: salvo.coletas,
    confirmados: salvo.confirmados,
    entregas: entregasDoSalvo(salvo.entregas),
  };
}

/**
 * Os preços do salvo, com os do dados.js que faltarem. Desde o S8.1, cada preço tem a `data`; o
 * preço salvo sem ela (de antes desta sprint), ou com uma data que não serve, fica com a do
 * boletim do dados.js ('2026-09-22'), e aparece como antigo.
 */
function precosDoSalvo(
  salvos: Record<string, Record<string, unknown>>,
  padrao: EstadoCacua['precos'],
): EstadoCacua['precos'] {
  const precos: EstadoCacua['precos'] = { ...padrao };
  for (const [fruta, salvo] of Object.entries(salvos)) {
    const doBoletim = padrao[fruta]?.data ?? DATA_DO_BOLETIM;
    precos[fruta] = {
      ...padrao[fruta],
      ...(salvo as { preco: number; kg: number }),
      data: ehDataValida(salvo?.data) ? salvo.data : doBoletim,
    };
  }
  return precos;
}

/**
 * As caixas que vieram, do salvo (S7.3). Salvo de antes, sem `entregas`, começa com {}. Uma entrega
 * estragada (chave sem "produtor:fruta" ou caixas que não valem) sai sozinha, e as outras ficam.
 */
function entregasDoSalvo(valor: unknown): Entregas {
  if (typeof valor !== 'object' || valor === null || Array.isArray(valor)) return {};

  const entregas: Entregas = {};
  for (const [data, doDia] of Object.entries(valor)) {
    if (typeof doDia !== 'object' || doDia === null || Array.isArray(doDia)) continue;
    const boas = Object.entries(doDia).filter(
      (entrega): entrega is [string, number] =>
        /^\d+:.+$/.test(entrega[0]) && typeof entrega[1] === 'number' && caixasValem(entrega[1]),
    );
    if (boas.length > 0) entregas[data] = Object.fromEntries(boas);
  }
  return entregas;
}

/**
 * Os produtores salvos que servem: id inteiro sem repetir, nome, sítio, frutas, canal, avisos e o
 * lugar no mapa. Se nenhum serve (ou se não há nenhum), null.
 */
function produtoresDoSalvo(valor: unknown): Produtor[] | null {
  if (!Array.isArray(valor) || valor.length === 0) return null;

  const ehNumero = (item: unknown) => typeof item === 'number' && Number.isFinite(item);
  const ehTexto = (item: unknown) => typeof item === 'string';
  const serve = (item: unknown): item is Produtor => {
    if (typeof item !== 'object' || item === null) return false;
    const produtor = item as Record<string, unknown>;
    const posicao = produtor.posicao as Record<string, unknown> | null | undefined;
    return (
      Number.isInteger(produtor.id) &&
      ehTexto(produtor.nome) &&
      ehTexto(produtor.sitio) &&
      Array.isArray(produtor.frutas) &&
      produtor.frutas.every(ehTexto) &&
      ehTexto(produtor.canal) &&
      ehNumero(produtor.cumpridos) &&
      ehNumero(produtor.avisos) &&
      typeof posicao === 'object' &&
      posicao !== null &&
      ehNumero(posicao.x) &&
      ehNumero(posicao.y) &&
      (produtor.previsao === undefined || ehTexto(produtor.previsao))
    );
  };

  // O preço combinado (S9.2) é opcional: o salvo de antes não tem, e um valor que não serve (0, 1.2)
  // sai sozinho, e o produtor volta para a porcentagem padrão, sem sair da lista.
  const comCombinadoQueServe = (produtor: Produtor) =>
    produtor.pagoProdutor === undefined || fracaoCombinadaValida(produtor.pagoProdutor)
      ? produtor
      : semPrecoCombinado(produtor);

  // Um produtor estragado não leva os outros junto: fica de fora só ele. Com o id repetido, fica o
  // primeiro. Só volta para os 6 do dados.js se nenhum servir (revisão do S7.1).
  const ids = new Set<number>();
  const bons = valor
    .filter((item): item is Produtor => {
      if (!serve(item) || ids.has(item.id)) return false;
      ids.add(item.id);
      return true;
    })
    .map(comCombinadoQueServe);
  return bons.length > 0 ? bons : null;
}
