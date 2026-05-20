import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },

    {
        path: 'login',
        loadComponent: () =>
            import('./pages/login/login').then(m => m.Login)
    },
    {
        path: 'register',
        loadComponent: () =>
            import('./pages/register/register').then(m => m.Register)
    },

    {
        path: '',
        loadComponent: () =>
            import('./components/main-layout/main-layout').then(m => m.MainLayout),
        canActivate: [authGuard],
        canActivateChild: [authGuard],
        children: [
            {
                path: 'dashboard',
                loadComponent: () =>
                    import('./pages/dashboard/dashboard').then(m => m.Dashboard)
            },
            {
                path: 'appointments',
                loadComponent: () =>
                    import('./pages/appointments/appointments').then(m => m.Appointments)
            },
            {
                path: 'schedule',
                loadComponent: () =>
                    import('./pages/schedule/schedule').then(m => m.Schedule)
            },
            {
                path: 'patients',
                loadComponent: () =>
                    import('./pages/patients/patients').then(m => m.Patients)
            },
            {
                path: 'users',
                loadComponent: () =>
                    import('./pages/users/users').then(m => m.Users)
            },
            {
                path: 'emr',
                loadComponent: () =>
                    import('./pages/emr/emr').then(m => m.Emr)
            },
            {
                path: 'prescriptions',
                loadComponent: () =>
                    import('./pages/prescriptions/prescriptions').then(m => m.Prescriptions)
            },
            {
                path: 'lab',
                loadComponent: () =>
                    import('./pages/lab/lab').then(m => m.Lab)
            },
            {
                path: 'pharmacy',
                loadComponent: () =>
                    import('./pages/pharmacy/pharmacy').then(m => m.Pharmacy)
            },
            {
                path: 'billing',
                loadComponent: () =>
                    import('./pages/billing/billing').then(m => m.Billing)
            },
            {
                path: 'profile',
                loadComponent: () =>
                    import('./pages/profile/profile').then(m => m.Profile)
            },
        ]
    },

    { path: '**', redirectTo: 'login' }
];
