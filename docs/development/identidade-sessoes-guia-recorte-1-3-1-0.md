# Guia de integração do App · Identidade e sessões

**Proposta para o Recorte 1.3.1.2.** O comportamento vigente do App continua disponível nos serviços de autenticação. Este guia descreve o consumo esperado do núcleo do Recorte 1.3.1.1.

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
