import { CommonModule } from '@angular/common';
import { Component, NgZone } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router'; 
import { ToastController } from '@ionic/angular';
import {
  IonButton, IonContent,
  IonIcon,
  IonInput, IonItem,
  IonSpinner
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowForward, briefcase, lockClosed, lockClosedOutline, mail, mailOutline } from 'ionicons/icons';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule, 
    IonContent, IonItem, IonInput, IonButton, IonSpinner, IonIcon
  ]
})
export class LoginPage {
  
  email = '';
  password = '';
  loading = false;

  constructor(
    private authService: AuthService,
    private toastCtrl: ToastController,
    private router: Router,
    private ngZone: NgZone
  ) {
    addIcons({ lockClosed, mail,briefcase,mailOutline, lockClosedOutline, arrowForward });
  }

  async login() {
    this.loading = true;
    try {
      const credential = await this.authService.login(this.email, this.password);
      const user = credential.user;

      if (!user) throw new Error('Utilisateur introuvable');

      const [role, userData] = await Promise.all([
        this.authService.getUserRole(user.uid),
        this.authService.getUserData(user.uid)
      ]);

      let targetUrl = '/app';
      if (!userData || !userData['onboardingCompleted']) {
        targetUrl = role === 'candidate' ? '/onboarding/candidate' : '/onboarding/company';
      }

      this.ngZone.run(() => {
        this.router.navigate([targetUrl]);
      });

    } catch (err: any) {
      this.ngZone.run(() => {
        this.showToast(this.getErrorMessage(err), 'danger');
      });
    } finally {
      this.ngZone.run(() => {
        this.loading = false;
      });
    }
  }

  private async showToast(message: string, color: 'success' | 'danger' = 'success') {
    const toast = await this.toastCtrl.create({
      message,
      color,
      duration: 4000,
      position: 'top'
    });
    await toast.present();
  }

  private getErrorMessage(err: any): string {
    if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password') {
      return 'Email ou mot de passe incorrect.';
    }
    return err.message || 'Une erreur est survenue.';
  }
}