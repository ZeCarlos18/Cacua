// Confere a semana nova (S10.2) com os valores do cartão no Trello.
// Rodar na raiz do projeto: npm run conferir

import { comPrecoCombinado, comSemanaNova, estadoDoSalvo, estadoInicial } from '@/state/estado';
import { lerBackup, textoDoBackup } from '@/utils/backup';
import {
  agendaDeOutraSemana,
  periodoDaAgenda,
  resumoDaSemanaQueFecha,
  textoDaSemanaQueFecha,
} from '@/utils/semana';

let falhas = 0;

function conferir(nome: string, ok: boolean) {
  if (!ok) falhas++;
  console.log(`${ok ? 'OK   ' : 'FALHA'} ${nome}`);
}

const inicio = estadoInicial();

// A agenda de exemplo é de outra semana?
conferir('Em 10/12/2026, a agenda é de outra semana', agendaDeOutraSemana(inicio.agenda, '2026-12-10'));
conferir('Em 04/10 (o dia depois do último), é de outra semana', agendaDeOutraSemana(inicio.agenda, '2026-10-04'));
conferir('Em 03/10 (o último dia é hoje), não é', !agendaDeOutraSemana(inicio.agenda, '2026-10-03'));
conferir('Em 30/09 (o primeiro dia), não é', !agendaDeOutraSemana(inicio.agenda, '2026-09-30'));
conferir('Agenda vazia: não é', !agendaDeOutraSemana([], '2026-12-10'));
// Meses sem abrir o app: "03/out" é lido como o outubro seguinte, e continua sendo de outra semana
conferir('Em 04/04/2027, ainda é de outra semana', agendaDeOutraSemana(inicio.agenda, '2027-04-04'));
conferir('Em 01/05/2027, também', agendaDeOutraSemana(inicio.agenda, '2027-05-01'));
conferir('Em 27/09 (o último dia está a 6 dias), não é', !agendaDeOutraSemana(inicio.agenda, '2026-09-27'));

// O que a semana atual tem
conferir('periodoDaAgenda: "30/set a 03/out"', periodoDaAgenda(inicio.agenda) === '30/set a 03/out');
conferir('periodoDaAgenda de agenda vazia: ""', periodoDaAgenda([]) === '');
const resumo = resumoDaSemanaQueFecha(inicio);
conferir(
  'O resumo: 4 dias, 8 avisos, 100 caixas, 1 coleta',
  resumo.dias === 4 && resumo.avisos === 8 && resumo.caixas === 100 && resumo.coletas === 1,
);
conferir(
  '"4 dias · 8 avisos · 100 caixas · 1 coleta"',
  textoDaSemanaQueFecha(resumo) === '4 dias · 8 avisos · 100 caixas · 1 coleta',
);
conferir(
  'No singular: "1 dia · 1 aviso · 1 caixa · 1 coleta"',
  textoDaSemanaQueFecha({ dias: 1, avisos: 1, caixas: 1, coletas: 1 }) === '1 dia · 1 aviso · 1 caixa · 1 coleta',
);

// A semana nova
const nova = comSemanaNova(inicio, '2026-12-10');
conferir('Semana nova: 7 dias', nova.agenda.length === 7);
conferir(
  'O primeiro é Quinta 10/dez, sem avisos',
  nova.agenda[0].dia === 'Quinta' && nova.agenda[0].data === '10/dez' && nova.agenda[0].avisos.length === 0,
);
conferir('O último é Quarta 16/dez', nova.agenda[6].dia === 'Quarta' && nova.agenda[6].data === '16/dez');
conferir('Todos os dias sem avisos', nova.agenda.every((dia) => dia.avisos.length === 0));
conferir(
  'Coletas {}, confirmados [] e entregas {}',
  JSON.stringify([nova.coletas, nova.confirmados, nova.entregas]) === '[{},[],{}]',
);
conferir(
  'Os 6 produtores, os custos e os preços ficam como antes',
  nova.produtores === inicio.produtores && nova.custos === inicio.custos && nova.precos === inicio.precos,
);
conferir('O estado de antes não muda', inicio.agenda.length === 4 && inicio.coletas['01/out'].length === 1);

const lucia = comSemanaNova(comPrecoCombinado(inicio, 4, 0.85), '2026-12-10');
conferir(
  'A Dona Lúcia continua com 85% depois da semana nova',
  lucia.produtores.find((produtor) => produtor.id === 4)?.pagoProdutor === 0.85,
);

conferir(
  'O resumo da semana nova: "7 dias · 0 avisos · 0 caixas · 0 coletas"',
  textoDaSemanaQueFecha(resumoDaSemanaQueFecha(nova)) === '7 dias · 0 avisos · 0 caixas · 0 coletas',
);
conferir('A semana nova não é de outra semana em 10/12', !agendaDeOutraSemana(nova.agenda, '2026-12-10'));
conferir('Mas é em 17/12', agendaDeOutraSemana(nova.agenda, '2026-12-17'));
conferir('Na virada do ano, 30/12 a 05/01 ainda vale em 02/01', !agendaDeOutraSemana(comSemanaNova(inicio, '2026-12-30').agenda, '2027-01-02'));

// O salvo no celular e o backup continuam no mesmo formato
const salvo = estadoDoSalvo(JSON.stringify(nova));
conferir(
  'Salvar e ler de novo: a semana nova continua',
  salvo !== null && salvo.agenda.length === 7 && salvo.agenda[0].data === '10/dez' && salvo.produtores.length === 6,
);
const lido = lerBackup(textoDoBackup(nova, '2026-12-10'));
conferir('Backup da semana nova: vai e volta', 'estado' in lido && lido.estado.agenda[6].data === '16/dez');

if (falhas > 0) {
  console.error(`\n${falhas} conta(s) da semana nova não batem com o cartão.`);
  process.exit(1);
}
console.log('\nA semana nova bate com o cartão.');
