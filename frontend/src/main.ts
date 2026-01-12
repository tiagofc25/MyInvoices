import { bootstrapApplication } from '@angular/platform-browser';
import { registerLocaleData } from '@angular/common';
import localeFr from '@angular/common/locales/fr';
import { appConfig } from './app/app.config';
import { App } from './app/app';

// Enregistrer la locale française pour les pipes (currency, date, etc.)
registerLocaleData(localeFr, 'fr');

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
