import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-usuario',
  imports: [CommonModule],
  templateUrl: './usuario.component.html',
  styleUrl: './usuario.component.css',
})
export class UsuarioComponent implements OnInit {
  nombre = '';
  email = '';
  roles: string[] = [];
  token = '';
  loading = true;
  copied = false;

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.token = this.auth.token ?? '';

    // Primero leemos los datos (name, email, roles) directamente del JWT,
    // así siempre se muestran aunque /me devuelva vacíos.
    const claims = this.auth.decodeToken();
    if (claims) {
      this.nombre = claims.name || '';
      this.email = claims.email || '';
      this.roles = claims.roles || [];
    }

    // Refresco desde la API (requiere el token en el header). Solo copiamos
    // los valores que vengan presentes, para no borrar los del JWT.
    this.auth.getCurrentUser().subscribe({
      next: (data) => {
        if (data.nombre) this.nombre = data.nombre;
        if (data.email) this.email = data.email;
        if (data.roles?.length) this.roles = data.roles;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  copiarToken(): void {
    if (!this.token) return;
    void navigator.clipboard.writeText(this.token);
    this.copied = true;
    setTimeout(() => (this.copied = false), 1500);
  }

  cerrarSesion(): void {
    this.auth
      .logout()
      .subscribe({
        next: () => undefined,
        error: () => undefined,
      })
      .add(() => {
        this.auth.clearSession();
        void this.router.navigate(['/']);
      });
  }
}