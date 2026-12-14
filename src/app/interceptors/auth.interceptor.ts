import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError, BehaviorSubject } from 'rxjs';
import { catchError, filter, switchMap, take, takeUntil } from 'rxjs/operators';
import { AuthTokenStorageService } from '../services/auth-token-storage.service';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../environments/environment';
import { COMANDO_IDENTIDADE_ERP } from '../services/auth-api.service';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  private refreshTokenSubject = new BehaviorSubject<string | null>(null);

  constructor(
    private tokenStorage: AuthTokenStorageService,
    private toastrService: ToastrService,
    private authService: AuthService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (environment.identidadeErpIsolada) return this.interceptarErp(req, next);
    if (this.isDemoEndpoint(req.url)) {
      return next.handle(req);
    }

    const isAuthRequest = this.isAuthEndpoint(req.url);
    const token = isAuthRequest ? null : this.tokenStorage.getToken();
    const authReq = token ? this.addTokenHeader(req, token) : req;

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {
        // Não tratar endpoints de autenticação como sessão expirada.
        if (isAuthRequest) {
          return throwError(() => error);
        }

        if (error.status === 401) {
          const accessToken = this.tokenStorage.getToken();
          const refreshToken = this.tokenStorage.getRefreshToken();
          // Sem token de acesso e sem refresh token, não existe sessão para expirar.
          // Em telas públicas isso deve apenas propagar o 401 sem forçar logout/toast.
          if (!accessToken && !refreshToken) {
            return throwError(() => error);
          }

          // 401 é falha de autenticação. Se existe refresh token, tente renovar
          // mesmo quando o relógio do cliente ainda não marcou o access token como expirado.
          if (!refreshToken) {
            return throwError(() => error);
          }

          return this.handle401Error(authReq, next);
        }

        return throwError(() => error);
      })
    );
  }

  private interceptarErp(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const url = new URL(req.url, window.location.origin);
    if (url.origin !== window.location.origin || !url.pathname.startsWith('/api/')
        || /^\/api\/(public|demo|admin|webhooks)(?:\/|$)/.test(url.pathname)) return next.handle(req);

    const token = this.authService.getToken();
    if (!token) return next.handle(req);
    // Este comando já ocupa o lock da sessão. O serviço de segurança prepara o bearer antes de entrar.
    if (req.context.get(COMANDO_IDENTIDADE_ERP)) return next.handle(this.addTokenHeader(req, token));

    const leitura = req.method === 'GET' || req.method === 'HEAD';
    const enviar = (bearer: string) => next.handle(this.addTokenHeader(req, bearer)).pipe(
      catchError((erro: HttpErrorResponse) => {
        if (leitura || ![0, 502, 503, 504].includes(erro.status)) return throwError(() => erro);
        const message = 'O resultado da operação não foi confirmado. Consulte o estado antes de tentar novamente.';
        this.toastrService.warning(message);
        return throwError(() => ({ ...erro, avisoResultadoIndeterminado: true, userMessage: message, error: { message } }));
      }),
    );

    if (this.authService.isAccessTokenExpired(token)) {
      return this.authService.refreshToken(false, token).pipe(
        switchMap(({ accessToken }) => enviar(accessToken)),
        takeUntil(this.authService.invalidouIdentidade),
      );
    }

    return enviar(token).pipe(
      catchError((erro: HttpErrorResponse) => {
        if (erro.status !== 401 || !this.authService.getToken()) return throwError(() => erro);
        return this.authService.refreshToken(false, token).pipe(switchMap(({ accessToken }) =>
          leitura ? enviar(accessToken) : throwError(() => erro)));
      }),
      takeUntil(this.authService.invalidouIdentidade),
    );
  }

  private handle401Error(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);
      const refreshFn = (this.authService as any)?.refreshToken;
      if (typeof refreshFn !== 'function') {
        this.isRefreshing = false;
        this.toastrService.warning('Sua sessão expirou. Faça login novamente.', 'Sessão Expirada');
        this.authService.logout();
        return throwError(() => new Error('Sessão expirada'));
      }

      return refreshFn.call(this.authService).pipe(
        switchMap((tokens: any) => {
          const accessToken = String(tokens?.accessToken || '');
          if (!accessToken) {
            throw new Error('Token de acesso inválido');
          }
          this.isRefreshing = false;
          this.refreshTokenSubject.next(accessToken);
          return next.handle(this.addTokenHeader(request, accessToken));
        }),
        catchError(err => {
          this.isRefreshing = false;

          // Se o refresh funcionou mas a requisição original continuou 401,
          // não forçar logout global aqui.
          if (err instanceof HttpErrorResponse && err.status === 401 && !this.isAuthEndpoint(err.url || '')) {
            return throwError(() => err);
          }

          this.toastrService.warning('Sua sessão expirou. Faça login novamente.', 'Sessão Expirada');
          this.authService.logout();
          return throwError(() => err);
        })
      );
    }

    return this.refreshTokenSubject.pipe(
      filter(token => token !== null),
      take(1),
      switchMap(token => next.handle(this.addTokenHeader(request, token!)))
    );
  }

  private addTokenHeader(request: HttpRequest<any>, token: string): HttpRequest<any> {
    return request.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  private isAuthEndpoint(url: string): boolean {
    return url.includes('/auth/login') || url.includes('/auth/refresh');
  }

  private isDemoEndpoint(url: string): boolean {
    return url.includes('/api/demo/');
  }
}
