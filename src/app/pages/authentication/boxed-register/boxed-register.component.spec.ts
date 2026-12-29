import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { Subject, of, throwError } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from 'src/app/services/auth.service';
import { TipoEmpresa } from 'src/app/models/empresa/tipo-empresa.enum';
import { OnboardingV2Service } from 'src/app/pages/onboarding-v2/services/onboarding-v2.service';
import { OnboardingV2StateService } from 'src/app/pages/onboarding-v2/services/onboarding-v2-state.service';
import { LandingpagePublicService } from 'src/app/pages/theme-pages/landingpage/landingpage-public.service';
import { AppBoxedRegisterComponent } from './boxed-register.component';

describe('AppBoxedRegisterComponent — cadastro acessível', () => {
  let fixture: ComponentFixture<AppBoxedRegisterComponent>;
  let component: AppBoxedRegisterComponent;
  let service: jasmine.SpyObj<OnboardingV2Service>;
  let state: jasmine.SpyObj<OnboardingV2StateService>;
  let auth: jasmine.SpyObj<AuthService>;
  let toastr: jasmine.SpyObj<ToastrService>;
  let router: Router;
  const element = <T extends HTMLElement>(selector: string): T => fixture.nativeElement.querySelector(selector);
  const render = () => fixture.detectChanges();
  const valid = () => { component.usuario.setValue({ nome: 'Marina Costa', email: 'marina@teste.com', senha: 'SenhaFicticia123!', confirmarSenha: 'SenhaFicticia123!' }); render(); };
  const usuarioCadastrado = { id: 7 } as any;
  const progress = { status: 'started', currentStep: 'company', onboardingConcluido: false } as any;

  beforeEach(async () => {
    service = jasmine.createSpyObj('OnboardingV2Service', ['ofertaExperimentacao']);
    service.ofertaExperimentacao.and.returnValue(of({ habilitada: false, diasGratuitos: 0, revisao: 1, cadastroIntegrado: true }));
    state = jasmine.createSpyObj('OnboardingV2StateService', ['refreshProgress']);
    auth = jasmine.createSpyObj('AuthService', ['cadastrarErp']);
    toastr = jasmine.createSpyObj('ToastrService', ['error', 'warning', 'success']);
    const landing = jasmine.createSpyObj('LandingpagePublicService', ['registrarEtapa']); landing.registrarEtapa.and.returnValue(of({}));
    state.refreshProgress.and.returnValue(of(progress)); auth.cadastrarErp.and.returnValue(of(usuarioCadastrado));
    await TestBed.configureTestingModule({ imports: [AppBoxedRegisterComponent], providers: [provideRouter([]), provideNoopAnimations(), { provide: OnboardingV2Service, useValue: service }, { provide: OnboardingV2StateService, useValue: state }, { provide: AuthService, useValue: auth }, { provide: ToastrService, useValue: toastr }, { provide: LandingpagePublicService, useValue: landing }] }).compileComponents();
    router = TestBed.inject(Router); spyOn(router, 'navigateByUrl').and.resolveTo(true);
    fixture = TestBed.createComponent(AppBoxedRegisterComponent); component = fixture.componentInstance;
    render(); await fixture.whenStable();
  });

  it('mantém quatro campos e suas associações/autocomplete/teclado', () => {
    expect(element('form').querySelectorAll('input').length).toBe(4);
    for (const id of ['register-name', 'register-email', 'register-password', 'register-confirm-password']) expect(element<HTMLInputElement>('#' + id).labels?.length).toBe(1);
    expect(element<HTMLInputElement>('#register-name').autocomplete).toBe('name');
    expect(element('#register-email').getAttribute('inputmode')).toBe('email');
    expect(element<HTMLInputElement>('#register-confirm-password').autocomplete).toBe('new-password');
  });

  it('impede registro vazio, mostra validações e foca nome', () => {
    element<HTMLButtonElement>('.auth-submit-btn').click(); render();
    expect(auth.cadastrarErp).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(element('#register-name'));
    expect(fixture.nativeElement.textContent).toContain('Informe seu nome.');
    expect(fixture.nativeElement.textContent).toContain('Repita a senha.');
  });

  it('preserva mínimo de seis caracteres do nome e senha e formato do e-mail', () => {
    component.usuario.setValue({ nome: 'Ana', email: 'email-invalido', senha: '123', confirmarSenha: '123' }); render(); component.submit(); render();
    expect(component.usuarioNomeControl.hasError('minlength')).toBeTrue();
    expect(component.usuarioEmailControl.hasError('email')).toBeTrue();
    expect(component.usuarioSenhaControl.hasError('minlength')).toBeTrue();
    expect(auth.cadastrarErp).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('O nome deve ter no mínimo 6 caracteres.');
  });

  it('anuncia comparação de senhas pelo Material e foca confirmação sem mudar validators', () => {
    valid(); component.usuarioConfirmarSenhaControl.setValue('OutraSenha!'); render(); component.submit(); render();
    expect(auth.cadastrarErp).not.toHaveBeenCalled();
    expect(component.usuarioConfirmarSenhaControl.valid).toBeTrue();
    expect(element('#register-confirm-password').getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(element('#register-confirm-password'));
    expect(fixture.nativeElement.textContent).toContain('As senhas não coincidem.');
    const described = element('#register-confirm-password').getAttribute('aria-describedby');
    expect(described).toBeTruthy();
    expect(fixture.nativeElement.querySelector('#' + described)?.textContent).toContain('As senhas não coincidem.');
  });

  it('mostra/oculta ambas as senhas independentemente', () => {
    valid(); element<HTMLButtonElement>('[aria-label="Mostrar senha"]').click(); render();
    expect(element<HTMLInputElement>('#register-password').type).toBe('text');
    expect(element<HTMLInputElement>('#register-confirm-password').type).toBe('password');
    element<HTMLButtonElement>('[aria-label="Mostrar confirmação de senha"]').click(); render();
    expect(element<HTMLInputElement>('#register-confirm-password').type).toBe('text');
    element<HTMLButtonElement>('[aria-label="Ocultar senha"]').click(); render();
    expect(element<HTMLInputElement>('#register-password').type).toBe('password');
    expect(component.usuarioSenhaControl.value).toBe('SenhaFicticia123!');
  });

  it('permite Enter nativo no botão de visibilidade', () => {
    const button = element<HTMLButtonElement>('[aria-label="Mostrar senha"]');
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }); button.dispatchEvent(event);
    expect(event.defaultPrevented).toBeFalse();
    expect(auth.cadastrarErp).not.toHaveBeenCalled();
  });

  it('Enter avança entre campos e submete uma vez no último', () => {
    const response = new Subject<any>(); auth.cadastrarErp.and.returnValue(response); valid();
    element<HTMLInputElement>('#register-name').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(element('#register-email'));
    const last = element<HTMLInputElement>('#register-confirm-password');
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); render();
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(auth.cadastrarErp).toHaveBeenCalledTimes(1);
    expect(element<HTMLButtonElement>('.auth-submit-btn').disabled).toBeTrue();
    expect(fixture.nativeElement.querySelector('app-erp-google-button')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Cadastro em andamento');
  });

  it('Enter inválido no último campo apresenta erro e não chama API', () => {
    element<HTMLInputElement>('#register-confirm-password').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); render();
    expect(auth.cadastrarErp).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(element('#register-name'));
  });

  it('preserva payload, autenticação por tokens e redirecionamento do onboarding', () => {
    auth.cadastrarErp.and.returnValue(of(usuarioCadastrado)); valid(); component.submit(); render();
    expect(auth.cadastrarErp).toHaveBeenCalledOnceWith({ revisaoOferta: 1, empresa: { nome: 'Empresa de Marina Costa', tipoEmpresa: TipoEmpresa.GRAFICA, email: 'marina@teste.com' }, usuario: { nome: 'Marina Costa', username: 'marina@teste.com', senha: 'SenhaFicticia123!' } });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/onboarding-v2/empresa');
    expect(toastr.success).toHaveBeenCalledWith('Conta criada. Complete a configuração inicial.');
    expect(component.busy).toBeFalse();
  });

  it('encaminha a conta criada sem cobertura para as ofertas quando o onboarding retorna 402', () => {
    auth.cadastrarErp.and.returnValue(of(usuarioCadastrado));
    state.refreshProgress.and.returnValue(throwError(() => ({ status: 402 })));
    valid();

    component.submit();
    render();

    expect(router.navigateByUrl).toHaveBeenCalledWith('/billing/pagamento');
    expect(toastr.success).toHaveBeenCalledWith('Conta criada. Consulte as ofertas para liberar o acesso.');
    expect(toastr.error).not.toHaveBeenCalled();
    expect(component.busy).toBeFalse();
  });

  it('segue o passo devolvido pelo backend sem alterar onboarding', () => {
    auth.cadastrarErp.and.returnValue(of(usuarioCadastrado)); state.refreshProgress.and.returnValue(of({ ...progress, status: 'products_completed', currentStep: 'products' })); valid(); component.submit();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/onboarding-v2/resumo');
  });

  it('exibe erro do backend, mantém dados e libera tentativa seguinte', () => {
    auth.cadastrarErp.and.returnValue(throwError(() => ({ error: { message: 'E-mail já cadastrado' } }))); valid(); component.submit(); render();
    expect(element('[role="alert"]').textContent).toContain('Erro ao concluir cadastro: E-mail já cadastrado');
    expect(component.usuarioEmailControl.value).toBe('marina@teste.com');
    expect(component.busy).toBeFalse();
    auth.cadastrarErp.and.returnValue(new Subject<any>()); component.submit(); render();
    expect(element('[role="alert"]')).toBeNull();
  });

  it('preserva registro Google e tokens sem criar outro payload de conta', () => {
    auth.cadastrarErp.and.returnValue(of(usuarioCadastrado));
    (component as any).cadastrarGoogle({ credential: 'google-token-de-teste', nonce: 'nonce-controlado' }); render();
    expect(auth.cadastrarErp).toHaveBeenCalledOnceWith({
      revisaoOferta: 1, empresa: { nome: 'Minha empresa', tipoEmpresa: TipoEmpresa.GRAFICA }, usuario: { nome: 'Responsável' },
    }, { credential: 'google-token-de-teste', nonce: 'nonce-controlado' });
    expect(router.navigateByUrl).toHaveBeenCalledWith('/onboarding-v2/empresa');
    expect(component.busy).toBeFalse();
  });

  it('não recarrega a oferta quando os dados do cadastro Google entram em conflito', () => {
    auth.cadastrarErp.and.returnValue(throwError(() => ({
      status: 409, error: { message: 'Operação de segurança indisponível para esta identidade.' },
    })));
    (component as any).cadastrarGoogle({ credential: 'google-token-de-teste', nonce: 'nonce-controlado' });
    render();
    expect(service.ofertaExperimentacao).toHaveBeenCalledTimes(1);
    expect(element('[role="alert"]').textContent).toContain('entre pelo método cadastrado');
    expect(element('[role="alert"]').textContent).not.toContain('Confira as condições atuais');
  });

  it('recarrega a oferta quando a API informa que sua revisão mudou', () => {
    auth.cadastrarErp.and.returnValue(throwError(() => ({
      status: 409, error: { message: 'A oferta mudou. Confira as condições atuais antes de continuar.' },
    })));
    (component as any).cadastrarGoogle({ credential: 'google-token-de-teste', nonce: 'nonce-controlado' });
    render();
    expect(service.ofertaExperimentacao).toHaveBeenCalledTimes(2);
    expect(element('[role="alert"]').textContent).toContain('Confira as condições atuais');
  });

  it('bloqueia cadastro por senha durante Google e anuncia erro Google do backend', () => {
    valid(); component.googleLoading = true; component.submit(); expect(auth.cadastrarErp).not.toHaveBeenCalled();
    component.googleLoading = false; auth.cadastrarErp.and.returnValue(throwError(() => ({ error: { message: 'Cadastro indisponível' } })));
    (component as any).cadastrarGoogle({ credential: 'google-token-de-teste', nonce: 'nonce-controlado' }); render();
    expect(element('[role="alert"]').textContent).toContain('Erro ao entrar com Google: Cadastro indisponível');
    expect(component.busy).toBeFalse();
  });

  it('mantém o link real para voltar ao login', () => {
    const link = element<HTMLAnchorElement>('.auth-switch a'); expect(link.getAttribute('href')).toBe('/authentication/login');
    link.click(); expect(router.serializeUrl((router.navigateByUrl as jasmine.Spy).calls.mostRecent().args[0])).toBe('/authentication/login');
  });
});
