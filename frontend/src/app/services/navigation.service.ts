import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NavigationService {
  private navigationSubject = new BehaviorSubject<string | null>(null);
  public navigation$ = this.navigationSubject.asObservable();

  /**
   * Émet un événement de navigation pour forcer le rechargement des composants
   * @param route - La route vers laquelle on navigue
   */
  notifyNavigation(route: string): void {
    this.navigationSubject.next(route);
  }
}
