import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TablerIconsModule } from 'angular-tabler-icons';
import { IconCheck, IconEye, IconEyeOff, IconLinkOff } from 'angular-tabler-icons/icons';
import { ToastrService } from 'ngx-toastr';
import { of, Subject, throwError } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { AppBoxedResetPasswordComponent } from './boxed-reset-password.component';

describe('Redefinição de senha com prova no fragmento', () => {
  const prova = 'prova-sintetica';
  const senha = 'senha-sintetica-comprida';
  let fixture: ComponentFixture<AppBoxedResetPasswordComponent>;
  let auth: jasmine.SpyObj<AuthService>;
  let toastr: jasmine.SpyObj<ToastrService>;
  let router: Router;

  const elemento = <T extends HTMLElement>(selector: string): T => fixture.nativeElement.querySelector(selector);
  function criar(fragment: string | null, regularizacaoAssistida = false): void {
    const route = TestBed.inject(ActivatedRoute);
    route.fragment = of(fragment);
    route.snapshot.data = { regularizacaoAssistida };
    fixture = TestBed.createComponent(AppBoxedResetPasswordComponent);
    fixture.detectChanges();
  }
  const preencher = (novaSenha: string, confirmacao = novaSenha) => {
    fixture.componentInstance.form.setValue({ novaSenha, confirmacao });
    fixture.detectChanges();
  };
  const enviar = () => {
    elemento<HTMLButtonElement>('button[type=submit]').click();
    fixture.detectChanges();
  };

  beforeEach(async () => {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['resetarSenha', 'concluirRegularizacao']);
    auth.resetarSenha.and.returnValue(of(undefined));
    auth.concluirRegularizacao.and.returnValue(of(undefined));
    toastr = jasmine.createSpyObj<ToastrService>('ToastrService', ['success', 'error']);
    await TestBed.configureTestingModule({
      imports: [AppBoxedResetPasswordComponent, TablerIconsModule.pick({ IconCheck, IconEye, IconEyeOff, IconLinkOff })],
      providers: [
        provideRouter([]), provideNoopAnimations(),
        { provide: AuthService, useValue: auth },
        { provide: ToastrService, useValue: toastr },
      ],
    }).compileComponents();
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    spyOn(history, 'replaceState');
  });

  it('remove prova do histórico e só consome após interação explícita', () => {
    criar(`prova=${prova}`);
    expect(history.replaceState).toHaveBeenCalledWith(history.state, '', window.location.pathname);
    expect(auth.resetarSenha).not.toHaveBeenCalled();
    expect(auth.concluirRegularizacao).not.toHaveBeenCalled();
    preencher(senha);
    enviar();
    expect(auth.resetarSenha).toHaveBeenCalledOnceWith(prova, senha);
    expect(elemento('h1').textContent).toBe('Senha redefinida com sucesso!');
    expect(document.activeElement).toBe(elemento('h1'));
    expect(fixture.componentInstance.form.getRawValue()).toEqual({ novaSenha: '', confirmacao: '' });
    expect(router.navigate).not.toHaveBeenCalled();
    expect(elemento<HTMLAnchorElement>('.recovery-actions a').pathname).toBe('/authentication/login');
    fixture.componentInstance.submit();
    expect(auth.resetarSenha).toHaveBeenCalledTimes(1);
  });

  it('limpa um novo fragmento na mesma rota e recomeça após a conclusão anterior', async () => {
    const rota = '/authentication/resetar-senha';
    router.resetConfig([{ path: 'authentication/resetar-senha', component: AppBoxedResetPasswordComponent }]);
    const harness = await RouterTestingHarness.create();
    const primeiraPagina = await harness.navigateByUrl(`${rota}#prova=${prova}`, AppBoxedResetPasswordComponent);
    primeiraPagina.form.setValue({ novaSenha: senha, confirmacao: senha });
    primeiraPagina.submit();
    harness.detectChanges();
    expect(primeiraPagina.etapa).toBe('concluido');

    const outraProva = 'outra-prova-sintetica';
    const mesmaPagina = await harness.navigateByUrl(`${rota}#prova=${outraProva}`, AppBoxedResetPasswordComponent);
    expect(mesmaPagina).toBe(primeiraPagina);
    expect(history.replaceState).toHaveBeenCalledTimes(2);
    expect(mesmaPagina.etapa).toBe('senha');
    expect(mesmaPagina.form.getRawValue()).toEqual({ novaSenha: '', confirmacao: '' });
    expect(auth.resetarSenha).toHaveBeenCalledOnceWith(prova, senha);

    mesmaPagina.form.setValue({ novaSenha: senha, confirmacao: senha });
    mesmaPagina.submit();
    expect(auth.resetarSenha.calls.mostRecent().args).toEqual([outraProva, senha]);
  });

  it('mantém a nova prova quando a resposta anterior chega após a troca de fragmento', async () => {
    const rota = '/authentication/resetar-senha';
    router.resetConfig([{ path: 'authentication/resetar-senha', component: AppBoxedResetPasswordComponent }]);
    const respostaAnterior = new Subject<void>();
    auth.resetarSenha.and.returnValues(respostaAnterior, of(undefined));
    const harness = await RouterTestingHarness.create();
    const pagina = await harness.navigateByUrl(`${rota}#prova=${prova}`, AppBoxedResetPasswordComponent);
    pagina.form.setValue({ novaSenha: senha, confirmacao: senha });
    pagina.submit();

    const outraProva = 'nova-prova-sintetica';
    await harness.navigateByUrl(`${rota}#prova=${outraProva}`, AppBoxedResetPasswordComponent);
    expect(pagina.enviando).toBeFalse();
    expect(pagina.form.getRawValue()).toEqual({ novaSenha: '', confirmacao: '' });
    respostaAnterior.next();
    respostaAnterior.complete();
    expect(pagina.etapa).toBe('senha');

    pagina.form.setValue({ novaSenha: senha, confirmacao: senha });
    pagina.submit();
    expect(auth.resetarSenha.calls.allArgs()).toEqual([[prova, senha], [outraProva, senha]]);
    expect(pagina.etapa).toBe('concluido');
  });

  it('preserva a confirmação, o destino e a finalidade da regularização existente', () => {
    criar(`prova=${prova}`, true);
    expect(elemento('#recovery-password-confirmation')).toBeNull();
    preencher(senha);
    enviar();
    expect(auth.concluirRegularizacao).toHaveBeenCalledOnceWith(prova, senha);
    expect(auth.resetarSenha).not.toHaveBeenCalled();
    expect(toastr.success).toHaveBeenCalledOnceWith('Regularização concluída. Entre com sua nova senha.');
    expect(router.navigate).toHaveBeenCalledWith(['/authentication/login'], { replaceUrl: true });
  });

  it('mostra instrução de recuperação quando a página é aberta sem a prova', () => {
    criar(null);
    expect(elemento('h1').textContent).toBe('O link está incompleto');
    expect(elemento('form')).toBeNull();
    expect(elemento<HTMLAnchorElement>('.recovery-actions a').pathname).toBe('/authentication/recuperar-senha');
    expect(auth.resetarSenha).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('mostra um único estado terminal para o 401 e apaga os valores transitórios', () => {
    criar(`prova=${prova}`);
    auth.resetarSenha.and.returnValue(throwError(() => ({ status: 401 })));
    preencher(senha);
    enviar();
    expect(elemento('h1').textContent).toBe('Este link não está mais disponível');
    expect(elemento('form')).toBeNull();
    expect(elemento<HTMLAnchorElement>('.recovery-actions a').pathname).toBe('/authentication/recuperar-senha');
    expect(fixture.componentInstance.form.getRawValue()).toEqual({ novaSenha: '', confirmacao: '' });
    fixture.componentInstance.submit();
    expect(auth.resetarSenha).toHaveBeenCalledTimes(1);
  });

  it('exibe a recusa pela política e permite nova tentativa com a mesma prova', () => {
    criar(`prova=${prova}`);
    const message = 'Senha comum ou previsível. Escolha outra senha.';
    auth.resetarSenha.and.returnValues(throwError(() => ({ status: 400, error: { message } })), of(undefined));

    preencher('senha-recusada-comprida');
    enviar();
    expect(elemento('[role=alert]').textContent).toBe(message);
    expect(router.navigate).not.toHaveBeenCalled();

    preencher(senha);
    enviar();
    expect(auth.resetarSenha.calls.mostRecent().args).toEqual([prova, senha]);
    expect(elemento('h1').textContent).toBe('Senha redefinida com sucesso!');
  });

  it('expõe rótulos e preenchimento automático e alterna a visibilidade sem alterar a senha', () => {
    criar(`prova=${prova}`);
    preencher(senha);
    const campo = elemento<HTMLInputElement>('#recovery-password');
    const confirmar = elemento<HTMLInputElement>('#recovery-password-confirmation');
    expect(campo.labels?.[0].textContent).toBe('Nova senha');
    expect(confirmar.labels?.[0].textContent).toBe('Confirme a nova senha');
    expect(campo.autocomplete).toBe('new-password');
    expect(confirmar.autocomplete).toBe('new-password');
    expect(campo.getAttribute('aria-describedby')).toContain('recovery-password-rules');
    elemento<HTMLButtonElement>('[aria-label="Mostrar nova senha"]').click();
    fixture.detectChanges();
    expect(campo.type).toBe('text');
    expect(campo.value).toBe(senha);
    expect(confirmar.type).toBe('password');
    elemento<HTMLButtonElement>('[aria-label="Ocultar nova senha"]').click();
    fixture.detectChanges();
    expect(campo.type).toBe('password');
  });

  it('foca a confirmação divergente e preserva espaços e Unicode do valor enviado', () => {
    criar(`prova=${prova}`);
    const novaSenha = '  Café em família com 🚲  ';
    preencher(novaSenha, novaSenha.trim());
    enviar();
    expect(fixture.nativeElement.textContent).toContain('Digite a mesma senha nos dois campos.');
    expect(document.activeElement).toBe(elemento('#recovery-password-confirmation'));
    expect(auth.resetarSenha).not.toHaveBeenCalled();
    preencher(novaSenha);
    enviar();
    expect(auth.resetarSenha).toHaveBeenCalledOnceWith(prova, novaSenha);
  });

  it('recusa senha curta, longa, em branco ou multilinha antes de chamar o endpoint', () => {
    criar(`prova=${prova}`);
    for (const invalida of ['🌿'.repeat(14), '🌿'.repeat(129), ' '.repeat(20), 'senha comprida\ncom quebra']) {
      preencher(invalida);
      enviar();
    }
    expect(auth.resetarSenha).not.toHaveBeenCalled();
  });

  it('aceita 128 pontos depois de NFC sem truncar a entrada decomposta', () => {
    criar(`prova=${prova}`);
    const decomposta = 'Cafe\u0301 com pães 🍞 '.repeat(8);
    expect(Array.from(decomposta.normalize('NFC')).length).toBe(128);
    preencher(decomposta);
    enviar();
    expect(auth.resetarSenha).toHaveBeenCalledOnceWith(prova, decomposta);
  });

  it('evita duplicar o POST em curso e mantém acesso ao formulário após indisponibilidade', () => {
    criar(`prova=${prova}`);
    const resposta = new Subject<void>();
    auth.resetarSenha.and.returnValue(resposta);
    preencher(senha);
    enviar();
    fixture.componentInstance.submit();
    expect(auth.resetarSenha).toHaveBeenCalledTimes(1);
    expect(elemento<HTMLButtonElement>('button[type=submit]').disabled).toBeTrue();
    expect(elemento<HTMLInputElement>('#recovery-password').readOnly).toBeTrue();
    resposta.error({ status: 503 });
    fixture.detectChanges();
    expect(elemento('[role=alert]').textContent).toContain('temporariamente indisponível');
    expect(elemento<HTMLButtonElement>('button[type=submit]').disabled).toBeFalse();
    expect(fixture.componentInstance.form.controls.novaSenha.value).toBe(senha);
  });

  for (const [status, mensagem] of [
    [429, 'Muitas tentativas.'],
    [0, 'Não foi possível confirmar a alteração.'],
  ] as const) {
    it(`permite nova tentativa explícita depois da resposta ${status}`, () => {
      criar(`prova=${prova}`);
      auth.resetarSenha.and.returnValues(throwError(() => ({ status })), of(undefined));
      preencher(senha);
      enviar();
      expect(elemento('[role=alert]').textContent).toContain(mensagem);
      expect(auth.resetarSenha).toHaveBeenCalledTimes(1);
      expect(elemento<HTMLButtonElement>('button[type=submit]').disabled).toBeFalse();
      enviar();
      expect(auth.resetarSenha).toHaveBeenCalledTimes(2);
      expect(elemento('h1').textContent).toBe('Senha redefinida com sucesso!');
    });
  }
});
