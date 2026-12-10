/**
 * O dia de hoje na agenda (S10.3). O `hoje` vem de fora, como 'AAAA-MM-DD'.
 */

import { dataCompleta, dataDoDia } from '@/utils/calendario';

/**
 * O dia da agenda com a data de hoje: em '2026-10-01', o de data "01/out". Sem ele: undefined.
 */
export function diaDeHoje<T extends { data: string }>(agenda: T[], hoje: string) {
  return agenda.find((dia) => dia.data === dataDoDia(hoje));
}

/**
 * O dia em que a Rota abre (S10.3): o de hoje; sem ele, o primeiro da agenda de hoje em diante; se
 * a agenda já passou toda, o primeiro dela. Agenda vazia: undefined.
 */
export function diaParaAbrir<T extends { data: string }>(agenda: T[], hoje: string) {
  return (
    diaDeHoje(agenda, hoje) ??
    agenda.find((dia) => dataCompleta(dia.data, hoje) >= hoje) ??
    agenda[0]
  );
}
