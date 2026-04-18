import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // Default redirect
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },

  // ── Public routes ──
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then(m => m.RegisterComponent)
  },

  // ── Authenticated routes ──
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'change-password',
    loadComponent: () =>
      import('./features/auth/change-password/change-password.component').then(m => m.ChangePasswordComponent),
    canActivate: [authGuard]
  },

  // ── Accounts (User + Admin) ──
  {
    path: 'accounts',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/accounts/account-list/account-list.component').then(m => m.AccountListComponent)
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./features/accounts/account-list/account-list.component').then(m => m.AccountListComponent)
      }
    ]
  },

  // ── Transactions (User + Admin) ──
  {
    path: 'transactions',
    loadComponent: () =>
      import('./features/transactions/transactions.component').then(m => m.TransactionsComponent),
    canActivate: [authGuard]
  },
  // ── Transfers (User only) ──
  {
    path: 'transfers',
    loadComponent: () =>
      import('./features/transfers/transfers.component').then(m => m.TransfersComponent),
    canActivate: [authGuard]
  },

  // ── Admin only ──
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard('ROLE_ADMIN')],
    children: [
      {
        path: '',
        redirectTo: '/dashboard',
        pathMatch: 'full'
      }
    ]
  },

  // ── Fallback ──
  { path: '**', redirectTo: '/dashboard' }
];
