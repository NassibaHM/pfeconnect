import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import {
  IonAvatar,
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput, IonItem, IonLabel,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { business, image } from 'ionicons/icons';

// Services
import { firstValueFrom } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { StorageService } from 'src/app/core/services/storage.service'; // Pour le logo


import { FirebaseApp } from '@angular/fire/app';
import { Firestore, doc, getDoc, getFirestore, setDoc } from 'firebase/firestore';

@Component({
  selector: 'app-onboarding-company',
  templateUrl: './onboarding-company.page.html',
  styleUrls: ['./onboarding-company.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonButton, IonInput, IonItem, IonLabel, IonTextarea, IonSpinner,
    IonAvatar, IonIcon
  ]
})
export class OnboardingCompanyPage {
  companyName = '';
  bio = '';
  website = '';
  logoUrl = 'https://ionicframework.com/docs/img/demos/avatar.svg'; 
  logoFile: File | null = null;
  
  loading = false;

 
  private app = inject(FirebaseApp);
  private firestore: Firestore = getFirestore(this.app);

  constructor(
    private authService: AuthService,
    private storageService: StorageService,
    private toastCtrl: ToastController,
    private router: Router
  ) {
    addIcons({ business, image });
    this.loadCompanyData();
  }

  async loadCompanyData() {
    const user = await firstValueFrom(this.authService.user$);
    if (!user) return;

   
    const companyDoc = await getDoc(doc(this.firestore, 'companies', user.uid));
    if (companyDoc.exists()) {
      const data = companyDoc.data();
      this.companyName = data?.['name'] || '';
      this.bio = data?.['bio'] || '';
      this.website = data?.['website'] || '';
      if (data?.['logoUrl']) this.logoUrl = data['logoUrl'];
    }
  }

  onLogoSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      this.logoFile = file;
      // Prévisualisation
      const reader = new FileReader();
      reader.onload = () => this.logoUrl = reader.result as string;
      reader.readAsDataURL(file);
    }
  }

  async completeOnboarding() {
    if (!this.companyName || !this.bio) {
      this.showToast('Le nom et la description sont obligatoires', 'danger');
      return;
    }

    this.loading = true;
    try {
      const user = await firstValueFrom(this.authService.user$);
      if (!user) throw new Error('Utilisateur non trouvé');

      // 1. Upload du Logo
      let finalLogoUrl = this.logoUrl;
      if (this.logoFile) {
        finalLogoUrl = await this.storageService.uploadImage(this.logoFile);
      }

     
      await setDoc(doc(this.firestore, 'users', user.uid), {
        onboardingCompleted: true,
        role: 'company',
        email: user.email 
      }, { merge: true });
    

      // 2. Sauvegarde Entreprise
      await setDoc(doc(this.firestore, 'companies', user.uid), {
        name: this.companyName,
        bio: this.bio,
        website: this.website || '',
        logoUrl: finalLogoUrl,
        createdAt: new Date(),
        updatedAt: new Date()
      }, { merge: true });

      this.showToast('Profil entreprise configuré !', 'success');
      this.router.navigate(['/app']);

    } catch (err: any) {
      console.error(err);
      this.showToast('Erreur : ' + err.message, 'danger');
    } finally {
      this.loading = false;
    }
  }

  private async showToast(message: string, color: 'success' | 'danger' = 'success') {
    const toast = await this.toastCtrl.create({ message, color, duration: 3000, position: 'top' });
    await toast.present();
  }
}