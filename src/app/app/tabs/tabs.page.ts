import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ViewWillEnter } from '@ionic/angular';
import { AuthService } from 'src/app/core/services/auth.service';

import {
  IonContent,
  IonHeader, 
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuToggle,
  IonRouterOutlet, 
  IonTitle, 
  IonToolbar
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import {
  addCircle, briefcase, business,
  home, logOut, notifications, person,
  statsChart
} from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    IonRouterOutlet, 
    IonMenu, 
    IonHeader,  
    IonToolbar, 
    IonTitle,   
    IonContent, 
    IonList, 
    IonItem,
    IonIcon, 
    IonLabel, 
    IonMenuToggle
  ]
})
export class TabsPage implements OnInit, ViewWillEnter {
  userRole: 'candidate' | 'company' | 'admin' | null = null;
  private cdr = inject(ChangeDetectorRef);

  constructor(private authService: AuthService) {
    addIcons({ home, briefcase, notifications, person, logOut, statsChart, addCircle, business });
  }

  ngOnInit() {
    this.authService.role$.subscribe(role => {
      this.userRole = role;
      this.cdr.detectChanges();
    });
  }

  async ionViewWillEnter() {
    const user = this.authService.auth.currentUser;
    if (user) {
      const role = await this.authService.getUserRole(user.uid);
      if (this.userRole !== role) {
        this.userRole = role;
        this.cdr.detectChanges();
      }
    }
  }

  async logout() {
    await this.authService.logout();
    this.userRole = null;
  }
}