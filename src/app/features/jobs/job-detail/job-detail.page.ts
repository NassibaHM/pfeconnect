import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import {
  IonAvatar, IonBackButton, IonBadge, IonButton, IonButtons,
  IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle,
  IonContent, IonHeader, IonIcon, IonItem, IonLabel,
  IonList, IonNote, IonProgressBar, IonSpinner, IonTextarea,
  IonTitle, IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';

import {
  alertCircle, arrowUndo, briefcaseOutline, businessOutline, calendarOutline,
  chatboxEllipsesOutline, chatbubblesOutline, checkmarkCircle, cloudUploadOutline,
  createOutline, 
  documentTextOutline, eyeOffOutline, flagOutline, informationCircle,
  locationOutline, paperPlaneOutline, send,
  trashBin, trashOutline, 
  wifiOutline
} from 'ionicons/icons';

import { FirebaseApp } from '@angular/fire/app';
import { Firestore, deleteDoc, doc, getDoc, getFirestore } from 'firebase/firestore';
import { firstValueFrom } from 'rxjs';
import { ApplicationService } from 'src/app/core/services/application.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { Comment, CommentService, Reply } from 'src/app/core/services/comment.service';
import { Job, JobService } from 'src/app/core/services/job.service';
import { NotificationService } from 'src/app/core/services/notification.service';
import { StorageService } from 'src/app/core/services/storage.service';

@Component({
  selector: 'app-job-detail',
  templateUrl: './job-detail.page.html',
  styleUrls: ['./job-detail.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonItem, IonLabel,
    IonTextarea, IonBackButton, IonButtons, IonProgressBar, IonBadge, IonSpinner,
    IonList, IonAvatar, IonNote, IonIcon, IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonCardSubtitle
  ]
})
export class JobDetailPage implements OnInit {
  job: Job | null = null;
  comments: Comment[] = [];
  myApplication: any = null; 
  showComments = true;

  // --- VARIABLES AJOUTÉES POUR L'ÉDITION ---
  editingCommentId: string | null = null;
  editContent = '';
  // -----------------------------------------

  newComment = ''; 
  replyingToId: string | null = null; 
  newReplyContent = ''; 

  message = '';
  cvFile: File | null = null;
  uploadProgress = 0;
  isApplying = false;

  userRole: 'candidate' | 'company' | 'admin' | null = null;
  currentUserId: string | null = null;

  private jobId: string = '';
  private app = inject(FirebaseApp);
  private firestore: Firestore = getFirestore(this.app);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController,
    private authService: AuthService,
    private jobService: JobService,
    private commentService: CommentService,
    private applicationService: ApplicationService,
    private storageService: StorageService,
    private notifService: NotificationService
  ) {
    addIcons({ 
      flagOutline, trashBin, trashOutline, send, arrowUndo, eyeOffOutline, chatboxEllipsesOutline,
      briefcaseOutline, wifiOutline, businessOutline, locationOutline,
      documentTextOutline, checkmarkCircle, paperPlaneOutline, cloudUploadOutline,
      chatbubblesOutline, alertCircle, calendarOutline, informationCircle, createOutline
    });
  }
  
  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.router.navigate(['/jobs']); return; }
    this.jobId = id;

    const user = await firstValueFrom(this.authService.user$);
    if (user) {
      this.currentUserId = user.uid;
      this.userRole = await this.authService.getUserRole(user.uid);

      if (this.userRole === 'candidate') {
        this.myApplication = await this.applicationService.getApplicationForJob(user.uid, this.jobId);
      }
    }

    this.jobService.getJobById$(this.jobId).subscribe(job => this.job = job);
    this.loadComments();
  }

  // --- FONCTIONS AJOUTÉES POUR L'ÉDITION ---

  startEdit(comment: Comment) {
    this.editingCommentId = comment.id!;
    this.editContent = comment.content; 
    this.replyingToId = null; 
  }

  cancelEdit() {
    this.editingCommentId = null;
    this.editContent = '';
  }

  async saveEdit(comment: Comment) {
    if (!this.editContent.trim()) return;

    try {
      // Suppose que tu as ajouté updateComment dans CommentService
      await this.commentService.updateComment(this.jobId, comment.id!, this.editContent.trim());
      comment.content = this.editContent.trim();
      this.cancelEdit();
      this.showToast('Commentaire modifié.', 'success');
    } catch (e) {
      this.showToast('Erreur modification', 'danger');
    }
  }

  async confirmDeleteComment(comment: Comment) {
    const alert = await this.alertCtrl.create({
      header: 'Supprimer le commentaire ?',
      message: 'Cette action est irréversible.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { 
          text: 'Supprimer', 
          role: 'destructive',
          handler: async () => {
            try {
              await this.commentService.deleteComment(this.jobId, comment.id!);
              this.comments = this.comments.filter(c => c.id !== comment.id);
              this.showToast('Commentaire supprimé.', 'success');
            } catch (e) {
              console.error(e);
              this.showToast('Erreur suppression', 'danger');
            }
          }
        }
      ]
    });
    await alert.present();
  }
  // -----------------------------------------

  openMyCv() {
    if (this.myApplication?.cvUrl) {
      window.open(this.myApplication.cvUrl, '_blank');
    }
  }

  loadComments() {
    this.commentService.getByJobId(this.jobId).subscribe(comments => {
      this.comments = comments.map(c => {
        const mainDate = this.formatDate(c.createdAt);
        let processedReplies: any[] = [];
        if (c.replies && Array.isArray(c.replies)) {
          processedReplies = c.replies.map(r => ({
            ...r,
            createdAt: this.formatDate(r.createdAt)
          }));
        }
        return {
          ...c,
          createdAt: mainDate,
          replies: processedReplies,
          id: c.id!
        };
      });
    });
  }

  toggleComments() {
    this.showComments = !this.showComments;
  }

  private formatDate(timestamp: any): Date {
    if (!timestamp) return new Date();
    if (typeof timestamp.toDate === 'function') {
      return timestamp.toDate();
    }
    return new Date(timestamp);
  }

  async postComment() {
    if (!this.newComment.trim()) return;
    const authUser = this.authService.auth.currentUser;
    if (!authUser) { this.router.navigate(['/login']); return; }

    try {
      const userDoc = await this.authService.getUserData(authUser.uid);
      const role = userDoc?.['role'];
      let userName = 'Utilisateur';
      let userPhoto = 'https://ionicframework.com/docs/img/demos/avatar.svg';

      if (role === 'company') {
        const companySnap = await getDoc(doc(this.firestore, 'companies', authUser.uid));
        if (companySnap.exists()) {
          const compData = companySnap.data();
          userName = compData['name'] || 'Entreprise';
          userPhoto = compData['logoUrl'] || userPhoto;
        }
      } else {
        userName = userDoc?.['fullName'] || authUser.displayName || 'Candidat';
        userPhoto = userDoc?.['photoUrl'] || userPhoto;
      }

      const commentData = {
        userId: authUser.uid,
        userName: userName,
        userPhoto: userPhoto,
        content: this.newComment.trim()
      };

      const docRef = await this.commentService.add(this.jobId, commentData);
      
      const newCommentObj: Comment = {
        id: docRef.id,
        ...commentData,
        createdAt: new Date(),
        replies: []
      };
      this.comments.unshift(newCommentObj); 
      this.newComment = '';
      this.showComments = true;
      this.showToast('Question envoyée !', 'success');
    } catch (e) {
      console.error(e);
      this.showToast('Erreur lors de l\'envoi', 'danger');
    }
  }

  async sendReply(comment: Comment) {
    if (!this.newReplyContent.trim()) return;
    const authUser = this.authService.auth.currentUser;
    if (!authUser) return;

    try {
      const userDoc = await this.authService.getUserData(authUser.uid);
      const role = userDoc?.['role'];
      let userName = 'Utilisateur';
      let userPhoto = 'https://ionicframework.com/docs/img/demos/avatar.svg';

      if (role === 'company') {
        const companySnap = await getDoc(doc(this.firestore, 'companies', authUser.uid));
        if (companySnap.exists()) {
          const compData = companySnap.data();
          userName = compData['name'] || 'Entreprise';
          userPhoto = compData['logoUrl'] || userPhoto;
        }
      } else {
        userName = userDoc?.['fullName'] || authUser.displayName || 'Candidat';
        userPhoto = userDoc?.['photoUrl'] || userPhoto;
      }

      const replyData: Reply = {
        userId: authUser.uid,
        userName: userName,
        userPhoto: userPhoto,
        content: this.newReplyContent.trim(),
        createdAt: new Date()
      };

      await this.commentService.addReply(this.jobId, comment.id!, replyData);

      if (comment.userId !== authUser.uid) { 
        await this.notifService.notifyUser(
          comment.userId, 
          `${userName} a répondu à votre commentaire sur l'offre ${this.job?.title}`,
          `/jobs/${this.jobId}`
        );
      }
      
      if (!comment.replies) comment.replies = [];
      comment.replies.push(replyData);
      this.replyingToId = null;
      this.newReplyContent = '';
      this.showToast('Réponse envoyée !', 'success');
    } catch (e) {
      this.showToast('Erreur réponse', 'danger');
    }
  }

  async apply() {
    if (!this.job || !this.job.id || this.isApplying) return;
    const user = await firstValueFrom(this.authService.user$);
    if (!user) { this.router.navigate(['/login']); return; }
    this.isApplying = true;
    try {
      let cvUrl = '';
      if (this.cvFile) {
        cvUrl = await this.storageService.uploadCV(this.cvFile, user.uid);
      } else {
        const userDoc = await getDoc(doc(this.firestore, 'users', user.uid));
        cvUrl = userDoc.exists() ? (userDoc.data()['cvUrl'] || '') : '';
      }
      if (!cvUrl && !this.cvFile) throw new Error("Aucun CV trouvé.");

      await this.applicationService.apply({
        jobId: this.job.id!,
        jobTitle: this.job.title,
        companyId: this.job.companyId,
        candidateId: user.uid,
        candidateName: user.displayName || user.email!.split('@')[0],
        message: this.message.trim() || 'Candidature spontanée',
        cvUrl: cvUrl
      });
      this.myApplication = {
        status: 'new',
        submittedAt: { toDate: () => new Date() },
        message: this.message,
        cvUrl: cvUrl
      };
      this.showToast('Candidature envoyée !', 'success');
      this.message = '';
      this.cvFile = null;
    } catch (err: any) {
      this.showToast(err.message || 'Erreur', 'danger');
    } finally {
      this.isApplying = false;
    }
  }

  async confirmDelete() {
    const alert = await this.alertCtrl.create({
      header: 'Confirmer la suppression',
      message: 'Voulez-vous vraiment supprimer cette offre ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { 
          text: 'Supprimer', 
          role: 'destructive',
          handler: () => this.deleteJob()
        }
      ]
    });
    await alert.present();
  }

  async deleteJob() {
    try {
      await deleteDoc(doc(this.firestore, 'jobs', this.jobId));
      this.showToast('Offre supprimée', 'success');
      this.router.navigate(['/app/feed']);
    } catch (e) {
      this.showToast('Erreur suppression', 'danger');
    }
  }

  onFileSelected(event: any) { 
    const file = event.target.files[0];
    if (file?.type === 'application/pdf') this.cvFile = file;
    else this.showToast('PDF uniquement', 'warning');
  }

  async reportComment(commentId: string) {
    const alertConfirm = await this.alertCtrl.create({
      header: 'Signaler ce contenu ?',
      message: 'Voulez-vous vraiment signaler ce commentaire à l\'administration ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { 
          text: 'Oui, signaler', 
          handler: async () => { await this.executeReport(commentId); }
        }
      ]
    });
    await alertConfirm.present();
  }

  async executeReport(commentId: string) {
    try {
      await this.commentService.report(this.jobId, commentId);
      const commentIndex = this.comments.findIndex(c => c.id === commentId);
      if (commentIndex > -1) {
        this.comments[commentIndex].reported = true;
      }
      const alertSuccess = await this.alertCtrl.create({
        header: 'Signalement envoyé',
        message: 'Ce contenu a été masqué.',
        buttons: ['Fermer']
      });
      await alertSuccess.present();
    } catch (e) {
      this.showToast('Erreur lors de l\'envoi.', 'danger');
    }
  }

  async keepComment(comment: Comment) {
    try {
      await this.commentService.approveComment(this.jobId, comment.id!);
      comment.reported = false; 
      this.showToast('Commentaire approuvé.', 'success');
    } catch (e) {
      this.showToast('Erreur', 'danger');
    }
  }

  async deleteComment(comment: Comment) {
    const alert = await this.alertCtrl.create({
      header: 'Supprimer ce commentaire ?',
      message: 'Irréversible.',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { 
          text: 'Supprimer', 
          role: 'destructive',
          handler: async () => {
            await this.commentService.deleteComment(this.jobId, comment.id!);
            this.comments = this.comments.filter(c => c.id !== comment.id);
            this.showToast('Supprimé.', 'success');
          }
        }
      ]
    });
    await alert.present();
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'accepted': return 'success'; 
      case 'rejected': return 'danger';  
      case 'new': return 'tertiary';     
      default: return 'medium';          
    }
  }
  
  private async showToast(message: string, color: 'success' | 'danger' | 'warning' = 'success') {
    const toast = await this.toastCtrl.create({ message, color, duration: 3000, position: 'top' });
    await toast.present();
  }

  toggleReplyForm(commentId: string) {
    if (this.replyingToId === commentId) {
      this.replyingToId = null;
    } else {
      this.replyingToId = commentId;
      this.newReplyContent = '';
    }
  }
  async confirmDeleteReply(parentComment: Comment, reply: Reply) {
    const alert = await this.alertCtrl.create({
      header: 'Supprimer la réponse ?',
      message: 'Voulez-vous supprimer cette réponse ?',
      buttons: [
        { text: 'Annuler', role: 'cancel' },
        { 
          text: 'Supprimer', 
          role: 'destructive',
          handler: async () => {
             // APPEL AU SERVICE (Voir étape suivante)
             await this.deleteReplyLogic(parentComment, reply);
          }
        }
      ]
    });
    await alert.present();
  }

  async deleteReplyLogic(comment: Comment, reply: Reply) {
    try {
      // On retire la réponse du tableau local pour l'effet immédiat
      comment.replies = comment.replies?.filter(r => r !== reply);
      
      // On appelle le service pour mettre à jour la BDD
      // Note: Il faut que tu ajoutes cette méthode dans CommentService
      await this.commentService.removeReply(this.jobId, comment.id!, reply);
      
      this.showToast('Réponse supprimée.', 'success');
    } catch (e) {
      this.showToast('Erreur suppression réponse', 'danger');
    }
  }
}