import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class StorageService {
  private http = inject(HttpClient);

  // --- CONFIGURATION CLOUDINARY ---
  private cloudName = 'dlfzbrovh'; 
  private uploadPreset = 'pfe_upload'; 
  // --------------------------------

  constructor() {}

  /**
   * Upload un fichier vers Cloudinary et retourne l'URL sécurisée (https)
   */
  async uploadCV(file: File, userId: string): Promise<string> {
    const url = `https://api.cloudinary.com/v1_1/${this.cloudName}/upload`;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', this.uploadPreset);
    
    // On peut ajouter un dossier pour organiser 
    formData.append('folder', `cvs/${userId}`);
    // On ajoute un tag pour retrouver le fichier plus tard
    formData.append('tags', 'cv,pfe_connect');

    try {
      // On envoie la requête POST
      const response: any = await firstValueFrom(this.http.post(url, formData));
      
      console.log('Upload réussi ! URL :', response.secure_url);
      return response.secure_url; // Retourne l'URL du fichier en ligne
    } catch (error) {
      console.error('Erreur Upload Cloudinary:', error);
      throw new Error('Impossible de télécharger le fichier. Vérifiez votre connexion.');
    }
  }

  /**
   *  Même fonction pour les images (logos, photos profil)
   */
  async uploadImage(file: File): Promise<string> {
    return this.uploadCV(file, 'images_communes');
  }
}