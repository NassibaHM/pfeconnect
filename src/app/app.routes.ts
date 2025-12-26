import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { authGuard } from './auth/guards/auth.guard';
import { roleGuard } from './auth/guards/role.guard';
import { AuthService } from './core/services/auth.service';

const welcomeGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  return authService.auth.currentUser ? router.createUrlTree(['/app']) : true;
};

export const routes: Routes = [
  // 1. Page d'accueil (Welcome) — visible uniquement si pas connecté
  {
    path: '',
    loadComponent: () => import('./auth/welcome/welcome.page').then(m => m.WelcomePage),
    canActivate: [welcomeGuard]
  },

  // 2. Authentification
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'register',
    loadComponent: () => import('./auth/register/register.page').then(m => m.RegisterPage)
  },

  // 3. Onboarding obligatoire après l'inscription
  {
    path: 'onboarding/candidate',
    loadComponent: () => import('./auth/onboarding-candidate/onboarding-candidate.page').then(m => m.OnboardingCandidatePage),
    canActivate: [authGuard]
  },
  {
    path: 'onboarding/company',
    loadComponent: () => import('./auth/onboarding-company/onboarding-company.page').then(m => m.OnboardingCompanyPage),
    canActivate: [authGuard]
  },

  // 4. Application principale avec menu burger
  {
    path: 'app',
    loadComponent: () => import('./app/tabs/tabs.page').then(m => m.TabsPage),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'feed', pathMatch: 'full' },
      
      // Routes Communes
      { path: 'feed', loadComponent: () => import('./features/jobs/jobs-list/jobs-list.page').then(m => m.JobsListPage) },
      { path: 'notifications', loadComponent: () => import('./features/notifications/notifications.page').then(m => m.NotificationsPage) },
      
      // Routes Candidat
      { path: 'applications', loadComponent: () => import('./features/candidate/applications/applications.page').then(m => m.ApplicationsPage) }, 
      { path: 'profile', loadComponent: () => import('./features/candidate/profile/profile.page').then(m => m.ProfilePage)},
      
      // Routes Entreprise
      { 
        path: 'company/dashboard', 
        loadComponent: () => import('./features/company/dashboard/dashboard.page').then(m => m.DashboardPage), 
        canActivate: [roleGuard(['company'])] 
      },
      { 
        path: 'company/create-job', 
        loadComponent: () => import('./features/company/create-job/create-job.page').then(m => m.CreateJobPage), 
        canActivate: [roleGuard(['company'])] 
      },
      { 
        path: 'company/create-job/:id', 
        loadComponent: () => import('./features/company/create-job/create-job.page').then(m => m.CreateJobPage), 
        canActivate: [roleGuard(['company'])] 
      },
      { 
        path: 'company/profile', 
        
        loadComponent: () => import('./features/company/profile/profile.page').then(m => m.CompanyProfilePage),
        canActivate: [roleGuard(['company'])] 
      }
    ]
  },

  // 5. Offres publiques (Détail d'une offre)
  {
    path: 'jobs/:id',
    loadComponent: () => import('./features/jobs/job-detail/job-detail.page').then(m => m.JobDetailPage)
  },
  {
    path: 'jobs',
    loadComponent: () => import('./features/jobs/jobs-list/jobs-list.page').then(m => m.JobsListPage)
  },

  // 6. Fallback (Toujours en dernier)
  { path: '**', redirectTo: '' }
  
];