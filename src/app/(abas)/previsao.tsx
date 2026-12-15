import { AvisoSemanaFraca } from '@/components/aviso-semana-fraca';
import { GraficoPrevisao } from '@/components/grafico-previsao';
import { Lista } from '@/components/lista';
import { SemanasPrevisao } from '@/components/semanas-previsao';
import { Tela } from '@/components/tela';
import { coletor, previsao } from '@/data/dados';
import { hojeNoCelular } from '@/utils/preco-do-ceasa';
import { previsaoComDatas, viagensCheias } from '@/utils/previsao';

export default function PrevisaoScreen() {
  const { cargaMinima } = coletor;
  // As caixas são as de exemplo do dados.js; os períodos seguem o calendário do celular (S10.6).
  const semanas = previsaoComDatas(previsao, hojeNoCelular());
  const semanasFracas = semanas.filter((semana) => viagensCheias(semana.caixas, cargaMinima) === 0);

  return (
    <Tela titulo="Previsão" descricao="Avisos já feitos + colheitas previstas.">
      <Lista>
        <GraficoPrevisao semanas={semanas} cargaMinima={cargaMinima} />
        <SemanasPrevisao semanas={semanas} cargaMinima={cargaMinima} />
        {semanasFracas.map((semana) => (
          <AvisoSemanaFraca
            key={semana.periodo}
            periodo={semana.periodo}
            caixas={semana.caixas}
            cargaMinima={cargaMinima}
          />
        ))}
      </Lista>
    </Tela>
  );
}
