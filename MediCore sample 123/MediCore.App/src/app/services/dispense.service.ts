import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
    DispenseRequest,
    DispenseResponse,
} from '../models/dispense.model';

@Injectable({ providedIn: 'root' })
export class DispenseService {
    private http = inject(HttpClient);
    private readonly base = `${environment.apiUrl}v1/Dispense`;

    dispense(request: DispenseRequest): Observable<DispenseResponse> {
        return this.http.post<DispenseResponse>(this.base, request);
    }
}
