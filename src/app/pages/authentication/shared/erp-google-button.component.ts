import { Component, DestroyRef, ElementRef, OnInit, input, output, signal, inject, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface ProvaGoogleErp { credential: string; nonce: string }

// Os desafios públicos do ERP valem cinco minutos. Reserve tempo para o envio.
const VALIDADE_DESAFIO_PUBLICO_MS = 295_000;
const DESAFIO_EXPIRADO = 'A confirmação do Google expirou. Tente novamente para continuar.';

interface GoogleOidc {
  initialize(config: { client_id: string; nonce: string; callback: (dados: { credential?: string }) => void }): void;
  renderButton(elemento: HTMLElement, opcoes: { theme: string; size: string; text: string; locale: string }): void;
}

function googleOidc(): GoogleOidc | undefined {
  return (window as unknown as { google?: { accounts?: { id?: GoogleOidc } } }).google?.accounts?.id;
}

let carregamento: Promise<GoogleOidc> | undefined;
function carregarGoogle(): Promise<GoogleOidc> {
  const pronto = googleOidc();
  if (pronto) return Promise.resolve(pronto);
  return carregamento ??= new Promise<GoogleOidc>((resolve, reject) => {
    const carregado = document.getElementById('google-identity-services');
    const script = carregado ?? document.createElement('script');
    const falha = () => { window.clearTimeout(limite); script.remove(); reject(new Error('Google indisponível')); };
    const limite = window.setTimeout(falha, 8_000);
    script.addEventListener('load', () => {
      const api = googleOidc();
      window.clearTimeout(limite);
      if (api) resolve(api);
      else falha();
    }, { once: true });
    script.addEventListener('error', falha, { once: true });
    if (!carregado && script instanceof HTMLScriptElement) {
      script.id = 'google-identity-services';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      document.head.appendChild(script);
    }
  }).catch(error => {
    carregamento = undefined;
    throw error;
  });
}

@Component({
  selector: 'app-erp-google-button',
  imports: [MatButtonModule],
  template: `
    <div #destino [hidden]="ocupado() || !!falha()"></div>
    @if (falha()) {
      <p role="status">{{ falha() }}</p>
      <button mat-stroked-button type="button" [disabled]="ocupado()" (click)="preparar()">Tentar Google novamente</button>
    }
  `,
})
export class ErpGoogleButtonComponent implements OnInit {
  readonly desafio = input.required<() => Observable<{ valor: string }>>();
  readonly desafioPublico = input(false);
  readonly ocupado = input(false);
  readonly texto = input('continue_with');
  readonly obtida = output<ProvaGoogleErp>();
  protected readonly falha = signal('');
  private readonly destino = viewChild.required<ElementRef<HTMLElement>>('destino');
  private readonly destroy = inject(DestroyRef);
  private geracao = 0;
  private destruido = false;
  private temporizador?: number;

  constructor() {
    this.destroy.onDestroy(() => {
      this.destruido = true;
      window.clearTimeout(this.temporizador);
    });
  }

  ngOnInit() { queueMicrotask(() => { if (!this.destruido) void this.preparar(); }); }

  protected async preparar(): Promise<void> {
    const geracao = ++this.geracao;
    window.clearTimeout(this.temporizador);
    this.destino().nativeElement.replaceChildren();
    this.falha.set('');
    const expiraEm = this.desafioPublico() ? Date.now() + VALIDADE_DESAFIO_PUBLICO_MS : Infinity;
    const clientId = document.querySelector('meta[name="clickmanager-google-client-id"]')?.getAttribute('content')
      || environment.googleClientId;
    if (!clientId) {
      this.falha.set('Google indisponível neste ambiente.');
      return;
    }
    try {
      const [{ valor: nonce }, api] = await Promise.all([firstValueFrom(this.desafio()()), carregarGoogle()]);
      if (this.destruido || geracao !== this.geracao) return;
      const destino = this.destino().nativeElement;
      if (expiraEm <= Date.now()) {
        this.expirar(geracao);
        return;
      }
      api.initialize({
        client_id: clientId, nonce,
        callback: ({ credential }) => {
          if (!credential || this.destruido || geracao !== this.geracao || this.ocupado()) return;
          if (expiraEm <= Date.now()) {
            this.expirar(geracao);
            return;
          }
          window.clearTimeout(this.temporizador);
          ++this.geracao;
          this.obtida.emit({ credential, nonce });
        },
      });
      api.renderButton(destino, { theme: 'outline', size: 'large', text: this.texto(), locale: 'pt-BR' });
      if (Number.isFinite(expiraEm)) {
        this.temporizador = window.setTimeout(() => this.expirar(geracao), Math.max(0, expiraEm - Date.now()));
      }
    } catch {
      if (!this.destruido) this.falha.set('Não foi possível preparar o Google.');
    }
  }

  private expirar(geracao: number): void {
    if (this.destruido || geracao !== this.geracao) return;
    ++this.geracao;
    this.destino().nativeElement.replaceChildren();
    this.falha.set(DESAFIO_EXPIRADO);
  }

  renovar() { if (!this.destruido) void this.preparar(); }
}
