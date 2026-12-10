/**
 * O calendário com os dias de verdade (S10.1). `hoje`, `data` e `segunda` são texto 'AAAA-MM-DD',
 * como no preco-do-ceasa.ts, e a agenda continua com `{ dia: 'Quinta', data: '10/dez' }`. As contas
 * usam o `Date.UTC`, então não há fuso nem horário de verão no meio.
 */

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

const DIA_EM_MS = 24 * 60 * 60 * 1000;

function paraDate(data: string) {
  const [ano, mes, dia] = data.split('-').map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia));
}

export function somarDias(data: string, dias: number) {
  return new Date(paraDate(data).getTime() + dias * DIA_EM_MS).toISOString().slice(0, 10);
}

/** Quantos dias vão de `de` até `ate` (negativo quando `ate` vem antes). */
function diasEntre(de: string, ate: string) {
  return (paraDate(ate).getTime() - paraDate(de).getTime()) / DIA_EM_MS;
}

/** '2026-12-10' → "Quinta". */
export function diaDaSemana(data: string) {
  return DIAS[paraDate(data).getUTCDay()];
}

/** '2026-12-10' → "10/dez". */
export function dataDoDia(data: string) {
  const [, mes, dia] = data.split('-');
  return `${dia}/${MESES[Number(mes) - 1]}`;
}

/** Os `quantos` dias a partir de hoje, no formato da agenda. */
export function diasDaSemana(hoje: string, quantos = 7) {
  return Array.from({ length: quantos }, (_, depois) => {
    const data = somarDias(hoje, depois);
    return { dia: diaDaSemana(data), data: dataDoDia(data) };
  });
}

/**
 * O "dd/mmm" da agenda não tem ano. Ele vale no ano (o anterior, o de hoje ou o seguinte) que deixa
 * a data mais perto de hoje: em 30/dez/2026, "02/jan" é de 2027.
 */
export function dataCompleta(dataDoDia: string, hoje: string) {
  const [dia, mes] = dataDoDia.split('/');
  const ano = Number(hoje.slice(0, 4));
  const candidatas = [ano - 1, ano, ano + 1].map((opcao) =>
    new Date(Date.UTC(opcao, MESES.indexOf(mes), Number(dia))).toISOString().slice(0, 10),
  );
  const distancia = (data: string) => Math.abs(diasEntre(hoje, data));
  return candidatas.reduce((melhor, data) => (distancia(data) < distancia(melhor) ? data : melhor));
}

/** A segunda-feira da semana de hoje. O domingo é o fim da semana, e não o começo da próxima. */
export function segundaDaSemana(hoje: string) {
  const desdeSegunda = (paraDate(hoje).getUTCDay() + 6) % 7;
  return somarDias(hoje, -desdeSegunda);
}

/** "07 – 13/dez", ou "28/dez – 03/jan" quando a semana muda de mês. */
export function periodoDaSemana(segunda: string) {
  const domingo = somarDias(segunda, 6);
  const mesmoMes = segunda.slice(0, 7) === domingo.slice(0, 7);
  const comeco = mesmoMes ? segunda.slice(8) : dataDoDia(segunda);
  return `${comeco} – ${dataDoDia(domingo)}`;
}

/** "hoje", "amanhã" ou "ontem" para um dia da agenda; null para os outros. */
export function quandoEh(dataDoDia: string, hoje: string) {
  const dias = diasEntre(hoje, dataCompleta(dataDoDia, hoje));
  if (dias === 0) return 'hoje';
  if (dias === 1) return 'amanhã';
  if (dias === -1) return 'ontem';
  return null;
}
