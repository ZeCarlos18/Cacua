// Confere o calendário com os dias de verdade (S10.1) com os valores do cartão no Trello.
// Rodar na raiz do projeto: npm run conferir

import {
  dataCompleta,
  dataDoDia,
  diaDaSemana,
  diasDaSemana,
  periodoDaSemana,
  quandoEh,
  segundaDaSemana,
} from '@/utils/calendario';

let falhas = 0;

function conferir(nome: string, ok: boolean) {
  if (!ok) falhas++;
  console.log(`${ok ? 'OK   ' : 'FALHA'} ${nome}`);
}

const lista = (dias: { dia: string; data: string }[]) => dias.map(({ dia, data }) => `${dia} ${data}`).join(', ');

// O dia da semana e a data
conferir('08/12/2026 é terça', diaDaSemana('2026-12-08') === 'Terça');
conferir('diaDaSemana("2026-12-10") → "Quinta"', diaDaSemana('2026-12-10') === 'Quinta');
conferir('dataDoDia("2026-12-10") → "10/dez"', dataDoDia('2026-12-10') === '10/dez');
conferir('dataDoDia("2027-01-02") → "02/jan"', dataDoDia('2027-01-02') === '02/jan');

// Os dias a partir de hoje
conferir(
  'diasDaSemana("2026-12-10"): de Quinta 10/dez a Quarta 16/dez',
  lista(diasDaSemana('2026-12-10')) ===
    'Quinta 10/dez, Sexta 11/dez, Sábado 12/dez, Domingo 13/dez, Segunda 14/dez, Terça 15/dez, Quarta 16/dez',
);
conferir(
  'Virada do mês: Quarta 30/dez, Quinta 31/dez, Sexta 01/jan, Sábado 02/jan',
  lista(diasDaSemana('2026-12-30', 4)) === 'Quarta 30/dez, Quinta 31/dez, Sexta 01/jan, Sábado 02/jan',
);

// A data completa
conferir('"30/set" visto em 10/12/2026 → 2026-09-30', dataCompleta('30/set', '2026-12-10') === '2026-09-30');
conferir('"02/jan" visto em 30/12/2026 → 2027-01-02', dataCompleta('02/jan', '2026-12-30') === '2027-01-02');
conferir('"30/dez" visto em 02/01/2027 → 2026-12-30', dataCompleta('30/dez', '2027-01-02') === '2026-12-30');

// A semana
conferir('segundaDaSemana na quinta 10/12 → 2026-12-07', segundaDaSemana('2026-12-10') === '2026-12-07');
conferir('No domingo 13/12 → 2026-12-07', segundaDaSemana('2026-12-13') === '2026-12-07');
conferir('Na própria segunda → 2026-12-07', segundaDaSemana('2026-12-07') === '2026-12-07');
conferir('periodoDaSemana("2026-12-07") → "07 – 13/dez"', periodoDaSemana('2026-12-07') === '07 – 13/dez');
conferir(
  'periodoDaSemana("2026-12-28") → "28/dez – 03/jan"',
  periodoDaSemana('2026-12-28') === '28/dez – 03/jan',
);

// Hoje, amanhã e ontem
conferir('"10/dez" em 10/12 → "hoje"', quandoEh('10/dez', '2026-12-10') === 'hoje');
conferir('"11/dez" em 10/12 → "amanhã"', quandoEh('11/dez', '2026-12-10') === 'amanhã');
conferir('"09/dez" em 10/12 → "ontem"', quandoEh('09/dez', '2026-12-10') === 'ontem');
conferir('"12/dez" em 10/12 → null', quandoEh('12/dez', '2026-12-10') === null);

// Além do cartão
conferir('Na virada do ano, "01/jan" em 31/12 → "amanhã"', quandoEh('01/jan', '2026-12-31') === 'amanhã');
conferir('"31/dez" em 01/01 → "ontem"', quandoEh('31/dez', '2027-01-01') === 'ontem');
conferir('"29/fev" visto em 01/03/2028 → 2028-02-29', dataCompleta('29/fev', '2028-03-01') === '2028-02-29');

if (falhas > 0) {
  console.error(`\n${falhas} conta(s) do calendário não batem com o cartão.`);
  process.exit(1);
}
console.log('\nO calendário bate com o cartão.');
