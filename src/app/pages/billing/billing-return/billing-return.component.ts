import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router, RouterLink } from '@angular/router';
import { exhaustMap, finalize, Subscription, take, takeWhile, timeout, timer } from 'rxjs';
import { BillingService } from '../services/billing.service';
import { CheckoutResponse } from 'src/app/models/billing-access.model';

@Component({
  selector: 'app-billing-return',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './billing-return.component.html',
  styleUrls: ['./billing-return.component.scss']
})
export class BillingReturnComponent implements OnInit, OnDestroy {
  loading = false;
  retomando = false;
  referenciaRetomavel?: string;
  mensagem = 'Localizando a cobrança…';
  private sub?: Subscription;

  constructor(private billingService: BillingService, private router: Router) {}

  ngOnInit(): void { this.tentarNovamente(); }
  ngOnDestroy(): void { this.sub?.unsubscribe(); }

  retomarPagamento(): void {
    const referencia = this.referenciaRetomavel;
    if (!referencia || this.retomando) return;
    this.sub?.unsubscribe();
    this.retomando = true;
    this.sub = this.billingService.retomarCheckout(referencia).pipe(timeout(20000),
      finalize(() => this.retomando = false)).subscribe({
      next: resposta => {
        if (resposta.paymentReference === referencia && resposta.outcome === 'PAYMENT_REQUIRED' && resposta.initPoint) {
          window.location.assign(resposta.initPoint);
        } else {
          this.tentarNovamente();
        }
      },
      error: () => this.mensagem = 'Não foi possível retomar a mesma cobrança. Consulte a situação antes de tentar novamente.',
    });
  }

  tentarNovamente(): void {
    this.sub?.unsubscribe();
    this.referenciaRetomavel = undefined;
    const tentativa = this.lerTentativa();
    const referencia = tentativa?.paymentReference || tentativa?.paymentId;
    if (!referencia) {
      this.loading = false;
      this.mensagem = 'Nenhuma cobrança foi identificada nesta sessão. Consulte Minha assinatura.';
      return;
    }

    this.loading = true;
    this.mensagem = 'Consultando a confirmação desta cobrança.';
    this.sub = timer(0, 5000).pipe(
      exhaustMap(() => this.billingService.resultadoCheckout(referencia).pipe(timeout(10000))),
      take(12),
      takeWhile(resposta => resposta.paymentReference === referencia &&
        ['PAYMENT_PENDING', 'PAYMENT_REQUIRED', 'INTENT'].includes(resposta.outcome ?? ''), true),
      finalize(() => { this.loading = false; }),
    ).subscribe({
      next: resposta => {
        if (resposta.paymentReference !== referencia) {
          this.mensagem = 'O resultado desta cobrança está indisponível.';
          return;
        }
        this.referenciaRetomavel = referencia.startsWith('cm-oferta:') &&
          ['PAYMENT_PENDING', 'PAYMENT_REQUIRED', 'PAYMENT_UNISSUED'].includes(resposta.outcome ?? '')
          ? referencia : undefined;
        if (resposta.requiresPayment === false && ['PAYMENT_CONFIRMED', 'BENEFIT_APPLIED'].includes(resposta.outcome ?? '')) {
          sessionStorage.setItem('billing_checkout_result', JSON.stringify(resposta));
          sessionStorage.removeItem('billing_checkout_pending');
          void this.router.navigate(['/billing/confirmacao'], { state: { billingConfirmationResult: resposta } });
          return;
        }
        this.mensagem = resposta.message || this.mensagemResultado(resposta.outcome);
      },
      error: () => { this.mensagem = 'Não foi possível consultar esta cobrança agora. Tente novamente.'; },
    });
  }

  private mensagemResultado(outcome?: string): string {
    switch (outcome) {
      case 'PAYMENT_REVIEW': return 'Esta compra precisa de conciliação. Consulte Minha assinatura antes de tentar outra compra.';
      case 'PAYMENT_UNISSUED': return 'Compra registrada. A emissão da cobrança ainda não foi concluída.';
      case 'PAYMENT_EXPIRED': return 'A cobrança venceu. Consulte Minha assinatura para acompanhar a situação.';
      case 'PAYMENT_DECLINED': return 'O pagamento foi recusado.';
      case 'PAYMENT_CANCELLED': return 'A cobrança foi cancelada.';
      case 'PAYMENT_REFUNDED': return 'O pagamento foi estornado.';
      case 'PAYMENT_DISPUTED': return 'O pagamento está em disputa.';
      case 'PAYMENT_PENDING':
      case 'PAYMENT_REQUIRED': return 'A cobrança aguarda confirmação do pagamento.';
      default: return 'A confirmação desta cobrança está indisponível.';
    }
  }

  private lerTentativa(): CheckoutResponse | null {
    try {
      return JSON.parse(sessionStorage.getItem('billing_checkout_pending') ?? 'null') as CheckoutResponse | null;
    } catch {
      return null;
    }
  }
}
