# Auditoria técnica final do épico mobile #135

Data de coleta: **21/10/2026**. Repositório: [Code2YouLabs/clickmanager-app](https://github.com/Code2YouLabs/clickmanager-app). Código auditado: **`7ef1c872b1f754efd844e0e1bddc3de0859d83de`**. Este documento é auditoria, não implementação nem declaração de aprovação visual.

## Resultado executivo

**Não recomendar o encerramento do épico agora.** Das onze histórias, **6 estão tecnicamente concluídas**, sendo **5 prontas para fechar na branch de destino** e **1 dependente de integração documental**. Há **2 com pendências técnicas**, **2 com escopo incompleto** e **1 aguardando evidência técnica de abrangência**. A matriz detalha cada aceite sem alterar seu texto.

A fundação existe e é reutilizada: PageCard, SectionCard, DataTable, filtros/painel lateral, FAB, rodapé, confirmação e toast. Isso não comprova migração do restante do App. Catálogo novo/legado do Depósito, Pessoas/Folha/Fiscal e a rota independente de notificações conservam padrões anteriores. Há ainda uma falha estrutural conhecida do onboarding e a suíte completa não está verde.

- Matriz e estratégia: [mobile-matriz-encerramento-135.md](mobile-matriz-encerramento-135.md).
- Comentários **não publicados**: [mobile-fechamento-github-135.md](mobile-fechamento-github-135.md).
- Critérios originais e PRs: [fontes-e-criterios.md](mobile-auditoria-final-135/fontes-e-criterios.md).

## A. Git, publicação e integração

| Item | Evidência atual |
|---|---|
| Branch | `feature/mobile-comercial-adicionar-item-painel` |
| HEAD de implementação | `7ef1c872b1f754efd844e0e1bddc3de0859d83de` |
| Working tree no início | Limpa; nenhuma alteração de implementação foi misturada à auditoria |
| Upstream | `origin/feature/mobile-comercial-adicionar-item-painel`, mesmo HEAD; 0 ahead / 0 behind |
| Destino comprovado pelas entregas | **develop**, pelos PRs #149, #150, #151, #152, #154 e #155 |
| develop remota após fetch | `6fecc79166d4940c02231d130b35add03bbbe257`; contém HEAD como ancestral, 5 commits à frente |
| Conteúdo integrado | `HEAD^{tree}` e `origin/develop^{tree}` iguais: `0c929829e6b101101a447372118369e490f5ddd0` |
| Default do GitHub | **main**, distinta de develop. Não se afirma integração em main nem publicação em produção |
| Branches locais | 50; [relação completa e ancestralidade](mobile-auditoria-final-135/branches-locais.csv) |
| Remote configurado | URL antiga `leonardombr89/clickmanager-app`; GitHub redireciona para Code 2YouLabs. Não alterada nesta auditoria |

A consulta GitHub e `git fetch origin` são somente leitura de conteúdo remoto/atualização de referências. Não houve checkout de outra branch, reset, descarte, push, PR, merge, publicação de comentário ou fechamento de issue.

### Implementado localmente, publicado, integrado

| Trabalho | Local | Publicado | Integrado em develop | Evidência |
|---|---|---|---|---|
| Melhorias mobile até este HEAD | Sim | Sim | **Sim** | PR #155, merge `6fecc79` em 21/10; árvore idêntica |
| Fundação de listagens `20598fe` | Sim | Commits alcançáveis em remoto | Sim | Ancestral do HEAD; branch local sem upstream não significa trabalho não publicado |
| Dashboard `2aae451` | Sim | Sim | Sim | PR #152 |
| Catálogo/onboarding `9a184e7` | Sim | Commits alcançáveis | Sim | PRs #150/#151 e ancestralidade |
| Login/cadastro `ec27d9e` | Sim | Sim | Sim | PR #149 |
| Auditoria inicial #136 `4dce341` | Sim, branch `feature/136-auditoria-responsividade-mobile` | **Não** | **Não** | 3 commits exclusivos: `4b4521a`, `0cdc184`, `4dce341` |
| ClickTV/YouTube `2997dbb` | Sim, branch própria | 6 commits exclusivos não publicados | Não | Evolução funcional não móvel; registrar existência, não exigir integração para este épico |

Há **9 commits não publicados no conjunto de branches locais** antes desta auditoria: 3 documentais da #136 e 6 funcionais de ClickTV/YouTube. Na branch de implementação auditada há **zero** commits pendentes de publicação. O novo commit desta auditoria será **somente documental e local**; seu hash não substitui o HEAD de código acima.

Os sete PRs consultados (#133 e os seis mobile acima) estão merged em develop; suas descrições e comentários/reviews estão vazios. As issues #135–#146 e #153 estão abertas e sem comentários. As timelines foram lidas; o épico referencia corretamente #136–#146/#153, embora o corpo mantenha `#undefined`.

## B. Metodologia e limites

1. Leitura integral das descrições das 13 issues solicitadas, critérios, comentários e timelines; PRs relacionados, arquivos alterados e metadados de merge.
2. Coleta AST TypeScript a partir de `app.routes.ts`, seguindo imports, lazy routes, componentes e `open`/`openMobileSidePanel`; **nenhuma resolução pendente**.
3. Análise de templates, CSS/SCSS, contratos, consumidores, permissões, handlers e documentação; revisão por família e registro individual de evidência/limite nos CSVs.
4. Execução dos testes reais em ChromeHeadless, integrações existentes e verificações estruturais DOM; build de produção e TypeScript.
5. Classificação de suficiência técnica: CSS ou simples uso de PageCard **não** bastam para concluir uma tela. `NÃO VERIFICADO` não equivale a defeito funcional.

**Não foram abertos navegadores para inspeção, executados walkthroughs, screenshots, comparação de imagens, testes visuais ou gestos em dispositivo físico.** Não se afirma perfeição visual, comportamento de todos os teclados/Safari ou todos os PDFs nativos. Os critérios estritamente visuais do §25 do épico não foram auditados visualmente por decisão expressa do responsável; **não viram nova pendência de validação visual**. As falhas citadas adiante são verificações técnicas existentes.

### Inventário completo e reproduzível

- **309 entradas**, em **21 arquivos de rotas alcançáveis**, incluindo redirects e containers.
- **202 componentes de página**, **58 componentes abertos como dialogs/painéis**, mais **4 superfícies estruturais** (Full, Kanban, TutorialOverlay e OnboardingTour): **264 superfícies**.
- O arquivo `src/app/pages/billing/billing.routes.ts` existe, porém **não é carregado por app.routes.ts**. As rotas billing efetivas são diretas no arquivo raiz; `/billing/pay` desse arquivo órfão não deve ser contado como rota ativa.
- [inventario-rotas.csv](mobile-auditoria-final-135/inventario-rotas.csv): cada rota, componente, módulo, tipo, fundação, classificação, guards/permissões herdados, fonte/linha, testes e issue responsável.
- [inventario-superficies.csv](mobile-auditoria-final-135/inventario-superficies.csv): cada tela/dialog/superfície; fontes, estilos/media queries, componentes usados, testes associados e justificativa.
- [coletar-fontes.cjs](mobile-auditoria-final-135/coletar-fontes.cjs): deriva do coletor **somente estático** da #136 (`4dce341`), estendido para reconhecer o helper de painel. Executar da raiz: `node docs/mobile-auditoria-final-135/coletar-fontes.cjs /tmp/mobile-fontes.json`. O script não atribui maturidade.

Contagem de superfícies: **75 CONCLUÍDO, 51 PARCIAL, 138 NÃO VERIFICADO**. Containers e redirects têm `NÃO APLICÁVEL` no mapa de rotas. Não foi atribuído `NÃO IMPLEMENTADO` a uma tela só por não usar um componente novo. Exemplos da skin, demos, rotas auxiliares e aliases continuam no mapa; sua falta de evidência não foi ocultada como conclusão ou inutilização comprovada.

### Famílias operacionais verificadas

| Família / rotas | Evidência e resultado |
|---|---|
| `/page/grafica/comercial/pedidos`, `orcamentos`, `rascunhos` | ComercialList + DataTable/progressive/item template; busca de itens carregados explicitada; filtros/sort e permissões; handlers compartilhados |
| Editor dessas três entidades (`novo` e `:id`) | ComercialEditor, cliente, configurador, revisão, financeiro, ajustes, pagamentos e observações; MobileTotalBar; diferenças de entidade preservadas |
| PDF/duas vias/etiqueta e WhatsApp de **Pedido** | PdfDocumentPage + renderer/Blob nativo; WhatsApp conserva texto/telefone/edição, rodapé global e handler |
| Documentos de **Orçamento** | Implementações próprias inline, CSS mobile local e PDF mínimo de 560px; não cobertos pelos testes de PdfDocumentPage de Pedido. Abrangência ainda não comprovada (#142) |
| `/page/pedido/*`, `/pedido/imprimir*`, `/pedido/whatsapp/:id` | Fluxos legados ainda registrados, com composição local e evidência mobile desigual; não presumir substituição por Comercial Gráfica |
| Produtos/Categorias/Materiais/Formatos/Cores/Serviços **Gráfica** | DataTable/cards/context menu, filtros/painéis, formulário e biblioteca com testes; criação/edição reais |
| `/page/catalogo/*` | Novo Catálogo Depósito: tabelas locais em Produtos/Categorias/Marcas/Características e filtros próprios. Produtos tem 9 colunas, overflow auto e nenhum item mobile |
| `/page/deposito/*` e `/page/cadastro-tecnico/*` | Rotas legadas com alguns cards/formulários mobile próprios; coexistência com fundação, não migração canônica comprovada |
| `/page/cliente`, usuários/perfis, empresa, configurações | Migrações canônicas com dados/handlers preservados; contratos e restrições de acesso testados |
| `/page/funcionarios*`, `/page/folha-pagamento*`, configuração da folha | Tabelas largas e dialogs locais; lacunas confirmadas em A2 |
| `/apps/fiscal/*`, orçamento Depósito | Tabelas/formulários próprios, algumas media queries; não equivalem à migração canônica integral |
| `/theme-pages/account-setting/:id` | PageCard, seletor de vistas, SectionCard, rodapé; notificações em painel lateral opt-in |
| `/apps/notificacoes`, `/apps/notificacoes/:id` | O mesmo componente fica com `mobileLayout=false`; o default não herda a adaptação do perfil |
| `/page/site/*`, `/page/links/*`, `/page/clicktv/*` | Listagens, formulários e painéis compartilhados com testes; ClickLink salvamento/continuidade e prévia sem persistir |
| `/billing/minha-assinatura`, `/billing/pagamento` | Resumo/lista responsiva, planos recolhidos, destaque por dados, Voltar mobile, pagamento explícito e bloqueios preservados |
| Billing blocked/return/confirmação | Rotas reais auxiliares; não certificadas integralmente pelos testes de escolha de planos |
| SmartCalc e Dashboard Gráfica | Fundação mobile específica composta com globais; métricas/seleção/total; testes de shell e viewport |
| Onboarding v 1/v 2, boas-vindas, tutorial, Ajuda | Fluxos/checkpoints/retomada e controles revisados; falha técnica atual em seleção de produtos v 2 em 360px (#145) |
| `/page/site/armazenamento` e funções contextuais | Inventariadas; evidência incompleta do conjunto administrativo mobile (#144), sem declarar quebra por falta de teste |

“Acabamentos” não possui um CRUD/rota autônoma no mapa atual: pertence a adicionais/precificação no configurador. Portanto, **não é uma entidade ausente a inventar**; essa operação é avaliada no Comercial. “Pessoas” no código corresponde a Funcionários/Folha e dialogs contextuais. As páginas de invoice/chat/calendar da skin estão no inventário como exemplos, não confundidas com os domínios fiscais/financeiros reais.

## C. Fundação compartilhada

Os contratos/consumidores completos estão em [componentes-compartilhados.csv](mobile-auditoria-final-135/componentes-compartilhados.csv). As quantidades abaixo são **componentes consumidores diretos de template**, não número de instâncias nem prova de migração de todos eles.

| Componente/fonte | Responsabilidade / contrato | Breakpoint | Consumidores | Conclusão / risco |
|---|---|---|---|---|
| [src/app/components/card-header/card-header.component.ts](../src/app/components/card-header/card-header.component.ts) | Título/subtítulo, ações primárias/contextuais, divisor e permissões | 760/legado 768 | 23 | Slots e estado titleOnly preservam desktop; texto longo depende do contexto. |
| [src/app/components/data-table/data-table.component.ts](../src/app/components/data-table/data-table.component.ts) | Coleção/colunas, ações filtradas, item/cell templates, paginação/sort, loading/erro/403 e progressiveState | 760 | 21 | Não consulta API. Sem appDataTableItem há fallback de tabela; não aprovar esse consumidor automaticamente. |
| [src/app/components/dialog/confirm-dialog/confirm-dialog.component.ts](../src/app/components/dialog/confirm-dialog/confirm-dialog.component.ts) | title/message/type/confirmText/colors e retorno de confirmação | 760 | 0 | Confirmação sem API; domínio mantém cancelamento/ação destrutiva. |
| [src/app/components/inputs/auto-complete/auto-complete.component.ts](../src/app/components/inputs/auto-complete/auto-complete.component.ts) | control, buscarFn, displayWith, mínimo, múltiplo e seleção | Skin/herdado | 4 | valueChanges e setTimeout openPanel sem cleanup; risco A4, não concluir ausência de regressão global. |
| [src/app/components/inputs/input-moeda/input-moeda.component.ts](../src/app/components/inputs/input-moeda/input-moeda.component.ts) | Valor monetário e ControlValueAccessor/validações | Skin/herdado | 12 | Formatação existente, sem conversão paralela de preço. |
| [src/app/components/inputs/input-pesquisa/input-pesquisa.component.ts](../src/app/components/inputs/input-pesquisa/input-pesquisa.component.ts) | FormControl, valor/debounce/limpeza e variante compacta | 760/herdado | 18 | Mesma busca; limitar busca a carregados deve ser explicitado pela tela. |
| [src/app/components/kanban-board/kanban-board.component.ts](../src/app/components/kanban-board/kanban-board.component.ts) | Colunas/cards projetados, estados/403, drag opt-in, dragStartDelay, mobileNavigation e mobileMove | 760 | 1 | Uma coleção; touch delay 180ms; movimento alternativo reentra no fluxo existente. |
| [src/app/components/list-filter-bar/list-filter-bar.component.ts](../src/app/components/list-filter-bar/list-filter-bar.component.ts) | Busca e filtros/sort em draft; Apply/Clear; chips, projeção e painel | 760 | 5 | Aplica no confirmar, cancela draft; DataTable também o usa indiretamente. |
| [src/app/components/mobile-fab-action/mobile-fab-action.component.ts](../src/app/components/mobile-fab-action/mobile-fab-action.component.ts) | placement legacy/page, compact, permission no host PageCard, disabled/ação | 760 página; legado 768 | 11 | Legacy ainda convive; reserva pertence ao PageCard, não ao componente isolado. #153 não totalmente comprovada. |
| [src/app/components/mobile-sheet-header/mobile-sheet-header.component.ts](../src/app/components/mobile-sheet-header/mobile-sheet-header.component.ts) | title/hint e indicador do sheet | Shell | 1 | Centralização corrigida em 7ef1c87 sem alterar ações. |
| [src/app/components/mobile-summary-sheet/mobile-summary-sheet.component.ts](../src/app/components/mobile-summary-sheet/mobile-summary-sheet.component.ts) | Resumo inferior expandido com conteúdo projetado e fechamento | 760/768 conforme consumidor | 3 | Compõe detalhes com TotalBar em fluxos legados/demo; não é outra operação de salvar. |
| [src/app/components/mobile-total-bar/mobile-total-bar.component.ts](../src/app/components/mobile-total-bar/mobile-total-bar.component.ts) | summary/actions/compact, ação nativa, ação secundária, reserveSpace, avoidKeyboard, bottomAnchorSelector | 760/contexto | 39 | Mede nav e visualViewport; reserva, foco e scrollPadding; cleanup de listeners/observers. |
| [src/app/components/page-card/page-card.component.ts](../src/app/components/page-card/page-card.component.ts) | Estrutura, título compacto, projeção contextual, primaryAction/FAB, formState e footerActions | 760; compatibilidade legada em 768 | 80 | Clearance fora da superfície; handlers não duplicados. Risco: consumidor legado/ação não migrada. |
| [src/app/components/section-card/section-card.component.ts](../src/app/components/section-card/section-card.component.ts) | title/titulo, subtitle, mobilePlain, mobileCollapsible, mobileExpanded/Change, mobileSummary | 760 | 87 | body hidden/inert mantém controles. Não existe segundo accordion de formulário. |
| [src/app/components/view-mode-toggle/view-mode-toggle.component.ts](../src/app/components/view-mode-toggle/view-mode-toggle.component.ts) | options/value/valueChange, aria e variante compacta | 760 | 3 | Troca apresentação, não duplica fonte de dados. |
| [src/app/shared/notifications/mobile-toast.component.ts](../src/app/shared/notifications/mobile-toast.component.ts) | Mensagem/estado acessível, duração e ações da infraestrutura global | 760 | 0 | ResponsiveToastrService mantém API; posição acompanha modal/header/visualViewport e há cleanup. |
| [src/app/shared/onboarding/onboarding-tour.component.ts](../src/app/shared/onboarding/onboarding-tour.component.ts) | Passos e targets da narrativa demonstrativa | 768 | 3 | Legado/demo e tutorial compartilhado são jornadas distintas; registrar coexistência, não substituir sem razão. |
| [src/app/shared/tutorial/tutorial-overlay.component.ts](../src/app/shared/tutorial/tutorial-overlay.component.ts) | Target/spotlight, ação, saída e posicionamento responsivo | 768 | 3 | Foco/scroll/âncoras com estado do TutorialService; limites físicos não certificados. |

### Demais contratos, composição e acessibilidade

- `openMobileSidePanel` em `src/app/components/mobile-side-panel/mobile-side-panel.ts`: aceita componente/TemplateRef e MatDialogConfig, retorna MatDialogRef; **15 componentes chamadores diretos** na coleta AST, incluindo ListFilterBar e domínios. Centraliza 100vw/100dvh, visualViewport, safe-area, animação reduzida, foco, restauração e Escape/navegação (respeitando disableClose do chamador). Estilos em `src/app/components/mobile-side-panel/_mobile-side-panel.scss` via styles.scss. Os testes dos consumidores reais também verificam o painel.
- Inputs de texto, options/multi-select, data, moeda, textarea, EnderecoForm e ClienteCreateForm são reutilizados; contratos e testes referenciados no CSV. Não surgiu outro serviço de precificação ou persistência por dispositivo. Não é prova de que toda instância de select/autocomplete em rotas legadas esteja adequada.
- Loading, retry, vazio e 403 são centralizados dentro de DataTable/Kanban e composições como PdfDocumentPage; o Kanban tem skeleton por coluna. Não há um componente global de estado que substitua todos os blocos locais. Estados locais de tela não foram tratados como duplicação indevida só por existirem.
- `PdfDocumentPageComponent` preserva o renderer nativo e projeta o iframe/Blob do domínio. Os documentos de Pedido são consumidores; o PDF de Orçamento conserva implementação própria (A3).
- ListFilterBar e DataTable não disparam consultas de domínio; os containers conservam filtros/páginas e a mesma coleção. ProgressiveState evita reentrada/reset de fonte. Busca local declara a limitação aos itens carregados.
- Menus Material/CDK e botões nativos oferecem teclado/foco e ações de item com permissões. SectionCard usa `aria-expanded`, `aria-controls`, hidden e inert; menu principal usa trap, Escape, restauração e bloqueio de fundo. Ações e mensagens também têm texto, não só cor.
- O shell deriva destinos autorizados do menu e preserva segmentos. O menu completo permanece no hambúrguer; Atalhos contém apps internos e atalhos personalizados; Minha assinatura não é reinjetada automaticamente. Header, notificações, perfil e Ajuda têm caminhos próprios testados. Não foi localizada uma UI genérica de **troca de empresa** adicional que estivesse presente no desktop e removida no mobile; as mudanças de contexto de usuário/empresa são observadas e testadas. Essa constatação não certifica um fluxo inexistente.

### Breakpoints e skin

- Conteúdo/listagens: `MOBILE_FOUNDATION_QUERY = '(max-width: 760px)'`, espelhado em `_mobile-foundation.scss`.
- Shell mantém faixas legadas 768/769/1023/1024; tutorial/popovers usam 768; componentes da skin também 640/768/900/1100 para conteúdo. Isso é **coexistência de camadas**, não necessariamente defeito. A faixa 761–768 deve manter apresentação de conteúdo desktop e shell compacto; não foi declarada migração de toda media query local.
- Fontes/tokens/spacing continuam em `src/assets/scss`: `themecolors`, `theme-variables`, `helpers`, `grid` e `override-component`. Material, `--mat-sys-*`, utilitários e inputs existentes predominam. `angular.json` carrega styles.scss e a skin no build; a configuração de teste `application-theme` carrega ambos.
- Há cores e radius hardcoded legados e em features. Não foi encontrada instalação de segunda biblioteca/design system para mobile. Isso **não é uma auditoria completa de contraste/tema**.
- Duplicação relevante real: tabelas/filtros/cards próprios em Catálogo novo, cadastro-técnico, Depósito e RH; PDF/WhatsApp de Orçamento vs composição nova de Pedido; notificações default vs opt-in. MobileFab legacy/page e MobileSummarySheet/TotalBar não são equivalentes 1:1: preservam contratos legados/composição. Não propor fusão sem testar consumidores.
- Algumas composições mantêm ramos de template mobile/desktop, mas compartilham FormGroup, serviços e handlers. Não foi encontrada uma aplicação de domínio paralela por dispositivo nos fluxos migrados. Templates inline extensos continuam no Catálogo/Fiscal/aliases — dívida a considerar na migração, não motivo isolado para bloqueio estético.

## D. Comercial e Kanban: profundidade da evidência

- ComercialEditor é configurado por Pedido/Orçamento/Rascunho; a seleção da entidade mantém serviços e rotas próprios. Listagens usam progressive loading e mesma fonte desktop/mobile.
- ClienteSelector/ClienteCreateForm preservam cadastro rápido, seleção, limites e dados da empresa. Seções de itens, financeiro, pagamentos, ajustes e observações usam painéis e TotalBar existentes; submissão/ações bloqueiam reentrada nos fluxos testados.
- Configurador preserva os quatro passos e a seleção Produto/Serviço → material/formato/cor; listas calculam capacidade por área útil. FIXO, faixa de quantidade, lote e m² conservam fórmulas, quantidades, medidas e adicionais nos serviços existentes; testes dedicados verificam os handlers e payloads.
- Status e cancelamento estão separados. `moverPedidoMobile` busca transições autorizadas e encaminha à mesma sequência de `onPedidoDragStarted` / `onPedidoDropped` / `validarEPersistirMovimentoPedido`, com revalidação, rollback e persistência. Não há novo endpoint de status.
- Kanban tem navegação por status, scroll intencional de colunas, 403/erro/loading por coluna e alternativa por menu. Scroll horizontal **intencional do quadro** não é confundido com overflow acidental de formulário/tabela. Drag desktop permanece opt-in CDK; o touch físico não foi certificado nesta auditoria.
- Tutorial Primeiro Pedido mantém cliente → item → revisão → criação → Kanban → movimento → conclusão, checkpoints e contexto do pedido. Tests do serviço/targets/overlay verificam retomada/saída, sem executar walkthrough visual.
- A conclusão integral da **#142** permanece **NÃO VERIFICADA**: a cobertura forte do núcleo novo não resolve automaticamente documentos de Orçamento e aliases legados. A ausência de teste não é uma declaração de quebra, nem justifica migrar tudo novamente sem primeiro delimitar seu uso.

## E. Pendências e riscos reais

| ID | Issue | Classe | Evidência e impacto | Menor encaminhamento |
|---|---|---|---|---|
| A1 | #141 | BLOQUEANTE para migração integral | `catalogo-produto-list.component.ts` usa nove colunas, `.table-wrap overflow:auto`, sem lista mobile; Categoria/Marca/Características mantêm tabelas. Cadastro-técnico/Depósito têm cards próprios e aliases ainda ativos | Completar adoção canônica das rotas efetivas de ambos os segmentos; explicitar decisão sobre legados e testar estados/CRUD |
| A2 | #144 | BLOQUEANTE | Funcionários tem tabela de seis colunas; Folha lista/detalhe usa tabelas; dialog-criar-competencia SCSS mantém min-width 360 sem override. Fiscal/Storage/orçamento Depósito não comprovam migração; `/apps/notificacoes` não ativa mobileLayout | Cobrir esses grupos e ativar/compor a infraestrutura onde falta, com testes técnicos de rotas, permissões, ações e estados |
| A3 | #142 | BLOQUEANTE de evidência de abrangência | PDF/WhatsApp de Orçamento são classes separadas, sem testes específicos da página; PDF impõe min-height 560 em <=768. Rotas legadas de Pedido ainda registradas | Validar tecnicamente os documentos e o papel dos aliases; migrar só se houver critério não atendido. Não inferir ausência de funcionalidade pelos testes de Pedido |
| A4 | #146 (risco compartilhado de #139) | BLOQUEANTE da regressão final | Monolítica aborta NG0205 em MatAutocompleteTrigger; rodada operacional repete exceção. AutoComplete tem subscribe/timers sem cleanup; a origem exata do disparo ainda não foi isolada | Isolar origem/teste e teardown; corrigir em tarefa de implementação autorizada, depois executar suíte completa. Não atribuir automaticamente ao teste que recebeu a exceção |
| A5 | #145 | BLOQUEANTE | `onboarding-flow.spec.ts:333`: stepper em 360, scrollWidth 306 > limite 294. Mesma asserção já falhava em baselines, com medidas diferentes | Corrigir a estrutura/critério real da seleção de produtos e rerodar testes, sem alterar a expectativa só para passar |
| A6 | #146 | BLOQUEANTE da validação monolítica | Presença Pública spec: 137 redefine navigator.clipboard como valor sem restaurar; spies getters de WhatsApp/toast falham em conjunto e passam isolados (23/23) | Restaurar estado global nos testes e validar suíte; não é comprovada regressão do clipboard real do produto |
| A7 | #136 / #146 | BLOQUEANTE documental até integração | Auditoria inicial existe só em três commits locais; novos relatórios ainda precisam chegar à branch de destino | Preservar/integrar documentos por fluxo revisado; não é necessário integrar código ClickTV não relacionado |
| A8 | #135 | NÃO BLOQUEANTE documental isolado | `#undefined` no §31 e no grafo | Substituir pelos IDs #136–#146 conforme tabela preparada, sem mudar os critérios |
| A9 | #153 / #138 | NÃO BLOQUEANTE para a fundação piloto; evidência incompleta da issue própria | Reserva global existe, mas matriz de último item/Carregar mais/teclado não está integralmente comprovada | Manter #153 separada e obter evidência técnica dos cenários; não exigir nova aprovação visual |

Não se usam refinamentos estéticos como bloqueadores. Não foi criado nenhum ticket novo. Falhas não reconhecidas pelo histórico são classificadas abaixo sem rótulo de “preexistente”.

### Análise específica de #153

Issue criada em 16/10/2026 às 18:57:19Z. `50c584d` (18:43:27Z) já adicionava reserva; `fa4dbca` (18:58:52Z), posterior à issue, moveu o clearance para **fora da superfície** do PageCard. `_mobile-foundation.scss`, `page-card.component.scss` e `mobile-fab-action.component.scss` definem 56px + gap 16, clearance de 88px e posição acima da variável de navegação/safe-area. O shell adiciona espaço inferior e scrollPadding; PageCard testa presença/posição estrutural fora do card e permissões. Listagens têm testes de dimensões/progressão.

Isso demonstra **correção parcial e contrato global**, não todos os aceites da #153. O FAB, ao contrário do TotalBar, não mede visualViewport/âncora de navegação; o teste do FAB isolado não cobre teclado nem última ação/Carregar mais em todas as combinações. Não foi comprovado que o último registro continua inacessível; também não há evidência suficiente para recomendar fechar #153. Recomendação: **AGUARDAR EVIDÊNCIA TÉCNICA**, mantendo-a separada. A #138 é fundação/piloto e pode fechar com essa pendência já explicitamente separada; isso não faz o épico inteiro estar pronto.

## F. Testes, build e regressão desktop

Scripts reais: `npm test` (Angular/Karma), `npm run build:prod` (Angular production). Não há script lint/e2e no package.json. Ambiente: Node 26.4.0, npm 11.17.0, ChromeHeadless 155; o CLI alerta sobre Node fora de faixa suportada. Nada foi instalado ou reconfigurado.

| Rodada | Descobertos/executados | Aprovados | Falhas / interrupção | Resultado |
|---|---:|---:|---|---|
| Suíte completa application-theme | 1960 / 1685 | 1682 | 3 spies de clipboard + NG0205/timeout; 275 não executados | exit 1 |
| Fundação + layouts + shared | 393 / 393 | 393 | 0 | exit 0; 5.478 secs / 5.226 secs |
| Operacional: Gráfica/Pedido/SmartCalc/dashboard/onboarding | 739 / 739 | 737 | 2: NG0205 e stepper 360 | exit 1; 18,466s |
| Transversais: Cliente/Usuários/Perfil/Site/ClickTV/Links/Config/Billing/Empresa/Suporte/Ajuda/Meu perfil | 676 / 676 | 676 | 0 | exit 0; 13,472s |
| Restantes, 25 arquivos spec | 152 / 152 | 152 | 0 | exit 0 |
| Isolamento toast/WhatsApp | 23 / 23 | 23 | 0 | exit 0; subconjunto já contado |
| Build produção | — | — | 38 warnings, nenhum erro | exit 0 |
| TypeScript app (`--noEmit`) | — | — | 0 | exit 0 |
| `git diff --check` | — | — | 0 | sem erro |

**As quatro partições são disjuntas e totalizam 1.960 testes: 1.958 passaram e 2 falharam.** Isso não substitui uma suíte monolítica verde. O isolamento 23 não é cobertura adicional. Nenhum teste foi pulado/alterado pela auditoria; 275 ficaram sem execução na rodada interrompida. Comandos completos, stack traces, hashes dos logs e limites em [evidencias-testes.md](mobile-auditoria-final-135/evidencias-testes.md). Logs brutos permanecem temporariamente em `/tmp/mobile135-audit/`.

Classificação das falhas:

- Onboarding 360: **previamente documentada no mesmo teste/asserção**, em `docs/validation/pagecard-mobile-global/resultados.md` e `docs/mobile-fundacao-listagem-pedidos.md`; os números atuais 306/294 não são os antigos 303/298. Não se presume identidade da causa geométrica.
- Clipboard: **interferência de estado global entre testes comprovada por código e isolamento**; sem baseline anterior consultado que documente esses três erros. Não chamar de falha preexistente documentada ou bug de WhatsApp real.
- NG0205: **falha sem causa dinâmica confirmada**, repetida em dois conjuntos. A4 mostra candidato estático, não prova de origem nem regressão atribuída a uma alteração específica.
- Desconexão 30s é consequência da rodada completa interrompida. Não é suficiente classificá-la como simples problema de ambiente.
- Warnings 38 do build também aparecem nos baselines documentados; incluem imports não usados, optional chains e CommonJS (qrcode/chance). Não foram corrigidos nesta auditoria.

Testes existentes cobrem desktop em 1024/1440, restore de header/tabela/footer, contratos opt-in, permissões, estados, cliques e formulários. O novo inventário não confunde esse resultado com teste end-to-end de todos os handlers de todos os módulos; por isso há estados NÃO VERIFICADO. Nenhuma regressão funcional desktop foi demonstrada nas partições aprovadas; **não há evidência para certificar regressão zero em todo o App enquanto a suíte completa falha**.

## G. Documentação anterior e relação com a nova auditoria

- Auditoria inicial local: `docs/mobile/auditoria/*` na branch #136. Seu resumo histórico registra 309 rotas, 202 páginas, 63 dialogs e 4 superfícies, 269 no total; 153 superfícies não avaliadas, 17 RUIM e 99 PARCIAL. Esses estados **não foram importados como atuais**. A coleta atual resolve 309 entradas e considera 58 dialogs efetivamente abertos.
- `baseline.md` da #136 registra 868 testes, 867 aprovações e uma divergência de rota de StatusGrid; o teste hoje passa no lote 393. Não é uma pendência atual a reapresentar.
- `mobile-fundacao-listagem-pedidos.md` e `pagecard-mobile-global.md` comprovam contratos/pilotos, mas dizem que Orçamentos/Rascunhos seriam migração futura; `mobile-orcamentos-rascunhos.md` e código atual substituem essa parte histórica.
- `mobile-documentos-pdf.md` declara expressamente que Orçamentos não foram migrados nessa entrega. Os testes de Pedido não completam essa lacuna por herança.
- `mobile-editor-pedidos.md`, precificações por faixa/lote/m², `mobile-total-bar.md`, `mobile-painel-pagamentos.md`, observações/ajustes/fluxo/status, WhatsApp, notificações e confirmações são evidências válidas de escopos específicos, não do App todo.
- `frontend-screen-pattern-*.md` frequentemente descreve a fundação desktop/#86 e estado anterior. O código/testes atuais prevalecem; não reescrever esses registros históricos nesta auditoria.
- Menções antigas a “validação visual manual pendente” **não são adotadas como pendência obrigatória** nesta auditoria, por orientação expressa do responsável.

## H. Plano mínimo para permitir encerramento

1. Resolver ou delimitar tecnicamente as rotas de Catálogo (A1/#141) e transversais (A2/#144), sem retirar critérios só para fechar.
2. Obter evidências específicas dos documentos de Orçamento/rotas legadas (A3/#142); só adaptar se critério real não atendido. Não exigir inspeção visual.
3. Corrigir stepper 360(A5/#145) e validar checkpoints/fluxo com testes existentes.
4. Isolar/corrigir teardown e poluição global dos testes (A4/A6), executar as 1960 specs em conjunto e confirmar build (#146).
5. Integrar as evidências documentais da #136 e desta auditoria à develop; atualizar o mapa #undefined do épico. Fechar histórias comprovadas na ordem da matriz após revisão humana.

A #153 pode seguir como pendência separada não bloqueante da fundação piloto, com seu escopo de evidência registrado; não é a única razão para manter #135 aberto. Nada nessa sequência foi implementado automaticamente nesta auditoria.
