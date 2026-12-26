import { ActivatedRoute, Router } from '@angular/router';
import { AppBoxedResetPasswordComponent } from './boxed-reset-password.component';
import { AuthService } from '../../../services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { of, throwError } from 'rxjs';

describe('Recuperação de identidade — prova no fragmento', () => {
  const prova = 'prova-sintetica';
  let auth: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;
  let toastr: jasmine.SpyObj<ToastrService>;

  function criar(fragment: string | null, regularizacaoAssistida = false) {
    const route = { snapshot: { fragment, data: { regularizacaoAssistida } } } as unknown as ActivatedRoute;
    return new AppBoxedResetPasswordComponent(router, route, auth, toastr);
  }

  beforeEach(() => {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['resetarSenha', 'concluirRegularizacao']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    router.navigate.and.resolveTo(true);
    toastr = jasmine.createSpyObj<ToastrService>('ToastrService', ['success', 'error']);
    auth.resetarSenha.and.returnValue(of(undefined));
    auth.concluirRegularizacao.and.returnValue(of(undefined));
    spyOn(history, 'replaceState');
  });

  it('remove prova do histórico e não envia solicitação ao abrir o link', () => {
    const component = criar(`prova=${prova}`);
    component.ngOnInit();
    expect(history.replaceState).toHaveBeenCalledWith(history.state, '', window.location.pathname);
    expect(auth.resetarSenha).not.toHaveBeenCalled();
    expect(auth.concluirRegularizacao).not.toHaveBeenCalled();
    component.form.setValue({ novaSenha: 'senha-sintetica-comprida' });
    component.submit();
    expect(auth.resetarSenha).toHaveBeenCalledOnceWith(prova, 'senha-sintetica-comprida');
    expect(router.navigate).toHaveBeenCalledWith(['/authentication/login'], { replaceUrl: true });
    component.submit();
    expect(auth.resetarSenha).toHaveBeenCalledTimes(1);
  });

  it('não confunde a prova de regularização com a recuperação normal', () => {
    const component = criar(`prova=${prova}`, true);
    component.ngOnInit();
    component.form.setValue({ novaSenha: 'senha-sintetica-comprida' });
    component.submit();
    expect(auth.concluirRegularizacao).toHaveBeenCalledOnceWith(prova, 'senha-sintetica-comprida');
    expect(auth.resetarSenha).not.toHaveBeenCalled();
  });

  it('exibe o motivo da recusa da senha e permite tentar novamente com a mesma prova', () => {
    const component = criar(`prova=${prova}`);
    component.ngOnInit();
    const message = 'Senha comum ou previsível. Escolha outra senha.';
    auth.resetarSenha.and.returnValues(
      throwError(() => ({ status: 400, error: { message } })),
      of(undefined),
    );

    component.form.setValue({ novaSenha: 'senha-recusada-comprida' });
    component.submit();
    expect(toastr.error).toHaveBeenCalledOnceWith(message);
    expect(router.navigate).not.toHaveBeenCalled();

    component.form.setValue({ novaSenha: 'senha-sintetica-comprida' });
    component.submit();
    expect(auth.resetarSenha.calls.mostRecent().args).toEqual([prova, 'senha-sintetica-comprida']);
    expect(router.navigate).toHaveBeenCalledOnceWith(['/authentication/login'], { replaceUrl: true });
  });
});
