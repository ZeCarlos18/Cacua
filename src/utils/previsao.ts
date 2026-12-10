/**
 * Contas e textos da tela Previsão (S2.6), a partir das semanas do dados.js.
 */

import { capitalizar } from '@/utils/agenda';
import { periodoDaSemana, segundaDaSemana, somarDias } from '@/utils/calendario';

/**
 * As semanas da Previsão com as datas de verdade (S10.3): a primeira é a semana de hoje, de segunda
 * a domingo, e as outras vêm de 7 em 7 dias. Só o `periodo` muda; em 10/12/2026, a primeira é
 * "07 – 13/dez".
 */
export function previsaoComDatas<T extends { periodo: string }>(previsao: T[], hoje: string): T[] {
  const segunda = segundaDaSemana(hoje);
  return previsao.map((semana, posicao) => ({
    ...semana,
    periodo: periodoDaSemana(somarDias(segunda, 7 * posicao)),
  }));
}

/** Viagens cheias que as caixas da semana dão, arredondado para baixo: 100 → 1, 131 → 2, 38 → 0. */
export function viagensCheias(caixas: number, cargaMinima: number) {
  return Math.floor(caixas / cargaMinima);
}

/** "nenhuma viagem cheia", "1 viagem cheia", "2 viagens cheias". */
export function textoDasViagens(viagens: number) {
  if (viagens === 0) return 'nenhuma viagem cheia';
  if (viagens === 1) return '1 viagem cheia';
  return `${viagens} viagens cheias`;
}

/**
 * Início e fim do período: "28/set – 04/out" → ["28/set", "04/out"]. Quando o início não tem
 * mês ("05 – 11/out"), ele vem do fim: ["05/out", "11/out"]. Aceita travessão ou hífen, porque o
 * dados.js é editado à mão; um período com uma data só ("05/out") vira ["05/out", "05/out"].
 */
export function diasDoPeriodo(periodo: string) {
  const [inicio, fim = inicio] = periodo.split(/[–-]/).map((parte) => parte.trim());
  const mes = fim.split('/')[1];
  return [inicio.includes('/') || !mes ? inicio : `${inicio}/${mes}`, fim] as const;
}

/** Texto da barra para o leitor de tela: "Semana de 26/out a 01/nov, 38 caixas". */
export function descricaoDaBarra(periodo: string, caixas: number) {
  const [inicio, fim] = diasDoPeriodo(periodo);
  return `Semana de ${inicio} a ${fim}, ${caixas} caixas`;
}

/** Altura da barra em proporção ao maior valor do gráfico, de 0 a 1. */
export function proporcaoDaBarra(caixas: number, maximo: number) {
  return maximo > 0 ? caixas / maximo : 0;
}

/** ["goiaba", "manga"] → "Goiaba, Manga". */
export function textoDasFrutas(frutas: string[]) {
  return frutas.map(capitalizar).join(', ');
}
