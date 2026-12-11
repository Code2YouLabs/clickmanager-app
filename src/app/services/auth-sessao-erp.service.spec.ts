import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, Observable, of } from 'rxjs';
import { AuthSessaoErp } from './auth-sessao-erp.service';

describe('AuthSessaoErp', () => {
  let sessao: AuthSessaoErp;
  let memoria: Map<string, string>;
  let fila: Promise<unknown>;
  let suportado: boolean;

  beforeEach(() => {
    memoria = new Map();
    fila = Promise.resolve();
    suportado = true;
    const browser = {
      isSecureContext: true,
      BroadcastChannel,
      localStorage: { getItem: (chave: string) => memoria.get(chave), setItem: (chave: string, valor: string) => memoria.set(chave, valor) },
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      navigator: {
        get locks() {
          return suportado ? { request: <T>(_chave: string, trabalho: () => Promise<T>) => {
            const resultado = fila.then(trabalho);
            fila = resultado.catch(() => undefined);
            return resultado;
          } } : undefined;
        },
      },
    };
    TestBed.configureTestingModule({ providers: [{ provide: DOCUMENT, useValue: { defaultView: browser } }] });
    sessao = TestBed.inject(AuthSessaoErp);
    sessao.iniciar();
  });

  it('serializa operações e libera a próxima após uma falha', async () => {
    let falhar!: () => void;
    const ordem: string[] = [];
    const inicial = firstValueFrom(sessao.exclusivo(() => new Observable<void>(observador => {
      ordem.push('primeira');
      falhar = () => observador.error(new Error('falha de teste'));
    }))).catch(() => undefined);
    const segunda = firstValueFrom(sessao.exclusivo(() => {
      ordem.push('segunda');
      return of('pronta');
    }));
    await Promise.resolve();
    expect(ordem).toEqual(['primeira']);
    falhar();
    await inicial;
    expect(await segunda).toBe('pronta');
    expect(ordem).toEqual(['primeira', 'segunda']);
  });

  it('marca renovação indeterminada sem armazenar credenciais e limpa a marca após confirmação', () => {
    const epoca = sessao.mudarIdentidade();
    sessao.marcarRenovacaoIncerta();
    expect(sessao.atual()).toEqual({ epoca, renovacaoIncerta: true });
    expect([...memoria.values()].join('')).not.toMatch(/token|senha|cookie/i);
    sessao.resolverRenovacao();
    expect(sessao.atual()).toEqual({ epoca, renovacaoIncerta: false });
    sessao.marcarRenovacaoIncerta();
    expect(sessao.mudarIdentidade()).not.toBe(epoca);
    expect(sessao.atual().renovacaoIncerta).toBeFalse();
  });

  it('falha antes de executar mutação em navegador sem Web Locks', async () => {
    suportado = false;
    const mutacao = jasmine.createSpy().and.returnValue(of(null));
    await expectAsync(firstValueFrom(sessao.exclusivo(mutacao))).toBeRejected();
    expect(mutacao).not.toHaveBeenCalled();
  });
});
