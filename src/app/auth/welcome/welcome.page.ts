import { Component, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg, IonText,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { arrowForward, business, checkmarkCircle, people, school } from 'ionicons/icons';

@Component({
  selector: 'app-welcome',
  templateUrl: './welcome.page.html',
  styleUrls: ['./welcome.page.scss'],
  standalone: true,
  imports: [
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonButton, IonImg, IonText, IonIcon
  ]
})
export class WelcomePage {
  constructor(private router: Router, private ngZone: NgZone) {
    addIcons({ school, business, people, checkmarkCircle,arrowForward });
  }

  goToLogin() {
    // 3. ON FORCE LA ZONE ANGULAR
    this.ngZone.run(() => {
      this.router.navigate(['/login']);
    });
  }

  goToRegister() {
    // 3. IDEM ICI
    this.ngZone.run(() => {
      this.router.navigate(['/register']);
    });
  }

}