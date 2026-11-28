import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ChatService } from '../../services/chat.service';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class ChatComponent {

  userMessage: string = '';

  isLoading: boolean = false;

  conversationId: string = crypto.randomUUID();

  messages: ChatMessage[] = [];

  constructor(private chatService: ChatService) {}

  sendMessage(): void {

    const message = this.userMessage.trim();

    if (!message || this.isLoading) {
      return;
    }

    this.messages.push({
      role: 'user',
      content: message
    });

    this.userMessage = '';
    this.isLoading = true;

    const request = {
      conversationId: this.conversationId,
      message: message
    };

    this.chatService.sendMessage(request).subscribe({

      next: (response) => {

        this.messages.push({
          role: 'assistant',
          content: response.reply
        });

        this.isLoading = false;
      },

      error: (error) => {

        console.error('Chat API error:', error);

        this.messages.push({
          role: 'assistant',
          content: 'Sorry, something went wrong. Please try again.'
        });

        this.isLoading = false;
      }

    });
  }

  newChat(): void {

    // Generate a fresh conversation ID
    this.conversationId = crypto.randomUUID();

    // Clear previous messages
    this.messages = [];

    // Clear input field
    this.userMessage = '';

    // Reset loading state
    this.isLoading = false;

    console.log('New conversation started:', this.conversationId);
  }

}
