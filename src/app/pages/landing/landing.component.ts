import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { RegistroModalComponent } from '../../components/registro-modal/registro-modal.component';
import { LoginModalComponent } from '../../components/login-modal/login-modal.component';

@Component({
  selector: 'app-landing',
  imports: [CommonModule, RegistroModalComponent, LoginModalComponent],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css',
})
export class LandingComponent {
  showRegistro = false;
  showLogin = false;

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  openRegistro(): void {
    this.showLogin = false;
    this.showRegistro = true;
  }

  openLogin(): void {
    this.showRegistro = false;
    this.showLogin = true;
  }

  closeModals(): void {
    this.showRegistro = false;
    this.showLogin = false;
  }

  irAUsuario(): void {
    this.closeModals();
    void this.router.navigate(['/usuario']);
  }

  get logged(): boolean {
    return this.auth.isAuthenticated;
  }
}