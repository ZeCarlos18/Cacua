import { StyleSheet } from 'react-native';

import { Cacua, Spacing } from '@/constants/theme';

export const styles = StyleSheet.create({
  confirmacao: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.two + Spacing.one,
    backgroundColor: Cacua.superficie,
  },
  pergunta: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 700,
    color: Cacua.texto,
  },
  texto: {
    fontSize: 15,
    lineHeight: 21,
    color: Cacua.texto,
  },
  link: {
    minHeight: 44,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  linkTexto: {
    fontSize: 15,
    fontWeight: 700,
    color: Cacua.verdeEscuro,
    textDecorationLine: 'underline',
  },
  botoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  pressionado: {
    opacity: 0.8,
  },
  // Vermelho, como o "Sim, restaurar": apaga a semana atual.
  botaoSim: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two + Spacing.one,
    backgroundColor: Cacua.vermelho,
  },
  botaoSimTexto: {
    fontSize: 16,
    fontWeight: 700,
    color: Cacua.superficie,
  },
  botaoCancelar: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two + Spacing.one,
    borderWidth: 1.5,
    borderColor: Cacua.verde,
    backgroundColor: Cacua.superficie,
  },
  botaoCancelarTexto: {
    fontSize: 16,
    fontWeight: 700,
    color: Cacua.verdeEscuro,
  },
});
