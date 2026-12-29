import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Orientação local de tamanho. Backend é autoridade para toda a política, inclusive blocklist. */
export function senhaNovaValida(senha: string): boolean {
  return !!senha && erroSenhaNova(senha) === null;
}

export function validarSenhaNova(control: AbstractControl): ValidationErrors | null {
  const senha = control.value as string | null;
  return senha ? erroSenhaNova(senha) : null; // Validators.required trata o campo vazio.
}

function erroSenhaNova(senha: string): ValidationErrors | null {
  if (/[\r\n]/.test(senha)) return { quebraDeLinha: true };
  const tamanho = Array.from(senha.normalize('NFC')).length;
  if (tamanho < 15 || !senha.trim()) return { minlength: { requiredLength: 15, actualLength: tamanho } };
  if (tamanho > 128) return { maxlength: { requiredLength: 128, actualLength: tamanho } };
  return null;
}
