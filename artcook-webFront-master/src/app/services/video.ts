import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class VideoService {
  private http = inject(HttpClient);
  private readonly base = 'https://gpcueb.org/artcook/video';

  generarVideo(jsonReceta: string, nombreReceta: string, usuarioId: number): Observable<string> {
    const url = `${this.base}/generar?nombreReceta=${encodeURIComponent(nombreReceta)}&usuarioId=${usuarioId}`;
    return this.http.post(url, jsonReceta, {
      responseType: 'text',
      headers: new HttpHeaders({ 'Content-Type': 'text/plain' })
    }).pipe(
      timeout(300000)
    );
  }
}
