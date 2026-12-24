import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, switchMap, takeUntil } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { COMANDO_IDENTIDADE_ERP } from '../services/auth-api.service';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(
    private toastrService: ToastrService,
    private authService: AuthService
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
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

  private addTokenHeader(request: HttpRequest<any>, token: string): HttpRequest<any> {
    return request.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }
}
