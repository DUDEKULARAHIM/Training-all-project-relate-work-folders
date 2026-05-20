import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

    let token: string | null = null;
    try { token = localStorage.getItem("TOKEN_KEY"); } catch {}

    if (token) {
        return next(req.clone({
            setHeaders: { Authorization: `Bearer ${token}` }
        }));
    }
    return next(req);
};
