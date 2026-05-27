import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class AuditoriaService {
  private http = inject(HttpClient);

  private readonly base = 'https://gpcueb.org/artcook/auditoria';

  getMostrarTodo() {
    return this.http.get<unknown[]>(`${this.base}/mostrartodo`);
  }

  getPorAccion(accion: string) {
    return this.http.get<unknown[]>(`${this.base}/poraccion?accion=${accion}`);
  }

  getPorUsuario(usuarioId: number) {
    return this.http.get<unknown[]>(`${this.base}/porusuario?usuarioId=${usuarioId}`);
  }
}
