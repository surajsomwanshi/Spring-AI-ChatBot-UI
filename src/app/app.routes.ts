import { Routes } from '@angular/router';
import { ChatComponent } from './components/chat/chat';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'welcome',
    pathMatch: 'full'
  },
  {
    path: 'welcome',
    loadComponent: () =>
      import('./components/welcome/welcome')
        .then(m => m.WelcomeComponent)
  },
  {
    path: 'chat',
    component: ChatComponent
  },
  {
    path: '**',
    redirectTo: 'welcome'
  }
];