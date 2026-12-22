import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TutorialOverlayComponent } from 'src/app/shared/tutorial/tutorial-overlay.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, TutorialOverlayComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  title = 'Sistema de Gestão para gráficas ClickManager';
}
