import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
// On retire MenuController et ViewWillLeave, on n'en a plus besoin
import {
  IonAvatar,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem, IonLabel,
  IonList,
  IonMenuButton, // Important
  IonNote,
  IonSpinner,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  briefcase, chatbubbleEllipses,
  chevronForwardOutline,
  home,
  homeOutline,
  informationCircle,
  logOut,
  menu, 
  notifications,
  notificationsOffOutline,
  person,
  timeOutline
} from 'ionicons/icons';
import { firstValueFrom } from 'rxjs';
import { AuthService } from 'src/app/core/services/auth.service';
import { AppNotification, NotificationService } from 'src/app/core/services/notification.service';

@Component({
  selector: 'app-notifications',
  templateUrl: './notifications.page.html',
  styleUrls: ['./notifications.page.scss'],
  standalone: true,
  imports: [
    CommonModule, RouterModule, 
    IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel, 
    IonNote, IonIcon, IonSpinner, IonAvatar,
    IonButtons,
    IonButton,
    IonMenuButton 
  ]
})
export class NotificationsPage implements OnInit {
  notifications: AppNotification[] = [];
  loading = true;

  constructor(
    private notifService: NotificationService,
    private authService: AuthService
  ) {
    addIcons({ 
      briefcase, chatbubbleEllipses, informationCircle, 
      person, home, logOut, notifications, timeOutline, 
      notificationsOffOutline, chevronForwardOutline, homeOutline, menu 
    });
  }

  async ngOnInit() {
    const user = await firstValueFrom(this.authService.user$);
    if (user) {
      this.notifService.getMixedNotifications(user.uid).subscribe(notifs => {
        this.notifications = notifs;
        this.loading = false;
      });
    }
  }

  getIcon(type: string) {
    if (type === 'job') return 'briefcase';
    if (type === 'reply') return 'chatbubble-ellipses';
    return 'information-circle';
  }

  getColor(type: string) {
    if (type === 'job') return 'primary';
    if (type === 'reply') return 'tertiary';
    return 'medium';
  }
}