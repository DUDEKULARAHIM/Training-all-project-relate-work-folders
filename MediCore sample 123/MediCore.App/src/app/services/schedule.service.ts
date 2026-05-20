import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
    CreateScheduleRequest,
    CreateScheduleResponse,
} from '../models/appointment.model';

@Injectable({ providedIn: 'root' })
export class ScheduleService {
    private http = inject(HttpClient);
    private readonly base = `${environment.apiUrl}v1/Schedule`;

    create(request: CreateScheduleRequest): Observable<CreateScheduleResponse> {
        return this.http.post<CreateScheduleResponse>(`${this.base}/Create`, request);
    }
}
