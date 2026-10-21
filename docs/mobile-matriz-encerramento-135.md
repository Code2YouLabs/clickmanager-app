# Matriz de encerramento — épico #135

Data: 21/10/2026. Código:`7ef1c87`; árvore idêntica à develop remota após PR 155. Recomendações técnicas para revisão humana; **nenhuma issue/comentário foi alterada**. As notas de “FECHAR” não são afirmação de validação visual.

## Contagens das onze histórias

| Classificação | Quantidade | Issues |
|---|---:|---|
| Prontas para fechar | 5 | #137, #138(com #153 separada), #139, #140, #143 |
| Prontas após integração | 1 | #136(documentação local) |
| Com pendências técnicas | 2 | #145, #146 |
| Com escopo incompleto | 2 | #141, #144 |
| Aguardando evidência técnica | 1 | #142 |

**Tecnicamente concluídas: 6/11**; uma dessas ainda não tem sua documentação integrada. #153 é adicional às onze, não aumenta o denominador. Grupo E inclui #142 pela evidência faltante; as próprias tarefas de auditoria/documentação são #136/#146 e não são contadas novamente.

## Matriz obrigatória

| Issue | Status técnico | Critérios atendidos | Evidências | Pendências | Testes | Recomendação |
|---|---|---|---|---|---|---|
| [#136](https://github.com/Code2YouLabs/clickmanager-app/issues/136) | CONCLUÍDO | Inventário inicial completo em branch local; mapa/skin/padrões/riscos e atualização técnica atual. | 4b4521a / 0cdc184 / 4dce341; inventario-rotas.csv e inventario-superficies.csv | Integrar/resgatar 3 commits documentais e relatório atual; sem migração de código. | Coleta AST 309 rotas, 0 unresolved; validação de arquivos | FECHAR após integração documental |
| [#137](https://github.com/Code2YouLabs/clickmanager-app/issues/137) | CONCLUÍDO | Fundação canônica 760, PageCard/CardHeader/SectionCard, ações/estados/skin; diferenças de camada documentadas. | src/app/shared/responsive/mobile-foundation.ts; components/page-card, card-header, section-card; docs/mobile-fundacao-listagem-pedidos.md | Não confundir contratos aprovados com migração de todo consumidor legado. | 393 testes da fundação/layout/shared; build aprovado | FECHAR |
| [#138](https://github.com/Code2YouLabs/clickmanager-app/issues/138) | CONCLUÍDO | DataTable com cards/templates, busca/filtros draft, sort, progressive loading, retry/403, mesma coleção e piloto. | components/data-table; list-filter-bar; grafica/comercial/comercial-list; f7b32c2/f1625b3/0c72ffe | #153 separada; migrações residuais pertencem #141/#144. | Fundação 393 e operacional com cobertura das listagens; 23 clipboard isolados passam | FECHAR COM PENDÊNCIA SEPARADA |
| [#139](https://github.com/Code2YouLabs/clickmanager-app/issues/139) | CONCLUÍDO | SectionCard, painéis globais, TotalBar, inputs/validação, confirmação/toast e keyboard/foco testados. | components/section-card; mobile-total-bar; mobile-side-panel; dialog/confirm-dialog; shared/notifications | A4 é risco/validação global em #146; não significa todos os dialogs legados migrados. | Fundação 393 e transversais 676 aprovados; build aprovado | FECHAR |
| [#140](https://github.com/Code2YouLabs/clickmanager-app/issues/140) | CONCLUÍDO | Shell, menu autorizado/segmentos, foco, contexto de empresa, perfil, notificações, atalhos, ajuda e bottom nav. | layouts/full/full.component.*; mobile-navigation.ts; mobile-bottom-navigation.ts; 3926af1/7ef1c87; PR 155 | Não certifica dispositivo físico nem UI de troca de empresa inexistente. | FullComponent 29, mais testes de navegação/título no lote 393; desktop restaurado | FECHAR |
| [#141](https://github.com/Code2YouLabs/clickmanager-app/issues/141) | PARCIAL | Catálogo Gráfica e biblioteca adequados; cadastros e testes reais presentes. | pages/catalogo/produtos/catalogo-produto-list.component.ts; catalogo/categorias e marcas; cadastro-tecnico; deposito; inventário | A1: Catálogo novo Depósito, legados e alias genérico permanecem com tabelas/padrões próprios. | Testes Gráfica executados; não cobre paridade mobile integral do restante | MANTER ABERTA |
| [#142](https://github.com/Code2YouLabs/clickmanager-app/issues/142) | NÃO VERIFICADO | Núcleo Pedido/Orçamento/Rascunho, configurador, financeiro e documentos de Pedido têm implementação e testes. | pages/grafica/comercial/comercial-editor/list; documentos-pdf; orcamento-comercial-impressao/whatsapp-page.component.ts; /page/pedido/* | A3: abrangência dos documentos de Orçamento e fluxos/aliases legados não comprovada; não declarar quebra por ausência de teste. | Rodada operacional 739:737 passam, 2 falham em outros pontos; falta cobertura específica dos auxiliares | AGUARDAR EVIDÊNCIA TÉCNICA |
| [#143](https://github.com/Code2YouLabs/clickmanager-app/issues/143) | CONCLUÍDO | Kanban genérico, estados por coluna, touch delay, navegação por status e Mover pedido pelo mesmo fluxo/endpoint. | components/kanban-board; comercial-list.moverPedidoMobile/onPedidoDropped; primeiro-pedido tutorial; PR 154 | Gestos físicos não foram certificados; alternativa acessível e persistência são verificadas tecnicamente. | 11 testes Kanban no lote 393 e testes de movimentação/persistência na operação | FECHAR |
| [#144](https://github.com/Code2YouLabs/clickmanager-app/issues/144) | PARCIAL | Clientes, usuários/perfis, Meu Site, ClickLink/TV, empresa/config, assinatura, perfil, Suporte/Ajuda migrados. | funcionarios/listar-funcionarios; pessoas/folha; apps/fiscal; notificacoes mobileLayout; inventário | A2: RH/Folha/Fiscal/Storage/orçamento Depósito e notificações standalone ainda não comprovam migração integral. | Transversais 676 aprovados; não equivalem às telas não migradas | MANTER ABERTA |
| [#145](https://github.com/Code2YouLabs/clickmanager-app/issues/145) | PARCIAL | Jornadas/checkpoints/retomada, seleção em massa, boas-vindas, tutorial/spotlight e Ajuda existem/testados. | pages/onboarding-v 2/onboarding-flow.spec.ts: 333; shared/tutorial; primeiro-pedido; ajuda | A5: stepper do onboarding v 2 excede área útil em 360; falha técnica documentada e reproduzida. | Falha 306>294; histórico 303>298; não é pendência visual | MANTER ABERTA |
| [#146](https://github.com/Code2YouLabs/clickmanager-app/issues/146) | PARCIAL | Inventário/revisão/relatórios/matriz, testes e build produzidos nesta auditoria. | Este relatório, evidencias-testes.md, critérios e inventários; relatório de encerramento | A1–A7: domínios incompletos, abrangência não comprovada e suíte não verde. | Monolítica 1685/1960 aborta; partições 1958/1960 aprovados; build/tsc aprovados | MANTER ABERTA |

### Issue #153 — adicional

**PARCIAL / AGUARDAR EVIDÊNCIA TÉCNICA.** `50c584d` e `fa4dbca` já implementam reserva compartilhada e posicionamento PageCard/FAB; teste comprova clearance fora do card e permissões. Não há prova completa de último registro, Carregar mais e teclado nas combinações pedidas. Nenhuma inacessibilidade remanescente foi comprovada nesta auditoria. Manter separada como melhoria/evidência não bloqueante do piloto #138; não implementar aqui.

## Critérios originais por história

Abaixo, cada checkbox original é preservado. Evidência por issue remete à linha acima e ao [relatório técnico](mobile-auditoria-final-135.md); detalhes de cada rota nos CSVs. “CONCLUÍDO” é técnico no escopo da história, não certificação física/visual.

### #136

| Critério original | Resultado | Evidência / limite |
|---|---|---|
| App inteiro inventariado. | CONCLUÍDO | Coletor AST resolve 309 entradas em 21 arquivos, sem imports pendentes; CSVs incluem páginas e componentes contextuais. |
| Telas principais classificadas. | CONCLUÍDO | Inventário inicial classifica as superfícies por maturidade; o inventário atual registra estado e justificativa individual, sem importar o diagnóstico antigo como atual. |
| Skin e fundação existente auditadas. | CONCLUÍDO | Relatórios skin-e-fundacao/problemas-recorrentes da branch #136 e seção C da auditoria atual confrontam tokens, componentes, contratos e consumidores. |
| Problemas recorrentes agrupados por padrão. | CONCLUÍDO | Diagnóstico inicial agrupa tabelas largas, overflow, formulários, dialogs e ações; seção E atualiza os achados A1–A9. |
| Lista clara de componentes que devem ser consolidados. | CONCLUÍDO | Plano inicial de consolidação e CSV atual com 26 contratos, consumidores e riscos; nenhuma nova abstração foi implementada. |
| Ordem recomendada para as histórias seguintes. | CONCLUÍDO | Plano inicial de migração e ordem de fechamento abaixo preservam dependências entre fundação, migrações e regressão. |
| Nenhuma refatoração ampla misturada à auditoria. | CONCLUÍDO | Os três commits iniciais são documentais; o novo commit também contém somente docs. Integração documental ainda pendente. |

### #137

| Critério original | Resultado | Evidência / limite |
|---|---|---|
| Breakpoints consolidados. | CONCLUÍDO | mobile-foundation.ts e _mobile-foundation.scss usam 760px; faixas de shell/skin são explicitadas na seção C, sem prometer uniformização de toda media query. |
| Page layout/header responsivos padronizados. | CONCLUÍDO | PageCard/CardHeader/SectionCard oferecem slots e variantes; page-card.component.spec.ts verifica projeção e restauração do header desktop. |
| Ações principais/secundárias possuem comportamento mobile definido. | CONCLUÍDO | PageCard declara primaryAction/FAB e footerActions; testes verificam uma ação/handler, permissões e bloqueio durante saving. |
| Estados loading/erro/vazio seguem padrão único. | CONCLUÍDO | DataTable/Kanban centralizam loading/erro/vazio/403/retry; os testes dos componentes verificam precedência e bloqueios. |
| Componentes preservam a identidade visual existente. | CONCLUÍDO | Material, tokens e utilitários src/assets/scss continuam carregados em angular.json; sem segunda biblioteca mobile. Não é certificação visual. |
| Desktop não sofre regressão. | CONCLUÍDO | Testes de contratos desktop nos lotes aprovados preservam header, projeções e tabela; garantia limitada à fundação, não ao App inteiro. |
| Fundação validada em 360/390/430/768/desktop. | CONCLUÍDO | Specs da fundação/listagens/forms exercitam larguras mobile, limiar e restauração desktop; 768 pertence à apresentação desktop do conteúdo canônico. |
| Testes cobrindo comportamento estrutural sem depender de pixels. | CONCLUÍDO | Specs de projeção, estados, permissões, eventos e alternância de variantes passaram no lote de 393; não foram geradas imagens. |

### #138

| Critério original | Resultado | Evidência / limite |
|---|---|---|
| Existe padrão compartilhado de listagem responsiva. | CONCLUÍDO | DataTable + appDataTableItem + ListFilterBar; 21 consumidores diretos, com fallback legado explicitado no inventário. |
| Tabela desktop continua funcional. | CONCLUÍDO | data-table.component.spec.ts verifica colunas, ordenação, eventos e apresentação desktop; nenhum novo serviço de dados no componente. |
| Mobile possui apresentação legível sem overflow horizontal acidental. | CONCLUÍDO | Itens projetados substituem tabela no piloto mobile; testes estruturais de listagens verificam largura e acesso às ações. Não se estende aos consumidores sem template. |
| Busca e filtros funcionam por touch. | CONCLUÍDO | ListFilterBar abre painel com draft, Apply/Clear e cancelamento; busca do piloto informa a limitação aos registros carregados. |
| Ações secundárias podem ser agrupadas em menu quando necessário. | CONCLUÍDO | Ações de item usam menu Material e filtragem de permissões; seleção encaminha ao handler do domínio. |
| Estados loading/erro/vazio são reutilizados. | CONCLUÍDO | DataTable apresenta loading/erro/vazio/403 e retry compartilhados; contratos testados no lote de fundação. |
| Nenhuma regra de dados foi duplicada entre desktop/mobile. | CONCLUÍDO | ComercialList mantém coleção/serviço/paginação para ambas as apresentações; progressiveState não consulta API nem mantém coleção paralela. |
| Testes cobrindo as duas apresentações. | CONCLUÍDO | Specs DataTable/ListFilterBar e listagens exercitam desktop/mobile, busca, filtros e progressão. #153 permanece separada e sem aceite integral. |

### #139

| Critério original | Resultado | Evidência / limite |
|---|---|---|
| Padrão de formulário responsivo definido e reutilizável. | CONCLUÍDO | SectionCard mantém controles ao recolher; inputs existentes e ClienteCreateForm são reutilizados por formulários reais. |
| Padrão de ações/footer definido. | CONCLUÍDO | MobileTotalBar e PageCard footerActions definem submit/cancelamento, reserveSpace, disabled/saving e ação secundária. |
| Dialogs possuem comportamento mobile coerente. | CONCLUÍDO | openMobileSidePanel preserva MatDialogRef e configura foco, fechamento, tamanho e safe-area; confirmação responsiva usa fundação existente. |
| Inputs e seletores são operáveis por touch. | CONCLUÍDO | Inputs/seletores Material mantêm controles e handlers; seleção/cancelamento têm testes. A exceção NG0205 de conjunto fica registrada em #146, sem atribuir causa não isolada. |
| Nenhum conteúdo essencial fica fora da viewport. | CONCLUÍDO | TotalBar acompanha visualViewport e âncora; painel respeita área útil/scroll. Testes estruturais cobrem os contratos globais, sem certificar todos os dialogs legados. |
| Validado em 360/390/430/768/desktop. | CONCLUÍDO | Specs de formulários consumidores e rodapé cobrem mobile/limiar/desktop; lote de fundação aprovado e limites de teclado físico explícitos. |
| Testes dos comportamentos principais. | CONCLUÍDO | Testes de foco, resize/teclado, cancelamento, submit único e cleanup do rodapé passaram; fundação 393 e transversais 676 aprovados. |

### #140

| Critério original | Resultado | Evidência / limite |
|---|---|---|
| Navegação principal utilizável em 360px. | CONCLUÍDO | full.component.spec.ts testa os cinco destinos atuais em 360/390/430px, permissões e rotas; o menu completo permanece no hambúrguer. |
| Header não estoura horizontalmente. | CONCLUÍDO | Testes estruturais de shell verificam composição em larguras mobile; título e ações têm limites globais no header. |
| Troca de empresa/perfil/Ajuda continuam acessíveis. | CONCLUÍDO | Perfil e Ajuda preservam destinos; testes observam troca de contexto de empresa/segmento e ignoram cargas antigas. Não se afirma existir um seletor de empresa adicional não localizado no desktop. |
| Menu abre/fecha corretamente por touch. | CONCLUÍDO | Spec verifica clique, backdrop, Escape, grupos/submenus, trap de Tab e retorno de foco; não há dependência de hover para abrir. |
| Conteúdo usa corretamente a viewport disponível. | CONCLUÍDO | Shell define área útil, scroll e offsets de navegação/safe-area; TotalBar mede a âncora real em seus consumidores. |
| Sem scroll horizontal estrutural. | CONCLUÍDO | Testes de distribuição mobile e CSS global limitam o shell; overflow residual de conteúdo pertence às migrações, não é ocultado pelo shell. |
| Testes dos comportamentos principais e regressão desktop. | CONCLUÍDO | 29 testes FullComponent mais specs de navegação/título no lote 393; contrato desktop com header/sidebar/breadcrumbs preservado. |

### #141

| Critério original | Resultado | Evidência / limite |
|---|---|---|
| Todas as telas de Catálogo inventariadas nesta história foram migradas. | PARCIAL | Gráfica migrada; Catálogo novo e cadastros-técnicos/Depósito ainda têm padrões locais. Rotas concretas estão no inventário (A1). |
| Nenhuma listagem depende de tabela larga em 360–430px. | PARCIAL | catalogo-produto-list.component.ts mantém nove colunas e table-wrap overflow:auto, sem appDataTableItem/mobile alternativo. |
| CRUDs são operáveis por touch. | NÃO VERIFICADO | CRUDs Gráfica têm testes; a evidência não cobre operação integral dos CRUDs Depósito/aliases em mobile. |
| Ações principais são evidentes. | PARCIAL | PageCard/FAB e ações contextuais existem em Gráfica; adoção não uniforme nos outros cadastros. |
| Filtros e busca seguem o padrão comum. | PARCIAL | ListFilterBar nos novos consumidores; Catálogo/legados mantêm filtros e busca locais. |
| Desktop permanece sem regressão. | NÃO VERIFICADO | Testes desktop dos consumidores migrados passaram; não constituem cobertura de regressão completa dos cadastros restantes. |
| Validação em 360/390/430/768/desktop. | PARCIAL | Há testes estruturais Gráfica; a matriz de todas as entidades/rotas reais não está completa. |

### #142

| Critério original | Resultado | Evidência / limite |
|---|---|---|
| Fluxo de criação de Pedido utilizável integralmente em celular. | CONCLUÍDO (núcleo novo) | Testes do núcleo ComercialEditor/List e configurador; não estender essa evidência automaticamente a documentos e aliases legados (A3). |
| Rascunhos e Orçamentos utilizáveis em celular. | CONCLUÍDO (núcleo novo) | Testes do núcleo ComercialEditor/List e configurador; não estender essa evidência automaticamente a documentos e aliases legados (A3). |
| Valores e ações finais permanecem visíveis. | CONCLUÍDO (núcleo novo) | Testes do núcleo ComercialEditor/List e configurador; não estender essa evidência automaticamente a documentos e aliases legados (A3). |
| Configuradores não estouram viewport. | CONCLUÍDO (núcleo novo) | Testes do núcleo ComercialEditor/List e configurador; não estender essa evidência automaticamente a documentos e aliases legados (A3). |
| Teclado não impede finalizar operação. | CONCLUÍDO (núcleo novo) | Testes do núcleo ComercialEditor/List e configurador; não estender essa evidência automaticamente a documentos e aliases legados (A3). |
| Listagens seguem padrão responsivo. | CONCLUÍDO (núcleo novo) | Testes do núcleo ComercialEditor/List e configurador; não estender essa evidência automaticamente a documentos e aliases legados (A3). |
| Validação em 360/390/430/768/desktop. | NÃO VERIFICADO | Sem evidência suficiente de todas as rotas e documentos; não é exigida inspeção visual. |

### #143

| Critério original | Resultado | Evidência / limite |
|---|---|---|
| Kanban operável em 360–430px. | CONCLUÍDO | kanban-board.component.spec.ts verifica navegação por coluna, estados e ação mobile; CSS mantém quadro com scroll intencional. |
| Cards legíveis e ações acessíveis. | CONCLUÍDO | Cards projetados e ações por botão/menu preservam texto e permissões; teste de clique com acessibilidade por botão. |
| DnD touch funciona quando suportado. | CONCLUÍDO | CDK opt-in, dragStartDelay touch e eventos estão implementados/testados; não se afirma certificação do gesto em hardware físico. |
| Existe alternativa clara à movimentação por drag no mobile. | CONCLUÍDO | ComercialList oferece Mover pedido e transições autorizadas; não depende exclusivamente de drag. |
| Mesma regra de negócio usada nos dois caminhos. | CONCLUÍDO | Mover reentra em onPedidoDragStarted/onPedidoDropped/validarEPersistirMovimentoPedido, com revalidação e rollback existentes. |
| Tutorial Primeiro Pedido continua compatível. | CONCLUÍDO | Serviço/targets do Primeiro Pedido e specs de movimento mantêm checkpoints e conclusão; não houve walkthrough visual. |
| Desktop sem regressão. | CONCLUÍDO | 11 testes Kanban cobrem drag opt-in, disabled, drop entre/na mesma coluna e ausência de mutação local indevida. |

### #144

| Critério original | Resultado | Evidência / limite |
|---|---|---|
| Todas as telas restantes da auditoria possuem responsável/resultado. | CONCLUÍDO | Inventário atual atribui issue/estado/justificativa a todas as superfícies, inclusive NÃO VERIFICADO; resultado não significa migração concluída. |
| Listas e cadastros seguem os padrões canônicos. | PARCIAL | Clientes e várias áreas usam a fundação; Funcionários/Folha/Fiscal e aliases conservam tabelas/padrões próprios (A2). |
| Nenhuma tela importante fica inutilizável abaixo de 430px. | PARCIAL | Dialog de competência mantém min-width:360px sem override; tabelas largas e composição standalone de notificações impedem garantia global. |
| Ações, filtros e dialogs funcionam por touch. | PARCIAL | 676 testes transversais passaram nos módulos migrados; /apps/notificacoes mantém mobileLayout=false e os resíduos não estão integralmente cobertos. |
| Desktop continua funcional. | NÃO VERIFICADO | Contratos desktop dos módulos migrados passaram; evidência não certifica todas as telas transversais. |
| Validação em 360/390/430/768/desktop. | PARCIAL | Existem matrizes 360/390/430 e desktop nos migrados; cobertura de RH/Folha/Fiscal/Storage e auxiliares é insuficiente. |

### #145

| Critério original | Resultado | Evidência / limite |
|---|---|---|
| Onboarding completo utilizável em 360–430px. | PARCIAL | onboarding-flow.spec.ts:333 falha no stepper em 360px: scrollWidth 306 excede limite 294; mesma asserção já documentada com outras medidas. |
| Seleção em massa de produtos é visível e operável. | CONCLUÍDO | Seleção em massa e marcar todos possuem handlers/testes; a falha do stepper não prova quebra dessa operação. |
| Boas-vindas cabe corretamente na viewport. | CONCLUÍDO | Boas-vindas utiliza painel global com área útil e ações preservadas; testes do onboarding exercitam seu comportamento mobile. |
| Popovers usam posicionamento responsivo. | CONCLUÍDO | TutorialOverlay/OnboardingTour e serviços implementam cálculo responsivo, targets e atualização; testes dos contratos executados. |
| Conteúdo relevante permanece visível durante passos. | PARCIAL | Foco/scroll/targets têm evidências, mas a falha estrutural do onboarding impede garantia de todo o fluxo. |
| Central de Ajuda é utilizável por touch. | CONCLUÍDO | Ajuda usa fundação, busca e catálogo com ações Iniciar/Continuar/Refazer; testes transversais aprovados. |
| Tutorial Primeiro Pedido funciona do início ao fim no mobile. | CONCLUÍDO | Testes de estado/checkpoints/targets/movimento cobrem cliente, item, revisão, criação, Kanban e conclusão; não é prova física end-to-end. |
| Desktop sem regressão. | NÃO VERIFICADO | Testes de contratos desktop executados, mas a suíte operacional não está verde; a falha em 360px não demonstra regressão desktop. |

### #146

| Critério original | Resultado | Evidência / limite |
|---|---|---|
| Todas as telas inventariadas foram reavaliadas. | PARCIAL | Todas receberam resultado no inventário; 138 superfícies ainda NÃO VERIFICADO por insuficiência de evidência, sem aprovação automática por CSS. |
| Nenhuma tela principal permanece QUEBRADA/RUIM em mobile. | PARCIAL | Há lacunas concretas em Catálogo/RH/Folha/notificações e falha estrutural de onboarding; não é garantia global de usabilidade. |
| Overflow horizontal estrutural eliminado. | PARCIAL | Tabelas operacionais residuais e stepper de onboarding mantêm achados estruturais A1/A2/A5. |
| Fluxos principais funcionam por touch. | PARCIAL | Núcleo e módulos migrados têm testes; abrangência dos auxiliares e legados ainda não comprovada (A3). |
| Skin permanece consistente. | CONCLUÍDO | Reutilização técnica da skin/tokens/Material confirmada, sem biblioteca concorrente; consistência estritamente visual não auditada por decisão do responsável. |
| Desktop validado sem regressões relevantes. | NÃO VERIFICADO | Contratos desktop passaram nos lotes pertinentes; NG0205 e interferência de clipboard impedem declarar regressão integral aprovada. |
| Pendências restantes estão documentadas e justificadas. | CONCLUÍDO | Achados A1–A9 classificados com impacto, issue e menor encaminhamento; ClickTV funcional explicitamente fora do escopo. |
| Definition of Done do épico #135 verificada. | PARCIAL | DoD confrontada com o código e critérios originais; migrações/evidências/testes pendentes impedem seu cumprimento, embora a auditoria esteja entregue. |

## Matriz literal dos 18 critérios de aceite do épico (§27)

| Critério original | Resultado | Evidência / pendência |
|---|---|---|
| existir inventário completo das telas do App; | CONCLUÍDO localmente | 309 rotas/264 superfícies com fontes e estado; integração documental pendente. |
| existir um padrão responsivo canônico documentado pelo próprio código/componentes; | CONCLUÍDO | Seção C, contratos e consumidores; fundação 393 aprovada. |
| breakpoints e comportamento estejam consolidados; | CONCLUÍDO na fundação | 760px TS/SCSS e faixas legadas de shell documentadas. |
| a skin existente seja preservada como identidade visual; | CONCLUÍDO técnico | Tokens/Material/assets/scss preservados; sem inspeção visual. |
| listas/tabelas tenham estratégia mobile padronizada; | CONCLUÍDO fundação / PARCIAL adoção | DataTable/templates; Catálogo e RH residuais A1/A2. |
| filtros tenham estratégia mobile padronizada; | CONCLUÍDO fundação / PARCIAL adoção | ListFilterBar e painel; filtros locais residuais A1/A2. |
| formulários e dialogs tenham padrão responsivo; | CONCLUÍDO fundação / PARCIAL adoção | SectionCard/painéis/TotalBar; dialogs residuais A2 e risco A4. |
| navegação global funcione bem em celular; | CONCLUÍDO técnico | FullComponent, rotas/permissões e composição em 360/390/430 testados. |
| Catálogo esteja migrado; | PARCIAL | A1/#141: Gráfica migrada, demais rotas concretas incompletas. |
| Comercial esteja migrado; | NÃO VERIFICADO integralmente | A3/#142: núcleo testado; documentos de Orçamento/aliases sem prova suficiente. |
| Kanban seja utilizável por touch e tenha alternativa à movimentação quando necessário; | CONCLUÍDO técnico | CDK opt-in + Mover pelo mesmo fluxo; gesto físico não certificado. |
| Clientes/Pessoas/módulos restantes estejam migrados; | PARCIAL | A2/#144: RH/Folha/Fiscal/notificações standalone e auxiliares. |
| onboarding/tutorial/Ajuda funcionem corretamente em mobile; | PARCIAL | A5/#145: falha de stepper 360; tutorial/Ajuda possuem testes. |
| telas funcionem entre 360px e desktop sem regressões relevantes; | PARCIAL | Suíte não verde e cobertura incompleta dos legados A1–A6. |
| não exista dependência estrutural de scroll horizontal para operação normal; | PARCIAL | Tabelas operacionais residuais e stepper; scroll intencional Kanban não conta como defeito. |
| não existam múltiplos padrões concorrentes para o mesmo tipo de tela; | PARCIAL | Catálogo/RH/documentos de Orçamento/notificações mantêm composições concorrentes relevantes. |
| componentes compartilhados sejam a regra, não a exceção; | PARCIAL no App inteiro | Adoção múltipla comprovada, sem certificar 138 superfícies NÃO VERIFICADO. |
| uma auditoria final confirme que as telas principais seguem o padrão. | PARCIAL | Auditoria entregue; achados impedem confirmar todas as telas principais no padrão. |

## Dimensões complementares solicitadas na auditoria

O texto dos critérios do §27 está transcrito em [fontes-e-criterios.md](mobile-auditoria-final-135/fontes-e-criterios.md). A matriz abaixo acrescenta dimensões pedidas pelo responsável, sem remover critérios originais.

| Critério do épico / dimensão | Evidência | Resultado | Pendência |
|---|---|---|---|
| Inventário completo do App | 309 rotas, 202 páginas, 58 dialogs; coletor AST, CSV de acesso/fontes e inventário inicial local | CONCLUÍDO localmente | Integrar documentação #136 e auditoria atual |
| Fundação responsiva canônica | PageCard/CardHeader/SectionCard e contratos documentados, 393 testes | CONCLUÍDO (fundação) | Adoção residual pertence às migrações |
| Breakpoints/containers | 760 TS/SCSS canônico; shell/tutorial usam faixas legadas justificadas | CONCLUÍDO na fundação | Não é unificação de toda media query local |
| Skin/identidade | Material/tokens/assets/scss e componentes existentes; sem nova biblioteca | CONCLUÍDO técnico | Contraste/consistência estritamente visual não auditados por decisão expressa |
| PageCard e ações | Cabeçalho compacto/contextual/FAB, formState/footer, permissões | CONCLUÍDO | #153 separada |
| Listas/tabelas | DataTable+item templates, mesma coleção e paginação | CONCLUÍDO fundação / PARCIAL adoção | A1/A2 |
| Filtros | ListFilterBar draft/apply/clear e painel global | CONCLUÍDO fundação / PARCIAL adoção | Filtros próprios de rotas antigas A1/A2 |
| Formulários | SectionCard/inputs/TotalBar, submit/reset/keyboard | CONCLUÍDO fundação / PARCIAL adoção | A2 e risco AutoComplete A4 |
| Dialogs/ações fixas/toasts | Helper global, MatDialogRef/foco/safe-area/visualViewport, confirmação e toast | CONCLUÍDO fundação / PARCIAL adoção | Dialogs legados A2; testes de conjunto A4/A6 |
| Navegação global | FullComponent, menu autorizado, Atalhos/perfil/notificações/Ajuda, bottom nav | CONCLUÍDO técnico | Não certifica UI de troca de empresa não localizada |
| Catálogo | Gráfica e biblioteca migrados; tabelas do Catálogo novo e legados permanecem | PARCIAL | A1/#141 |
| Comercial | Núcleo novo de 3 entidades/configurador/financeiro testado | NÃO VERIFICADO na abrangência integral | A3/#142, documentos Orçamento/aliases |
| Kanban touch/alternativa | CDK com delay e ação Mover pelo mesmo handler/endpoint, estados e testes | CONCLUÍDO técnico | Gesto físico não auditado; não vira pendência visual |
| Clientes/Pessoas/restantes | Clientes e várias áreas migradas; RH/Folha/Fiscal/standalone notificações não | PARCIAL | A2/#144 |
| Onboarding | Estado, retomada, marcar todos e boas-vindas existentes | PARCIAL | A5/#145 |
| Tutorial/Ajuda | Targets, scroll/foco, checkpoint e Iniciar/Continuar/Refazer com testes | CONCLUÍDO técnico | Não é walkthrough/dispositivo físico |
| Acessibilidade | aria/labels, botões, MatDialog/CDK, foco e estados de disabled testados | PARCIAL no App inteiro | Ausência de cobertura completa nos legados; não há certificado global de contraste/leitor de tela |
| Estados loading/erro/vazio | Compartilhados em tabela/quadro/PDF e estados de domínio | CONCLUÍDO fundação / PARCIAL adoção | A1/A2 e rotas NÃO VERIFICADO |
| Reuso/sem padrões concorrentes | 80 consumidores PageCard, 87 SectionCard, 21 DataTable, 39 TotalBar | PARCIAL globalmente | Há concorrência real em Catálogo/RH/Orçamento/notificações standalone |
| Sem dependência estrutural de scroll horizontal | Listas novas com cards; Kanban/papel têm scroll intencional | PARCIAL | Tabelas operacionais residuais A1/A2 e stepper A5 |
| Regressão desktop | Testes de contratos/render/handlers desktop passam nas partições | PARCIAL | Suíte completa não verde; não há garantia integral A4/A6 |
| Testes/build/auditoria final | 1960 testes particionados, 1958 aprovados, 2 falhas; build/tsc aprovados | PARCIAL | A4/A5/A6 e conclusões #146 |
| Critérios estritamente visuais / §25 | Não executados por orientação expressa do responsável | NÃO AUDITADO VISUALMENTE | Não criar obrigação de screenshots ou nova aprovação visual |

## Ordem proposta e respostas obrigatórias

1. **Grupo A —5:** revisar e fechar #137, #138(com #153 separada), #139, #140, #143; commits de implementação já estão em develop.
2. **Grupo B —1:** integrar as evidências documentais #136 (três commits locais ou resgate equivalente sem perder histórico) e desta auditoria; então fechar #136.
3. **Grupo C —2:** corrigir falha técnica do onboarding #145; isolar/restaurar teardown/clipboard e validar a regressão da #146. A #146 só fecha após as demais lacunas resolvidas.
4. **Grupo D —2:** completar escopos Catálogo #141 e transversais #144 conforme rotas reais.
5. **Grupo E —1:** obter evidência técnica dos documentos/aliases da #142; adaptar somente onde existir critério não atendido.
6. Atualizar o mapa #undefined no #135. Só depois reavaliar #146 e o encerramento do épico.

- **Quantas concluídas?6/11**, sendo 5 prontas na develop e 1 documental local.
- **Quantas só integração?1 (#136)**; não confundir com os 6 commits ClickTV fora do épico.
- **Quantas pendências reais?5**: 2 técnicas, 2 escopo e 1 suficiência de evidência.
- **Bloqueantes:** A1–A7 para suas histórias/épico; não são pedidos de aprovação visual.
- **#153 bloqueia?** Não a fundação piloto #138; está separada e sem prova completa para fechar. Ela não é o único impedimento do épico.
- **Módulos importantes descobertos?** Catálogo novo/legado Depósito, Pessoas/Folha/Fiscal, standalone notificações e auxiliares comerciais; Storage/rotas de exemplo têm resultado NÃO VERIFICADO explícito.
- **Fechar #135 agora?Não.** Sequência mínima acima; publicar/fechar somente após revisão humana. Não foi preparado texto afirmando encerramento do épico.
