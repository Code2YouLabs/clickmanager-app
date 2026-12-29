import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { TablerIconsModule } from 'angular-tabler-icons';
import { IconMail } from 'angular-tabler-icons/icons';
import { of, Subject, throwError } from 'rxjs';
import { AuthService } from '../../../services/auth.service';
import { AppBoxedForgotPasswordComponent } from './boxed-forgot-password.component';

describe('Solicitação pública de recuperação', () => {
  let fixture: ComponentFixture<AppBoxedForgotPasswordComponent>;
  let auth: jasmine.SpyObj<AuthService>;
  const elemento = <T extends HTMLElement>(selector: string): T => fixture.nativeElement.querySelector(selector);
  const enviar = () => {
    elemento<HTMLButtonElement>('button[type=submit]').click();
    fixture.detectChanges();
  };
  const preencher = (email: string) => {
    fixture.componentInstance.form.controls.email.setValue(email);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['recuperarSenha']);
    auth.recuperarSenha.and.returnValue(of(undefined));
    await TestBed.configureTestingModule({
      imports: [AppBoxedForgotPasswordComponent, TablerIconsModule.pick({ IconMail })],
      providers: [provideRouter([]), provideNoopAnimations(), { provide: AuthService, useValue: auth }],
    }).compileComponents();
    fixture = TestBed.createComponent(AppBoxedForgotPasswordComponent);
    fixture.detectChanges();
  });

  it('identifica o campo para teclado, leitor e preenchimento e foca a entrada inválida', () => {
    preencher('endereco-invalido');
    enviar();
    const campo = elemento<HTMLInputElement>('#recovery-email');
    expect(campo.labels?.[0].textContent).toBe('E-mail');
    expect(campo.inputMode).toBe('email');
    expect(campo.autocomplete).toBe('email');
    expect(document.activeElement).toBe(campo);
    expect(fixture.nativeElement.textContent).toContain('Informe um e-mail válido.');
    expect(auth.recuperarSenha).not.toHaveBeenCalled();
  });

  it('registra uma vez enquanto aguarda e mostra confirmação neutra, sem redirecionar', () => {
    const resposta = new Subject<void>();
    auth.recuperarSenha.and.returnValue(resposta);
    preencher('titular@example.invalid');
    enviar();
    fixture.componentInstance.submit();
    expect(auth.recuperarSenha).toHaveBeenCalledOnceWith('titular@example.invalid');
    expect(elemento<HTMLButtonElement>('button[type=submit]').disabled).toBeTrue();
    expect(elemento('form').getAttribute('aria-busy')).toBe('true');

    resposta.next();
    resposta.complete();
    fixture.detectChanges();
    expect(elemento('h1').textContent).toBe('Confira seu e-mail');
    expect(document.activeElement).toBe(elemento('h1'));
    expect(elemento('form')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('pasta de spam');
    expect(fixture.nativeElement.textContent).toContain('a partir da emissão');
    expect(fixture.nativeElement.textContent).not.toContain('titular@example.invalid');
    expect(elemento<HTMLAnchorElement>('.recovery-actions a').pathname).toBe('/authentication/login');
  });

  it('só registra outra solicitação após voltar ao formulário e confirmar novamente', () => {
    preencher('outro@example.invalid');
    enviar();
    elemento<HTMLButtonElement>('.recovery-actions button').click();
    fixture.detectChanges();
    expect(elemento('h1').textContent).toBe('Esqueceu sua senha?');
    expect(elemento<HTMLInputElement>('#recovery-email').value).toBe('outro@example.invalid');
    expect(auth.recuperarSenha).toHaveBeenCalledTimes(1);
    enviar();
    expect(auth.recuperarSenha).toHaveBeenCalledTimes(2);
  });

  for (const [status, mensagem] of [
    [429, 'Muitas tentativas.'],
    [503, 'temporariamente indisponível'],
    [0, 'Não foi possível confirmar a solicitação.'],
    [504, 'Não foi possível confirmar a solicitação.'],
  ] as const) {
    it(`exibe orientação neutra de erro para ${status} sem expor a resposta do servidor`, () => {
      auth.recuperarSenha.and.returnValue(throwError(() => ({ status, error: { message: 'Informação interna.' } })));
      preencher('titular@example.invalid');
      enviar();
      expect(elemento('[role=alert]').textContent).toContain(mensagem);
      expect(elemento('[role=alert]').textContent).not.toContain('Informação interna.');
      expect(elemento<HTMLButtonElement>('button[type=submit]').disabled).toBeFalse();
      expect(elemento('h1').textContent).toBe('Esqueceu sua senha?');
    });
  }
});
