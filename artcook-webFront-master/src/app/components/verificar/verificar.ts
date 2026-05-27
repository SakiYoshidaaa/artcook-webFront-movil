import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-verificar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './verificar.html',
  styleUrl: './verificar.css'
})
export class VerificarComponent implements OnInit {

  estado: 'verificando' | 'exito' | 'error' | 'yaVerificado' = 'verificando';
  countdown: number = 5;
  emailReenvio: string = '';
  reenvioLoading: boolean = false;
  reenvioExitoso: boolean = false;
  errorDetail: string = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.estado = 'error';
      this.errorDetail = 'No se encontró un token de verificación en el enlace.';
      return;
    }
    this.verificarToken(token);
  }

  verificarToken(token: string): void {
    this.authService.verificarCorreo(token).subscribe({
      next: (res) => {
        if (res.includes('exitosamente')) {
          this.estado = 'exito';
          this.iniciarCountdown();
        } else {
          this.estado = 'yaVerificado';
        }
      },
      error: (err) => {
        this.estado = 'error';
        this.errorDetail = err.error || 'El enlace de verificación no es válido o ha expirado.';
      }
    });
  }

  iniciarCountdown(): void {
    const interval = setInterval(() => {
      this.countdown--;
      if (this.countdown <= 0) {
        clearInterval(interval);
        this.irALogin();
      }
    }, 1000);
  }

  irALogin(): void {
    this.router.navigate(['/login']);
  }

  reenviarVerificacion(): void {
    if (!this.emailReenvio) return;
    this.reenvioLoading = true;
    this.reenvioExitoso = false;

    this.authService.reenviarVerificacion(this.emailReenvio).subscribe({
      next: () => {
        this.reenvioLoading = false;
        this.reenvioExitoso = true;
      },
      error: () => {
        this.reenvioLoading = false;
        this.reenvioExitoso = false;
      }
    });
  }
}
