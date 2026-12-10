/**
 * A semana nova (S10.2): saber se a agenda é de outra semana e contar o que a semana atual tem,
 * para a tela avisar antes de apagar. Quem troca a semana é o estado do app (comSemanaNova, em
 * estado.ts). `hoje` é 'AAAA-MM-DD', como no calendario.ts.
 */

import { dataCompleta, diasDaSemana } from '@/utils/calendario';

type DiaDaAgenda = { data: string; avisos: { caixas: number }[] };

/**
 * A agenda é de outra semana quando o último dia dela já passou. No último dia ainda não: com a
 * agenda de 30/set a 03/out, em 03/out é false, e em 04/out é true. Agenda vazia: false.
 *
 * Como a data da agenda não tem ano, meses depois "03/out" passa a ser lido como o outubro
 * seguinte. A semana criada pelo app não passa de 6 dias à frente de hoje, então um último dia mais
 * longe que isso também é de outra semana.
 */
export function agendaDeOutraSemana(agenda: { data: string }[], hoje: string) {
  const ultimo = agenda[agenda.length - 1];
  if (ultimo === undefined) return false;

  const data = dataCompleta(ultimo.data, hoje);
  const fimDaSemanaDeHoje = dataCompleta(diasDaSemana(hoje)[6].data, hoje);
  return data < hoje || data > fimDaSemanaDeHoje;
}

/** "30/set a 03/out": o primeiro e o último dia da agenda. Agenda vazia: "". */
export function periodoDaAgenda(agenda: { data: string }[]) {
  const primeiro = agenda[0];
  const ultimo = agenda[agenda.length - 1];
  return primeiro && ultimo ? `${primeiro.data} a ${ultimo.data}` : '';
}

/**
 * O que a semana atual tem, e vai sair da agenda: os dias, os avisos, as caixas avisadas e as
 * coletas (os produtores coletados, somados em todos os dias).
 */
export function resumoDaSemanaQueFecha({
  agenda,
  coletas,
}: {
  agenda: DiaDaAgenda[];
  coletas: Record<string, number[]>;
}) {
  const avisos = agenda.flatMap((dia) => dia.avisos);
  return {
    dias: agenda.length,
    avisos: avisos.length,
    caixas: avisos.reduce((soma, aviso) => soma + aviso.caixas, 0),
    coletas: Object.values(coletas).reduce((soma, doDia) => soma + doDia.length, 0),
  };
}

/** "1 dia", "4 dias". */
function contar(quantos: number, singular: string) {
  return `${quantos} ${quantos === 1 ? singular : `${singular}s`}`;
}

/** "4 dias · 8 avisos · 100 caixas · 1 coleta". */
export function textoDaSemanaQueFecha(resumo: ReturnType<typeof resumoDaSemanaQueFecha>) {
  return [
    contar(resumo.dias, 'dia'),
    contar(resumo.avisos, 'aviso'),
    contar(resumo.caixas, 'caixa'),
    contar(resumo.coletas, 'coleta'),
  ].join(' · ');
}
