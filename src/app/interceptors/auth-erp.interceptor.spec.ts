import { HttpErrorResponse, HttpHandler, HttpRequest, HttpResponse } from '@angular/common/http';
import { firstValueFrom, of, Subject, throwError } from 'rxjs';
import { AuthInterceptor } from './auth.interceptor';
import { AuthService } from '../services/auth.service';
import { AuthTokenStorageService } from '../services/auth-token-storage.service';
import { ToastrService } from 'ngx-toastr';
import { environment } from '../../environments/environment';

describe('AuthInterceptor em modo ERP isolado', () => {
  const requisicao = new HttpRequest('POST', '/api/pedidos', {});
  let original: boolean;
  let interceptor: AuthInterceptor;
  let renovar: jasmine.Spy;
  let enviar: jasmine.Spy;
  let expirado: jasmine.Spy;
  let aviso: jasmine.Spy;
  let invalidou: Subject<void>;

  beforeEach(() => {
    original = environment.identidadeErpIsolada;
    environment.identidadeErpIsolada = true;
    renovar = jasmine.createSpy().and.returnValue(of({ accessToken: 'novo' }));
    expirado = jasmine.createSpy().and.returnValue(false);
    aviso = jasmine.createSpy();
    enviar = jasmine.createSpy();
    invalidou = new Subject<void>();
    interceptor = new AuthInterceptor({} as AuthTokenStorageService,
      { warning: aviso } as unknown as ToastrService,
      { getToken: () => 'anterior', refreshToken: renovar, isAccessTokenExpired: expirado,
        invalidouIdentidade: invalidou.asObservable() } as unknown as AuthService);
  });

  afterEach(() => { environment.identidadeErpIsolada = original; });

  it('envia uma só vez quando a resposta da mutação se perde', async () => {
    enviar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 0 })));
    await expectAsync(firstValueFrom(interceptor.intercept(requisicao, { handle: enviar } as HttpHandler)))
      .toBeRejectedWith(jasmine.objectContaining({ status: 0, avisoResultadoIndeterminado: true, userMessage: jasmine.stringMatching(/consulte/i) }));
    expect(enviar).toHaveBeenCalledTimes(1);
    expect(renovar).not.toHaveBeenCalled();
    expect(aviso).toHaveBeenCalledTimes(1);
  });

  it('renova após o 401 sem repetir uma mutação já enviada', async () => {
    enviar.and.returnValue(throwError(() => new HttpErrorResponse({ status: 401 })));
    await expectAsync(firstValueFrom(interceptor.intercept(requisicao, { handle: enviar } as HttpHandler))).toBeRejected();
    expect(renovar).toHaveBeenCalledOnceWith(false, 'anterior');
    expect(enviar).toHaveBeenCalledTimes(1);
  });

  it('renova antes de enviar a mutação quando o access expirou', async () => {
    expirado.and.returnValue(true);
    enviar.and.returnValue(of(new HttpResponse({ status: 201 })));
    await firstValueFrom(interceptor.intercept(requisicao, { handle: enviar } as HttpHandler));
    expect(enviar).toHaveBeenCalledTimes(1);
    expect(enviar.calls.first().args[0].headers.get('Authorization')).toBe('Bearer novo');
  });

  it('descarta a mutação que ainda não saiu após a troca de identidade', async () => {
    expirado.and.returnValue(true);
    const resposta = new Subject<{ accessToken: string }>();
    renovar.and.returnValue(resposta);
    const pendente = firstValueFrom(interceptor.intercept(requisicao, { handle: enviar } as HttpHandler), { defaultValue: null });
    invalidou.next();
    resposta.next({ accessToken: 'outra identidade' });
    expect(await pendente).toBeNull();
    expect(enviar).not.toHaveBeenCalled();
  });
});
