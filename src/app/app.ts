import { Component, signal } from '@angular/core';
import { ChatComponent } from './components/chat/chat';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [ChatComponent],
  template: '<app-chat></app-chat>',
})
export class App {
  protected readonly title = signal('spring-ai-chatbot-ui');
}
