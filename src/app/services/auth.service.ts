import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Router } from '@angular/router';
import { catchError, finalize, map, shareReplay, switchMap, takeUntil, tap } from 'rxjs/operators';
import { Observable, BehaviorSubject, Subject, defer, fromEvent, merge, of, throwError, TimeoutError } from 'rxjs';
import { Usuario } from '../models/usuario/usuario.model';
import { ToastrService } from 'ngx-toastr';
import { decodeToken } from '../utils/token.util';
import { JwtPayload } from '../pages/authentication/jwt-payload.interface';
import { NgxPermissionsService } from 'ngx-permissions';
import { UsuarioService } from './usuario.service';
import { AuthTokenStorageService } from './auth-token-storage.service';
import { AcessoErp, AuthApiService } from './auth-api.service';
import { AuthTokens } from '../models/auth-tokens.interface';
import { AuthSessaoErp } from './auth-sessao-erp.service';
import { BillingStateService } from '../pages/billing/services/billing-state.service';
import { resolveTipoEmpresa, TipoEmpresa } from '../models/empresa/tipo-empresa.enum';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private get sessaoErp(): AuthSessaoErp { return this.coordenadorErp!; }
  readonly modoIsolado = environment.identidadeErpIsolada;
  private epoca?: string;
  private ultimoRefresh = 0;
  private refreshAtual?: Observable<AuthTokens>;
  private readonly invalidou = new Subject<void>();
  readonly invalidouIdentidade = this.invalidou.asObservable();

  private jwtPayload: JwtPayload | null = null;
  private usuarioSubject = new BehaviorSubject<Usuario | null>(null);
  usuario$ = this.usuarioSubject.asObservable();

  constructor(
    private permissionsService: NgxPermissionsService,
    private usuarioService: UsuarioService,
    private authApi: AuthApiService,
    private tokenStorage: AuthTokenStorageService,
    private router: Router,
    private toastr: ToastrService,
    private readonly coordenadorErp?: AuthSessaoErp,
    private readonly estadoComercial?: BillingStateService,
  ) {
    this.initJwt();
    if (this.modoIsolado) {
      this.estadoComercial?.clear();
      this.sessaoErp.iniciar();
      this.sessaoErp.mudou.subscribe(() => {
        if (this.epoca === undefined || this.epoca === this.sessaoErp.atual().epoca) return;
        this.encerrarLocalmente();
        void this.router.navigateByUrl('/authentication/login');
      });
      merge(fromEvent<PointerEvent>(document, 'pointerdown'), fromEvent<KeyboardEvent>(document, 'keydown'))
        .subscribe(evento => {
          if (evento.isTrusted && document.visibilityState === 'visible' && this.getToken()
              && Date.now() - this.ultimoRefresh >= 5 * 60_000 && !this.sessaoErp.atual().renovacaoIncerta) {
            this.refreshToken(true).subscribe({ error: () => undefined });
          }
        });
    }
  }

  login(username: string, password: string, lembrar = false): Observable<Usuario> {
    if (this.modoIsolado) return this.entrarErp(() => this.authApi.loginErp(username, password, lembrar));
    lembrar ? this.tokenStorage.usarLocalStorage() : this.tokenStorage.usarSessionStorage();
  
    return this.authApi.login(username, password).pipe(
      tap(tokens => this.persistirTokens(tokens)),
      switchMap(() => this.carregarUsuarioCompleto())
    );
  }

  loginGoogle(payload: { credential?: string; accessToken?: string; nonce?: string }, lembrar = false): Observable<Usuario> {
    if (this.modoIsolado) {
      if (!payload.credential || !payload.nonce || payload.accessToken) return throwError(() => new Error('Prova Google ausente.'));
      return this.entrarErp(() => this.authApi.googleErp(payload.credential!, payload.nonce!, lembrar));
    }
    lembrar ? this.tokenStorage.usarLocalStorage() : this.tokenStorage.usarSessionStorage();

    return this.authApi.loginGoogle(payload).pipe(
      tap(tokens => this.persistirTokens(tokens)),
      switchMap(() => this.carregarUsuarioCompleto())
    );
  }

  cadastrarErp(cadastro: object, google?: { credential: string; nonce: string }): Observable<Usuario> {
    return this.entrarErp(() => google ? this.authApi.googleErp(google.credential, google.nonce, false, cadastro)
      : this.authApi.cadastroErp(cadastro, false));
  }

  desafioGoogle(cadastro: boolean): Observable<{ valor: string }> {
    return this.sessaoErp.exclusivo(() => this.authApi.desafioGoogle(cadastro ? 'GOOGLE_CADASTRO' : 'GOOGLE_LOGIN'));
  }

  coordenarSeguranca<T>(comando: () => Observable<T>, encerraSessao = false): Observable<T> {
    const epoca = this.epoca;
    const access = this.getToken();
    const pronta = access && !this.isAccessTokenExpired(access) ? of(null)
      : this.refreshToken(true).pipe(map(() => null));
    return pronta.pipe(switchMap(() => this.sessaoErp.exclusivo(() => {
      this.exigirEpoca(epoca);
      return comando().pipe(tap(() => {
        if (!encerraSessao) return;
        this.sessaoErp.mudarIdentidade();
        this.encerrarLocalmente();
        void this.router.navigateByUrl('/authentication/login');
      }), catchError(erro => {
        if (encerraSessao && this.resultadoIncerto(erro)) this.sessaoErp.marcarRenovacaoIncerta();
        return throwError(() => erro);
      }));
    })));
  }

  restaurarSessao(): Observable<boolean> {
    return defer(() => {
      const token = this.getToken();
      const pronto: Observable<AuthTokens | null> = token && !this.isAccessTokenExpired(token) ? of(null) : this.refreshToken();
      return pronto.pipe(switchMap(() => this.usuarioSubject.value ? of(true)
        : this.carregarUsuarioCompleto().pipe(map(() => true))));
    });
  }

  private entrarErp(comando: () => Observable<AcessoErp>): Observable<Usuario> {
    return this.sessaoErp.exclusivo(() => {
      return comando().pipe(
        tap(acesso => {
          this.epoca = this.sessaoErp.mudarIdentidade();
          this.invalidou.next();
          this.limparEstadoDaIdentidadeAnterior();
          this.usuarioSubject.next(null);
          this.permissionsService.flushPermissions();
          this.persistirAcessoErp(acesso);
        }),
        catchError(erro => {
          if (this.resultadoIncerto(erro)) this.sessaoErp.marcarRenovacaoIncerta();
          return throwError(() => erro);
        }),
      );
    }).pipe(switchMap(() => this.carregarUsuarioCompleto()));
  }

  autenticarComTokens(tokens: AuthTokens, lembrar = false): Observable<Usuario> {
    if (this.modoIsolado) return throwError(() => new Error('O modo isolado exige autenticação no ERP v2.'));
    lembrar ? this.tokenStorage.usarLocalStorage() : this.tokenStorage.usarSessionStorage();

    return new Observable<Usuario>(observer => {
      try {
        this.persistirTokens(tokens);
      } catch (error) {
        observer.error(error);
        return;
      }

      this.carregarUsuarioCompleto().subscribe({
        next: usuario => {
          observer.next(usuario);
          observer.complete();
        },
        error: err => observer.error(err),
      });
    });
  }

  private initJwt(): void {
    const token = this.tokenStorage.getToken();
    if (!token) return;

    this.jwtPayload = decodeToken(token);
  }

  public carregarUsuarioCompleto(): Observable<Usuario> {
    return this.usuarioService.buscarAtual().pipe(
      takeUntil(this.invalidouIdentidade),
      tap(usuario => {
        if (usuario?.proprietario && usuario.empresa) {
          usuario.onboardingIgnorado = usuario.onboardingIgnorado ?? usuario.empresa.onboardingIgnorado;
        }
        this.carregarPermissoes(usuario);
        this.usuarioSubject.next(usuario);
      }),
      catchError(err => {
        this.toastr.error('Erro ao carregar dados do usuário');
        return throwError(() => err);
      })
    );
  }

  private carregarPermissoes(usuario: Usuario): void {
    const perfil = usuario.perfil;
    if (!perfil || !Array.isArray(perfil.permissoes)) {
      this.permissionsService.flushPermissions();
      return;
    }

    const permissoesChave = perfil.permissoes
      .map(p => p?.chave)
      .filter((chave): chave is string => typeof chave === 'string');

    this.permissionsService.loadPermissions(permissoesChave);
  }

  logout(): void {
    if (this.modoIsolado) {
      const epoca = this.epoca;
      this.sessaoErp.exclusivo(() => {
        this.exigirEpoca(epoca);
        return this.authApi.logoutErp().pipe(tap(() => {
          this.sessaoErp.mudarIdentidade();
          this.encerrarLocalmente();
        }), catchError(erro => {
          if (this.resultadoIncerto(erro)) this.sessaoErp.marcarRenovacaoIncerta();
          return throwError(() => erro);
        }));
      }).subscribe({
        next: () => { void this.router.navigateByUrl('/authentication/login'); },
        error: () => this.toastr.error('Não foi possível confirmar o encerramento da sessão. Tente novamente.'),
      });
      return;
    }
    const hadSession = Boolean(
      this.tokenStorage.getAccessToken() ||
      this.tokenStorage.getRefreshToken() ||
      this.usuarioSubject.value
    );

    this.tokenStorage.limparTokens();
    this.jwtPayload = null;
    this.usuarioSubject.next(null);
    this.permissionsService.flushPermissions();
    if (hadSession) {
      this.toastr.info('Você saiu do sistema.');
    }
    setTimeout(() => this.router.navigateByUrl('/authentication/login'), 200);
  }

  clearSession(): void {
    this.encerrarLocalmente();
  }

  private encerrarLocalmente(): void {
    this.epoca = undefined;
    this.invalidou.next();
    if (this.modoIsolado) this.limparEstadoDaIdentidadeAnterior();
    this.tokenStorage.limparTokens();
    this.jwtPayload = null;
    this.usuarioSubject.next(null);
    this.permissionsService.flushPermissions();
  }

  private limparEstadoDaIdentidadeAnterior(): void {
    this.estadoComercial?.clear();
    // O ponteiro da última compra é por aba. Chaves de aceite são por empresa e preservam a idempotência.
    sessionStorage.removeItem('billing_checkout_pending');
  }

  temPermissao(permissao: string): boolean {
    if (this.usuarioSubject.value?.proprietario === true) {
      return true;
    }

    const permissoes = this.permissionsService.getPermissions();
    return Object.prototype.hasOwnProperty.call(permissoes, permissao);
  }

  temAlgumaPermissao(permissoes: string[]): boolean {
    if (!Array.isArray(permissoes) || permissoes.length === 0) {
      return false;
    }
    return permissoes.some((permissao) => this.temPermissao(permissao));
  }

  isAuthenticated(): boolean {
    const accessToken = this.tokenStorage.getToken();
    if (!accessToken) {
      return false;
    }

    if (!this.isAccessTokenExpired(accessToken)) {
      return true;
    }

    if (this.modoIsolado || this.hasValidRefreshToken()) {
      return true;
    }

    this.clearSession();
    return false;
  }

  getUsuario(): Usuario {
    const usuario = this.usuarioSubject.value;
    if (!usuario) throw new Error('Usuário não autenticado');
    return usuario;
  }

  getUsuarioNome(): string | null {
    return this.usuarioSubject.value?.nome || null;
  }

  getTipoEmpresa(usuario?: Usuario | null): TipoEmpresa {
    return resolveTipoEmpresa((usuario || this.usuarioSubject.value)?.empresa?.tipoEmpresa);
  }

  getDefaultRouteForUsuario(usuario?: Usuario | null): string {
    const usuarioResolvido = usuario || this.usuarioSubject.value;
    const tipoEmpresa = this.getTipoEmpresa(usuarioResolvido);

    if (usuarioResolvido?.proprietario === true) {
      return tipoEmpresa === TipoEmpresa.DEPOSITO
        ? '/page/deposito'
        : '/dashboards/dashboard1';
    }

    if (tipoEmpresa === TipoEmpresa.DEPOSITO) {
      if (this.temPermissaoDisponivel('DEPOSITO_DASHBOARD_VER', usuarioResolvido)) {
        return '/page/deposito';
      }

      if (this.temPermissaoDisponivel('CATALOGO_PRODUTOS_VER', usuarioResolvido)) {
        return '/page/catalogo/produtos';
      }

      if (this.temPermissaoDisponivel('CATALOGO_CATEGORIAS_VER', usuarioResolvido)) {
        return '/page/catalogo/categorias';
      }

      if (this.temPermissaoDisponivel('CATALOGO_MARCAS_VER', usuarioResolvido)) {
        return '/page/catalogo/marcas';
      }

      if (this.temPermissaoDisponivel('DEPOSITO_ITENS_VER', usuarioResolvido)) {
        return '/page/deposito/itens';
      }

      if (this.temPermissaoDisponivel('DEPOSITO_CATEGORIAS_VER', usuarioResolvido)) {
        return '/page/deposito/categorias';
      }
    }

    if (this.temPermissaoDisponivel('ORCAMENTOS_VER', usuarioResolvido)) {
      return '/page/orcamentos';
    }

    if (this.temPermissaoDisponivel('SITE_CONFIG_VER', usuarioResolvido)) {
      return '/page/site/configuracoes';
    }

    if (this.temPermissaoDisponivel('SITE_BANNERS_VER', usuarioResolvido)) {
      return '/page/site/banners';
    }

    if (this.temPermissaoDisponivel('SITE_PAGINAS_VER', usuarioResolvido)) {
      return '/page/site/paginas';
    }

    if (this.temPermissaoDisponivel('STORAGE_DASHBOARD_VER', usuarioResolvido)) {
      return '/page/site/armazenamento';
    }

    if (this.temPermissaoDisponivel('STORAGE_ARQUIVOS_VER', usuarioResolvido)) {
      return '/page/site/armazenamento/arquivos';
    }

    if (this.temPermissaoDisponivel('DADOS_EMPRESA', usuarioResolvido)) {
      return '/page/empresa';
    }

    return tipoEmpresa === TipoEmpresa.DEPOSITO
      ? '/page/ajuda'
      : '/dashboards/dashboard1';
  }

  getOnboardingRouteForUsuario(onboardingConcluido = false, usuario?: Usuario | null): string {
    const tipoEmpresa = this.getTipoEmpresa(usuario);
    if (tipoEmpresa === TipoEmpresa.DEPOSITO) {
      return this.getDefaultRouteForUsuario(usuario);
    }

    return onboardingConcluido
      ? this.getDefaultRouteForUsuario(usuario)
      : '/onboarding';
  }

  getJwtPayload(): JwtPayload | null {
    return this.jwtPayload;
  }

  getJwtId(): number | null {
    return this.modoIsolado ? Number(this.jwtPayload?.sub) || null : this.jwtPayload?.id || null;
  }

  getToken(): string | null {
    if (this.modoIsolado && this.epoca !== this.sessaoErp.atual().epoca) return null;
    return this.tokenStorage.getAccessToken();
  }

  getRefreshToken(): string | null {
    return this.tokenStorage.getRefreshToken();
  }

  register(username: string, senha: string, nome: string): Observable<any> {
    return this.authApi.register(username, senha, nome);
  }

  recuperarSenha(email: string): Observable<void> {
    return this.modoIsolado ? this.sessaoErp.exclusivo(() => this.authApi.comandoErp<void>('/auth/v2/recuperar-senha', { email }))
      : this.authApi.recuperarSenha(email);
  }

  resetarSenha(token: string, novaSenha: string): Observable<void> {
    return this.modoIsolado ? this.concluirComNovaSenha('/auth/v2/resetar-senha', token, novaSenha)
      : this.authApi.resetarSenha(token, novaSenha);
  }

  concluirRegularizacao(prova: string, senha: string): Observable<void> {
    return this.concluirComNovaSenha('/auth/v2/concluir-regularizacao', prova, senha);
  }

  private concluirComNovaSenha(rota: '/auth/v2/resetar-senha' | '/auth/v2/concluir-regularizacao',
      prova: string, senha: string): Observable<void> {
    return this.sessaoErp.exclusivo(() => this.authApi.comandoErp<void>(rota, { prova, senha }).pipe(tap(() => {
      this.sessaoErp.mudarIdentidade();
      this.encerrarLocalmente();
    })));
  }

  verificarSeTemUsuarios(): Observable<boolean> {
    return this.authApi.verificarSeTemUsuarios();
  }

  refreshToken(interativa = false, anterior?: string): Observable<AuthTokens> {
    if (this.modoIsolado) return this.renovarErp(interativa, anterior);
    const refreshToken = this.tokenStorage.getRefreshToken();
    if (!refreshToken) {
      return throwError(() => new Error('Refresh token ausente'));
    }

    return this.authApi.refreshToken(refreshToken).pipe(tap(tokens => this.persistirTokens(tokens)));
  }

  private renovarErp(interativa: boolean, anterior?: string): Observable<AuthTokens> {
    if (this.refreshAtual) return this.refreshAtual;
    const epoca = this.epoca ?? this.sessaoErp.atual().epoca;
    const operacao = crypto.randomUUID();
    const renovacao = this.sessaoErp.exclusivo(() => {
      this.exigirEpoca(epoca);
      const atual = this.getToken();
      if (anterior && atual && atual !== anterior && !this.isAccessTokenExpired(atual)) {
        return of({ accessToken: atual, refreshToken: '' });
      }
      if (this.sessaoErp.atual().renovacaoIncerta) {
        return throwError(() => new HttpErrorResponse({ status: 409, statusText: 'É necessário iniciar uma nova sessão.' }));
      }
      // Se a aba morrer após o commit, a próxima aba não repete o refresh anterior com outro UUID.
      this.sessaoErp.marcarRenovacaoIncerta();
      return this.authApi.renovarErp(operacao, interativa).pipe(
        map(acesso => {
          this.sessaoErp.resolverRenovacao();
          this.epoca = epoca;
          return this.persistirAcessoErp(acesso);
        }),
        catchError(erro => {
          const status = erro?.status;
          if (!this.resultadoIncerto(erro) && status !== 409) this.sessaoErp.resolverRenovacao();
          if (status === 401) {
            const autenticada = this.epoca !== undefined;
            this.encerrarLocalmente();
            if (autenticada) void this.router.navigateByUrl('/authentication/login');
          }
          return throwError(() => erro);
        }),
      );
    }).pipe(finalize(() => { this.refreshAtual = undefined; }), shareReplay({ bufferSize: 1, refCount: false }));
    this.refreshAtual = renovacao;
    return renovacao;
  }

  private exigirEpoca(epoca?: string): void {
    if (epoca !== this.sessaoErp.atual().epoca) {
      throw new HttpErrorResponse({ status: 409, statusText: 'A identidade da sessão mudou.' });
    }
  }

  private resultadoIncerto(erro: unknown): boolean {
    const status = erro && typeof erro === 'object' && 'status' in erro ? erro.status : undefined;
    return erro instanceof TimeoutError || typeof status === 'number' && (status === 0 || status >= 500);
  }

  private persistirAcessoErp(acesso: AcessoErp): AuthTokens {
    const tokens = { accessToken: acesso.accessToken, refreshToken: '', tokenType: acesso.tokenType };
    this.persistirTokens(tokens);
    this.ultimoRefresh = Date.now();
    return tokens;
  }

  isAccessTokenExpired(token: string): boolean {
    try {
      const payload = decodeToken(token);
      if (!payload?.exp) return true;

      const refreshSkewSeconds = 30;
      const now = Math.floor(Date.now() / 1000);
      return payload.exp <= now + refreshSkewSeconds;
    } catch {
      return true;
    }
  }

  hasValidRefreshToken(): boolean {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return false;

    try {
      const payload = decodeToken(refreshToken);
      if (!payload?.exp) return true;

      const now = Math.floor(Date.now() / 1000);
      return payload.exp > now;
    } catch {
      // Se o refresh token não for JWT, considere-o válido e deixe o backend decidir.
      return true;
    }
  }

  private persistirTokens(tokens: AuthTokens): void {
    this.tokenStorage.salvarTokens(tokens.accessToken, tokens.refreshToken);
    this.jwtPayload = decodeToken(tokens.accessToken);
  }

  private temPermissaoDisponivel(permissao: string, usuario?: Usuario | null): boolean {
    const permissoesUsuario = usuario?.perfil?.permissoes || [];
    const possuiNoUsuario = permissoesUsuario.some((item) => item?.chave === permissao);

    return possuiNoUsuario || this.temPermissao(permissao);
  }
}
