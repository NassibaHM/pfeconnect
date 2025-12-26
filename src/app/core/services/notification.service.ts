import { Injectable, inject } from '@angular/core';
import { FirebaseApp } from '@angular/fire/app';
import {
  Firestore,
  addDoc,
  collection,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where
} from 'firebase/firestore';
import { Observable, forkJoin, from, map } from 'rxjs';

export interface AppNotification {
  id?: string;
  title: string;
  message: string;
  date: any;
  type: 'job' | 'reply' | 'info';
  link?: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private app = inject(FirebaseApp);
  private firestore: Firestore = getFirestore(this.app);

  constructor() {}

  // Cette méthode mélange les VRAIES notifs et les OFFRES récentes
  getMixedNotifications(userId: string): Observable<AppNotification[]> {
    // 1. Récupérer les notifs de la base (Réponses commentaires)
    const notifQuery = query(
      collection(this.firestore, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    // 2. Récupérer les 5 dernières offres (Pseudo-notif "Nouveau Job")
    const jobQuery = query(
      collection(this.firestore, 'jobs'),
      orderBy('createdAt', 'desc'),
      limit(5)
    );

    return forkJoin({
      realNotifs: from(getDocs(notifQuery)),
      recentJobs: from(getDocs(jobQuery))
    }).pipe(
      map(result => {
        const notifs: AppNotification[] = [];

        // Traitement des vraies notifs
        result.realNotifs.forEach(doc => {
          const data = doc.data();
          notifs.push({
            id: doc.id,
            title: 'Réponse à votre commentaire',
            message: data['message'],
            date: data['createdAt']?.toDate(),
            type: 'reply',
            link: data['link']
          });
        });

        // Traitement des jobs -> Transformation en notifs
        result.recentJobs.forEach(doc => {
          const data = doc.data();
          notifs.push({
            id: doc.id,
            title: 'Nouvelle offre disponible',
            message: `${data['title']} chez ${data['companyName']}`,
            date: data['createdAt']?.toDate(),
            type: 'job',
            link: `/jobs/${doc.id}`
          });
        });

        // On trie le tout par date décroissante
        return notifs.sort((a, b) => b.date - a.date);
      })
    );
  }

  // Créer une notif (utilisé quand on répond à un com)
  async notifyUser(userId: string, message: string, link: string) {
    return await addDoc(collection(this.firestore, 'notifications'), {
      userId,
      message,
      link,
      createdAt: serverTimestamp(),
      read: false
    });
  }
}