import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { defaults } from 'src/app/config';
import { BlankComponent } from 'src/app/layouts/blank/blank.component';
import { AuthApiService, DiagnosticoIdentidade } from 'src/app/services/auth-api.service';
import { AuthService } from 'src/app/services/auth.service';
import { CoreService } from 'src/app/services/core.service';
import { AvisoVerificacaoEmailComponent } from './aviso-verificacao-email.component';

@Component({ template: '' })
class PaginaTeste {}

describe('AvisoVerificacaoEmailComponent', () => {
  const pendente = { habilitado: true, emailVerificado: false, canalEmailDisponivel: true } as DiagnosticoIdentidade;
  let usuarios: BehaviorSubject<{ id: number } | null>;
  let api: jasmine.SpyObj<AuthApiService>;

  beforeEach(() => {
    usuarios = new BehaviorSubject<{ id: number } | null>(null);
    api = jasmine.createSpyObj('AuthApiService', ['diagnosticoErp']);
    TestBed.configureTestingModule({
      imports: [AvisoVerificacaoEmailComponent],
      providers: [
        provideRouter([{
          path: '',
          component: BlankComponent,
          children: [
            { path: 'authentication/login', component: PaginaTeste },
            { path: 'onboarding-v2/empresa', component: PaginaTeste },
          ],
        }]),
        { provide: CoreService, useValue: { getOptions: () => defaults } },
        { provide: AuthApiService, useValue: api },
        { provide: AuthService, useValue: { usuario$: usuarios } },
      ],
    });
  });

  it('oferece o atalho após login e retira o aviso quando o e-mail é confirmado em outra aba', () => {
    api.diagnosticoErp.and.returnValues(of(pendente), of({ ...pendente, emailVerificado: true }));
    const fixture = TestBed.createComponent(AvisoVerificacaoEmailComponent);
    fixture.detectChanges();
    expect(api.diagnosticoErp).not.toHaveBeenCalled();

    usuarios.next({ id: 42 });
    fixture.detectChanges();
    const atalho: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    const destino = TestBed.inject(Router).parseUrl(atalho.getAttribute('href')!);
    expect(destino.root.children['primary'].segments.map(s => s.path)).toEqual(['theme-pages', 'account-setting', '42']);
    expect(destino.queryParams).toEqual({ tab: 'seguranca' });

    window.dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('section')).toBeNull();
  });

  it('mostra a orientação no onboarding e mantém a tela de login livre do aviso', async () => {
    api.diagnosticoErp.and.returnValue(of(pendente));
    usuarios.next({ id: 42 });
    const harness = await RouterTestingHarness.create('/authentication/login');
    expect(harness.routeNativeElement?.querySelector('app-aviso-verificacao-email')).toBeNull();
    expect(api.diagnosticoErp).not.toHaveBeenCalled();

    await harness.navigateByUrl('/onboarding-v2/empresa');
    const aviso = harness.routeNativeElement?.querySelector('app-aviso-verificacao-email section');
    expect(aviso?.textContent).toContain('Após a configuração inicial');
    expect(aviso?.querySelector('a')).toBeNull();
  });

  it('cancela a leitura ao encerrar a sessão e não mostra aviso de outra conta', () => {
    const consulta = new Subject<DiagnosticoIdentidade>();
    api.diagnosticoErp.and.returnValue(consulta);
    const fixture = TestBed.createComponent(AvisoVerificacaoEmailComponent);
    usuarios.next({ id: 42 });
    expect(consulta.observed).toBeTrue();

    usuarios.next(null);
    expect(consulta.observed).toBeFalse();
    consulta.next(pendente);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('section')).toBeNull();
  });
});
