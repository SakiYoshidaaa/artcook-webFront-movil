import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class RegistroComponent {

  formData = {
    nombre: '',
    email: '',
    password: '',
    confirmPassword: '',
    terminos: false
  };

  isLoading: boolean = false;
  showPassword: boolean = false;
  showConfirm: boolean = false;
  errorMsg: string = '';
  successMsg: string = '';

  constructor(
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  togglePassword(): void {
    this.showPassword = !this.showPassword;
    this.cdr.detectChanges();
  }

  toggleConfirm(): void {
    this.showConfirm = !this.showConfirm;
    this.cdr.detectChanges();
  }

  getPasswordStrengthClass(): string {
    const p = this.formData.password;
    if (p.length < 6) return 'weak';
    const hasUpper = /[A-Z]/.test(p);
    const hasNumber = /[0-9]/.test(p);
    const hasSpecial = /[^A-Za-z0-9]/.test(p);
    const score = [hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
    if (p.length >= 8 && score >= 2) return 'strong';
    if (p.length >= 6 && score >= 1) return 'medium';
    return 'weak';
  }

  getPasswordStrengthLabel(): string {
    const cls = this.getPasswordStrengthClass();
    return cls === 'strong' ? 'Fuerte' : cls === 'medium' ? 'Media' : 'Débil';
  }

  onSubmit(): void {
    this.errorMsg = '';
    this.successMsg = '';

    if (this.formData.password !== this.formData.confirmPassword) {
      this.errorMsg = 'Las contraseñas no coinciden.';
      this.cdr.detectChanges();
      return;
    }

    this.isLoading = true;
    this.cdr.detectChanges();

    this.authService.registrar(
      this.formData.nombre,
      this.formData.email,
      this.formData.password
    ).subscribe({
      next: () => {
        this.isLoading = false;
        this.successMsg = `¡Cuenta creada! Revisa tu correo (${this.formData.email}) para verificar tu cuenta.`;
        this.formData = {
          nombre: '', email: '', password: '', confirmPassword: '', terminos: false
        };
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.isLoading = false;
        const msg = typeof err.error === 'string' ? err.error : 'Ocurrió un error al crear la cuenta.';
        if (msg.includes('registrado')) {
          this.errorMsg = 'El correo ya está registrado.';
        } else if (msg.includes('contrasena')) {
          this.errorMsg = 'La contraseña debe tener mínimo 8 caracteres, un número y un carácter especial.';
        } else if (msg.includes('nombre')) {
          this.errorMsg = 'El nombre debe tener mínimo 3 caracteres y solo letras.';
        } else if (msg.includes('correo')) {
          this.errorMsg = 'El formato del correo no es válido.';
        } else {
          this.errorMsg = msg;
        }
        this.cdr.detectChanges();
      }
    });
  }
}
