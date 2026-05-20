import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
    PaginationResponse,
    QueuedPrescription,
} from '../models/prescription.model';

@Injectable({ providedIn: 'root' })
export class PharmacyService {
    private http = inject(HttpClient);
    private readonly base = `${environment.apiUrl}v1/Pharmacy`;

    getQueue(
        pageNumber: number,
        pageSize: number,
        doctorId?: number
    ): Observable<PaginationResponse<QueuedPrescription>> {
        let params = new HttpParams()
            .set('pageNumber', pageNumber)
            .set('pageSize', pageSize);
        if (doctorId) params = params.set('doctorId', doctorId);
        return this.http.get<PaginationResponse<QueuedPrescription>>(
            `${this.base}/queue`,
            { params }
        );
    }
}
