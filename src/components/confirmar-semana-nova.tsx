import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { styles } from './confirmar-semana-nova.styles';

type ConfirmarSemanaNovaProps = {
  /** "10/dez a 16/dez": os 7 dias que vão entrar. */
  periodoNovo: string;
  /** "4 dias · 8 avisos · 100 caixas · 1 coleta": o que sai (textoDaSemanaQueFecha). */
  semanaQueFecha: string;
  onSim: () => void;
  onCancelar: () => void;
};

/**
 * A confirmação do "Começar semana nova" (S10.5), na própria tela, como a do Restaurar backup (o
 * Alert não faz nada na web). Diz o que sai e o que fica, e oferece mandar o backup antes.
 */
export function ConfirmarSemanaNova({ periodoNovo, semanaQueFecha, onSim, onCancelar }: ConfirmarSemanaNovaProps) {
  return (
    <View style={styles.confirmacao}>
      <Text style={styles.pergunta} accessibilityRole="header">
        Começar a semana de {periodoNovo}?
      </Text>
      <Text style={styles.texto}>
        A semana atual ({semanaQueFecha}) sai da agenda, e o extrato dos produtores passa a mostrar só a semana
        nova. As coletas desta semana também saem dos avisos cumpridos. Os produtores, os custos e os preços
        ficam.
      </Text>

      <Pressable
        accessibilityRole="link"
        accessibilityHint="Abre o Backup dos dados"
        onPress={() => router.push('/backup')}
        style={styles.link}>
        <Text style={styles.linkTexto}>Mandar backup antes</Text>
      </Pressable>

      <View style={styles.botoes}>
        <Pressable
          accessibilityRole="button"
          onPress={onSim}
          style={({ pressed }) => [styles.botaoSim, pressed && styles.pressionado]}>
          <Text style={styles.botaoSimTexto}>Sim, começar</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onCancelar}
          style={({ pressed }) => [styles.botaoCancelar, pressed && styles.pressionado]}>
          <Text style={styles.botaoCancelarTexto}>Cancelar</Text>
        </Pressable>
      </View>
    </View>
  );
}
