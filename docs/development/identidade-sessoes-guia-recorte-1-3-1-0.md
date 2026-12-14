# Guia de integração do App · Identidade e sessões

**Guia de integração do modo isolado.** O comportamento vigente do App continua disponível nos serviços de autenticação. Este guia descreve o consumo esperado do núcleo do Recorte 1.3.1.1.

## Entradas e estado da sessão

| Ponto de integração | Consumo proposto |
|---|---|
| Login por senha | Enviar e-mail, senha e escolha de persistência se mantida. Definir access em memória apenas depois da resposta bem-sucedida. |
| Login e cadastro Google | Trocar o uso de access token por ID Token OIDC associado ao desafio fornecido pelo Backend. Erros são tratados no próprio fluxo. O sujeito do provedor é resolvido no servidor. |
| Cadastro e onboarding | Adaptar cadastro, entry V2 e redirecionamento pós-cadastro à resposta sem refresh no JSON. O progresso e o aviso global de validade seguem separados da sessão. |
| Reload e rotas diretas | Aguardar bootstrap silencioso e só então resolver identidade, permissões e guards. Refresh em cookie de mesma origem, sem leitura do segredo pelo Angular. |
| Interceptor | Coordenar uma renovação por aba entre guard, ações e 401. Antes do retry, verificar se outra chamada já atualizou o access. Liberar todos os aguardantes em sucesso e falha. Anexar bearer apenas às origens e rotas próprias. |
| Múltiplas abas | Serializar alterações de sessão com Web Locks ou mecanismo comprovado. Usar BroadcastChannel para sinalizar troca de estado sem transportar credenciais. Tratar mudança de conta, logout, perda da resposta e navegação concorrente. |
| Logout comum | Chamar a API idempotente de encerramento da sessão corrente, limpar memória e sinalizar eventuais abas que compartilham a sessão. Tratar falha de rede sem anunciar encerramento remoto. |
| Revogar todas | Após confirmação do usuário e do servidor, limpar o estado, sinalizar abas e voltar ao login. Outras sessões descobrem a revogação na próxima requisição protegida. |

Mapear `AuthService`, `AuthApiService`, `AuthTokenStorageService`, `AuthInterceptor`, `AuthGuard`, guards de onboarding, serviços de notificações e billing, login e cadastro boxed/side, onboarding V2 e os consumidores de `/api/usuarios/me`. Distinguir 401 de autenticação, 403 de permissão, 402 de acesso comercial e indisponibilidade temporária de rede. Preservar a experiência de recuperação e regularização. Durante o corte, limpar as chaves antigas em `localStorage` e `sessionStorage`; a unidade de autorização segue sendo o Backend.

## Minha conta

Usar o shell e os componentes existentes do App. Apresentar método de senha, Google comprovado, último login bem-sucedido e quantidade de sessões vigentes. Quando o Backend indicar ausência de evidência, mostrar o estado correspondente. Oferecer alteração de senha, vinculação e desvinculação Google conforme elegibilidade e revogação coletiva com confirmação. As ações de método pedem reautenticação por credencial válida. O usuário volta ao login após uma operação que revogue a própria sessão. A recuperação de senha depende do canal verificado e do método aplicável. O App não decide se um vínculo pode ser removido.

Homologar same-origin HTTPS, reload, corte de tokens antigos, duas abas e dois dispositivos, falha e retry, acesso de regularização, aviso de validade e ClickWhatsApp independente da sessão ERP. Antes de ativar, confirmar a compatibilidade do browser com a coordenação entre abas e o destino de consumidores legados ativos.

## Contrato disponível no Backend isolado · Recorte 1.3.1.1

A seção final registra o consumo Angular implementado no Recorte 1.3.1.2. Em homologação use o App e a API na mesma origem HTTPS via proxy. No ambiente vigente o App continua com o contrato anterior.

1. Obtenha `GET /auth/v2/csrf` com `X-Identidade-ERP: 1` e cookies habilitados. Use o `valor` retornado em `X-CSRF-ERP` em mutações de Identidade e envie JSON. Leia um novo valor depois de login ou refresh, pois a rotação invalida o CSRF anterior.
2. Envie `POST /auth/v2/login` com `email`, `senha`, `persistente`, ou `POST /auth/v2/cadastro` com `cadastro` (DTO de empresa e usuário) e `persistente`. A resposta contém `accessToken`, `tokenType` e `expiraEm`. Use bearer somente nos recursos próprios. O refresh chega no cookie HttpOnly `__Host-cm-erp-refresh`.
3. Para Google, solicite `POST /auth/v2/desafios` com `finalidade` igual a `GOOGLE_LOGIN` ou `GOOGLE_CADASTRO` e use o `valor` como nonce no OIDC. Envie `idToken`, `nonce`, `persistente` e, se for cadastro, o DTO `cadastro` para `POST /auth/v2/google`.
4. Para refresh, envie `POST /auth/v2/refresh` com `operacao` (UUID por renovação lógica) e `interativa` (verdadeira somente para atividade explícita). A mesma operação reconhecida antes de dez segundos retorna 409 sem bearer nem alteração de cookies. Se outra aba recebeu o cookie novo, coordene o novo bootstrap. Se a resposta se perdeu e o navegador só tem o cookie consumido, peça novo login. Evite retry cego com outro UUID. No logout use `POST /auth/v2/logout` com objeto JSON vazio.
5. Minha conta usa `/api/usuarios/me/seguranca` com bearer. O diagnóstico informa `versao`, `habilitado`, `proprietario`, `metodos`, `ultimoLogin`, `sessoesVigentes` e `recuperacaoDisponivel`. Mantenha a leitura de `/api/usuarios/me` para os dados de perfil. Mudanças de métodos e revogação coletiva exigem novo login.
6. O pedido `POST /auth/v2/recuperar-senha` com `email` é neutro (202 quando aceito); a confirmação usa `POST /auth/v2/resetar-senha` com `prova` e `senha`. A entrega em 1.3.1.1 só foi validada por simulador. Para operações de Minha conta e e-mail, use a tabela completa da documentação Backend em `docs/platform/identidade-nucleo-recorte-1-3-1-1.md`.

## Integração implementada · Recorte 1.3.1.2

O App seleciona o modo isolado somente quando o HTML contém a meta `clickmanager-identidade-erp=isolada`. O mesmo proxy HTTPS atende todas as rotas da API. O Frontend inicia a rota protegida após bootstrap da sessão e leitura do perfil. O fluxo com Google usa o Client ID OIDC de homologação e nonce. As rotas laterais que antes eram formulários demonstrativos reutilizam o login, cadastro e recuperação reais no modo isolado.

O Web Lock abrange CSRF e cada mutação do ciclo de sessão. O armazenamento compartilhado contém a época e uma marca de renovação incerta. O bearer e as provas permanecem em memória. BroadcastChannel e o evento de armazenamento invalidam o contexto anterior entre abas. O estado de renovação é marcado antes do envio. Após perda de resposta ou fechamento durante refresh, o App pede login explícito antes de uma nova geração. Interações reais podem renovar com `interativa: true` após intervalo de cinco minutos. Rede, polling e restauração são silenciosos. O interceptor só reenvia automaticamente leituras quando a renovação de 401 funciona.

Meu perfil inclui Segurança em uma aba no desktop e uma seção na versão móvel. Os campos de verificação de e-mail e de disponibilidade do canal são lidos do Backend. Mudanças de senha, métodos e revogação coletiva exigem novo login. A recuperação isolada usa prova no fragmento `#prova=…`, removido do histórico ao ler a rota. O formulário público de confirmação de e-mail recebe apenas o código. Consulte `docs/platform/identidade-integracao-recorte-1-3-1-2.md` no Backend para homologação e corte.

## Canal oficial · Recorte 1.3.1.3

O canal institucional usa o SMTP global do Backend. A recuperação pública continua neutra. O link de redefinição leva a prova em `#prova`, que o App remove do histórico. As mensagens de verificação e de troca levam código de uso único e a rota correspondente. Após reset ou troca de endereço, o Backend rejeita sessões anteriores.

Uma mutação de negócio enviada em modo isolado e encerrada sem resposta, com 502, 503 ou 504 mostra orientação para consultar o estado antes de tentar novamente. O interceptor mantém o status, preserva o tratamento de 401/402/403 e evita reenviar mutações. A garantia de deduplicação continua sendo a de cada contrato. O aviso global de validade segue no fluxo comercial existente.

## Conclusão de regularização assistida

O titular abre o link institucional para `/authentication/regularizar-identidade` no modo isolado. A página reutiliza o formulário de nova senha e remove o fragmento da URL antes de submeter. O serviço usa o bootstrap CSRF e chama `POST /auth/v2/concluir-regularizacao` com prova e senha. A confirmação HTTP 204 leva ao login e encerra o contexto local anterior.

O Backend vincula a prova a um caso aprovado, ao titular original, ao canal cadastrado exclusivo e à versão da identidade. Provas vencidas, substituídas, consumidas ou de outra finalidade são recusadas. Após entrar com a própria senha, o titular pode vincular Google pelo fluxo normal de reautenticação.
