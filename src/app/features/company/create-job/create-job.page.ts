import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ToastController } from '@ionic/angular';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem, IonLabel,
  IonSelect, IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToggle,
  IonToolbar
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { briefcaseOutline, rocketOutline, saveOutline } from 'ionicons/icons';

import { firstValueFrom } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { Job, JobService } from 'src/app/core/services/job.service';

import { FirebaseApp } from '@angular/fire/app';
import { Firestore, doc, getDoc, getFirestore } from 'firebase/firestore';

@Component({
  selector: 'app-create-job',
  templateUrl: './create-job.page.html',
  styleUrls: ['./create-job.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonLabel, IonInput, IonTextarea,
    IonSelect, IonSelectOption, IonButton, IonSpinner,
    IonButtons, IonBackButton, IonToggle, IonIcon
  ]
})
export class CreateJobPage implements OnInit {
  jobId: string | null = null;
  isEditing = false;

  title = '';
  location = '';
  type = 'Stage';
  remote = false;
  description = '';
  loading = false;

  private app = inject(FirebaseApp);
  private firestore: Firestore = getFirestore(this.app);

  constructor(
    private jobService: JobService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private toastCtrl: ToastController
  ) {
    addIcons({ briefcaseOutline, saveOutline, rocketOutline });
  }

  async ngOnInit() {
    this.jobId = this.route.snapshot.paramMap.get('id');
    if (this.jobId) {
      this.isEditing = true;
      await this.loadJobData(this.jobId);
    }
  }

  async loadJobData(id: string) {
    try {
      const job = await firstValueFrom(this.jobService.getJobById$(id));
      if (job) {
        this.title = job.title;
        this.location = job.location;
        this.type = job.type;
        this.remote = job.remote || false;
        this.description = job.description;
      }
    } catch (e) {
      this.showToast('Erreur chargement offre', 'danger');
    }
  }

  async createOrUpdateJob() {
    if (!this.title || !this.description) {
      this.showToast('Titre et description requis', 'warning');
      return;
    }

    this.loading = true;
    try {
      const user = await firstValueFrom(this.authService.user$);
      if (!user) throw new Error('Non connecté');

     
      let companyName = 'Entreprise';
      try {
        const companyDocRef = doc(this.firestore, 'companies', user.uid);
        const companySnap = await getDoc(companyDocRef);

        if (companySnap.exists()) {
          const data = companySnap.data();
       
          companyName = data['name'] || user.displayName || 'Entreprise';
        }
      } catch (err) {
        console.warn('Erreur récupération nom entreprise', err);
      }
      // ------------------------------

      const jobData: Job = {
        title: this.title,
        location: this.location,
        type: this.type,
        remote: this.remote,
        description: this.description,
        companyId: user.uid,
        companyName: companyName, 
        createdAt: new Date()
      };

      if (this.isEditing && this.jobId) {
        await this.jobService.updateJob(this.jobId, jobData);
        this.showToast('Offre mise à jour !', 'success');
      } else {
        // Création
        await this.jobService.createJob(jobData);
        this.showToast('Offre publiée !', 'success');
      }

      this.router.navigate(['/app/feed']);
    } catch (e) {
      console.error(e);
      this.showToast('Erreur lors de la publication', 'danger');
    } finally {
      this.loading = false;
    }
  }

  private async showToast(message: string, color: 'success' | 'warning' | 'danger') {
    const t = await this.toastCtrl.create({ message, color, duration: 3000, position: 'top' });
    t.present();
  }
}