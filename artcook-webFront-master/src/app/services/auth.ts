import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private readonly base = 'https://gpcueb.org/artcook/usuario';

  login(email: string, contrasena: string) {
    return this.http.post<unknown>(
      `${this.base}/login?email=${encodeURIComponent(email)}&contrasena=${encodeURIComponent(contrasena)}`,
      null
    );
  }

  registrar(nombre: string, email: string, contrasena: string) {
    return this.http.post(
      `${this.base}/registrar?nombre=${encodeURIComponent(nombre)}&email=${encodeURIComponent(email)}&contrasena=${encodeURIComponent(contrasena)}`,
      null,
      { responseType: 'text' }
    );
  }

  verificarCorreo(token: string) {
    return this.http.get(
      `${this.base}/verificar?token=${token}`,
      { responseType: 'text' }
    );
  }

  reenviarVerificacion(email: string) {
    return this.http.post(
      `${this.base}/recuperar?email=${encodeURIComponent(email)}`,
      null,
      { responseType: 'text' }
    );
  }

  setSession(email: string, rol: string, id: number, token: string): void {
    sessionStorage.setItem('email', email);
    sessionStorage.setItem('rol', rol);
    sessionStorage.setItem('id', id.toString());
    sessionStorage.setItem('token', token);
  }

  getToken(): string { return sessionStorage.getItem('token') || ''; }
  getEmail(): string { return sessionStorage.getItem('email') || ''; }
  getRol(): string { return sessionStorage.getItem('rol') || ''; }
  getId(): number { return parseInt(sessionStorage.getItem('id') || '0'); }
  isLoggedIn(): boolean { return !!sessionStorage.getItem('token'); }
  isAdmin(): boolean { return this.getRol() === 'ADMIN'; }

  logout(): void {
    sessionStorage.clear();
  }
}
