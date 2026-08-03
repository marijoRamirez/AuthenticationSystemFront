export interface RegisterRequest {
  NombreComplete: string;
  Email: string;
  Password: string;
}

export interface LoginRequest {
  Email: string;
  Password: string;
}

// La API devuelve el JSON en camelCase (config too from ASP.NET Core).
export interface AuthResponse {
  success?: boolean;
  message: string;
  token?: string;
  expiration?: string;
  refreshToken?: string;
}

export interface CurrentUser {
  id: string;
  email: string;
  nombre: string;
  roles: string[];
}