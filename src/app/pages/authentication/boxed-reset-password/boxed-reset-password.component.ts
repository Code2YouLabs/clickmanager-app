import { Component, OnInit } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { MaterialModule } from '../../../material.module';
import { BrandingComponent } from '../../../layouts/full/vertical/sidebar/branding.component';
import { AuthService } from '../../../services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-boxed-reset-password',
  standalone: true,
  imports: [
    RouterModule,
    MaterialModule,
    FormsModule,
    ReactiveFormsModule,
    BrandingComponent,
    CommonModule
  ],
  templateUrl: './boxed-reset-password.component.html',
})
export class AppBoxedResetPasswordComponent implements OnInit {
  token: string = '';

  form = new FormGroup({
    novaSenha: new FormControl('', [Validators.required, Validators.minLength(6)])
  });

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private toastr: ToastrService
  ) {}

  ngOnInit(): void {
    if (this.authService.modoIsolado) {
      this.form.controls.novaSenha.setValidators([Validators.required, Validators.minLength(12)]);
      this.form.controls.novaSenha.updateValueAndValidity();
      this.token = new URLSearchParams(this.route.snapshot.fragment ?? '').get('prova') ?? '';
      if (this.token) {
        history.replaceState(history.state, '', window.location.pathname);
      } else {
        this.toastr.error('Não foi encontrada uma prova de recuperação.');
        void this.router.navigate(['/authentication/login'], { replaceUrl: true });
      }
      return;
    }
    this.route.queryParams.subscribe(params => {
      this.token = params['token'];
      if (!this.token) {
        this.toastr.error('Token de redefinição de senha não encontrado na URL.');
        this.router.navigate(['/authentication/login']);
      }
    });
  }

  get f() {
    return this.form.controls;
  }

  submit(): void {
    const senha = this.form.value.novaSenha;
    if (!this.token || !senha || this.form.invalid) return;

    this.authService.resetarSenha(this.token, senha).subscribe({
      next: () => {
        this.toastr.success('Senha redefinida com sucesso!');
        this.router.navigate(['/authentication/login']);
      },
      error: () => {
        this.toastr.error('Erro ao redefinir a senha. O link pode ter expirado.');
      }
    });
  }
}
