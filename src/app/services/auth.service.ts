import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable, of, tap } from 'rxjs';
import {
  AuthResponse,
  CurrentUser,
  LoginRequest,
  RegisterRequest,
} from '../models/auth.models';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

// URL base de la Web API (puerto por defecto en launchSettings).
const API_URL = 'https://localhost:7122';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private readonly http: HttpClient) {}

  get token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  get isAuthenticated(): boolean {
    return !!this.token;
  }

  // Decodifica el JWT (parte del payload) para leer name, email y roles
  // incluso si el endpoint /me no devuelve esos campos.
  decodeToken(): { name?: string; email?: string; roles: string[] } | null {
    const token = this.token;
    if (!token) return null;
    try {
      const payload = token.split('.')[1];
      const json = decodeURIComponent(
        atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
      );
      const claims: Record<string, unknown> = JSON.parse(json);

      const leer = (clave: string): string | undefined => {
        const v = claims[clave];
        if (typeof v === 'string') {
          try {
            return JSON.parse(v) as string;
          } catch {
            return v;
          }
        }
        return undefined;
      };

      const rolesRaw =
        claims['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ??
        claims['role'];
      const roles = Array.isArray(rolesRaw)
        ? rolesRaw
        : typeof rolesRaw === 'string'
          ? [rolesRaw]
          : [];

      return {
        name: leer('http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name') ?? leer('name'),
        email: leer('email') ?? leer('http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'),
        roles,
      };
    } catch {
      return null;
    }
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/register`, request, {
      responseType: 'json' as const,
    });
  }

login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_URL}/api/Auth/login`, request)
      .pipe(
        tap((res) => {
          if (res.success && res.token) {
            localStorage.setItem(TOKEN_KEY, res.token);
          }
        })
      );
  }

  getCurrentUser(): Observable<CurrentUser> {
    return this.http
      .get<CurrentUser>(`${API_URL}/api/Auth/me`)
      .pipe(tap((user) => localStorage.setItem(USER_KEY, JSON.stringify(user))));
  }

  getCachedUser(): CurrentUser | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as CurrentUser;
    } catch {
      return null;
    }
  }

  logout(): Observable<string> {
    return this.http.post(`${API_URL}/api/Auth/logout`, null, {
      responseType: 'text' as const,
    });
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }
}