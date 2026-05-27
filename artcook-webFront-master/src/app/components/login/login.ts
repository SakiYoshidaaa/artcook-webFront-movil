import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  email: string = '';
  contrasena: string = '';
  mensaje: string = '';
  tipoMensaje: string = '';
  cargando: boolean = false;

  constructor(
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  login(): void {
    if (!this.email || !this.contrasena) {
      this.mostrarMensaje('Por favor completa todos los campos.', 'danger');
      return;
    }

    this.cargando = true;
    this.cdr.detectChanges();

    this.authService.login(this.email, this.contrasena).subscribe({
      next: (res: any) => {
        this.cargando = false;
        this.authService.setSession(res.email, res.rol, res.id, res.token);
        this.cdr.detectChanges();
        if (res.rol === 'ADMIN') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/recetas']);
        }
      },
      error: (err) => {
        this.cargando = false;
        const msg = err.error || '';
        if (msg.includes('verificar')) {
          this.mostrarMensaje('Debes verificar tu correo antes de iniciar sesión.', 'danger');
        } else if (msg.includes('desactivada')) {
          this.mostrarMensaje('Tu cuenta ha sido desactivada. Contacta al administrador.', 'danger');
        } else {
          this.mostrarMensaje('Correo o contraseña incorrectos.', 'danger');
        }
      }
    });
  }

  mostrarMensaje(msg: string, tipo: string): void {
    this.mensaje = msg;
    this.tipoMensaje = tipo;
    this.cdr.detectChanges();
    setTimeout(() => {
      this.mensaje = '';
      this.cdr.detectChanges();
    }, 4000);
  }
}
