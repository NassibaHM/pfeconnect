import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, Role } from '../../core/services/auth.service';

export const roleGuard = (allowedRoles: Role[]): CanActivateFn => {
  return async () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    // 1. On récupère l'utilisateur connecté 
    const user = authService.auth.currentUser;

    if (!user) {
      // Pas connecté -> Login
      return router.createUrlTree(['/login']);
    }

    try {
   
      const userRole = await authService.getUserRole(user.uid);

      // 3. Vérification
      if (userRole && allowedRoles.includes(userRole)) {
        return true;
      }

      // 4. Rôle refusé -> Retour à l'accueil
      console.warn(`Accès refusé. Rôle requis: ${allowedRoles}, Rôle actuel: ${userRole}`);
      return router.createUrlTree(['/app']);
      
    } catch (error) {
      console.error('Erreur RoleGuard', error);
      return router.createUrlTree(['/login']);
    }
  };
};