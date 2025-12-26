import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonAvatar,
  IonButton,
  IonButtons,
  IonCard, IonCardContent,
  IonContent, IonHeader,
  IonIcon,
  IonInput,
  IonItem, IonLabel, IonList,
  IonMenuButton,
  IonNote,
  IonSpinner,
  IonTextarea,
  IonTitle, IonToolbar
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { business, camera, closeOutline, createOutline, globe, logOutOutline, saveOutline } from 'ionicons/icons';
import { firstValueFrom } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';

import { StorageService } from 'src/app/core/services/storage.service';

import { FirebaseApp } from '@angular/fire/app';
import { Firestore, doc, getDoc, getFirestore, updateDoc } from 'firebase/firestore';

@Component({
  selector: 'app-company-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent, IonHeader, IonTitle, IonToolbar, IonAvatar, 
    IonButton, IonIcon, IonItem, IonLabel, IonList, IonNote, 
    IonCard, IonCardContent, IonSpinner, IonButtons, IonInput, IonTextarea, IonMenuButton 
  ]
})
export class CompanyProfilePage implements OnInit {
  company: any = null;
  loading = true;
  isEditing = false;

  editForm = {
    name: '',
    website: '',
    bio: ''
  };

  // Variable pour stocker la nouvelle image temporairement
  logoFile: File | null = null;
  previewUrl: string | null = null; 

  private app = inject(FirebaseApp);
  private firestore: Firestore = getFirestore(this.app);
  private userId = '';

  constructor(
    private authService: AuthService,
    private storageService: StorageService 
  ) {
    addIcons({ business, globe, createOutline, saveOutline, closeOutline, logOutOutline, camera });
  }

  async ngOnInit() {
    const user = await firstValueFrom(this.authService.user$);
    if (user) {
      this.userId = user.uid;
      await this.loadCompanyData();
    }
  }

  async loadCompanyData() {
    try {
      const docSnap = await getDoc(doc(this.firestore, 'companies', this.userId));
      if (docSnap.exists()) {
        this.company = docSnap.data();
        this.editForm = {
          name: this.company.name,
          website: this.company.website,
          bio: this.company.bio
        };
        // On initialise la preview avec l'image actuelle
        this.previewUrl = this.company.logoUrl;
      }
    } catch (e) {
      console.error(e);
    } finally {
      this.loading = false;
    }
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      // Annulation : on remet les valeurs d'origine
      this.editForm = {
        name: this.company.name,
        website: this.company.website,
        bio: this.company.bio
      };
      this.previewUrl = this.company.logoUrl; 
      this.logoFile = null;
    }
  }

  // --- GESTION DE LA PHOTO ---
  onLogoSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      this.logoFile = file;
      
      // Créer un aperçu local immédiat
      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrl = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  async saveProfile() {
    this.loading = true;
    try {
      let finalLogoUrl = this.company.logoUrl;

      // 1. Si une nouvelle image a été choisie, on l'upload
      if (this.logoFile) {
        finalLogoUrl = await this.storageService.uploadImage(this.logoFile);
      }

      // 2. Mise à jour Firestore
      await updateDoc(doc(this.firestore, 'companies', this.userId), {
        name: this.editForm.name,
        website: this.editForm.website,
        bio: this.editForm.bio,
        logoUrl: finalLogoUrl 
      });

      // 3. Mise à jour locale
      this.company = { 
        ...this.company, 
        ...this.editForm, 
        logoUrl: finalLogoUrl 
      };
      
      this.isEditing = false;
      this.logoFile = null;

    } catch (e) {
      console.error('Erreur sauvegarde', e);
    } finally {
      this.loading = false;
    }
  }

  async logout() {
    await this.authService.logout();
  }
}