import { TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import { ErpGoogleButtonComponent } from './erp-google-button.component';

describe('ErpGoogleButtonComponent', () => {
  type Callback = (dados: { credential: string }) => void;
  const janela = window as Window & { google?: unknown };
  let googleAnterior: unknown;
  let callback: Callback;
  let inicializar: jasmine.Spy;
  let renderizar: jasmine.Spy;

  beforeEach(() => {
    googleAnterior = janela.google;
    inicializar = jasmine.createSpy('initialize').and.callFake((config: { callback: Callback }) => {
      callback = config.callback;
    });
    renderizar = jasmine.createSpy('renderButton').and.callFake((destino: HTMLElement) => {
      destino.append(document.createElement('span'));
    });
    janela.google = { accounts: { id: { initialize: inicializar, renderButton: renderizar } } };
    TestBed.configureTestingModule({ imports: [ErpGoogleButtonComponent] });
  });

  afterEach(() => {
    if (googleAnterior === undefined) delete janela.google;
    else janela.google = googleAnterior;
  });

  it('retira o botão com o desafio vencido, descarta seu callback e permite emitir um novo', fakeAsync(() => {
    const fixture = TestBed.createComponent(ErpGoogleButtonComponent);
    const emitir = jasmine.createSpy('desafio').and.returnValues(of({ valor: 'primeiro' }), of({ valor: 'segundo' }));
    const obtida = jasmine.createSpy('obtida');
    fixture.componentRef.setInput('desafio', emitir);
    fixture.componentRef.setInput('desafioPublico', true);
    fixture.componentInstance.obtida.subscribe(obtida);
    fixture.detectChanges();
    flushMicrotasks();
    const callbackAntigo = callback;
    expect(renderizar).toHaveBeenCalledTimes(1);

    tick(295_000);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('expirou');
    callbackAntigo({ credential: 'credencial-obsoleta' });
    expect(obtida).not.toHaveBeenCalled();

    fixture.nativeElement.querySelector('button').click();
    flushMicrotasks();
    fixture.detectChanges();
    expect(emitir).toHaveBeenCalledTimes(2);
    callback({ credential: 'credencial-nova' });
    expect(obtida).toHaveBeenCalledOnceWith({ credential: 'credencial-nova', nonce: 'segundo' });
    fixture.destroy();
  }));
});
