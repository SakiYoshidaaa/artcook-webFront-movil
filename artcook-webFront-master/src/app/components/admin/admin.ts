import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UsuarioService } from '../../services/usuario';
import { RecetaService } from '../../services/receta';
import { AuditoriaService } from '../../services/auditoria';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class AdminComponent implements OnInit {

  tabActiva: 'usuarios' | 'recetas' | 'auditoria' = 'usuarios';

  usuarios: any[] = [];
  recetas: any[] = [];
  auditorias: any[] = [];

  cargandoUsuarios: boolean = false;
  cargandoRecetas: boolean = false;
  cargandoAuditoria: boolean = false;

  filtroTipoReceta: string = '';
  filtroAccion: string = '';

  mensaje: string = '';
  tipoMensaje: string = '';

  totalUsuarios: number = 0;
  totalRecetas: number = 0;
  totalAuditorias: number = 0;

  constructor(
    private router: Router,
    private usuarioService: UsuarioService,
    private recetaService: RecetaService,
    private auditoriaService: AuditoriaService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargandoUsuarios = true;
    this.usuarioService.getMostrarTodo().subscribe({
      next: (data) => {
        this.usuarios = data ?? [];
        this.totalUsuarios = this.usuarios.length;
        this.cargandoUsuarios = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.mostrarMensaje('Error al cargar usuarios.', 'error');
        this.cargandoUsuarios = false;
        this.cdr.detectChanges();
      }
    });
  }

  cargarRecetas(): void {
    this.cargandoRecetas = true;
    const obs = this.filtroTipoReceta
      ? this.recetaService.getPorTipo(this.filtroTipoReceta)
      : this.recetaService.getMostrarTodo();

    obs.subscribe({
      next: (data) => {
        this.recetas = data ?? [];
        this.totalRecetas = this.recetas.length;
        this.cargandoRecetas = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.recetas = [];
        this.cargandoRecetas = false;
        this.mostrarMensaje('Error al cargar recetas.', 'error');
        this.cdr.detectChanges();
      }
    });
  }

  cargarAuditoria(): void {
    this.cargandoAuditoria = true;
    const obs = this.filtroAccion
      ? this.auditoriaService.getPorAccion(this.filtroAccion)
      : this.auditoriaService.getMostrarTodo();

    obs.subscribe({
      next: (data) => {
        this.auditorias = data ?? [];
        this.totalAuditorias = this.auditorias.length;
        this.cargandoAuditoria = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.auditorias = [];
        this.cargandoAuditoria = false;
        this.mostrarMensaje('Error al cargar auditoría.', 'error');
        this.cdr.detectChanges();
      }
    });
  }

  eliminarUsuario(id: number): void {
    if (!confirm('¿Seguro que deseas eliminar este usuario?')) return;
    this.usuarioService.eliminar(id).subscribe({
      next: () => {
        this.mostrarMensaje('Usuario eliminado exitosamente.', 'success');
        this.cargarUsuarios();
      },
      error: () => this.mostrarMensaje('Error al eliminar usuario.', 'error')
    });
  }

  cambiarEstado(id: number, activo: boolean): void {
    this.usuarioService.cambiarEstado(id, !activo).subscribe({
      next: () => {
        this.mostrarMensaje(`Usuario ${!activo ? 'activado' : 'desactivado'} exitosamente.`, 'success');
        this.cargarUsuarios();
      },
      error: () => this.mostrarMensaje('Error al cambiar estado.', 'error')
    });
  }

  eliminarReceta(id: number): void {
    if (!confirm('¿Seguro que deseas eliminar esta receta?')) return;
    const usuarioId = this.authService.getId();
    this.recetaService.eliminar(id, usuarioId).subscribe({
      next: () => {
        this.mostrarMensaje('Receta eliminada exitosamente.', 'success');
        this.cargarRecetas();
      },
      error: () => this.mostrarMensaje('Error al eliminar receta.', 'error')
    });
  }

  setTab(tab: 'usuarios' | 'recetas' | 'auditoria'): void {
    this.tabActiva = tab;
    if (tab === 'usuarios') this.cargarUsuarios();
    if (tab === 'recetas') this.cargarRecetas();
    if (tab === 'auditoria') this.cargarAuditoria();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  mostrarMensaje(msg: string, tipo: string): void {
    this.mensaje = msg;
    this.tipoMensaje = tipo;
    setTimeout(() => this.mensaje = '', 4000);
  }
}
