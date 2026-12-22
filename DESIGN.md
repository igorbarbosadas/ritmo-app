# Ritmo — sistema visual v6

**Direção:** um estúdio de movimento pessoal. Ambiente claro, quente e editorial; modo noturno grafite com laranja. A ação principal é o plano ou treino de hoje, não o volume de números.

- **Público:** adultos com objetivos e disponibilidades diferentes; uso doméstico ou onde houver equipamentos compatíveis. Mobile-first durante o exercício e desktop para organizar a semana. Sem cadastro obrigatório.
- **Preservar:** marca ritmo., laranja, mídia original e suas fontes; fórmulas e regras de segurança do planejador, perfis locais, históricos, backups, filtros, sessões, links e dados. As ilustrações demonstrativas não são prescrição ou avaliação clínica.
- **Tokens:** papéis ativos em `dist/design-v5.css`, sobre os estilos existentes. `--bg`, `--surface`, `--surface2`, `--surface3`, `--ink`, `--muted`, `--border`, `--accent`, `--accent-ink`, `--accent-soft`, `--action`, `--action-text`, `--focus`, `--danger`; mesmas relações nos dois temas. Laranja só para prioridade e seleção; aviso mantém os papéis de saúde existentes.
- **Tipografia e espaço:** família de sistema; títulos compactos, corpo legível, numerais tabulares. Espaçamento 4/8/12/16/24/32; raio 10 para controle e 14–19 para superfície. Borda discreta em vez de sombras ornamentais.
- **Navegação:** desktop agrupado em Treinar e Acompanhar; mobile: Início, Treinos, Plano, Evolução e Mais. Mais abre Agenda, Diário e Perfil. O perfil também fica no topo. Rótulos visíveis, estado selecionado e foco aparente.
- **Superfícies:** Início prioriza o primeiro plano ou treino atual e acessos rápidos; Plano usa formulário em três etapas mantendo os campos no mesmo DOM, sem mudar a validação final; Agenda prioriza calendário; Biblioteca prioriza demonstração; Evolução, gráficos e histórico; Diário, registro cronológico; Perfil, controles locais e privacidade.
- **Mídia:** reutilizar a foto editorial original, miniaturas e vídeos locais; vídeos não começam automaticamente. Ícones de navegação simples e consistentes, com texto. Não criar resultados, métricas ou depoimentos fictícios.
- **Acessibilidade:** controles de toque com meta de 44px, foco visível, zoom, rótulos, modais nativos, preferência de movimento reduzido; nunca substituir avisos de segurança por decoração.
- **Validação:** rodar `npm run check` e `npm test`, conferir responsividade em 360/390/1440 px quando o ambiente permitir, ambos os temas, fluxo de avaliação, navegação, mídia, formulário e estados vazios. Não declarar validação física ou conformidade WCAG completa sem evidência.

## v6.1 — Treinos
A tela de treinos usa uma única ficha por vez: seletor compacto, foto editorial, ação principal e lista de movimentos. O tema claro adota superfícies neutras frias e branco; o noturno, grafite. O laranja continua sendo a cor de ação. Demonstrações locais são mantidas e claramente identificadas como ilustrativas. Se a sessão estiver indisponível, a ação explica o motivo e vai diretamente à avaliação de bem-estar ou à explicação do bloqueio diário; nunca confirma orientação clínica automaticamente. Após salvar a avaliação, retorna aos treinos. As regras de segurança continuam vigentes.
