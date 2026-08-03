import { Routes } from '@angular/router';
import { LandingComponent } from './pages/landing/landing.component';
import { UsuarioComponent } from './pages/usuario/usuario.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  {
    path: 'usuario',
    component: UsuarioComponent,
    canActivate: [authGuard],
  },
  { path: '**', redirectTo: '' },
];