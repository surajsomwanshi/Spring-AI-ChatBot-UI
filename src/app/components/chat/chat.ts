
import {
  Component,
  ViewChild,
  ElementRef,
  AfterViewChecked,
  OnInit
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';
import { ChatService } from '../../services/chat.service';

import {
  ChatMessage,
  Conversation
} from '../../models/conversation.model';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class ChatComponent implements AfterViewChecked, OnInit {

  // Reference to chat message container.
  @ViewChild('chatBody')
  private chatBody!: ElementRef<HTMLDivElement>;

  // Active API subscription.
  private chatSubscription: Subscription | null = null;

  // Controls automatic scrolling.
  private shouldScroll = false;

  // localStorage key.
  private readonly STORAGE_KEY = 'asta_ai_conversations';

  // User input.
  userMessage: string = '';

  // AI loading state.
  isLoading: boolean = false;

  // Current conversation ID.
  conversationId: string = crypto.randomUUID();

  // Current conversation messages.
  messages: ChatMessage[] = [];

  // All saved conversations.
  conversations: Conversation[] = [];

  constructor(private chatService: ChatService, private router: Router) { }


  // Load conversations when component initializes.
  ngOnInit(): void {

    const savedConversations = localStorage.getItem(this.STORAGE_KEY);

    if (savedConversations) {

      try {

        this.conversations = JSON.parse(savedConversations);

        // Sort conversations by latest activity.
        this.conversations.sort(
          (a, b) =>
            new Date(b.updatedAt).getTime() -
            new Date(a.updatedAt).getTime()
        );

      } catch (error) {

        console.error('Error loading conversations:', error);

        this.conversations = [];
      }
    }

    // Restore the most recent conversation.
    if (this.conversations.length > 0) {

      const latestConversation = this.conversations[0];

      this.conversationId = latestConversation.id;
      this.messages = [...latestConversation.messages];

    } else {

      // Start a fresh conversation.
      this.conversationId = crypto.randomUUID();
      this.messages = [];
    }
  }

  // Controls sidebar visibility.
  isSidebarOpen: boolean = true;

  // Toggles the sidebar.
  toggleSidebar(): void {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  // Angular lifecycle hook for automatic scrolling.
  ngAfterViewChecked(): void {

    if (this.shouldScroll) {

      this.scrollToBottom();

      this.shouldScroll = false;
    }
  }


  // Send user message to Spring Boot backend.
  sendMessage(): void {

    const message = this.userMessage.trim();

    // Prevent empty messages and duplicate requests.
    if (!message || this.isLoading) {
      return;
    }

    // Display user message.
    this.messages.push({
      role: 'user',
      content: message
    });

    // Save user message immediately.
    this.saveCurrentConversation();

    this.shouldScroll = true;
    this.userMessage = '';
    this.isLoading = true;

    const request = {
      conversationId: this.conversationId,
      message: message
    };

    // Send API request.
    this.chatSubscription = this.chatService
      .sendMessage(request)
      .subscribe({

        // Successful AI response.
        next: (response) => {

          this.messages.push({
            role: 'assistant',
            content: response.reply
          });

          this.saveCurrentConversation();

          this.shouldScroll = true;
          this.isLoading = false;
          this.chatSubscription = null;
        },

        // API error handling.
        error: (error: HttpErrorResponse) => {

          console.error('Chat API error:', error);

          this.messages.push({
            role: 'assistant',
            content: this.getErrorMessage(error)
          });

          this.saveCurrentConversation();

          this.shouldScroll = true;
          this.isLoading = false;
          this.chatSubscription = null;
        }

      });
  }


goToWelcome(): void {
  this.chatSubscription?.unsubscribe();
  this.chatSubscription = null;

  this.isLoading = false;

  this.router.navigate(['/welcome']);
}

  // Start a new conversation.
  newChat(): void {

    // Save current conversation before switching.
    this.saveCurrentConversation();

    // Cancel any ongoing API request.
    this.chatSubscription?.unsubscribe();
    this.chatSubscription = null;

    // Generate a new conversation ID.
    this.conversationId = crypto.randomUUID();

    // Reset chat UI.
    this.messages = [];
    this.userMessage = '';
    this.isLoading = false;

    this.shouldScroll = true;

    console.log('New conversation started:', this.conversationId);
  }


  // Save or update the current conversation.
  private saveCurrentConversation(): void {

    // Don't save empty conversations.
    if (this.messages.length === 0) {
      return;
    }

    const existingConversation = this.conversations.find(
      conversation => conversation.id === this.conversationId
    );

    // Generate title from the first user message.
    const firstUserMessage = this.messages.find(
      message => message.role === 'user'
    );

    const title = firstUserMessage
      ? firstUserMessage.content.substring(0, 35) +
        (firstUserMessage.content.length > 35 ? '...' : '')
      : 'New Chat';

    const conversation: Conversation = {

      id: this.conversationId,

      title: title,

      messages: [...this.messages],

      createdAt: existingConversation?.createdAt ||
        new Date().toISOString(),

      updatedAt: new Date().toISOString()
    };

    // Check whether conversation already exists.
    const index = this.conversations.findIndex(
      item => item.id === this.conversationId
    );

    if (index !== -1) {

      // Update existing conversation.
      this.conversations[index] = conversation;

    } else {

      // Add new conversation.
      this.conversations.push(conversation);
    }

    // Sort by latest activity.
    this.conversations.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() -
        new Date(a.updatedAt).getTime()
    );

    // Persist conversations in browser storage.
    localStorage.setItem(
      this.STORAGE_KEY,
      JSON.stringify(this.conversations)
    );
  }


  // Open an existing conversation.
  openConversation(conversation: Conversation): void {

    // Save current conversation before switching.
    this.saveCurrentConversation();

    // Cancel any ongoing request.
    this.chatSubscription?.unsubscribe();
    this.chatSubscription = null;

    this.isLoading = false;

    // Restore selected conversation.
    this.conversationId = conversation.id;

    this.messages = [...conversation.messages];

    this.userMessage = '';

    this.shouldScroll = true;

    console.log('Opened conversation:', conversation.id);
  }


  // Cancel ongoing AI response.
  stopGenerating(): void {

    if (this.chatSubscription) {

      // Cancel HTTP subscription.
      this.chatSubscription.unsubscribe();

      this.chatSubscription = null;

      // Reset loading state.
      this.isLoading = false;

      // Display cancellation message.
      this.messages.push({
        role: 'assistant',
        content: 'Generation stopped.'
      });

      this.saveCurrentConversation();

      this.shouldScroll = true;
    }
  }


  // Automatically scroll to the latest message.
  private scrollToBottom(): void {

    if (this.chatBody) {

      const element = this.chatBody.nativeElement;

      element.scrollTo({
        top: element.scrollHeight,
        behavior: 'smooth'
      });
    }
  }


  // Convert HTTP errors into user-friendly messages.
  private getErrorMessage(error: HttpErrorResponse): string {

    if (error.status === 0) {

      return 'Unable to connect to the server. Please check whether your Spring Boot backend is running.';
    }

    switch (error.status) {

      case 400:
        return 'Your request is invalid. Please check your message and try again.';

      case 401:
        return 'Authentication required. Please log in again.';

      case 403:
        return 'You do not have permission to perform this action.';

      case 404:
        return 'Chat API endpoint not found. Please check the backend API URL.';

      case 408:
        return 'The request timed out. Please try again.';

      case 429:
        return 'Too many requests. Please wait a moment and try again.';

      default:

        if (error.status >= 500) {
          return 'Something went wrong on the server. Please try again later.';
        }

        return 'An unexpected error occurred. Please try again.';
    }
  }

}
