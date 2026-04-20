import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Forklift } from '../models/forklift.model';
import { Downtime } from '../models/downtime.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ForkliftService {
  private readonly baseUrl = `${environment.apiBaseUrl}/api`;
  private readonly forkliftsUrl = `${this.baseUrl}/forklifts`;
  private readonly downtimesUrl = `${this.baseUrl}/downtimes`;

  constructor(private http: HttpClient) {}

  getForklifts(number?: string): Observable<Forklift[]> {
    let params = new HttpParams();

    if (number) {
      params = params.set('number', number);
    }

    return this.http.get<Forklift[]>(this.forkliftsUrl, { params });
  }

  createForklift(payload: Forklift): Observable<Forklift> {
    return this.http.post<Forklift>(this.forkliftsUrl, payload);
  }

  updateForklift(id: number, payload: Forklift): Observable<Forklift> {
    return this.http.put<Forklift>(`${this.forkliftsUrl}/${id}`, payload);
  }

  deleteForklift(id: number): Observable<void> {
    return this.http.delete<void>(`${this.forkliftsUrl}/${id}`);
  }

  getDowntimes(forkliftId: number): Observable<Downtime[]> {
    return this.http.get<Downtime[]>(`${this.forkliftsUrl}/${forkliftId}/downtimes`);
  }

  createDowntime(forkliftId: number, payload: Downtime): Observable<Downtime> {
    return this.http.post<Downtime>(`${this.forkliftsUrl}/${forkliftId}/downtimes`, payload);
  }

  updateDowntime(id: number, payload: Downtime): Observable<Downtime> {
    return this.http.put<Downtime>(`${this.downtimesUrl}/${id}`, payload);
  }

  deleteDowntime(id: number): Observable<void> {
    return this.http.delete<void>(`${this.downtimesUrl}/${id}`);
  }
}
