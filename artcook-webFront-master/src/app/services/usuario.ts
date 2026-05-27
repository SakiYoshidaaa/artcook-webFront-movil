import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private http = inject(HttpClient);
  private readonly base = 'https://gpcueb.org/artcook/usuario';

  getMostrarTodo() {
    return this.http.get<unknown[]>(`${this.base}/mostrartodo`);
  }

  getPorEmail(email: string): Observable<unknown> {
    return this.http.get<unknown>(`${this.base}/poremail?email=${encodeURIComponent(email)}`);
  }

  eliminar(id: number) {
    return this.http.delete(`${this.base}/eliminar?id=${id}`, { responseType: 'text' });
  }

  cambiarEstado(id: number, activo: boolean) {
    return this.http.put(
      `${this.base}/estado?id=${id}&activo=${activo}`,
      null,
      { responseType: 'text' }
    );
  }

  actualizar(id: number, nombre: string, activo: boolean) {
    return this.http.put(
      `${this.base}/actualizar?id=${id}&nombre=${encodeURIComponent(nombre)}&activo=${activo}`,
      null,
      { responseType: 'text' }
    );
  }
}
