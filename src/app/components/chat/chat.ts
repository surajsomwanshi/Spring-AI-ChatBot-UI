// Angular core features used by this component.
import {
  Component,
  ViewChild,
  ElementRef,
  AfterViewChecked
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ChatService } from '../../services/chat.service';
import { Subscription } from 'rxjs';

/**
 * Defines the structure of a single chat message.
 * role identifies whether the message is from the user or AI.
 * content stores the actual message text.
 */
interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/**
 * ChatComponent handles the chatbot user interface.
 */
@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './chat.html',
  styleUrl: './chat.css',
})
export class ChatComponent implements AfterViewChecked {

  // Gets a reference to the chat message container from chat.html.
  // Used to automatically scroll when a new message is added.
  @ViewChild('chatBody')
  private chatBody!: ElementRef<HTMLDivElement>;

  // Holds the active API subscription so we can cancel an ongoing request.
  private chatSubscription: Subscription | null = null;

  // Controls whether the chat should scroll after Angular updates the view.
  private shouldScroll = false;

  // Stores the message currently entered by the user.
  userMessage: string = '';

  // Indicates whether the AI is processing the user's request.
  // Used to display the typing animation and prevent duplicate requests.
  isLoading: boolean = false;

  // Generates a unique ID for each conversation.
  // The backend uses this ID to maintain separate ChatMemory.
  conversationId: string = crypto.randomUUID();

  // Stores all messages displayed in the current conversation.
  messages: ChatMessage[] = [];

  // Injects ChatService to communicate with the Spring Boot backend.
  constructor(private chatService: ChatService) { }

  /**
   * Angular lifecycle hook.
   *
   * Runs after Angular checks and updates the component's view.
   * We use it to scroll to the latest message when required.
   */
  ngAfterViewChecked(): void {

    if (this.shouldScroll) {

      this.scrollToBottom();

      // Reset the flag so scrolling happens only when needed.
      this.shouldScroll = false;
    }
  }

  /**
 * Sends the user's message to the backend.
 * Stores the active subscription so the request can be cancelled.
 */
sendMessage(): void {

  const message = this.userMessage.trim();

  // Prevent empty messages or multiple simultaneous requests.
  if (!message || this.isLoading) {
    return;
  }

  // Display the user's message immediately.
  this.messages.push({
    role: 'user',
    content: message
  });

  this.shouldScroll = true;
  this.userMessage = '';
  this.isLoading = true;

  const request = {
    conversationId: this.conversationId,
    message: message
  };

  // Subscribe to the API request and keep the subscription reference.
  this.chatSubscription = this.chatService.sendMessage(request).subscribe({

    // Called when the backend successfully returns a response.
    next: (response) => {

      this.messages.push({
        role: 'assistant',
        content: response.reply
      });

      this.shouldScroll = true;
      this.isLoading = false;
      this.chatSubscription = null;
    },

    // Called when the API request fails.
    error: (error: HttpErrorResponse) => {

      console.error('Chat API error:', error);

      this.messages.push({
        role: 'assistant',
        content: this.getErrorMessage(error)
      });

      this.shouldScroll = true;
      this.isLoading = false;
      this.chatSubscription = null;
    }

  });
}

  /**
   * Starts a new conversation.
   *
   * Generates a new conversation ID and clears the current chat UI.
   * The new ID keeps the next conversation separate in backend ChatMemory.
   */
  newChat(): void {

  // Cancel any ongoing request before starting a new conversation.
  this.chatSubscription?.unsubscribe();
  this.chatSubscription = null;

  // Generate a fresh conversation ID.
  this.conversationId = crypto.randomUUID();

  // Clear previous messages.
  this.messages = [];

  // Clear input field.
  this.userMessage = '';

  // Reset loading state.
  this.isLoading = false;

  console.log('New conversation started:', this.conversationId);
}

  /**
   * Automatically scrolls the chat container to its latest message.
   *
   * scrollHeight represents the total height of the chat content.
   * Smooth scrolling provides a better user experience.
   */
  private scrollToBottom(): void {

    if (this.chatBody) {

      const element = this.chatBody.nativeElement;

      element.scrollTo({
        top: element.scrollHeight,
        behavior: 'smooth'
      });
    }
  }

  /**
 * Cancels the ongoing AI response.
 *
 * Unsubscribing cancels the Angular HTTP request.
 * The user can send another message after cancellation.
 */
stopGenerating(): void {

  if (this.chatSubscription) {

    // Cancel the ongoing HTTP request.
    this.chatSubscription.unsubscribe();

    // Clear the subscription reference.
    this.chatSubscription = null;

    // Hide the typing animation and allow new messages.
    this.isLoading = false;

    // Inform the user that generation was stopped.
    this.messages.push({
      role: 'assistant',
      content: 'Generation stopped.'
    });

    this.shouldScroll = true;
  }
}



  /**
   * Converts HTTP errors into understandable messages for the user.
   *
   * Different HTTP status codes represent different types of failures.
   * This method returns a suitable message based on the error.
   */
  private getErrorMessage(error: HttpErrorResponse): string {

    // Status 0 generally indicates a network or connection-level failure.
    if (error.status === 0) {
      return 'Unable to connect to the server. Please check whether your Spring Boot backend is running.';
    }

    // Handle specific HTTP error status codes.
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

        // Handle backend/server-side errors (HTTP 5xx).
        if (error.status >= 500) {
          return 'Something went wrong on the server. Please try again later.';
        }

        // Fallback for any other unexpected error.
        return 'An unexpected error occurred. Please try again.';
    }
  }
}
