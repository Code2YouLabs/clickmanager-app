import { DOCUMENT } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { EMPTY, catchError, distinctUntilChanged, filter, fromEvent, map, merge, of, pairwise, startWith, switchMap } from 'rxjs';
import { AuthApiService } from 'src/app/services/auth-api.service';
import { AuthService } from 'src/app/services/auth.service';

const rotaConta = '/theme-pages/account-setting';

@Component({
  selector: 'app-aviso-verificacao-email',
  standalone: true,
  imports: [MatButtonModule, RouterLink],
  template: `
    @if (aviso(); as dados) {
      @if (!naConta()) {
        <section class="aviso" aria-label="Verificação de e-mail">
          <div role="status">
            <strong>Verifique seu e-mail</strong>
            @if (!dados.canalDisponivel) {
              <p>A verificação está indisponível no momento. Tente novamente mais tarde.</p>
            } @else if (primeiroAcesso()) {
              <p>Após a configuração inicial, confirme seu endereço em Meu perfil → Segurança para habilitar a recuperação de senha.</p>
            } @else {
              <p>Confirme seu endereço para poder recuperar a senha se perder o acesso.</p>
            }
          </div>
          @if (dados.canalDisponivel && !primeiroAcesso()) {
            <a mat-stroked-button color="primary" [routerLink]="[rotaConta, dados.usuarioId]"
              [queryParams]="{ tab: 'seguranca' }">Verificar e-mail</a>
          }
        </section>
      }
    }
  `,
  styles: `
    :host { display: block; }
    .aviso {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px 20px;
      margin-block-end: 16px;
      padding: 12px 16px;
      border: 1px solid var(--mat-sys-outline-variant, #d9e4ef);
      border-inline-start: 3px solid var(--mat-sys-primary, #2675be);
      border-radius: 8px;
      background: color-mix(in srgb, var(--mat-sys-primary, #2675be) 6%, var(--mat-sys-surface, #fff));
      color: var(--mat-sys-on-surface, #172b44);
    }
    strong { font-weight: 700; }
    p { margin: 2px 0 0; color: var(--mat-sys-on-surface-variant, #40546a); }
    a { min-height: 44px; flex-shrink: 0; }
    a:focus-visible { outline: 2px solid var(--mat-sys-primary, #2675be); outline-offset: 2px; }
    @media (max-width: 480px) { a { width: 100%; } }
  `,
})
export class AvisoVerificacaoEmailComponent {
  readonly primeiroAcesso = input(false);

  private readonly api = inject(AuthApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly janela = inject(DOCUMENT).defaultView;
  protected readonly rotaConta = rotaConta;

  private readonly navegacao = this.router.events.pipe(
    filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd),
    map(evento => evento.urlAfterRedirects.startsWith(rotaConta + '/')),
    startWith(this.router.url.startsWith(rotaConta + '/')),
    distinctUntilChanged(),
  );
  protected readonly naConta = toSignal(this.navegacao, { requireSync: true });

  protected readonly aviso = toSignal(this.auth.usuario$.pipe(
    map(usuario => usuario?.id),
    distinctUntilChanged(),
    switchMap(usuarioId => {
      if (!usuarioId) return of(null);
      return merge(
        of(null),
        this.janela ? fromEvent(this.janela, 'focus') : EMPTY,
        this.navegacao.pipe(pairwise(), filter(([estavaNaConta, estaNaConta]) => estavaNaConta && !estaNaConta)),
      ).pipe(
        switchMap(() => this.api.diagnosticoErp().pipe(
          map(dados => dados.emailVerificado === false && dados.habilitado
            ? { usuarioId, canalDisponivel: dados.canalEmailDisponivel === true } : null),
          catchError(() => of(null)),
        )),
        startWith(null),
      );
    }),
  ), { initialValue: null });
}
