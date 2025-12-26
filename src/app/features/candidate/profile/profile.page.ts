import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import {
  IonAvatar, IonButton, IonButtons, IonCard, IonCardContent,
  IonCardHeader, IonCardSubtitle, IonCardTitle, IonChip,
  IonCol, IonContent, IonGrid, IonHeader, IonIcon, IonInput,
  IonItem, IonLabel, IonMenuButton, IonRow,
  IonSelect, IonSelectOption,
  IonSpinner,
  IonTextarea, IonTitle, IonToolbar
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addCircle,
  book, briefcase,
  camera,
  checkmarkCircle, chevronForwardOutline,
  closeCircleOutline,
  createOutline, documentText, documentTextOutline, locationOutline,
  logOutOutline, ribbon, ribbonOutline,
  saveOutline,
  school,
  schoolOutline,
  trashOutline
} from 'ionicons/icons';
import { firstValueFrom } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { StorageService } from 'src/app/core/services/storage.service';

import { FirebaseApp } from '@angular/fire/app';
import { Firestore, deleteDoc, doc, getFirestore, updateDoc } from 'firebase/firestore';

interface Skill {
  name: string;
  level?: string;
}

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent, IonHeader, IonTitle, IonToolbar, 
    IonAvatar, IonButton, IonIcon, IonGrid, IonRow, IonCol, 
    IonChip, IonLabel, IonCard, IonCardContent, IonCardHeader, 
    IonCardSubtitle, IonSpinner, IonButtons, IonCardTitle, IonMenuButton,
    IonInput, IonTextarea, IonItem, IonSelect, IonSelectOption
  ]
})
export class ProfilePage implements OnInit {
  user: any = null;
  loading = true;
  isEditing = false; 
  photoFile: File | null = null;
  previewUrl: string | null = null;

  // Données temporaires pour le formulaire
  editForm: any = {};
  newSkillInput = '';

  private app = inject(FirebaseApp);
  private firestore: Firestore = getFirestore(this.app);

  constructor(
    private authService: AuthService, 
    private storage: StorageService,
    private router: Router,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController
  ) {
    addIcons({ 
      createOutline, schoolOutline, ribbonOutline, documentTextOutline, 
      logOutOutline, locationOutline, documentText, chevronForwardOutline, 
      ribbon, briefcase, checkmarkCircle, book, saveOutline, 
      closeCircleOutline, trashOutline, addCircle,school,camera
    });
  }

  async ngOnInit() {
    const currentUser = await firstValueFrom(this.authService.user$);
    if (currentUser) {
      this.user = await this.authService.getUserData(currentUser.uid);
      // On initialise le formulaire avec les données actuelles
      this.initEditForm();
    }
    this.loading = false;
  }

  initEditForm() {
    if (this.user) {
      // Copie profonde pour éviter de modifier l'affichage avant de sauvegarder
      this.editForm = JSON.parse(JSON.stringify(this.user));
    }
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      this.initEditForm();
      this.previewUrl = this.user.photoUrl; 
    } else {
      this.photoFile = null; // Reset si annulation
      this.previewUrl = null;
    }
  }
  onPhotoSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      this.photoFile = file;
      const reader = new FileReader();
      reader.onload = () => this.previewUrl = reader.result as string;
      reader.readAsDataURL(file);
    }
  }
  // --- GESTION DES COMPÉTENCES ---
  addSkill() {
    if (this.newSkillInput.trim()) {
      if (!this.editForm.skills) this.editForm.skills = [];
      this.editForm.skills.push({ name: this.newSkillInput.trim(), level: 'Intermédiaire' });
      this.newSkillInput = '';
    }
  }

  removeSkill(index: number) {
    this.editForm.skills.splice(index, 1);
  }

  // --- SAUVEGARDE ---
  async saveProfile() {
    this.loading = true;
    try {
      const currentUser = this.authService.auth.currentUser;
      if (!currentUser) return;

      // 1. Upload de la nouvelle photo (SI une nouvelle photo a été choisie)
      let finalPhotoUrl = this.user.photoUrl; // Par défaut, on garde l'ancienne
      
      if (this.photoFile) {
        // On utilise ton StorageService (Cloudinary)
        finalPhotoUrl = await this.storage.uploadImage(this.photoFile);
      }

      // 2. Mise à jour des données dans Firestore
      const userRef = doc(this.firestore, 'users', currentUser.uid);
      await updateDoc(userRef, {
        fullName: this.editForm.fullName,
        degree: this.editForm.degree,
        field: this.editForm.field,
        school: this.editForm.school,
        city: this.editForm.city,
        country: this.editForm.country,
        availability: this.editForm.availability,
        graduationYear: this.editForm.graduationYear,
        currentYear: this.editForm.currentYear,
        skills: this.editForm.skills,
        photoUrl: finalPhotoUrl,
        updatedAt: new Date()
      });

      // 3. Mise à jour locale (Pour que l'affichage change tout de suite)
      this.user = { 
        ...this.editForm, 
        photoUrl: finalPhotoUrl 
      };
      
      // Reset
      this.isEditing = false;
      this.photoFile = null;
      this.showToast('Profil mis à jour !', 'success');

    } catch (e) {
      console.error(e);
      this.showToast('Erreur lors de la sauvegarde.', 'danger');
    } finally {
      this.loading = false;
    }
  }

  // --- SUPPRESSION ---
  async confirmDelete() {
    const alert = await this.alertCtrl.create({
      header: 'Supprimer mon compte ?',
      message: 'Attention, cette action est irréversible. Toutes vos données seront perdues.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { 
          text: 'Supprimer', 
          role: 'destructive', 
          handler: () => this.deleteAccount() 
        }
      ]
    });
    await alert.present();
  }

  async deleteAccount() {
    this.loading = true;
    try {
      const currentUser = this.authService.auth.currentUser;
      if (!currentUser) return;

      await deleteDoc(doc(this.firestore, 'users', currentUser.uid));
      
      await currentUser.delete();

      this.showToast('Compte supprimé.', 'success');
      this.router.navigate(['/welcome']);

    } catch (e) {
      console.error(e);
      this.showToast('Erreur : Veuillez vous reconnecter avant de supprimer le compte.', 'warning');
    } finally {
      this.loading = false;
    }
  }

  async logout() {
    await this.authService.logout();
  }

  openCv() {
    if (this.user?.cvUrl) {
      window.open(this.user.cvUrl, '_blank');
    }
  }

  private async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    const toast = await this.toastCtrl.create({ message, color, duration: 3000, position: 'top' });
    await toast.present();
  }
}