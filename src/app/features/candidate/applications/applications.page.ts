import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonItem, IonLabel,
  IonList,
  IonNote, IonSpinner,
  IonTitle,
  IonToolbar,
  IonIcon,
  IonButtons, 
  IonMenuButton
} from '@ionic/angular/standalone';


import { addIcons } from 'ionicons';
import { 
  briefcaseOutline, 
  calendarOutline, 
  eyeOutline, 
  chevronForwardOutline, 
  documentTextOutline, 
  searchOutline,
  menu
} from 'ionicons/icons';

import { firstValueFrom } from 'rxjs';
import { ApplicationService } from 'src/app/core/services/application.service';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-applications',
  templateUrl: './applications.page.html',
  styleUrls: ['./applications.page.scss'], 
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonList, IonItem, IonLabel, IonBadge, IonNote, IonSpinner, 
    IonButton, IonCardContent, IonCard,
    IonIcon,
    IonButtons,
    IonMenuButton
  ]
})
export class ApplicationsPage implements OnInit {
  applications: any[] = [];
  loading = true;

  constructor(
    private authService: AuthService,
    private appService: ApplicationService
  ) {
    // 4. ENREGISTREMENT
    addIcons({ 
      briefcaseOutline, 
      calendarOutline, 
      eyeOutline, 
      chevronForwardOutline, 
      documentTextOutline, 
      searchOutline,
      menu
    });
  }

  async ngOnInit() {
    const user = await firstValueFrom(this.authService.user$);
    if (user) {
      this.appService.getByCandidateId(user.uid).subscribe({
        next: (apps) => {
          this.applications = apps;
          this.loading = false;
        },
        error: (err) => {
          console.error(err);
          this.loading = false;
        }
      });
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'accepted': return 'success';
      case 'rejected': return 'danger';
      default: return 'warning';
    }
  }
}