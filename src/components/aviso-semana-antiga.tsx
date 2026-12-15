import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ConfirmarSemanaNova } from '@/components/confirmar-semana-nova';
import { dataDoDia, diasDaSemana } from '@/utils/calendario';
import { hojeNoCelular } from '@/utils/preco-do-ceasa';
import { periodoDaAgenda, resumoDaSemanaQueFecha, textoDaSemanaQueFecha } from '@/utils/semana';

import { styles } from './aviso-semana-antiga.styles';

type AvisoSemanaAntigaProps = {
  /** A agenda e as coletas da semana que vai sair (do useCacua()). */
  semana: Parameters<typeof resumoDaSemanaQueFecha>[0];
  /** O dia de hoje no celular, 'AAAA-MM-DD' (hojeNoCelular). */
  hoje: string;
  /** "Sim, começar", com o dia que a confirmação mostrou (comecarSemanaNova, S10.2). */
  onComecar: (hoje: string) => void;
};

/**
 * Aviso da Agenda e do Início (S10.5) quando a agenda é de outra semana (agendaDeOutraSemana): "A
 * agenda é da semana de 30/set a 03/out. Hoje é 10/dez.". O "Começar semana nova" abre a
 * confirmação na própria tela, porque a semana atual sai da agenda. O dia da semana nova é o do toque
 * no botão, e não o de quando a tela foi desenhada: com o app aberto de um dia para o outro, a
 * confirmação não oferece a semana de ontem, e o "Sim, começar" usa o mesmo dia que ela mostrou.
 */
export function AvisoSemanaAntiga({ semana, hoje, onComecar }: AvisoSemanaAntigaProps) {
  const [diaDaConfirmacao, setDiaDaConfirmacao] = useState<string | null>(null);

  return (
    <View style={styles.aviso} accessibilityLiveRegion="polite">
      <Text style={styles.texto}>
        <Text style={styles.negrito}>A agenda é da semana de {periodoDaAgenda(semana.agenda)}.</Text> Hoje é{' '}
        {dataDoDia(diaDaConfirmacao ?? hoje)}.
      </Text>

      {diaDaConfirmacao ? (
        <ConfirmarSemanaNova
          periodoNovo={periodoDaAgenda(diasDaSemana(diaDaConfirmacao))}
          semanaQueFecha={textoDaSemanaQueFecha(resumoDaSemanaQueFecha(semana))}
          onSim={() => onComecar(diaDaConfirmacao)}
          onCancelar={() => setDiaDaConfirmacao(null)}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => setDiaDaConfirmacao(hojeNoCelular())}
          style={({ pressed }) => [styles.botao, pressed && styles.botaoPressionado]}>
          <Text style={styles.botaoTexto}>Começar semana nova</Text>
        </Pressable>
      )}
    </View>
  );
}
