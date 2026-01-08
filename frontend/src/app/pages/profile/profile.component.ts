import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { 
  EditProfileDialogComponent, 
  ProfileData 
} from './components/edit-profile-dialog/edit-profile-dialog.component';


@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    ToastModule,
    EditProfileDialogComponent,
  ],
  providers: [MessageService],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent {
  // Profile data (would come from a service in real app)
  profile: ProfileData = {
    firstName: 'Utilisateur',
    lastName: '',
    email: 'user@example.com',
    phone: '',
    role: 'Administrateur'
  };

  // Dialog visibility
  editDialogVisible = false;
  passwordDialogVisible = false;

  // Loading state
  isSaving = false;

  constructor(private messageService: MessageService) {}

  onSaveProfile(data: Partial<ProfileData>): void {
    this.isSaving = true;
    
    // Simulate API call
    setTimeout(() => {
      this.profile = {
        ...this.profile,
        ...data
      };
      
      this.isSaving = false;
      this.editDialogVisible = false;
      
      this.messageService.add({
        severity: 'success',
        summary: 'Succès',
        detail: 'Profil mis à jour avec succès'
      });
    }, 1000);
  }
}
