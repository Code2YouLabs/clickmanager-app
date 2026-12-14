import { Routes } from '@angular/router';
import { environment } from '../../../environments/environment';

import { AppBoxedForgotPasswordComponent } from './boxed-forgot-password/boxed-forgot-password.component';
import { AppBoxedLoginComponent } from './boxed-login/boxed-login.component';
import { AppBoxedTwoStepsComponent } from './boxed-two-steps/boxed-two-steps.component';
import { AppErrorComponent } from './error/error.component';
import { AppMaintenanceComponent } from './maintenance/maintenance.component';
import { AppSideForgotPasswordComponent } from './side-forgot-password/side-forgot-password.component';
import { AppSideLoginComponent } from './side-login/side-login.component';
import { AppSideRegisterComponent } from './side-register/side-register.component';
import { AppSideTwoStepsComponent } from './side-two-steps/side-two-steps.component';
import { AppBoxedResetPasswordComponent } from './boxed-reset-password/boxed-reset-password.component';
import { AppCadastroConcluidoComponent } from './cadastro-concluido/cadastro-concluido.component';
import { AppBoxedRegisterComponent } from './boxed-register/boxed-register.component';


export const AuthenticationRoutes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'recuperar-senha',
        component: AppBoxedForgotPasswordComponent,
      },
      {
        path: 'resetar-senha',
        component: AppBoxedResetPasswordComponent,
      },
      {
        path: 'regularizar-identidade',
        canMatch: [() => environment.identidadeErpIsolada],
        component: AppBoxedResetPasswordComponent,
        data: { regularizacaoAssistida: true },
      },
      ...(['confirmar-email', 'confirmar-troca-email'] as const).map(path => ({
        path,
        canMatch: [() => environment.identidadeErpIsolada],
        loadComponent: () => import('./confirmar-email-erp.component').then(pagina => pagina.ConfirmarEmailErpComponent),
      })),
      {
        path: 'login',
        component: AppBoxedLoginComponent,
      },
      {
        path: 'registro-gestor',
        component: AppBoxedRegisterComponent,
      },
      {
        path: 'boxed-register',
        component: AppBoxedRegisterComponent,
      },
      {
        path: 'cadastro-concluido',
        component: AppCadastroConcluidoComponent,
      },
      {
        path: 'boxed-two-steps',
        component: AppBoxedTwoStepsComponent,
      },
      {
        path: 'error',
        component: AppErrorComponent,
      },
      {
        path: 'maintenance',
        component: AppMaintenanceComponent,
      },
      {
        path: 'side-forgot-pwd',
        component: environment.identidadeErpIsolada ? AppBoxedForgotPasswordComponent : AppSideForgotPasswordComponent,
      },
      {
        path: 'side-login',
        component: environment.identidadeErpIsolada ? AppBoxedLoginComponent : AppSideLoginComponent,
      },
      {
        path: 'side-register',
        component: environment.identidadeErpIsolada ? AppBoxedRegisterComponent : AppSideRegisterComponent,
      },
      {
        path: 'side-two-steps',
        component: AppSideTwoStepsComponent,
      },
    ],
  },
];
