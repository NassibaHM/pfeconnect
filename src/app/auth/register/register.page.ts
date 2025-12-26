import { CommonModule } from '@angular/common';
import { Component, NgZone } from '@angular/core';

import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ToastController } from '@ionic/angular';
import {
  IonBackButton 
  ,


  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem, IonLabel,
  IonSelect, IonSelectOption, IonSpinner,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';

// 1. IMPORT DES ICONES & addIcons
import { addIcons } from 'ionicons';
import {
  arrowBack,
  arrowForward,
  briefcaseOutline,
  business,
  lockClosedOutline,
  mailOutline,
  personAdd,
  personOutline,
  rocket,
  school
} from 'ionicons/icons';

import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonLabel, IonInput, IonButton,
    IonSelect, IonSelectOption, IonSpinner, IonIcon,
    IonButtons, IonBackButton 
  ]
})
export class RegisterPage {
  email = '';
  password = '';
  name = '';
  companyName = '';
  role: 'candidate' | 'company' = 'candidate';
  loading = false;

  constructor(
    private authService: AuthService,
    private toastCtrl: ToastController,
    private router: Router,
    private ngZone: NgZone 
  ) {
    addIcons({ 
      personAdd, arrowBack, school, business,
      personOutline, mailOutline, lockClosedOutline,
      briefcaseOutline, rocket, arrowForward
    });
  }

  async register() {
    if (!this.email || !this.password || !this.name) {
      this.showToast('Tous les champs sont obligatoires', 'danger');
      return;
    }

    this.loading = true;
    try {
      await this.authService.register(this.email, this.password, this.role, {
        name: this.name,
        companyName: this.role === 'company' ? this.companyName : undefined
      });

      this.ngZone.run(() => {
        this.showToast('Compte créé ! Connectez-vous.', 'success');
        this.router.navigate(['/login']);
      });

    } catch (error: any) {
      let message = 'Erreur lors de l\'inscription';
      if (error.code === 'auth/email-already-in-use') message = 'Cet email est déjà utilisé.';
      if (error.code === 'auth/weak-password') message = 'Le mot de passe est trop court (6 min).';

      this.ngZone.run(() => {
        this.showToast(message, 'danger');
      });
    } finally {
      this.ngZone.run(() => {
        this.loading = false;
      });
    }
  }

  private async showToast(message: string, color: 'success' | 'danger' = 'success') {
    const toast = await this.toastCtrl.create({
      message, color, duration: 4000, position: 'top'
    });
    await toast.present();
  }
}