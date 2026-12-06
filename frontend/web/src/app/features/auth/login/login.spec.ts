import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginComponent } from './login';

// =============================================================================
// Pruebas del login
// -----------------------------------------------------------------------------
// Probamos lo que la persona ve y hace, no detalles internos:
//   - las reglas del correo (vacío, formato, dominio institucional);
//   - que al enviar vacío aparezcan los mensajes de error;
//   - que el botón del ojo muestre y oculte la contraseña.
// =============================================================================
describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let el: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [LoginComponent] }).compileComponents();
    fixture = TestBed.createComponent(LoginComponent);
    el = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  /** Atajo: escribe en un input como lo haría una persona y refresca la vista. */
  function type(selector: string, value: string): void {
    const input = el.querySelector<HTMLInputElement>(selector)!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  /** Atajo: envía el formulario. */
  function submit(): void {
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  /** Textos de todos los <mat-error> visibles. */
  function errors(): string[] {
    return Array.from(el.querySelectorAll('mat-error')).map((e) => e.textContent!.trim());
  }

  it('no muestra errores antes de que la persona interactúe', () => {
    expect(errors()).toEqual([]);
  });

  it('al enviar vacío pide correo y contraseña', () => {
    submit();
    expect(errors()).toEqual(['Ingresa tu correo institucional', 'Ingresa tu contraseña']);
  });

  it('rechaza correos de otro dominio', () => {
    type('input[type=email]', 'ana@gmail.com');
    submit();
    expect(errors()).toContain('Usa tu correo @institucion.edu.ec');
  });

  it('acepta el correo institucional (sin importar mayúsculas)', () => {
    type('input[type=email]', 'Ana.Perez@INSTITUCION.edu.ec');
    type('input[formcontrolname=password]', 'secreto');
    submit();
    expect(errors()).toEqual([]);
  });

  it('el botón del ojo alterna entre ocultar y mostrar la contraseña', () => {
    const password = el.querySelector<HTMLInputElement>('input[formcontrolname=password]')!;
    const toggle = el.querySelector<HTMLButtonElement>('button[type=button]')!;

    expect(password.type).toBe('password');
    expect(toggle.getAttribute('aria-label')).toBe('Mostrar contraseña');

    toggle.click();
    fixture.detectChanges();
    expect(password.type).toBe('text');
    expect(toggle.getAttribute('aria-label')).toBe('Ocultar contraseña');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
  });
});
