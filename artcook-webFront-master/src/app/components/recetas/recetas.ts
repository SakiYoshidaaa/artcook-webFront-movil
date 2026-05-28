import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { RecetaService } from '../../services/receta';
import { AuthService } from '../../services/auth';
import { VideoService } from '../../services/video';

interface RespuestaIA {
  nombre: string;
  icono: string;
  contenido: string;
  cargando: boolean;
  error: string;
  urlVideo: string;
  generandoVideo: boolean;
  errorVideo: string;
  recetaId: number;
}

@Component({
  selector: 'app-recetas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './recetas.html',
  styleUrl: './recetas.css'
})
export class RecetasComponent {

  prompt: string = '';
  titulo: string = '';
  porciones: number = 1;
  buscando: boolean = false;
  resultadosMostrados: boolean = false;
  videoListo: boolean = false;
  iaSeleccionada: string = 'todas';
  errorPrompt: string = '';

  opcionesIA = [
    { key: 'gpt',    nombre: 'OpenAI', icono: 'bi-stars' },
    { key: 'gemini', nombre: 'Gemini', icono: 'bi-gem'   },
    { key: 'claude', nombre: 'Claude', icono: 'bi-cpu'   }
  ];

  ias: RespuestaIA[] = [
    { nombre: 'OpenAI', icono: 'bi-stars', contenido: '', cargando: false, error: '', urlVideo: '', generandoVideo: false, errorVideo: '', recetaId: 0 },
    { nombre: 'Gemini', icono: 'bi-gem',   contenido: '', cargando: false, error: '', urlVideo: '', generandoVideo: false, errorVideo: '', recetaId: 0 },
    { nombre: 'Claude', icono: 'bi-cpu',   contenido: '', cargando: false, error: '', urlVideo: '', generandoVideo: false, errorVideo: '', recetaId: 0 }
  ];

  constructor(
    private router: Router,
    private recetaService: RecetaService,
    private authService: AuthService,
    private videoService: VideoService,
    private cdr: ChangeDetectorRef
  ) {}

  seleccionarIA(ia: string): void {
    this.iaSeleccionada = ia;
  }

  parsearContenido(contenido: string): any {
    if (!contenido) return null;
    try {
      let limpio = contenido
        .replace(/```json/gi, '')
        .replace(/```/g, '')
        .trim();

      const jsonMatch = limpio.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        limpio = jsonMatch[0];
      }

      const parsed = JSON.parse(limpio);
      if (parsed.error) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  obtenerError(contenido: string): string {
    if (!contenido) return '';
    try {
      let limpio = contenido
        .replace(/```json/gi, '')
        .replace(/```/g, '')
        .trim();

      const jsonMatch = limpio.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        limpio = jsonMatch[0];
      }

      const parsed = JSON.parse(limpio);
      if (parsed.error) return parsed.error;
      return '';
    } catch {
      return contenido;
    }
  }

  esReceta(data: any): boolean {
    if (!data || !data.tipo) return false;
    const tipo = data.tipo.toUpperCase().trim();
    return tipo === 'RECETA' || tipo === 'RECETA DE COCINA' || tipo.includes('RECETA');
  }

  esManualidad(data: any): boolean {
    if (!data || !data.tipo) return false;
    const tipo = data.tipo.toUpperCase().trim();
    return tipo === 'MANUALIDAD' || tipo.includes('MANUALIDAD');
  }

  buscar(): void {
    if (!this.prompt.trim()) return;

    this.porciones = Math.max(1, Math.min(20, parseInt(String(this.porciones), 10) || 1));

    if (this.prompt.trim().length < 10) {
      this.errorPrompt = 'El prompt debe tener al menos 10 caracteres. Describe mejor tu receta.';
      this.cdr.detectChanges();
      return;
    }

    this.errorPrompt = '';

    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    if (!this.titulo.trim()) {
      this.titulo = this.prompt;
    }

    this.resultadosMostrados = true;
    this.buscando = true;
    this.videoListo = false;

    this.ias.forEach(ia => {
      ia.contenido = '';
      ia.error = '';
      ia.cargando = false;
      ia.urlVideo = '';
      ia.generandoVideo = false;
      ia.errorVideo = '';
      ia.recetaId = 0;
    });

    const usuarioId = this.authService.getId();

    if (this.iaSeleccionada === 'todas') {
      this.ias.forEach(ia => ia.cargando = true);
      this.cdr.detectChanges();

      this.recetaService.generarTodas(
        this.titulo, 'COCINA', this.prompt, usuarioId, this.porciones
      ).subscribe({
        next: (res: any) => {
          this.buscando = false;

          this.ias[0].cargando = false;
          this.ias[0].contenido = res.recetaGPT || '';
          this.ias[0].recetaId = res.recetaId;
          if (!res.exitosaGPT) this.ias[0].error = 'OpenAI no pudo generar la receta.';

          this.ias[1].cargando = false;
          this.ias[1].contenido = res.recetaGemini || '';
          this.ias[1].recetaId = res.recetaId;
          if (!res.exitosaGemini) this.ias[1].error = 'Gemini no pudo generar la receta.';

          this.ias[2].cargando = false;
          this.ias[2].contenido = res.recetaClaude || '';
          this.ias[2].recetaId = res.recetaId;
          if (!res.exitosaClaude) this.ias[2].error = 'Claude no pudo generar la receta.';

          this.videoListo = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.buscando = false;
          this.resultadosMostrados = false;
          const msg = err.error || '';
          if (err.status === 400) {
            this.errorPrompt = msg.includes('10 caracteres')
              ? 'El prompt debe tener al menos 10 caracteres. Describe mejor tu receta.'
              : msg;
          } else if (err.status === 503) {
            this.errorPrompt = 'Ninguna IA pudo generar la receta. Intenta con un prompt más descriptivo.';
          } else {
            this.errorPrompt = 'Error al conectar con las IAs. Intenta de nuevo.';
          }
          this.ias.forEach(ia => ia.cargando = false);
          this.cdr.detectChanges();
        }
      });

    } else {
      const indice = this.opcionesIA.findIndex(o => o.key === this.iaSeleccionada);
      this.ias[indice].cargando = true;
      this.cdr.detectChanges();

      this.recetaService.generarUna(
        this.prompt, 'COCINA', this.porciones, usuarioId, this.iaSeleccionada, this.titulo
      ).subscribe({
        next: (res: any) => {
          this.buscando = false;
          this.ias[indice].cargando = false;
          this.ias[indice].contenido = res.contenido;
          this.ias[indice].recetaId = res.recetaId;
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.buscando = false;
          this.ias[indice].cargando = false;
          this.resultadosMostrados = false;
          this.errorPrompt = err.status === 400
            ? 'El prompt debe tener al menos 10 caracteres.'
            : 'Error al conectar con la IA.';
          this.cdr.detectChanges();
        }
      });
    }
  }

  descargarPdf(ia: RespuestaIA): void {
    if (!ia.recetaId) return;
    const usuarioId = this.authService.getId();
    const iaKey = ia.nombre.toLowerCase() === 'openai' ? 'gpt' : ia.nombre.toLowerCase();

    this.recetaService.seleccionarIA(ia.recetaId, iaKey, usuarioId).subscribe({
      next: () => {
        this.recetaService.descargarPdf(ia.recetaId, usuarioId).subscribe({
          next: (blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `receta-${ia.nombre.toLowerCase()}-${this.prompt.replace(/\s+/g, '-')}.pdf`;
            a.click();
            URL.revokeObjectURL(url);
          },
          error: () => console.error('Error al descargar PDF')
        });
      },
      error: () => console.error('Error al seleccionar IA para PDF')
    });
  }

  generarVideo(ia: RespuestaIA): void {
    if (!ia.contenido) return;
    ia.generandoVideo = true;
    ia.errorVideo = '';
    const usuarioId = this.authService.getId();
    this.videoService.generarVideo(ia.contenido, this.titulo, usuarioId).subscribe({
      next: (rutaVideo: string) => {
        ia.generandoVideo = false;
        ia.urlVideo = 'https://gpcueb.org/artcook/videos/' + rutaVideo;
        this.videoListo = true;
        this.cdr.detectChanges();
      },
      error: () => {
        ia.generandoVideo = false;
        ia.errorVideo = 'Error al generar el video. Intenta de nuevo.';
        this.cdr.detectChanges();
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  limpiar(): void {
    this.prompt = '';
    this.titulo = '';
    this.errorPrompt = '';
    this.resultadosMostrados = false;
    this.buscando = false;
    this.videoListo = false;
    this.ias.forEach(ia => {
      ia.contenido = '';
      ia.error = '';
      ia.cargando = false;
      ia.urlVideo = '';
      ia.generandoVideo = false;
      ia.errorVideo = '';
      ia.recetaId = 0;
    });
  }
}
