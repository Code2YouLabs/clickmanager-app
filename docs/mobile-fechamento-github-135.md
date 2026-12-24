# Textos preparados para GitHub — épico #135

**Rascunhos locais, não publicados.** Auditoria em 21/10/2026 sobre código 7ef1c87, já integrado em develop pelo [PR155](https://github.com/Code2YouLabs/clickmanager-app/pull/155). Referências de arquivo são relativas ao repositório. Os textos podem citar estes relatórios após integração documental; não presumem que o commit novo já foi publicado.

## #136 — somente após integração documental

> Auditoria inicial localizada na branch `feature/136-auditoria-responsividade-mobile`, commits 4b4521a/0cdc184/4dce341, com inventário, skin, riscos e plano de migração. A auditoria final atualiza a coleta para 309 rotas, 202 páginas e 58 dialogs contextualizados, sem alterações de implementação. Evidências: `docs/mobile-auditoria-final-135.md` e CSVs anexos. Build/tsc aprovados; falhas da suíte estão registradas, não ocultadas. Recomendo fechar esta história **após integrar a documentação inicial e a atualização**, preservando as pendências de migração nas histórias próprias.

## #137 — fundação

> Fundação responsiva consolidada em PageCard/CardHeader/SectionCard, breakpoint de conteúdo 760px, contratos de ações/estados e skin existente. Usos reais e contratos estão em `docs/mobile-auditoria-final-135/componentes-compartilhados.csv`. Os 393 testes de fundação/layout/shared passaram e o build de produção passou (com 38 avisos existentes). Implementação integrada em develop pelos PRs 154/155 e anteriores. Recomendo fechar o escopo de fundação; os consumidores legados são tratados nas histórias de migração e a regressão geral permanece na #146.

## #138 — lista/tabela/filtros

> DataTable apresenta tabela desktop/cards mobile com a mesma coleção, ações, paginação e filtros; ListFilterBar centraliza draft/Apply/Clear e painel lateral. ProgressiveState suporta carregamento incremental sem duplicar consultas/regras. Evidências: `src/app/components/data-table`, `list-filter-bar` e `pages/grafica/comercial/comercial-list.component.*`; commits f7b32c2/f1625b3/0c72ffe, integrados em develop. Testes de fundação 393 e cobertura operacional de listagens foram executados; build aprovado. Recomendo fechar com a #153 separada: já existe reserva global do FAB, mas a matriz de último item/teclado dessa issue não foi integralmente comprovada.

## #139 — formulários/dialogs/ações

> SectionCard expansível, inputs/seletores da skin, openMobileSidePanel, MobileTotalBar, confirmação responsiva e toast global compõem os formulários migrados sem serviços de persistência paralelos. Contratos preservam controles, cancelamento/submit, foco, safe-area e visualViewport; testes de teclado/âncora/cleanup constam nos componentes. Fundação 393 e transversais 676 passaram, build aprovado. Evidências e riscos legados na auditoria final. Recomendo fechar a fundação; a migração de dialogs residuais e a exceção de teardown da suíte geral permanecem documentadas em #144/#146.

## #140 — shell

> Shell mobile preserva o menu autorizado por segmento/perfil, Atalhos, perfil, notificações, Ajuda e navegação inferior; desktop mantém seus contratos. O menu completo fica no hambúrguer; atalhos personalizados não foram apagados. Evidências: `src/app/layouts/full/full.component.*`, `mobile-navigation.ts`, `mobile-bottom-navigation.ts`; commits 3926af1/7ef1c87, PR 155. Os 29 testes FullComponent e os demais testes de navegação no lote 393 passaram; build aprovado. Recomendo fechar o escopo técnico da navegação, sem afirmar teste físico ou certificação visual.

## #143 — Kanban

> Kanban possui navegação por status, cards/ações, estados por coluna e suporte CDK com delay touch. A alternativa Mover pedido busca transições autorizadas e usa o mesmo caminho de validação/persistência/rollback do drag em ComercialList. Evidências: `src/app/components/kanban-board` e `moverPedidoMobile/onPedidoDropped` na listagem; 11 testes do quadro e cobertura operacional de movimento/tutorial executados; build aprovado. Implementação integrada na develop (PR 154/155). Recomendo fechar pelo conjunto de evidências técnicas; gestos em hardware físico não foram certificados nesta auditoria e não foram transformados em exigência de nova inspeção visual.

## Issues que devem permanecer abertas

| Issue | Motivo |
|---|---|
| #141 | Catálogo novo/legado Depósito e rotas auxiliares ainda não comprovam adoção canônica; Produtos tem tabela de 9 colunas sem cards mobile |
| #142 | Núcleo novo implementado, mas documentos de Orçamento e aliases legados precisam de evidência técnica específica; não concluir por testes de Pedido |
| #144 | RH/Folha/Fiscal/Storage/orçamento Depósito e notificações standalone não comprovam migração completa |
| #145 | Teste estrutural de onboarding 360 falha, 306>294; asserção já documentada no histórico |
| #146 | Auditoria feita, mas escopos/evidências faltantes e suíte não verde impedem o aceite final |
| #153 | Reserva compartilhada existe; cenários finais/teclado ainda sem prova completa. Separada, não bloqueia sozinha #138 |
| #135 | Critérios globais de migração/regressão ainda não cumpridos |

## Resumo de acompanhamento para o épico — não é comentário de encerramento

> Auditoria técnica concluída sobre 7ef1c87, integrado em develop pelo PR 155. Seis das onze histórias têm escopo técnico concluído: cinco prontas para fechar (#137, #138, #139, #140, #143), uma após integração documental (#136). Duas têm pendências técnicas (#145, #146), duas têm escopo incompleto (#141, #144), e #142 aguarda prova de abrangência de documentos/aliases. O inventário resolve 309 entradas, 202 páginas e 58 dialogs; relatórios em `docs/mobile-auditoria-final-135.md`, `mobile-matriz-encerramento-135.md` e anexos. As quatro partições executaram 1960 testes: 1958 aprovações e 2 falhas; a rodada monolítica abortou em 1685 com problemas de clipboard/teardown. Build de produção e TypeScript aprovados. Nenhum teste visual/screenshot foi executado ou exigido. **Ainda não recomendo fechar o épico.** O menor conjunto de ações está na matriz; a #153 permanece separada.

Não há rascunho afirmando que o épico foi encerrado, pois a conclusão da auditoria é negativa para encerramento imediato.

## Correção preparada de #undefined

No §31 do épico, usar na ordem: **#136 Auditoria; #137 Fundação; #138 Listas; #139 Formulários/dialogs; #140 Shell; #141 Catálogo; #142 Comercial; #143 Kanban; #144 Transversais; #145 Onboarding/tutorial/Ajuda; #146 Auditoria final**. Aplicar os mesmos IDs ao grafo e à frase final(“A auditoria #136”). Isso corrige referências, não critérios de aceite. Não publicar automaticamente.

## Referências de integração

- PR 149, merge b558ccc: login/cadastro.
- PR 150/151, mergese6eee4e/c623050: Catálogo/onboarding/shell.
- PR 152, merge 29881c9: Dashboard/SmartCalc.
- PR 154, merge 4a095dd: primeira parte das migrações mobile.
- PR 155, merge 6fecc79: commits recentes até 7ef1c87.
- Auditoria inicial #136:4b4521a/0cdc184/4dce341 ainda locais. A documentação atual também requer integração; nenhuma operação remota foi realizada pela auditoria.
