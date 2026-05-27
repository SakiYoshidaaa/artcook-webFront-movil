import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { timeout } from 'rxjs/operators';
import { map } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RecetaService {
  private http = inject(HttpClient);
  private readonly base = 'https://gpcueb.org/artcook/receta';
  private readonly baseIA = 'https://gpcueb.org/artcook/ia';

  generarTodas(titulo: string, tipo: string, prompt: string, usuarioId: number, porciones?: number) {
    let url = `${this.baseIA}/generar-todas?titulo=${encodeURIComponent(titulo)}&tipo=${tipo}&prompt=${encodeURIComponent(prompt)}&usuarioId=${usuarioId}`;
    if (porciones) url += `&porciones=${porciones}`;
    return this.http.post<unknown>(url, null, { observe: 'response' }).pipe(
      timeout(120000),
      map((response: HttpResponse<unknown>) => response.body)
    );
  }

  generarUna(prompt: string, tipo: string, porciones: number, usuarioId: number, ia: string, titulo?: string): Observable<any> {
    let url = `${this.baseIA}/generar?prompt=${encodeURIComponent(prompt)}&tipo=${tipo}&porciones=${porciones}&usuarioId=${usuarioId}&ia=${ia}`;
    if (titulo) url += `&titulo=${encodeURIComponent(titulo)}`;
    return this.http.post<any>(url, null).pipe(
      timeout(60000)
    );
  }

  seleccionarIA(recetaId: number, ia: string, usuarioId: number): Observable<any> {
    return this.http.put(
      `${this.base}/seleccionar?recetaId=${recetaId}&ia=${ia}&usuarioId=${usuarioId}`,
      null,
      { responseType: 'text' }
    );
  }

  getMostrarTodo() {
    return this.http.get<unknown[]>(`${this.base}/mostrartodo`);
  }

  getPorUsuario(usuarioId: number) {
    return this.http.get<unknown[]>(`${this.base}/porusuario?usuarioId=${usuarioId}`);
  }

  getPorTipo(tipo: string) {
    return this.http.get<unknown[]>(`${this.base}/portipo?tipo=${tipo}`);
  }

  eliminar(id: number, usuarioId: number) {
    return this.http.delete(
      `${this.base}/eliminar?id=${id}&usuarioId=${usuarioId}`,
      { responseType: 'text' }
    );
  }

  contar() {
    return this.http.get<number>(`${this.base}/contar`);
  }

  descargarPdf(recetaId: number, usuarioId: number): Observable<Blob> {
    return this.http.get(
      `${this.base}/generarPdf?idReceta=${recetaId}&usuarioId=${usuarioId}`,
      { responseType: 'blob' }
    );
  }
}
