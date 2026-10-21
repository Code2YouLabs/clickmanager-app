# Fontes GitHub e critérios originais

Consulta somente leitura em 21/10/2026. Issues e PRs não foram alterados. As transcrições abaixo são os critérios originais; não foram reescritos para permitir fechamento.

## #135 — [P1][EPIC] Experiência Mobile e Responsividade do ClickManager

https://github.com/Code2YouLabs/clickmanager-app/issues/135
Estado consultado: open; atualização GitHub: 2026-10-13T18:52:11Z; comentários: 0.

# 27. Critérios de aceite do épico

O épico poderá ser considerado concluído quando:

- [ ] existir inventário completo das telas do App;
- [ ] existir um padrão responsivo canônico documentado pelo próprio código/componentes;
- [ ] breakpoints e comportamento estejam consolidados;
- [ ] a skin existente seja preservada como identidade visual;
- [ ] listas/tabelas tenham estratégia mobile padronizada;
- [ ] filtros tenham estratégia mobile padronizada;
- [ ] formulários e dialogs tenham padrão responsivo;
- [ ] navegação global funcione bem em celular;
- [ ] Catálogo esteja migrado;
- [ ] Comercial esteja migrado;
- [ ] Kanban seja utilizável por touch e tenha alternativa à movimentação quando necessário;
- [ ] Clientes/Pessoas/módulos restantes estejam migrados;
- [ ] onboarding/tutorial/Ajuda funcionem corretamente em mobile;
- [ ] telas funcionem entre 360px e desktop sem regressões relevantes;
- [ ] não exista dependência estrutural de scroll horizontal para operação normal;
- [ ] não existam múltiplos padrões concorrentes para o mesmo tipo de tela;
- [ ] componentes compartilhados sejam a regra, não a exceção;
- [ ] uma auditoria final confirme que as telas principais seguem o padrão.

---


## #136 — [P1][MOBILE] Auditar responsividade e inventariar todas as telas do App

https://github.com/Code2YouLabs/clickmanager-app/issues/136
Estado consultado: open; atualização GitHub: 2026-10-13T18:51:49Z; comentários: 0.

## Critérios de aceite

- [ ] App inteiro inventariado.
- [ ] Telas principais classificadas.
- [ ] Skin e fundação existente auditadas.
- [ ] Problemas recorrentes agrupados por padrão.
- [ ] Lista clara de componentes que devem ser consolidados.
- [ ] Ordem recomendada para as histórias seguintes.
- [ ] Nenhuma refatoração ampla misturada à auditoria.


## #137 — [P1][MOBILE] Consolidar fundação responsiva e padrões da skin

https://github.com/Code2YouLabs/clickmanager-app/issues/137
Estado consultado: open; atualização GitHub: 2026-10-13T18:51:51Z; comentários: 0.

## Critérios de aceite

- [ ] Breakpoints consolidados.
- [ ] Page layout/header responsivos padronizados.
- [ ] Ações principais/secundárias possuem comportamento mobile definido.
- [ ] Estados loading/erro/vazio seguem padrão único.
- [ ] Componentes preservam a identidade visual existente.
- [ ] Desktop não sofre regressão.
- [ ] Fundação validada em 360/390/430/768/desktop.
- [ ] Testes cobrindo comportamento estrutural sem depender de pixels.


## #138 — [P1][MOBILE] Consolidar padrão responsivo de Lista, Tabela e Filtros

https://github.com/Code2YouLabs/clickmanager-app/issues/138
Estado consultado: open; atualização GitHub: 2026-10-13T18:51:52Z; comentários: 0.

## Critérios de aceite

- [ ] Existe padrão compartilhado de listagem responsiva.
- [ ] Tabela desktop continua funcional.
- [ ] Mobile possui apresentação legível sem overflow horizontal acidental.
- [ ] Busca e filtros funcionam por touch.
- [ ] Ações secundárias podem ser agrupadas em menu quando necessário.
- [ ] Estados loading/erro/vazio são reutilizados.
- [ ] Nenhuma regra de dados foi duplicada entre desktop/mobile.
- [ ] Testes cobrindo as duas apresentações.


## #139 — [P1][MOBILE] Consolidar padrão responsivo de Formulários, Dialogs e Ações

https://github.com/Code2YouLabs/clickmanager-app/issues/139
Estado consultado: open; atualização GitHub: 2026-10-13T18:51:54Z; comentários: 0.

## Critérios de aceite

- [ ] Padrão de formulário responsivo definido e reutilizável.
- [ ] Padrão de ações/footer definido.
- [ ] Dialogs possuem comportamento mobile coerente.
- [ ] Inputs e seletores são operáveis por touch.
- [ ] Nenhum conteúdo essencial fica fora da viewport.
- [ ] Validado em 360/390/430/768/desktop.
- [ ] Testes dos comportamentos principais.

Relacionada ao épico #135.

## #140 — [P1][MOBILE] Adequar shell e navegação global para celular

https://github.com/Code2YouLabs/clickmanager-app/issues/140
Estado consultado: open; atualização GitHub: 2026-10-13T18:51:56Z; comentários: 0.

## Critérios de aceite

- [ ] Navegação principal utilizável em 360px.
- [ ] Header não estoura horizontalmente.
- [ ] Troca de empresa/perfil/Ajuda continuam acessíveis.
- [ ] Menu abre/fecha corretamente por touch.
- [ ] Conteúdo usa corretamente a viewport disponível.
- [ ] Sem scroll horizontal estrutural.
- [ ] Testes dos comportamentos principais e regressão desktop.

Relacionada ao épico #135.

## #141 — [P1][MOBILE] Migrar Catálogo para o padrão responsivo canônico

https://github.com/Code2YouLabs/clickmanager-app/issues/141
Estado consultado: open; atualização GitHub: 2026-10-13T18:51:58Z; comentários: 0.

## Critérios de aceite

- [ ] Todas as telas de Catálogo inventariadas nesta história foram migradas.
- [ ] Nenhuma listagem depende de tabela larga em 360–430px.
- [ ] CRUDs são operáveis por touch.
- [ ] Ações principais são evidentes.
- [ ] Filtros e busca seguem o padrão comum.
- [ ] Desktop permanece sem regressão.
- [ ] Validação em 360/390/430/768/desktop.

Relacionada ao épico #135.

## #142 — [P1][MOBILE] Migrar Comercial para o padrão responsivo canônico

https://github.com/Code2YouLabs/clickmanager-app/issues/142
Estado consultado: open; atualização GitHub: 2026-10-13T18:52:00Z; comentários: 0.

## Critérios de aceite

- [ ] Fluxo de criação de Pedido utilizável integralmente em celular.
- [ ] Rascunhos e Orçamentos utilizáveis em celular.
- [ ] Valores e ações finais permanecem visíveis.
- [ ] Configuradores não estouram viewport.
- [ ] Teclado não impede finalizar operação.
- [ ] Listagens seguem padrão responsivo.
- [ ] Validação em 360/390/430/768/desktop.

Relacionada ao épico #135.

## #143 — [P1][MOBILE] Adequar Kanban para touch e uso em celular

https://github.com/Code2YouLabs/clickmanager-app/issues/143
Estado consultado: open; atualização GitHub: 2026-10-13T18:52:03Z; comentários: 0.

## Critérios de aceite

- [ ] Kanban operável em 360–430px.
- [ ] Cards legíveis e ações acessíveis.
- [ ] DnD touch funciona quando suportado.
- [ ] Existe alternativa clara à movimentação por drag no mobile.
- [ ] Mesma regra de negócio usada nos dois caminhos.
- [ ] Tutorial Primeiro Pedido continua compatível.
- [ ] Desktop sem regressão.

Relacionada ao épico #135.

## #144 — [P1][MOBILE] Migrar Clientes, Pessoas e módulos transversais para mobile

https://github.com/Code2YouLabs/clickmanager-app/issues/144
Estado consultado: open; atualização GitHub: 2026-10-13T18:52:05Z; comentários: 0.

## Critérios de aceite

- [ ] Todas as telas restantes da auditoria possuem responsável/resultado.
- [ ] Listas e cadastros seguem os padrões canônicos.
- [ ] Nenhuma tela importante fica inutilizável abaixo de 430px.
- [ ] Ações, filtros e dialogs funcionam por touch.
- [ ] Desktop continua funcional.
- [ ] Validação em 360/390/430/768/desktop.

Relacionada ao épico #135.

## #145 — [P1][MOBILE] Adequar Onboarding, Tutorial e Central de Ajuda para mobile

https://github.com/Code2YouLabs/clickmanager-app/issues/145
Estado consultado: open; atualização GitHub: 2026-10-13T18:52:07Z; comentários: 0.

## Critérios de aceite

- [ ] Onboarding completo utilizável em 360–430px.
- [ ] Seleção em massa de produtos é visível e operável.
- [ ] Boas-vindas cabe corretamente na viewport.
- [ ] Popovers usam posicionamento responsivo.
- [ ] Conteúdo relevante permanece visível durante passos.
- [ ] Central de Ajuda é utilizável por touch.
- [ ] Tutorial Primeiro Pedido funciona do início ao fim no mobile.
- [ ] Desktop sem regressão.

Relacionada ao épico #135.

## #146 — [P1][MOBILE] Fazer auditoria final mobile e regressão desktop

https://github.com/Code2YouLabs/clickmanager-app/issues/146
Estado consultado: open; atualização GitHub: 2026-10-13T18:52:09Z; comentários: 0.

## Critérios de aceite

- [ ] Todas as telas inventariadas foram reavaliadas.
- [ ] Nenhuma tela principal permanece QUEBRADA/RUIM em mobile.
- [ ] Overflow horizontal estrutural eliminado.
- [ ] Fluxos principais funcionam por touch.
- [ ] Skin permanece consistente.
- [ ] Desktop validado sem regressões relevantes.
- [ ] Pendências restantes estão documentadas e justificadas.
- [ ] Definition of Done do épico #135 verificada.


## #153 — [Mobile] Garantir que FAB não encubra registros e ações nas listagens

https://github.com/Code2YouLabs/clickmanager-app/issues/153
Estado consultado: open; atualização GitHub: 2026-10-16T18:57:19Z; comentários: 0.

## Contexto
Épico #135 (experiência mobile). A fundação compartilhada do `PageCard` exibe a ação principal como FAB acima da navegação inferior. Na lista de Pedidos, o FAB pode aparecer visualmente sobre cards e suas ações durante a rolagem.

## Objetivo (posterior, não implementar agora)
Ajustar globalmente o posicionamento/reserva de espaço da ação flutuante, sem soluções locais específicas de Pedidos, para que todos os consumidores do `PageCard` possam alcançar o último item, as ações e o botão `Carregar mais` sem obstrução.

## Critérios de aceite
- Último item, seus botões e `Carregar mais` podem ser exibidos e acionados sem serem encobertos pelo FAB.
- FAB continua acessível acima da navegação inferior, respeitando safe-area e diferentes alturas/larguras de tela.
- Funciona com lista curta/longa, estado vazio, carregamento progressivo e teclado virtual.
- Contrato reutilizável por Pedidos, Orçamentos, Rascunhos e demais consumidores do `PageCard`.
- Desktop, permissões, handlers e dados inalterados.
- Testes automatizados pertinentes e build, sem exigir testes visuais (validação manual pelo responsável).

## Observações
Registrar para implementação futura; não misturar com os ajustes atuais do DataTable. Relacionado a #135 e #138.

## Correção documental preparada para #135

No §31, substituir as onze referências de histórias `#undefined`, na ordem, por **#136, #137, #138, #139, #140, #141, #142, #143, #144, #145, #146**. Repetir os mesmos números no grafo; `A auditoria #undefined` corresponde a #136. Nenhuma alteração foi publicada.

## PRs relacionados

| PR | Merge em develop | Merge commit | Body/comentários/reviews |
|---|---|---|---|
| [#149](https://github.com/Code2YouLabs/clickmanager-app/pull/149) | 2026-10-15T11:17:00Z | `b558ccc` | Descrição vazia; discussão, comentários de revisão e reviews consultados: 0. |
| [#150](https://github.com/Code2YouLabs/clickmanager-app/pull/150) | 2026-10-15T18:25:01Z | `e6eee4e` | Descrição vazia; discussão, comentários de revisão e reviews consultados: 0. |
| [#151](https://github.com/Code2YouLabs/clickmanager-app/pull/151) | 2026-10-15T18:39:28Z | `c623050` | Descrição vazia; discussão, comentários de revisão e reviews consultados: 0. |
| [#152](https://github.com/Code2YouLabs/clickmanager-app/pull/152) | 2026-10-16T13:17:12Z | `29881c9` | Descrição vazia; discussão, comentários de revisão e reviews consultados: 0. |
| [#154](https://github.com/Code2YouLabs/clickmanager-app/pull/154) | 2026-10-20T13:08:31Z | `4a095dd` | Descrição vazia; discussão, comentários de revisão e reviews consultados: 0. |
| [#155](https://github.com/Code2YouLabs/clickmanager-app/pull/155) | 2026-10-21T13:47:24Z | `6fecc79` | Descrição vazia; discussão, comentários de revisão e reviews consultados: 0. |
| [#133](https://github.com/Code2YouLabs/clickmanager-app/pull/133) | 2026-10-13T17:38:54Z | `49290c7` | Descrição vazia; discussão, comentários de revisão e reviews consultados: 0. |
