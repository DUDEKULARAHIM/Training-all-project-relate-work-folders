import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
    LabTestCreated,
    LabTestRequest,
    LabTestResponse,
    PatientLabTest,
} from '../models/labtest.model';

@Injectable({ providedIn: 'root' })
export class LabTestService {
    private http = inject(HttpClient);
    private readonly base = `${environment.apiUrl}v1/LabTest`;

    create(request: LabTestRequest): Observable<LabTestCreated> {
        return this.http.post<LabTestCreated>(`${this.base}/lab/tests/`, request);
    }

    getStatusList(): Observable<LabTestResponse[]> {
        return this.http.get<LabTestResponse[]>(`${this.base}/lab/testStatus`);
    }

    getMyLabTests(): Observable<PatientLabTest[]> {
        return this.http.get<PatientLabTest[]>(`${this.base}/my`);
    }
}
