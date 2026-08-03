import { Component, Output, EventEmitter } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-registro-modal',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './registro-modal.component.html',
  styleUrl: './registro-modal.component.css',
})
export class RegistroModalComponent {
  @Output() close = new EventEmitter<void>();
  @Output() registered = new EventEmitter<void>();

  form: FormGroup;
  showSuccess = false;
  successMessage = '';
  errorMessage = '';
  loading = false;

  constructor(
    private readonly fb: FormBuilder,
    private readonly auth: AuthService
  ) {
    this.form = this.fb.group({
      NombreComplete: ['', [Validators.required, Validators.maxLength(200)]],
      Email: ['', [Validators.required, Validators.email]],
      Password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*\W).*$/),
        ],
      ],
    });
  }

  get f() {
    return this.form.controls;
  }

  onClose(): void {
    if (this.loading) return;
    this.close.emit();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.auth.register(this.form.value).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.showSuccess = true;
          this.successMessage = res.message;
          // Regresa automáticamente a la landing page tras una pausa breve.
          setTimeout(() => this.registered.emit(), 1800);
        } else {
          this.errorMessage = res.message;
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = this.extraerError(err);
      },
    });
  }

  private extraerError(err: unknown): string {
    const e = err as {
      error?: { message?: string; errors?: Record<string, string[]> };
    };
    if (e?.error?.message) return e.error.message;
    // Errores de validación del modelo (p. ej. campos requeridos).
    if (e?.error?.errors) {
      const primeras = Object.values(e.error.errors).map((v) => v.join(', '));
      if (primeras.length) return primeras.join(' | ');
    }
    return 'No se pudo completar el registro. Inténtalo de nuevo.';
  }
}