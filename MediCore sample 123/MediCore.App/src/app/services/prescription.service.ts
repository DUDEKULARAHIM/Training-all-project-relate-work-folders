import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
    PrescriptionRequest,
    PrescriptionResponse,
} from '../models/prescription.model';

@Injectable({ providedIn: 'root' })
export class PrescriptionService {
    private http = inject(HttpClient);
    private readonly base = `${environment.apiUrl}v1/Prescription`;

    create(request: PrescriptionRequest): Observable<PrescriptionResponse> {
        return this.http.post<PrescriptionResponse>(this.base, request);
    }
}
