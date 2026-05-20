import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { EmrRequest, EmrResponse, PatientEmr } from '../models/emr.model';

@Injectable({ providedIn: 'root' })
export class EmrService {
    private http = inject(HttpClient);
    private readonly base = `${environment.apiUrl}v1/Emr`;

    create(request: EmrRequest): Observable<{ emrId: number }> {
        return this.http.post<{ emrId: number }>(this.base, request);
    }

    getByPatient(patientId: number): Observable<EmrResponse[]> {
        const params = new HttpParams().set('patientId', patientId);
        return this.http.get<EmrResponse[]>(this.base, { params });
    }

    getMyEmrsByPatientId(patientId: number): Observable<PatientEmr[]> {
        return this.http.get<PatientEmr[]>(`${this.base}/${patientId}`);
    }
}
