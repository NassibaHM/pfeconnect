import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import {
  IonBadge, IonButton, IonButtons, IonChip,
  IonContent, IonHeader, IonIcon, IonItem, IonLabel,
  IonList, IonMenuButton, IonRefresher, IonRefresherContent,
  IonSearchbar, IonSegment, IonSegmentButton,
  IonTitle, IonToolbar, ViewWillEnter
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addCircle, addCircleOutline, briefcaseOutline, business,
  calendarOutline, chevronForward, createOutline,
  locationOutline, personCircle, searchOutline,
  trashOutline, wifi, wifiOutline
} from 'ionicons/icons';

import { AuthService } from 'src/app/core/services/auth.service';
import { Job, JobService } from 'src/app/core/services/job.service';

@Component({
  selector: 'app-jobs-list',
  templateUrl: './jobs-list.page.html',
  styleUrls: ['./jobs-list.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonRefresher, IonRefresherContent, IonSearchbar,
    IonSegment, IonSegmentButton, IonList, IonItem,
    IonLabel, IonBadge, IonButton, IonIcon, IonButtons,
    IonMenuButton, IonChip
  ]
})
export class JobsListPage implements OnInit, ViewWillEnter {
  jobs: Job[] = [];
  filteredJobs: Job[] = [];
  searchTerm = '';
  typeFilter: 'all' | 'PFE' | 'Stage' | 'CDI' | 'CDD' = 'all';
  
  currentRole: 'candidate' | 'company' | 'admin' | null = null;
  isLoggedIn = false;
  currentUserId: string | null = null;

  constructor(
    private jobService: JobService,
    private authService: AuthService,
    private router: Router,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) {
    addIcons({ 
      personCircle, addCircle, searchOutline, locationOutline, business, 
      wifi, chevronForward, calendarOutline, briefcaseOutline,
      createOutline, trashOutline, addCircleOutline, wifiOutline
    });
  }

  async ngOnInit() {
    // 1. On attend d'avoir l'utilisateur
    this.authService.user$.subscribe(user => {
      this.isLoggedIn = !!user;
      this.currentUserId = user ? user.uid : null;
      
      // 2. MAINTENANT qu'on a l'ID, on charge les jobs
      // Cela garantit que les boutons s'afficheront correctement
      this.loadJobs();
    });

    this.authService.role$.subscribe(role => this.currentRole = role);
  }
  ionViewWillEnter() {
    if (this.currentUserId) this.loadJobs();
  }

  loadJobs(event?: any) {
    this.jobService.getJobs$().subscribe({
      next: (jobs) => {
        this.jobs = jobs;
        this.filterJobs();
        
        console.log('--- DÉBUT DIAGNOSTIC ---');
        console.log('Mon Rôle :', this.currentRole);
        console.log('Mon ID (currentUserId) :', this.currentUserId);
        
        if (this.jobs.length > 0) {
          // On vérifie la première offre pour voir
          const jobTest = this.jobs[0]; 
          console.log('Titre offre :', jobTest.title);
          console.log('ID Créateur offre :', jobTest.companyId);
          console.log('Est-ce que je suis le propriétaire ?', this.currentUserId === jobTest.companyId);
        }
        console.log('--- FIN DIAGNOSTIC ---');

        if (event) event.target.complete();
      },
      error: (err) => {
        console.error(err);
        if (event) event.target.complete();
      }
    });
  }

  filterJobs() {
    let temp = [...this.jobs];

    if (this.typeFilter !== 'all') {
      temp = temp.filter(j => j.type === this.typeFilter);
    }
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      temp = temp.filter(j =>
        j.title.toLowerCase().includes(term) ||
        j.companyName.toLowerCase().includes(term) ||
        j.location.toLowerCase().includes(term)
      );
    }
    this.filteredJobs = temp;
  }

  // Navigation vers détails
  // J'ai mis 'string | undefined' pour éviter les erreurs si l'ID manque
  viewJobDetail(jobId: string | undefined) {
    if (jobId) {
      this.router.navigate(['/jobs', jobId]);
    }
  }

  // --- MODIFIER ---
  editJob(job: Job, event: Event) {
    event.stopPropagation(); // BLOQUE le clic parent (Important)
    this.router.navigate(['/app/company/create-job', job.id]);
  }

  // --- SUPPRIMER ---
  async confirmDeleteJob(jobId: string | undefined, event: Event) {
    event.stopPropagation(); // BLOQUE le clic parent (Important)
    
    if (!jobId) return;

    const alert = await this.alertCtrl.create({
      header: 'Supprimer l\'offre ?',
      message: 'Cette action est irréversible. Êtes-vous sûr ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { 
          text: 'Supprimer', 
          role: 'destructive',
          handler: () => this.deleteJob(jobId) 
        }
      ]
    });
    await alert.present();
  }

  async deleteJob(jobId: string) {
    try {
      await this.jobService.deleteJob(jobId);
      this.showToast('Offre supprimée avec succès.', 'success');
      this.loadJobs(); // Rafraîchir la liste après suppression
    } catch (e) {
      console.error(e);
      this.showToast('Erreur lors de la suppression.', 'danger');
    }
  }

  doRefresh(event: any) {
    this.loadJobs(event);
  }

  getBadgeClass(type: string): string {
    switch (type.toLowerCase()) {
      case 'pfe': return 'badge-pfe';
      case 'stage': return 'badge-stage';
      case 'cdi': return 'badge-cdi';
      case 'cdd': return 'badge-cdd';
      default: return '';
    }
  }

  private async showToast(message: string, color: 'success' | 'warning' | 'danger') {
    const t = await this.toastCtrl.create({ message, color, duration: 3000, position: 'top' });
    t.present();
  }
}