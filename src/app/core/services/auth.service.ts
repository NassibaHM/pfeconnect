import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, from, of, shareReplay, switchMap } from 'rxjs';

import { FirebaseApp } from '@angular/fire/app';
import {
  Auth,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  user
} from '@angular/fire/auth';


import {
  Firestore,
  doc,
  getDoc,
  getFirestore,
  setDoc
} from 'firebase/firestore';

export type Role = 'candidate' | 'company' | 'admin';

@Injectable({ providedIn: 'root' })
export class AuthService {
  auth = inject(Auth);
  private router = inject(Router);
  private app = inject(FirebaseApp);


  private firestore: Firestore = getFirestore(this.app);


  user$ = user(this.auth);

 
  role$: Observable<Role | null> = this.user$.pipe(
    switchMap(user => {
      if (!user) return of(null);
      return from(this.getUserRole(user.uid));
    }),
    shareReplay(1)
  );

  async login(email: string, password: string) {
   
    return signInWithEmailAndPassword(this.auth, email, password);
  }


  async register(email: string, password: string, role: Role, extra: { name: string; companyName?: string }) {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    const uid = cred.user.uid;

    await setDoc(doc(this.firestore, 'users', uid), {
      email,
      role,
      name: extra.name,
      createdAt: new Date(),
      verified: false,
      onboardingCompleted: false
    });

    if (role === 'company' && extra.companyName) {
      await setDoc(doc(this.firestore, 'companies', uid), {
        name: extra.companyName,
        createdAt: new Date()
      });
    }

    await sendEmailVerification(cred.user);
    return cred;
  }

  logout() {
    signOut(this.auth);
    this.router.navigate(['/login']);
  }

  async getUserRole(uid: string): Promise<Role | null> {
    try {
      const snapshot = await getDoc(doc(this.firestore, 'users', uid));
      return snapshot.exists() ? (snapshot.data()['role'] as Role) : null;
    } catch (e) {
      console.error('Erreur Role', e);
      return null;
    }
  }

  async getUserData(uid: string): Promise<any> {
    try {
      const snapshot = await getDoc(doc(this.firestore, 'users', uid));
      return snapshot.exists() ? snapshot.data() : null;
    } catch (e) {
      console.error('Erreur Data', e);
      return null;
    }
  }
}