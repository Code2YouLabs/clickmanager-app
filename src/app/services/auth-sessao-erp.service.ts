import { HttpErrorResponse } from '@angular/common/http';
import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, inject } from '@angular/core';
import { Observable, Subject, defer, firstValueFrom } from 'rxjs';

interface Marcador {
  epoca: string;
  renovacaoIncerta?: boolean;
}

const CHAVE = 'clickmanager.identidade.erp.v2.estado';
const EXCLUSAO = 'clickmanager.identidade.erp.v2';

/** O armazenamento compartilhado contém somente a época de navegação, sem dados de autenticação. */
@Injectable({ providedIn: 'root' })
export class AuthSessaoErp {
  private readonly browser = inject(DOCUMENT).defaultView;
  private readonly mudancas = new Subject<void>();
  readonly mudou = this.mudancas.asObservable();
  private canal?: BroadcastChannel;
  private iniciado = false;
  private readonly storageAlterado = (evento: StorageEvent) => {
    if (evento.key === CHAVE || evento.key === null) this.mudancas.next();
  };

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.browser?.removeEventListener('storage', this.storageAlterado);
      this.canal?.close();
    });
  }

  iniciar(): void {
    if (!this.browser || this.iniciado) return;
    this.iniciado = true;
    if ('BroadcastChannel' in this.browser) {
      this.canal = new BroadcastChannel(EXCLUSAO);
      this.canal.onmessage = () => this.mudancas.next();
    }
    this.browser.addEventListener('storage', this.storageAlterado);
  }

  atual(): Marcador {
    try {
      const valor = this.browser?.localStorage.getItem(CHAVE);
      const estado = valor ? JSON.parse(valor) as Partial<Marcador> : {};
      return typeof estado.epoca === 'string'
        ? { epoca: estado.epoca, renovacaoIncerta: estado.renovacaoIncerta === true }
        : { epoca: '' };
    } catch {
      return { epoca: '' };
    }
  }

  mudarIdentidade(): string {
    return this.gravar({ epoca: crypto.randomUUID() }).epoca;
  }

  marcarRenovacaoIncerta(): void {
    this.gravar({ epoca: this.atual().epoca, renovacaoIncerta: true });
  }

  resolverRenovacao(): void {
    this.gravar({ epoca: this.atual().epoca });
  }

  exclusivo<T>(acao: () => Observable<T>): Observable<T> {
    return defer(() => {
      if (!this.browser?.isSecureContext || !this.browser.navigator.locks || !this.canal) {
        throw new HttpErrorResponse({ status: 412, statusText: 'O navegador precisa de HTTPS, Web Locks e BroadcastChannel.' });
      }
      // Falha fechada antes de tocar em cookies se o armazenamento de coordenação estiver indisponível.
      this.browser.localStorage.getItem(CHAVE);
      return this.browser.navigator.locks.request(EXCLUSAO, () => firstValueFrom(acao()));
    });
  }

  private gravar(marcador: Marcador): Marcador {
    this.browser!.localStorage.setItem(CHAVE, JSON.stringify(marcador));
    this.canal?.postMessage('estado');
    return marcador;
  }
}
