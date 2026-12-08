import { StyleSheet } from 'react-native';

import { Cacua, Spacing } from '@/constants/theme';

export const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: Cacua.fundo,
  },
  conteudo: {
    gap: Spacing.three,
    padding: Spacing.three,
  },
  cartao: {
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
    borderWidth: 1,
    borderColor: Cacua.borda,
    backgroundColor: Cacua.superficie,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  // A data e o "hoje" (S10.4). Sem espaço ao lado, o selo desce para a linha de baixo.
  titulo: {
    flexShrink: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  data: {
    flexShrink: 1,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 700,
    color: Cacua.texto,
  },
  tituloSecao: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: 700,
    color: Cacua.texto,
  },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.three,
    paddingVertical: Spacing.one + Spacing.half,
  },
  rotulo: {
    flexShrink: 1,
    fontSize: 15,
    lineHeight: 21,
    color: Cacua.textoSecundario,
  },
  rotuloDestaque: {
    fontWeight: 700,
    color: Cacua.texto,
  },
  valor: {
    fontSize: 15,
    lineHeight: 21,
    color: Cacua.texto,
    fontVariant: ['tabular-nums'],
  },
  valorDestaque: {
    fontSize: 17,
    fontWeight: 700,
    color: Cacua.verdeEscuro,
  },
  valorNegativo: {
    color: Cacua.vermelho,
  },
  divisor: {
    height: 1,
    marginVertical: Spacing.one,
    backgroundColor: Cacua.borda,
  },
  aviso: {
    fontSize: 14,
    lineHeight: 20,
    color: Cacua.textoSecundario,
  },
  dica: {
    padding: Spacing.three,
    borderRadius: Spacing.two + Spacing.one,
    backgroundColor: Cacua.verdeClaro,
  },
  dicaTexto: {
    fontSize: 15,
    lineHeight: 21,
    color: Cacua.verdeEscuro,
  },
  forte: {
    fontWeight: 700,
  },
  produtor: {
    gap: Spacing.half,
    paddingTop: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: Cacua.borda,
  },
  produtorTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  produtorNome: {
    flexShrink: 1,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: 700,
    color: Cacua.texto,
  },
  // "85%" ao lado do produtor com preço combinado (S9.5).
  produtorPorcentagem: {
    fontWeight: 600,
    color: Cacua.verdeEscuro,
  },
  // As caixas e, embaixo, o valor do aviso coletado (S8.5), os dois alinhados à direita.
  produtorQuanto: {
    alignItems: 'flex-end',
  },
  produtorCaixas: {
    fontSize: 15,
    lineHeight: 22,
    color: Cacua.texto,
  },
  produtorValor: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: 700,
    color: Cacua.verdeEscuro,
  },
  produtorBase: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  produtorDetalhe: {
    flexShrink: 1,
    fontSize: 14,
    lineHeight: 20,
    color: Cacua.textoSecundario,
  },
  /** O "Mudar" de cada aviso (S7.5): pequeno, com contorno, para não competir com o Confirmar coleta. */
  mudar: {
    minHeight: 36,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two + Spacing.one,
    borderWidth: 1,
    borderColor: Cacua.verde,
    backgroundColor: Cacua.superficie,
  },
  mudarPressionado: {
    backgroundColor: Cacua.verdeClaro,
  },
  mudarTexto: {
    fontSize: 14,
    fontWeight: 700,
    color: Cacua.verdeEscuro,
  },
  semAviso: {
    fontSize: 16,
    lineHeight: 22,
    color: Cacua.textoSecundario,
  },
  vazio: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
    backgroundColor: Cacua.fundo,
  },
  vazioTexto: {
    fontSize: 16,
    lineHeight: 22,
    color: Cacua.textoSecundario,
  },
});
