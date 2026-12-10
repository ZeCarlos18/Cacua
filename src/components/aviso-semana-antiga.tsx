import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ConfirmarSemanaNova } from '@/components/confirmar-semana-nova';
import { dataDoDia, diasDaSemana } from '@/utils/calendario';
import { periodoDaAgenda, resumoDaSemanaQueFecha, textoDaSemanaQueFecha } from '@/utils/semana';

import { styles } from './aviso-semana-antiga.styles';

type AvisoSemanaAntigaProps = {
  /** A agenda e as coletas da semana que vai sair (do useCacua()). */
  semana: Parameters<typeof resumoDaSemanaQueFecha>[0];
  /** O dia de hoje no celular, 'AAAA-MM-DD' (hojeNoCelular). */
  hoje: string;
  /** "Sim, começar" (comecarSemanaNova, S10.2). */
  onComecar: () => void;
};

/**
 * Aviso da Agenda e do Início (S10.5) quando a agenda é de outra semana (agendaDeOutraSemana): "A
 * agenda é da semana de 30/set a 03/out. Hoje é 10/dez.". O "Começar semana nova" abre a
 * confirmação na própria tela, porque a semana atual sai da agenda.
 */
export function AvisoSemanaAntiga({ semana, hoje, onComecar }: AvisoSemanaAntigaProps) {
  const [confirmando, setConfirmando] = useState(false);

  return (
    <View style={styles.aviso} accessibilityLiveRegion="polite">
      <Text style={styles.texto}>
        <Text style={styles.negrito}>A agenda é da semana de {periodoDaAgenda(semana.agenda)}.</Text> Hoje é{' '}
        {dataDoDia(hoje)}.
      </Text>

      {confirmando ? (
        <ConfirmarSemanaNova
          periodoNovo={periodoDaAgenda(diasDaSemana(hoje))}
          semanaQueFecha={textoDaSemanaQueFecha(resumoDaSemanaQueFecha(semana))}
          onSim={onComecar}
          onCancelar={() => setConfirmando(false)}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={() => setConfirmando(true)}
          style={({ pressed }) => [styles.botao, pressed && styles.botaoPressionado]}>
          <Text style={styles.botaoTexto}>Começar semana nova</Text>
        </Pressable>
      )}
    </View>
  );
}
