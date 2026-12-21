# Ritmo — Treino pessoal

Aplicação web responsiva para organizar treinos em casa, acompanhar séries e registrar evolução e bem-estar. Versão 4.0.0.

## Recursos

- Avaliação de perfil, objetivos, experiência, equipamentos e restrições; planejador adaptativo local.
- Treinos guiados com animações originais, registro de séries, cargas, repetições e intervalos de descanso.
- Calendário mensal com plano atual, atividades realizadas e check-ins.
- Biblioteca de 12 movimentos, pesquisa, filtros e favoritos.
- Relatório de 7, 30 e 90 dias, histórico por exercício e exportação CSV.
- Peso, medidas corporais, diário de bem-estar, modo noturno, importação e exportação de backup JSON.

## Executar localmente

Requer Node.js 22+ para os testes e Python 3 ou outro servidor HTTP estático para servir a aplicação. Não há dependências de runtime de terceiros.

```sh
npm test
python3 -m http.server 8080 --directory dist
```

Abra http://localhost:8080 no navegador. A pasta `dist/` é a aplicação estática completa.

## Arquitetura

| Arquivo | Responsabilidade |
| --- | --- |
| dist/index.html | Estrutura de navegação e diálogos |
| dist/app.js | Estado local, telas e interações de treino |
| dist/planner.js | Motor de planejamento por regras |
| dist/exercise.js | Biblioteca e animações |
| dist/agenda.js | Agenda e relatórios |
| dist/insights.js | Datas, estatísticas e exportação |
| dist/style.css, theme.css | Interface responsiva e temas |
| tests/ | Testes automatizados do planejamento e relatórios |

## Dados e segurança

Nenhum dado pessoal, credencial ou backup é incluído neste repositório. Os registros são armazenados no navegador por origem e não são sincronizados entre dispositivos. Exporte backups antes de mudanças de navegador ou domínio; trate-os como arquivos sensíveis. A importação de backup exige nova confirmação da avaliação. O CSV de treinamento exclui notas pessoais e protege células de texto contra fórmulas.

O planejador é baseado em regras, não uma IA generativa, e não substitui orientação clínica ou profissional. A aplicação não prescreve medicamentos, doses, metas de emagrecimento rápido ou aumento obrigatório de carga. As ilustrações não certificam a execução dos exercícios.

## Próximas etapas

- Validação de instalação e uso em dispositivos Android/iOS físicos.
- Testes end-to-end de restauração de backup e navegação mobile.
- Caso desejado, conta individual e sincronização com consentimento, controle de acesso e exportação/exclusão de dados.
- Avaliação profissional do catálogo e fluxos de treino antes de ampliar o uso.

## Publicação

A aplicação estática pode ser hospedada em qualquer servidor HTTPS. Não publique backups ou arquivos locais contendo dados pessoais.
