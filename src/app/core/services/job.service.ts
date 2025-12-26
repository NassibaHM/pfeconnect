import { Injectable, inject } from '@angular/core';
import { FirebaseApp } from '@angular/fire/app'; 
import {
  Firestore,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Observable, from, map } from 'rxjs';

export interface Job {
  id?: string;
  title: string;
  companyName: string;
  location: string;
  type: string; // CDD, CDI, Stage...
  description: string;
  createdAt: any;
  companyId: string;
  remote?: boolean;
}

@Injectable({ providedIn: 'root' })
export class JobService {
  private app = inject(FirebaseApp);
  private firestore: Firestore = getFirestore(this.app);

  constructor() {}

  // Récupérer toutes les offres (Feed)
  getJobs$(): Observable<Job[]> {
    const jobsCollection = collection(this.firestore, 'jobs');
    const q = query(jobsCollection, orderBy('createdAt', 'desc'));

    // On utilise from() pour transformer la Promise en Observable
    return from(getDocs(q)).pipe(
      map(snapshot => {
        return snapshot.docs.map(doc => {
          const data = doc.data();
          return { id: doc.id, ...data } as Job;
        });
      })
    );
  }

  // Récupérer une seule offre (Détail)
  getJobById$(id: string): Observable<Job | null> {
    const jobDoc = doc(this.firestore, 'jobs', id);
    return from(getDoc(jobDoc)).pipe(
      map(snapshot => {
        if (snapshot.exists()) {
          return { id: snapshot.id, ...snapshot.data() } as Job;
        }
        return null;
      })
    );
  }

  // Créer une offre (Company)
  async createJob(job: Job) {
    const jobsCollection = collection(this.firestore, 'jobs');
    return addDoc(jobsCollection, {
      ...job,
      createdAt: new Date()
    });
  }
  // Récupérer les offres d'une entreprise spécifique
  getJobsByCompany$(companyId: string): Observable<Job[]> {
    const jobsCollection = collection(this.firestore, 'jobs');
    const q = query(
      jobsCollection, 
      where('companyId', '==', companyId),
      orderBy('createdAt', 'desc')
    );

    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Job)))
    );
  }
  async deleteJob(jobId: string) {
    const docRef = doc(this.firestore, 'jobs', jobId);
    return await deleteDoc(docRef);
  }
  async updateJob(jobId: string, jobData: Partial<Job>) {
    const docRef = doc(this.firestore, 'jobs', jobId);
    // On met à jour les champs et on ajoute une date de modification
    return await updateDoc(docRef, { 
      ...jobData, 
      updatedAt: new Date() 
    });
  }
}