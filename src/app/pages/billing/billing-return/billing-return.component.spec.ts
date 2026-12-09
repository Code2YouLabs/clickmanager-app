import { fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { BillingReturnComponent } from './billing-return.component';
import { BillingService } from '../services/billing.service';

describe('BillingReturnComponent', () => {
  const referencia = 'cm-oferta:533b4641-d504-4a08-b26a-19f5451e5f63';
  let component: BillingReturnComponent;
  let billing: jasmine.SpyObj<BillingService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    billing = jasmine.createSpyObj('BillingService', ['resultadoCheckout', 'obterStatus']);
    router = jasmine.createSpyObj('Router', ['navigate']);
    component = new BillingReturnComponent(billing, router);
    sessionStorage.setItem('billing_checkout_pending', JSON.stringify({ paymentReference: referencia }));
  });

  afterEach(() => {
    component.ngOnDestroy();
    sessionStorage.removeItem('billing_checkout_pending');
    sessionStorage.removeItem('billing_checkout_result');
  });

  it('aguarda evidência desta compra antes de mostrar a confirmação', fakeAsync(() => {
    const confirmada = { provider: 'ASAAS', paymentReference: referencia, outcome: 'PAYMENT_CONFIRMED', requiresPayment: false };
    billing.resultadoCheckout.and.returnValues(
      of({ provider: 'ASAAS', paymentReference: referencia, outcome: 'PAYMENT_PENDING' }),
      of(confirmada),
    );

    component.ngOnInit();
    tick();
    expect(billing.obterStatus).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.mensagem).toContain('aguarda confirmação');

    tick(5000);
    expect(billing.resultadoCheckout).toHaveBeenCalledWith(referencia);
    expect(router.navigate).toHaveBeenCalledWith(['/billing/confirmacao'], {
      state: { billingConfirmationResult: confirmada },
    });
  }));

  it('ignora um resultado confirmado para outra referência', fakeAsync(() => {
    billing.resultadoCheckout.and.returnValue(of({
      provider: 'ASAAS', paymentReference: 'outra-compra', outcome: 'PAYMENT_CONFIRMED', requiresPayment: false,
    }));

    component.ngOnInit();
    tick();

    expect(router.navigate).not.toHaveBeenCalled();
    expect(component.loading).toBeFalse();
    expect(component.mensagem).toContain('indisponível');
  }));
});
