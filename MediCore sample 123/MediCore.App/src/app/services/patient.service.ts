import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { PatientDetails, PatientRequest } from '../models/patient.model';

@Injectable({ providedIn: 'root' })
export class PatientService {
    private http = inject(HttpClient);
    private readonly base = `${environment.apiUrl}v1/Patient`;

    register(request: PatientRequest): Observable<{ message: string; patientId: number }> {
        return this.http.post<{ message: string; patientId: number }>(
            `${this.base}/register`,
            request
        );
    }

    getAll(): Observable<PatientDetails[]> {
        return this.http.get<PatientDetails[]>(`${this.base}/GetAll`);
    }
}
