import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
    ForgotPassword,
    UpdateUser,
    UserResponse,
} from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
    private http = inject(HttpClient);
    private readonly base = `${environment.apiUrl}v1/User`;

    getAll(): Observable<UserResponse[]> {
        return this.http.get<UserResponse[]>(`${this.base}/GetAll`);
    }

    update(id: number, payload: UpdateUser): Observable<{ message: string }> {
        return this.http.put<{ message: string }>(`${this.base}/update/${id}`, payload);
    }

    delete(id: number): Observable<{ message: string }> {
        return this.http.delete<{ message: string }>(`${this.base}/delete/${id}`);
    }

    forgotPassword(payload: ForgotPassword): Observable<string> {
        return this.http.post(`${this.base}/forgotpassword`, payload, { responseType: 'text' });
    }
}
