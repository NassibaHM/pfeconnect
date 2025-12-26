import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import {
  IonAccordion,
  IonAccordionGroup,
  IonBadge,
  IonButton,
  IonButtons,
  IonCard, IonCardContent, IonCardHeader,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenuButton,
  IonRow,
  IonSpinner,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { addCircle, checkmarkCircle, closeCircle, documentText, logOutOutline, people } from 'ionicons/icons'; // logOutOutline ajouté
import { firstValueFrom } from 'rxjs';
import { ApplicationService } from 'src/app/core/services/application.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { JobService } from 'src/app/core/services/job.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, 
    IonLabel, IonButton, IonIcon, IonCard, IonCardContent, IonCardHeader, 
    IonCardTitle, IonBadge, IonSpinner, IonButtons, IonAccordionGroup, IonAccordion,IonGrid, IonRow, IonCol,IonMenuButton
  ]
})
export class DashboardPage implements OnInit {
  jobs: any[] = []; // Jobs + liste des candidats chargée dynamiquement
  loading = true;
  companyName = '';

  constructor(
    private authService: AuthService,
    private jobService: JobService,
    private appService: ApplicationService,
    private router: Router // Ajout du Router
  ) {
    addIcons({ addCircle, people, checkmarkCircle, closeCircle, documentText, logOutOutline });
  }

  async ngOnInit() {
    const user = await firstValueFrom(this.authService.user$);
    if (!user) return;

    // 1. Récupérer infos entreprise
    const companyData = await this.authService.getUserData(user.uid);
    this.companyName = companyData?.['name'] || 'Entreprise';

    // 2. Récupérer les offres
    this.jobService.getJobsByCompany$(user.uid).subscribe(async (jobs) => {
      // Pour chaque job, on va aller chercher les candidats
      this.jobs = await Promise.all(jobs.map(async (job) => {
        const apps = await firstValueFrom(this.appService.getApplicationsByJob(job.id!));
        return {
          ...job,
          applications: apps 
        };
      }));
      this.loading = false;
    });
  }

  async updateStatus(appId: string, status: 'accepted' | 'rejected', jobIndex: number, appIndex: number) {
    await this.appService.updateStatus(appId, status);
    // Mise à jour locale pour voir le changement de couleur immédiat
    this.jobs[jobIndex].applications[appIndex].status = status;
  }

  openCv(url: string) {
    window.open(url, '_blank');
  }

  async logout() {
    await this.authService.logout();
  }
  getTotalCandidates(): number {
    return this.jobs.reduce((total, job) => total + job.applications.length, 0);
  }
}