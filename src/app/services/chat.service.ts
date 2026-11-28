import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface ChatRequest{
  conversationId: string;
  message : string;
}

export interface ChatResponse{
  reply : string;
}

@Injectable({
  providedIn: 'root',
})

export class ChatService {

  private apiUrl = 'http://localhost:8080/api/chat/conversation';
  
  constructor(private http: HttpClient){}

  sendMessage(request: ChatRequest): Observable<ChatResponse>{
    return this.http.post<ChatResponse>(
      this.apiUrl,
      request
    );
  }
}
