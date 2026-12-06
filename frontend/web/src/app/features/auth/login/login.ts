import { Component, signal } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { LoginSceneComponent } from './scene/login-scene';
import { CaduceusComponent } from '../../../shared/components/caduceus/caduceus';
import { IconComponent } from '../../../shared/components/icon/icon';

@Component({
  selector: 'app-login',
  // Todo lo que el HTML usa tiene que estar aquí: si falta, Angular no
  // reconoce la etiqueta (error NG8001 "is not a known element").
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    LoginSceneComponent, // <app-login-scene>
    CaduceusComponent, //   <app-caduceus>
    IconComponent, //       <app-icon>
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class LoginComponent {
  // ¿Se ve la contraseña? Empieza oculta. Es un signal: al cambiar,
  // el HTML que lo lee (type del input, icono del ojo) se actualiza solo.
  readonly showPassword = signal(false);

  // El botón del ojo alterna entre mostrar y ocultar.
  togglePassword(): void {
    this.showPassword.update((visible) => !visible);
  }
}