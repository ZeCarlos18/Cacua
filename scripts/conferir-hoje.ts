import { agenda, coletor, previsao } from '@/data/dados';
import { diaDeHoje, diaParaAbrir } from '@/utils/hoje';
import { primeiraSemanaFraca } from '@/utils/inicio';
import { descricaoDaBarra, diasDoPeriodo, previsaoComDatas } from '@/utils/previsao';

let falhas = 0;

function conferir(nome: string, ok: boolean) {
  if (!ok) falhas++;
  console.log(`${ok ? 'OK   ' : 'FALHA'} ${nome}`);
}

const nome = (dia: { dia: string; data: string } | undefined) => (dia ? `${dia.dia} ${dia.data}` : undefined);

conferir('Hoje em 01/10: "Quinta 01/out"', nome(diaDeHoje(agenda, '2026-10-01')) === 'Quinta 01/out');
conferir('Hoje em 02/10: "Sexta 02/out"', nome(diaDeHoje(agenda, '2026-10-02')) === 'Sexta 02/out');
conferir('Hoje em 10/12: a agenda não tem o dia (undefined)', diaDeHoje(agenda, '2026-12-10') === undefined);

for (const [hoje, esperado] of [
  ['2026-10-01', 'Quinta 01/out'],
  ['2026-10-02', 'Sexta 02/out'],
  ['2026-09-29', 'Quarta 30/set'],
  ['2026-12-10', 'Quarta 30/set'],
] as const) {
  conferir(`A Rota abre em ${hoje}: "${esperado}"`, nome(diaParaAbrir(agenda, hoje)) === esperado);
}
conferir(
  'Sem o dia de hoje no meio da agenda, abre no próximo (30/set + 02/out, hoje 01/out)',
  nome(diaParaAbrir([agenda[0], agenda[2]], '2026-10-01')) === 'Sexta 02/out',
);
conferir(
  'No dia seguinte ao fim da agenda (04/10), volta ao primeiro dia',
  nome(diaParaAbrir(agenda, '2026-10-04')) === 'Quarta 30/set',
);
conferir(
  'Virada do ano: com a agenda de 30/dez a 05/jan e hoje 31/dez, abre no 31/dez',
  nome(
    diaParaAbrir(
      [
        { dia: 'Quarta', data: '30/dez' },
        { dia: 'Quinta', data: '31/dez' },
        { dia: 'Sexta', data: '01/jan' },
      ],
      '2026-12-31',
    ),
  ) === 'Quinta 31/dez',
);
conferir('Agenda vazia: undefined', diaParaAbrir([], '2026-10-01') === undefined && diaDeHoje([], '2026-10-01') === undefined);

const periodos = (hoje: string) => previsaoComDatas(previsao, hoje).map((semana) => semana.periodo);
conferir(
  'Em 01/10, os mesmos períodos do dados.js',
  periodos('2026-10-01').join(' | ') === previsao.map((semana) => semana.periodo).join(' | '),
);
conferir(
  'Em 10/12: de "07 – 13/dez" a "11 – 17/jan"',
  periodos('2026-12-10').join(' | ') ===
    ['07 – 13/dez', '14 – 20/dez', '21 – 27/dez', '28/dez – 03/jan', '04 – 10/jan', '11 – 17/jan'].join(' | '),
);
const dezembro = previsaoComDatas(previsao, '2026-12-10');
conferir(
  'As caixas seguem 100, 118, 131, 86, 38 e 72',
  dezembro.map((semana) => semana.caixas).join(',') === '100,118,131,86,38,72',
);
conferir(
  'Só a primeira semana tem avisado',
  dezembro.map((semana) => semana.avisado).join(',') === 'true,false,false,false,false,false',
);
conferir(
  'As frutas de cada semana continuam as mesmas',
  JSON.stringify(dezembro.map((s) => s.frutas)) === JSON.stringify(previsao.map((s) => s.frutas)),
);
conferir('O dados.js não muda', previsao[0].periodo === '28/set – 04/out');
conferir(
  'Domingo ainda é a semana que começou na segunda (13/12 → "07 – 13/dez")',
  periodos('2026-12-13')[0] === '07 – 13/dez',
);
conferir('Segunda 14/12 já começa a semana seguinte', periodos('2026-12-14')[0] === '14 – 20/dez');

conferir(
  'diasDoPeriodo("28/dez – 03/jan") → ["28/dez", "03/jan"]',
  diasDoPeriodo('28/dez – 03/jan').join('|') === '28/dez|03/jan',
);
conferir(
  'descricaoDaBarra: "Semana de 28/dez a 03/jan, 86 caixas"',
  descricaoDaBarra(dezembro[3].periodo, dezembro[3].caixas) === 'Semana de 28/dez a 03/jan, 86 caixas',
);
const fraca = primeiraSemanaFraca(previsaoComDatas(previsao, '2026-12-10'), coletor.cargaMinima);
conferir('A primeira semana fraca em 10/12 é "04 – 10/jan", com 38 caixas', fraca?.periodo === '04 – 10/jan' && fraca.caixas === 38);

if (falhas > 0) {
  console.error(`\n${falhas} conta(s) do dia de hoje não batem com o cartão.`);
  process.exit(1);
}
console.log('\nO dia de hoje e as datas da Previsão batem com o cartão.');
