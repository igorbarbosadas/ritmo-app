# Ritmo — Treino pessoal

Aplicação web responsiva para organizar treinos em casa, acompanhar séries e registrar evolução e bem-estar. Versão 8.0.0.

## Recursos

- Interface esportiva original, navegação horizontal no desktop, cinco destinos no mobile, dashboard Hoje, ação direta de início e modo de execução com controles de série (ver DESIGN.md).

- Uso sem conta, com perfis locais independentes e onboarding neutro para adultos a partir de 18 anos.
- Objetivos de condicionamento, força, mobilidade e composição corporal, sem equipamentos ou medicação predefinidos.

- Avaliação de perfil, objetivos, experiência, equipamentos e restrições; planejador adaptativo local.
- Treinos guiados com animações originais, registro de séries, cargas, repetições e intervalos de descanso.
- Calendário mensal com plano atual, atividades realizadas e check-ins.
- Biblioteca visual de 12 movimentos, com vídeos MP4 ilustrativos, 24 imagens WebP, animação interativa, pesquisa, filtros e favoritos.
- Referências externas para os 12 movimentos: seis vídeos de pessoas, cinco guias ilustrados e um guia de leitura, com fonte e avisos de variações em cada exercício. Abertura voluntária em nova aba; nenhum player externo carregado automaticamente.
- Biblioteca com busca por múltiplos termos, categorias, favoritos, formatos de referência e contagem de resultados.
- Execução focada no registro: formulário antes da mídia, quantidade planejada separada da realizada, botões fixos no celular e instruções consultáveis durante a sessão.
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
| dist/profiles.js | Armazenamento local, migração e seleção de perfis |
| dist/planner.js | Motor de planejamento por regras |
| dist/exercise.js | Biblioteca, seletor multimídia e animações |
| dist/media/ | Mídia original otimizada e imagem do painel |
| dist/design-v5.css | Estilos da nova interface multimídia |
| dist/agenda.js | Agenda e relatórios |
| dist/insights.js | Datas, estatísticas e exportação |
| dist/style.css, theme.css | Interface responsiva e temas |
| tests/ | Testes automatizados do planejamento e relatórios |

## Dados e segurança

Nenhum dado pessoal, credencial ou backup é incluído neste repositório. Os registros são armazenados no navegador por origem, separados por perfil local. Não existe login, senha ou sincronização: qualquer pessoa com acesso ao mesmo perfil de navegador pode alternar e consultar registros. Em computador compartilhado, use perfis separados do navegador. Os registros legados de ritmo-v1 são migrados para o primeiro perfil, sem apagar o original antes de salvar a migração. O backup exporta somente o perfil ativo, e a importação substitui somente esse perfil. Exporte backups antes de mudanças de navegador ou domínio; trate-os como arquivos sensíveis. A importação de backup exige nova confirmação da avaliação. O CSV de treinamento exclui notas pessoais e protege células de texto contra fórmulas.

O planejador é baseado em regras, não uma IA generativa, e não substitui orientação clínica ou profissional. A aplicação não prescreve medicamentos, doses, metas de emagrecimento rápido ou aumento obrigatório de carga. As ilustrações não certificam a execução dos exercícios.

## Próximas etapas

- Validação de instalação e uso em dispositivos Android/iOS físicos.
- Testes end-to-end de restauração de backup e navegação mobile.
- Conta opcional e sincronização com consentimento, controle de acesso e exportação/exclusão de dados; o modo local continuará disponível.
- Avaliação profissional do catálogo e fluxos de treino antes de ampliar o uso.

## Publicação

A pasta `dist/` é publicada no GitHub Pages pelo workflow `.github/workflows/pages.yml`. Configure **Settings → Pages → Build and deployment → Source → GitHub Actions**. O workflow executa os testes e publica exclusivamente a pasta estática; também oferece execução manual. Se o Pages estiver configurado para publicar a raiz da branch main, o index.html da raiz encaminha automaticamente para dist/.

O GitHub Pages no plano gratuito requer repositório público, conforme a documentação do GitHub. A aplicação publicada fica acessível na internet; as informações preenchidas continuam locais no navegador. Não publique backups ou arquivos com dados pessoais.

**Migração de hospedagem:** o armazenamento é separado por origem. No endereço anterior, exporte um backup em Perfil; no novo endereço, importe em Perfil e reconfirme a avaliação. Não há sincronização automática.

### Referências externas de demonstração

- Cleveland Clinic: [Cardiac Rehabilitation Exercises](https://www.youtube.com/watch?v=JIXkf_i3kG0) — capítulos de rosca de bíceps, sentar e levantar, flexão na parede, ponte e remada sentada. Referência de execução, não indicação de reabilitação cardíaca.
- Mayo Clinic: [Chest press with dumbbell](https://www.mayoclinic.org/healthy-lifestyle/fitness/multimedia/chest-press/vid-20084677) — vídeo da versão no banco; página explica a alternativa no chão.
- North Tees and Hartlepool NHS: [Chair exercises](https://www.nth.nhs.uk/resources/chair-exercises/) — elevação lateral sentada.
- Oxford University Hospitals NHS: [Seated Exercise Programme](https://www.ouh.nhs.uk/media/t5wlmkxo/106310outpatients.pdf#page=10) — círculos de ombros.
- Leeds Teaching Hospitals NHS: [Wrist exercises](https://www.leedsth.nhs.uk/patients/resources/wrist-exercises/) — flexão/extensão de punho.
- NHS: [Strength exercises](https://www.nhs.uk/live-well/exercise/strength-exercises/), [Sitting exercises](https://www.nhs.uk/live-well/exercise/sitting-exercises/) e [Breathing exercises](https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/) — calcanhares, elevação de joelhos e respiração.

As fontes externas abrem sob demanda no site original; não são copiadas nem incorporadas. As referências estão em inglês. As sugestões de quantidades e variações apresentadas nas fontes não substituem o plano individual orientado. Os vídeos MP4 e imagens internas são renderizações originais do mesmo modelo ilustrativo usado na animação, sem áudio. A imagem editorial do painel foi gerada para o projeto. Para recriar as animações em assets estáticos, consulte scripts/render-media.cjs (requer @napi-rs/canvas e FFmpeg voluntariamente; não é necessário para executar o app).
