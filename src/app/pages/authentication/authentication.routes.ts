import { Routes } from '@angular/router';

import { AppBoxedForgotPasswordComponent } from './boxed-forgot-password/boxed-forgot-password.component';
import { AppBoxedLoginComponent } from './boxed-login/boxed-login.component';
import { AppBoxedTwoStepsComponent } from './boxed-two-steps/boxed-two-steps.component';
import { AppErrorComponent } from './error/error.component';
import { AppMaintenanceComponent } from './maintenance/maintenance.component';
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
        component: AppBoxedResetPasswordComponent,
        data: { regularizacaoAssistida: true },
      },
      {
        path: 'regularizar-email',
        loadComponent: () => import('./regularizar-email.component').then(p => p.RegularizarEmailComponent),
      },
      ...(['confirmar-email', 'confirmar-troca-email'] as const).map(path => ({
        path,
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
        component: AppBoxedForgotPasswordComponent,
      },
      {
        path: 'side-login',
        component: AppBoxedLoginComponent,
      },
      {
        path: 'side-register',
        component: AppBoxedRegisterComponent,
      },
      {
        path: 'side-two-steps',
        component: AppSideTwoStepsComponent,
      },
    ],
  },
];
