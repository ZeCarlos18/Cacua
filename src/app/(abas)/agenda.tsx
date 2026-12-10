import { AvisoSemanaAntiga } from '@/components/aviso-semana-antiga';
import { BotaoRegistrarAviso } from '@/components/botao-registrar-aviso';
import { CartaoDia } from '@/components/cartao-dia';
import { Lista } from '@/components/lista';
import { Tela } from '@/components/tela';
import { coletor, posto } from '@/data/dados';
import { useCacua } from '@/state/cacua';
import { calcularLucroDoDia } from '@/utils/calculos';
import { quandoEh } from '@/utils/calendario';
import { diaComEntregas } from '@/utils/coleta';
import { hojeNoCelular } from '@/utils/preco-do-ceasa';
import { combinadosDos } from '@/utils/produtores';
import { diaComKm } from '@/utils/rota';
import { agendaDeOutraSemana } from '@/utils/semana';

export default function AgendaScreen() {
  const { agenda, produtores, custos, precos, coletas, confirmados, entregas, comecarSemanaNova } = useCacua();
  // Cada produtor com a porcentagem dele, a combinada ou a padrão (S9.5).
  const combinados = combinadosDos(produtores);
  const hoje = hojeNoCelular();

  return (
    <Tela titulo="Agenda" descricao="Próximas coletas e se vale a pena passar em cada dia.">
      <Lista>
        {/* A agenda de outra semana: o coletor começa a de hoje (S10.5). */}
        {agendaDeOutraSemana(agenda, hoje) ? (
          <AvisoSemanaAntiga semana={{ agenda, coletas }} hoje={hoje} onComecar={() => comecarSemanaNova(hoje)} />
        ) : null}
        <BotaoRegistrarAviso />
        {agenda.map((avisado) => {
          // As caixas que vieram na coleta valem no cartão do dia (S7.6).
          const dia = diaComEntregas(avisado, entregas);
          return (
            <CartaoDia
              key={dia.data}
              dia={dia}
              conta={calcularLucroDoDia(diaComKm(dia, produtores, posto), precos, custos, combinados)}
              cargaMinima={coletor.cargaMinima}
              confirmado={confirmados.includes(dia.data)}
              quando={quandoEh(dia.data, hoje)}
            />
          );
        })}
      </Lista>
    </Tela>
  );
}
