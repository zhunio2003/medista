import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { LoginSceneComponent } from './scene/login-scene';
import { CaduceusComponent } from '../../../shared/components/caduceus/caduceus';
import { IconComponent } from '../../../shared/components/icon/icon';
import {AuthService} from '../../../core/services/auth.service';

/**
 * Dominio institucional permitido (CU-M7-01, paso 2: "Valida que el correo
 * pertenezca al dominio"). Está en una constante para cambiarlo en un solo
 * lugar. El backend vuelve a validarlo: esta comprobación es solo para avisar
 * antes de enviar, nunca la única barrera.
 */
export const INSTITUTIONAL_DOMAIN = 'institucion.edu.ec';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Todo lo que el HTML usa tiene que estar aquí: si falta, Angular no
  // reconoce la etiqueta (error NG8001 "is not a known element").
  imports: [
    ReactiveFormsModule, // [formGroup] y formControlName en el HTML
    MatFormFieldModule, //  <mat-form-field>, <mat-label>, <mat-error>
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
  // inject() pide al sistema de inyección de Angular una instancia del
  // FormBuilder. "NonNullable" hace que al resetear el formulario los campos
  // vuelvan a '' en vez de null (menos casos raros que manejar).
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly authService = inject(AuthService);

  // Expuesto al template para el texto de ayuda y el mensaje de error.
  protected readonly domain = INSTITUTIONAL_DOMAIN;

  /**
   * El formulario. Cada campo es [valorInicial, [reglas]].
   *  - required: no puede estar vacío.
   *  - email: tiene forma de correo (algo@algo).
   *  - pattern: termina exactamente en @ + el dominio institucional.
   *    El punto se escapa (\\.) porque en una expresión regular "." significa
   *    "cualquier carácter". La "i" final ignora mayúsculas/minúsculas.
   */
  protected readonly form = this.fb.group({
    email: [
      '',
      [
        Validators.required,
        Validators.email,
        Validators.pattern(new RegExp(`^[^@\\s]+@${INSTITUTIONAL_DOMAIN.replace(/\./g, '\\.')}$`, 'i')),
      ],
    ],
    password: ['', [Validators.required]],
  });

  // ¿Se ve la contraseña? Empieza oculta. Es un signal: al cambiar,
  // el HTML que lo lee (type del input, icono del ojo) se actualiza solo.
  protected readonly showPassword = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  // El botón del ojo alterna entre mostrar y ocultar.
  protected togglePassword(): void {
    this.showPassword.update((visible) => !visible);
  }

  /**
   * Se ejecuta al enviar el formulario (botón o tecla Enter).
   * Si algo está mal, marcamos todos los campos como "tocados" para que
   * aparezcan sus mensajes de error; Material solo muestra <mat-error> en
   * campos tocados, así no regañamos a quien aún no ha escrito nada.
   */
  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // getRawValue() devuelve { email, password } ya tipado como strings.
    const credentials = this.form.getRawValue();

    this.authService.login(credentials).subscribe({
      next: (response) => {
        console.log('Login correcto')
      },
      error: (err) => {
        console.log(err.status)
      },
    });
  }
}
