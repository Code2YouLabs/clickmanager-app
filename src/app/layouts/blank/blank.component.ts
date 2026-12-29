import { Component, inject } from '@angular/core';
import { CoreService } from 'src/app/services/core.service';
import { AppSettings } from 'src/app/config';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { MaterialModule } from 'src/app/material.module';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { AvisoVerificacaoEmailComponent } from '../../components/aviso-verificacao-email/aviso-verificacao-email.component';

@Component({
  selector: 'app-blank',
  templateUrl: './blank.component.html',
  styles: ['.aviso-primeiro-acesso { max-width: 960px; margin: 0 auto; padding-inline: 16px; }'],
  imports: [RouterOutlet, MaterialModule, CommonModule, AvisoVerificacaoEmailComponent],
})
export class BlankComponent {
  private readonly router = inject(Router);
  protected readonly emOnboarding = toSignal(this.router.events.pipe(
    filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd),
    map(evento => evento.urlAfterRedirects),
    startWith(this.router.url),
    map(url => /^\/onboarding(?:-v2)?(?:[/?;#]|$)/.test(url)),
  ), { requireSync: true });

  private htmlElement!: HTMLHtmlElement;

  options = this.settings.getOptions();

  constructor(private settings: CoreService) {
    this.htmlElement = document.querySelector('html')!;
    // Initialize project theme with options
    this.receiveOptions(this.options);
  }

  receiveOptions(options: AppSettings): void {
    this.toggleDarkTheme(options);
    this.toggleColorsTheme(options);
  }

  toggleDarkTheme(options: AppSettings) {
    if (options.theme === 'dark') {
      this.htmlElement.classList.add('dark-theme');
      this.htmlElement.classList.remove('light-theme');
    } else {
      this.htmlElement.classList.remove('dark-theme');
      this.htmlElement.classList.add('light-theme');
    }
  }

  toggleColorsTheme(options: AppSettings) {
    // Remove any existing theme class dynamically
    this.htmlElement.classList.forEach((className) => {
      if (className.endsWith('_theme')) {
        this.htmlElement.classList.remove(className);
      }
    });

    // Add the selected theme class
    this.htmlElement.classList.add(options.activeTheme);
  }
}
