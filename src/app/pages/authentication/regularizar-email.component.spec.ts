import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { RegularizarEmailComponent } from './regularizar-email.component';
import { canalSuporteInstitucional } from './shared/suporte-institucional';

describe('Regularização assistida de e-mail', () => {
  let fixture: ComponentFixture<RegularizarEmailComponent>;
  let auth: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    auth = jasmine.createSpyObj('AuthService', ['concluirAlteracaoEmailAssistida']);
    auth.concluirAlteracaoEmailAssistida.and.returnValue(of(undefined));
    await TestBed.configureTestingModule({
      imports: [RegularizarEmailComponent],
      providers: [provideRouter([]), provideNoopAnimations(), { provide: AuthService, useValue: auth }],
    }).compileComponents();
    spyOn(history, 'replaceState');
  });

  function iniciar(fragment: string | null) {
    TestBed.inject(ActivatedRoute).fragment = of(fragment);
    fixture = TestBed.createComponent(RegularizarEmailComponent);
    fixture.detectChanges();
  }

  it('remove a prova do endereço e somente confirma após ação explícita', () => {
    iniciar('prova=prova-sintetica');
    expect(history.replaceState).toHaveBeenCalledWith(history.state, '', window.location.pathname);
    expect(auth.concluirAlteracaoEmailAssistida).not.toHaveBeenCalled();
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
    expect(auth.concluirAlteracaoEmailAssistida).toHaveBeenCalledOnceWith('prova-sintetica');
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('E-mail de acesso atualizado');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it('não oferece confirmação sem prova e informa quando o link foi recusado', () => {
    iniciar(null);
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    fixture.destroy();
    auth.concluirAlteracaoEmailAssistida.and.returnValue(throwError(() => ({status: 401})));
    iniciar('prova=prova-invalida');
    fixture.componentInstance.confirmar();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('h1').textContent).toContain('Este link não está mais disponível');
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it('só oferece suporte quando há URL HTTPS configurada sem credenciais', () => {
    const documento = document.implementation.createHTMLDocument('');
    const meta = documento.createElement('meta');
    meta.name = 'clickmanager-suporte-url';
    documento.head.append(meta);
    for (const valor of ['', 'javascript:alert(1)', 'http://example.invalid', 'https://usuario@example.invalid']) {
      meta.content = valor; expect(canalSuporteInstitucional(documento)).toBeNull();
    }
    meta.content = 'https://example.invalid/atendimento';
    expect(canalSuporteInstitucional(documento)).toBe(meta.content);
  });
});
