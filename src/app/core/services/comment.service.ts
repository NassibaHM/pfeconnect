import { Injectable, inject } from '@angular/core';
import { FirebaseApp } from '@angular/fire/app';
import {
  Firestore,
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDocs,
  getFirestore,
  orderBy,
  query,
  serverTimestamp,
  updateDoc
} from 'firebase/firestore';
import { Observable, from, map } from 'rxjs';

// Structure d'une réponse
export interface Reply {
  userName: string;
  userId: string;
  content: string;
  userPhoto?: string;
  createdAt: any;
  
  reported?: boolean; 
}

// Structure d'un commentaire
export interface Comment {
  id?: string;
  userId: string;
  userName: string;
  content: string;
  createdAt?: any;
  userPhoto?: string;
  reported?: boolean;
  replies?: Reply[]; 
}

@Injectable({ providedIn: 'root' })
export class CommentService {
  private app = inject(FirebaseApp);
  private firestore: Firestore = getFirestore(this.app);

  constructor() {}

  getByJobId(jobId: string): Observable<Comment[]> {
    const col = collection(this.firestore, 'jobs', jobId, 'comments');
    const q = query(col, orderBy('createdAt', 'desc'));

    return from(getDocs(q)).pipe(
      map(snapshot => {
        return snapshot.docs.map(d => ({
          id: d.id,
          ...d.data()
        } as Comment));
      })
    );
  }

  // Ajouter un commentaire principal
  async add(jobId: string, comment: Omit<Comment, 'createdAt' | 'replies'>) {
    const col = collection(this.firestore, 'jobs', jobId, 'comments');
    return await addDoc(col, {
      ...comment,
      createdAt: serverTimestamp(),
      reported: false,
      replies: [] // On initialise le tableau vide
    });
  }

  // Ajouter une RÉPONSE à un commentaire existant
  async addReply(jobId: string, commentId: string, reply: Reply) {
    const docRef = doc(this.firestore, 'jobs', jobId, 'comments', commentId);
    // arrayUnion ajoute l'élément au tableau existant sans écraser le reste
    return await updateDoc(docRef, {
      replies: arrayUnion(reply)
    });
  }

  async report(jobId: string, commentId: string) {
    const docRef = doc(this.firestore, 'jobs', jobId, 'comments', commentId);
    return await updateDoc(docRef, { reported: true });
  }
 

  // Approuver un commentaire (retirer le signalement)
  async approveComment(jobId: string, commentId: string) {
    const docRef = doc(this.firestore, 'jobs', jobId, 'comments', commentId);
    return await updateDoc(docRef, { reported: false });
  }
  async updateComment(jobId: string, commentId: string, newContent: string) {
    const docRef = doc(this.firestore, 'jobs', jobId, 'comments', commentId);
    return await updateDoc(docRef, { content: newContent });
  }
  async deleteComment(jobId: string, commentId: string) {
  
    const docRef = doc(this.firestore, 'jobs', jobId, 'comments', commentId);
    return await deleteDoc(docRef);
  }
   // Supprimer une réponse (nécessite l'objet exact)
   async removeReply(jobId: string, commentId: string, reply: Reply) {
    const docRef = doc(this.firestore, 'jobs', jobId, 'comments', commentId);
    // arrayRemove supprime l'élément du tableau s'il est identique
    return await updateDoc(docRef, {
      replies: arrayRemove(reply)
    });
  }
}