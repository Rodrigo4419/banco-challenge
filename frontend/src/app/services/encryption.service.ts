import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EncryptionService {
  // Change this URL if the backend runs on a different port/host
  private readonly apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  encrypt(text: string): Observable<{ encrypted: string }> {
    return this.http.post<{ encrypted: string }>(`${this.apiUrl}/encrypt`, { text });
  }

  getPrivateKey(): Observable<{ privateKey: string }> {
    return this.http.get<{ privateKey: string }>(`${this.apiUrl}/private-key`);
  }
}
