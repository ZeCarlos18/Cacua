import { dataCompleta, dataDoDia } from '@/utils/calendario';

export function diaDeHoje<T extends { data: string }>(agenda: T[], hoje: string) {
  return agenda.find((dia) => dia.data === dataDoDia(hoje));
}

export function diaParaAbrir<T extends { data: string }>(agenda: T[], hoje: string) {
  return (
    diaDeHoje(agenda, hoje) ??
    agenda.find((dia) => dataCompleta(dia.data, hoje) >= hoje) ??
    agenda[0]
  );
}
