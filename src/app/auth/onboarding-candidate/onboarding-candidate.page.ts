import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import {
  IonButton,

  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,

  IonSelect, IonSelectOption,
  IonSpinner,

  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  add,
  addCircleOutline,
  book,
  bookOutline,
  briefcase,
  business,
  businessOutline,
  calendar,
  calendarOutline,
  camera,
  checkmark,
  checkmarkCircle,
  closeCircle,
  cloudUpload,
  cloudUploadOutline,
  codeSlash,
  codeSlashOutline,
  documentText,
  globe,
  globeOutline,
  imageOutline,
  informationCircle,
  location,
  locationOutline,
  person,
  personOutline,
  ribbon,
  ribbonOutline,
  rocket,
  school,
  sparkles,
  time,
  timeOutline,
  today,
  todayOutline
} from 'ionicons/icons';

import { AuthService } from 'src/app/core/services/auth.service';
import { StorageService } from 'src/app/core/services/storage.service';

// Imports Firebase
import { FirebaseApp } from '@angular/fire/app';
import { Firestore, doc, getFirestore, updateDoc } from 'firebase/firestore';

import { firstValueFrom } from 'rxjs';

interface Skill {
  name: string;
  level?: 'Débutant' | 'Intermédiaire' | 'Avancé';
}

@Component({
  selector: 'app-onboarding-candidate',
  templateUrl: './onboarding-candidate.page.html',
  styleUrls: ['./onboarding-candidate.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonButton, IonInput, IonItem,
    IonSelect, IonSelectOption,   IonSpinner, IonIcon, 
  ]
})
export class OnboardingCandidatePage {
  // Informations personnelles
  fullName = '';
  city = '';
  country = '';
  availability = '';
  profilePhotoUrl = 'https://ionicframework.com/docs/img/demos/avatar.svg';
  photoFile: File | null = null;

  // Parcours académique
  school = '';
  degree = '';
  field = '';
  currentYear = '';
  graduationYear = '';

  // Compétences
  skillInput = '';
  skills: Skill[] = [];
  globalLevel: 'Débutant' | 'Intermédiaire' | 'Avancé' = 'Débutant';

  // Opportunités recherchées
  seeking: ('PFE' | 'Stage' | 'Emploi')[] = [];
  opportunityTypes: ('PFE' | 'Stage' | 'Emploi')[] = ['PFE', 'Stage', 'Emploi'];

  // CV
  cvFile: File | null = null;
  cvUrl = '';

  loading = false;

 
  private app = inject(FirebaseApp);
  private firestore: Firestore = getFirestore(this.app);

  constructor(
    private authService: AuthService,
    private storageService: StorageService, // On injecte NOTRE service (Cloudinary)
    private toastCtrl: ToastController,
    private router: Router
  ) {
    addIcons({ 
      closeCircle, sparkles, camera, person, location,
      globe, time, business, ribbon, book, today, calendar,
      codeSlash, briefcase, documentText, informationCircle,
      school, checkmark, cloudUpload, checkmarkCircle,
      rocket, personOutline, locationOutline, globeOutline,
      timeOutline, businessOutline, ribbonOutline, bookOutline,
      todayOutline, calendarOutline, codeSlashOutline,
      addCircleOutline, add, imageOutline, cloudUploadOutline
    });
    this.loadUserData();
  }

  async loadUserData() {
    const user = await firstValueFrom(this.authService.user$);
    if (user) {
      this.fullName = user.displayName || '';
      // Si l'utilisateur a déjà une photo Google/Firebase, on l'affiche
      if (user.photoURL) this.profilePhotoUrl = user.photoURL;
    }
  }

  onPhotoSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      this.photoFile = file;
      // Prévisualisation immédiate
      const reader = new FileReader();
      reader.onload = () => this.profilePhotoUrl = reader.result as string;
      reader.readAsDataURL(file);
    }
  }

  onCvSelected(event: any) {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf' && file.size < 5 * 1024 * 1024) {
      this.cvFile = file;
    } else {
      this.showToast('CV doit être un PDF < 5 Mo', 'danger');
    }
  }

  addSkill() {
    if (this.skillInput.trim()) {
      this.skills.push({ name: this.skillInput.trim(), level: this.globalLevel });
      this.skillInput = '';
    }
  }

  removeSkill(skill: Skill) {
    this.skills = this.skills.filter(s => s !== skill);
  }

  toggleSeeking(type: 'PFE' | 'Stage' | 'Emploi') {
    if (this.seeking.includes(type)) {
      this.seeking = this.seeking.filter(t => t !== type);
    } else {
      this.seeking.push(type);
    }
  }

  async completeOnboarding() {
    // Validation basique
    if (!this.fullName || !this.school || !this.degree || this.skills.length === 0 || this.seeking.length === 0) {
      this.showToast('Veuillez remplir les champs obligatoires (Nom, École, Diplôme, Compétences, Opportunités)', 'danger');
      return;
    }

    if (!this.cvFile) {
        this.showToast('Le dépôt de CV est obligatoire', 'danger');
        return;
    }

    this.loading = true;
    try {
      const user = await firstValueFrom(this.authService.user$);
      if (!user) throw new Error('Utilisateur non trouvé');

      // 1. Upload Photo vers Cloudinary (si changée)
      let finalPhotoUrl = this.profilePhotoUrl;
      if (this.photoFile) {
        finalPhotoUrl = await this.storageService.uploadImage(this.photoFile);
      }

      // 2. Upload CV vers Cloudinary (si présent)
      let finalCvUrl = '';
      if (this.cvFile) {
        finalCvUrl = await this.storageService.uploadCV(this.cvFile, user.uid);
      }

      // 3. Sauvegarde des données dans Firestore 
      await updateDoc(doc(this.firestore, 'users', user.uid), {
        fullName: this.fullName,
        city: this.city,
        country: this.country,
        availability: this.availability,
        photoUrl: finalPhotoUrl,
        school: this.school,
        degree: this.degree,
        field: this.field,
        currentYear: this.currentYear,
        graduationYear: this.graduationYear,
        skills: this.skills,
        seeking: this.seeking,
        cvUrl: finalCvUrl,
        onboardingCompleted: true,
        updatedAt: new Date()
      });

      this.showToast('Profil complété avec succès ! Bienvenue !', 'success');
      this.router.navigate(['/app']);

    } catch (err: any) {
      console.error(err);
      this.showToast('Erreur lors de la sauvegarde : ' + err.message, 'danger');
    } finally {
      this.loading = false;
    }
  }

  private async showToast(message: string, color: 'success' | 'danger' = 'success') {
    const toast = await this.toastCtrl.create({ message, color, duration: 3000, position: 'top' });
    await toast.present();
  }
  
get progressPercentage(): number {
  let completed = 0;
  const total = 7; // 7 sections à remplir
  
  if (this.fullName) completed++;
  if (this.school && this.degree) completed++;
  if (this.skills.length > 0) completed++;
  if (this.seeking.length > 0) completed++;
  if (this.cvFile) completed++;
  if (this.photoFile || this.profilePhotoUrl !== 'assets/avatar-default.png') completed++;
  if (this.graduationYear) completed++;
  
  return (completed / total) * 100;
}
}