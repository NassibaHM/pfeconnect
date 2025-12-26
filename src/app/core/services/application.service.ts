import { Injectable, inject } from '@angular/core';
import { FirebaseApp } from '@angular/fire/app'; 
import {
  Firestore,
  addDoc,
  collection,
  doc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  updateDoc,
  where
} from 'firebase/firestore'; 
import { Observable, from, map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApplicationService {
  private app = inject(FirebaseApp);
  private firestore: Firestore = getFirestore(this.app);

  constructor() {}

  async apply(data: {
    jobId: string;
    jobTitle: string;
    companyId: string;
    candidateId: string;
    candidateName: string;
    message: string;
    cvUrl: string;
  }) {
    const appsCol = collection(this.firestore, 'applications');
    return await addDoc(appsCol, {
      ...data,
      status: 'new',
      submittedAt: serverTimestamp()
    });
  }
   // Vérifier si un candidat a déjà postulé à un job spécifique
   async getApplicationForJob(userId: string, jobId: string): Promise<any | null> {
    const q = query(
      collection(this.firestore, 'applications'),
      where('candidateId', '==', userId),
      where('jobId', '==', jobId)
    );
    
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      // On retourne la première candidature trouvée 
      return snapshot.docs[0].data();
    }
    return null;
  }
  getByCandidateId(candidateId: string): Observable<any[]> {
    const q = query(
      collection(this.firestore, 'applications'),
      where('candidateId', '==', candidateId)
    ); // Pas de tri par date ici car cela nécessite un index composite Firestore

    return from(getDocs(q)).pipe(
      map(snapshot => {
        return snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      })
    );
  }

  getByCompanyId(companyId: string): Observable<any[]> {
    const q = query(
      collection(this.firestore, 'applications'),
      where('companyId', '==', companyId)
    );

    // Transformation manuelle Promise -> Observable
    return from(getDocs(q)).pipe(
      map(snapshot => {
        return snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
      })
    );
  }
  // Récupérer les candidatures pour un Job précis
  getApplicationsByJob(jobId: string): Observable<any[]> {
    const q = query(
      collection(this.firestore, 'applications'),
      where('jobId', '==', jobId)
    );
    return from(getDocs(q)).pipe(
      map(snap => snap.docs.map(d => ({ id: d.id, ...d.data() })))
    );
  }

  // Changer le statut (accepted / rejected)
  async updateStatus(applicationId: string, status: 'accepted' | 'rejected') {
    const docRef = doc(this.firestore, 'applications', applicationId);
    return updateDoc(docRef, { status });
  }
}