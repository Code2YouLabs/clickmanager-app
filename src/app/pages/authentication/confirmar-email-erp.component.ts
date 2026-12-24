import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { finalize } from 'rxjs';
import { AuthApiService } from '../../services/auth-api.service';
import { AuthSessaoErp } from '../../services/auth-sessao-erp.service';
import { AuthService } from '../../services/auth.service';

@Component({
  imports: [FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, RouterLink],
  template: `
    <mat-card class="cardWithShadow">
      <mat-card-content>
        <h1>{{ troca ? 'Confirmar troca de e-mail' : 'Confirmar e-mail' }}</h1>
        @if (!concluido()) {
          <form #confirmacao="ngForm" (ngSubmit)="confirmar()">
            <mat-form-field appearance="outline" class="w-100">
              <mat-label>Código de confirmação</mat-label>
              <input matInput name="codigo" [(ngModel)]="codigo" required autocomplete="off" type="password" />
            </mat-form-field>
            <button mat-flat-button type="submit" [disabled]="confirmacao.invalid || ocupada()">
              {{ ocupada() ? 'Confirmando…' : 'Confirmar' }}
            </button>
          </form>
          @if (falha()) { <p role="alert">{{ falha() }}</p> }
        } @else {
          <p role="status">{{ troca ? 'E-mail atualizado. Entre com o novo endereço.' : 'E-mail confirmado.' }}</p>
        }
        <a mat-button routerLink="/authentication/login">Ir para o login</a>
      </mat-card-content>
    </mat-card>
  `,
})
export class ConfirmarEmailErpComponent {
  private readonly rota = inject(ActivatedRoute);
  private readonly api = inject(AuthApiService);
  private readonly sessao = inject(AuthSessaoErp);
  private readonly auth = inject(AuthService);
  private readonly destroy = inject(DestroyRef);
  protected readonly troca = this.rota.snapshot.routeConfig?.path === 'confirmar-troca-email';
  protected readonly concluido = signal(false);
  protected readonly ocupada = signal(false);
  protected readonly falha = signal('');
  protected codigo = '';

  protected confirmar() {
    if (this.ocupada() || !this.codigo.trim()) return;
    const valor = this.codigo.trim();
    this.codigo = '';
    this.ocupada.set(true);
    this.falha.set('');
    const caminho = this.troca ? '/auth/v2/confirmar-troca-email' : '/auth/v2/confirmar-email';
    this.sessao.exclusivo(() => this.api.comandoErp<void>(caminho, { valor })).pipe(
      takeUntilDestroyed(this.destroy), finalize(() => this.ocupada.set(false)),
    ).subscribe({
      next: () => {
        if (this.troca) this.auth.clearSession();
        this.concluido.set(true);
      },
      error: erro => this.falha.set(erro.status === 503 ? 'O serviço está indisponível no momento.'
        : 'Não foi possível confirmar este código. Solicite uma nova confirmação.'),
    });
  }
}
