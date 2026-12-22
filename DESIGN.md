# Ritmo — sistema visual 7.0

## Produto e direção
Aplicativo de movimento pessoal para adultos. O sucesso é encontrar a sessão, ver os movimentos, registrar o que realmente fez e voltar ao seu histórico. O uso é sem conta; perfis, avaliação e treino continuam locais. As regras de segurança do planejador e os estados de orientação profissional foram preservados.

**Modo:** Operação durante o treino; editorial na descoberta e na primeira sessão. Um produto fitness brasileiro, acolhedor e ativo, sem a aparência de painel administrativo. Marca existente em laranja, preto/creme neutro, tipografia forte.

## Benchmark (referências de padrões, não cópias)
- Hevy — registro de cada série, histórico anterior, descanso, rotina e foco na execução. https://www.hevyapp.com/features/workout-rest-timer/
- Fitbod — rotina personalizada, equipamento, objetivo, feedback e histórico. https://help.fitbod.me/hc/en-us/articles/360004429814-How-Fitbod-Creates-Your-Workout
- Nike Training Club — fotografia editorial e descoberta de atividades por conteúdo e modalidade. https://www.nike.com/ntc-app
- UI/UX Pro Max: busca “fitness workout tracking app mobile”; paleta energética laranja, display Barlow Condensed, hierarquia de ação. A sugestão de página promocional foi descartada por não servir à área de treino logada.

## Sistema
- CSS ativo: `dist/ritmo-v7.css` sobrescreve tokens sem alterar dados, etapas do plano, relatórios, mídia, histórico ou acesso.
- Tema claro: fundo #F4F3F1, superfícies brancas, tinta #18191B, acento #F97316; noturno: fundo #101113, superfícies #1B1D20, tinta #F7F5F1, acento #FF812C. Texto em botões laranja é escuro.
- Tipografia: Barlow Condensed Bold local (SIL OFL, licença em dist/fonts) para títulos esportivos e numerais de destaque; fonte de sistema sem serifa para informações e controles. Sem dependência de fontes externas.
- Unidades: 4/8/12/16/24/32; raios 9–20; no máximo uma ação primária por contexto. Textos de ajuda claros, ícone + rótulo, estados de foco, toque confortável.
- Foto editorial gerada especialmente para Ritmo (dist/media/ritmo-studio.webp), sem imitar marca de terceiro; não representa instrução de exercício. Guias anteriores e links de referência mantidos.
- Desktop: marca/navegação/perfil em uma barra horizontal, conteúdo centralizado. Mobile: marca/perfil no topo, navegação de cinco destinos no rodapé e menu Mais para outros.
- Início: sessão principal, semana, atalhos de uso e histórico/ evolução reais. Treinos: seletor de fichas, resumo, ação disponível e lista de movimentos. Execução: progresso, mídia, entrada de série, descanso e lista de movimentos.
- Quando iniciar não é possível, a ação informa o impedimento e direciona à avaliação ou à explicação de pausa, sem confirmar orientação médica em nome da pessoa. Não ampliar intensidade/carga automaticamente.
- Imagens de demonstração esquemáticas seguem rotuladas. Não usar fotos geradas como prova de técnica correta.
- Testes: npm run check; npm test; conferir temas, 375px e desktop, teclado, zoom e estado de sessão. Dados fictícios em homologação. Não alegar conformidade WCAG completa ou teste físico sem comprovação.
