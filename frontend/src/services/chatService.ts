import { HubConnection, HubConnectionBuilder, LogLevel, HubConnectionState } from '@microsoft/signalr';
import { chatApi } from './api';
import * as signalR from '@microsoft/signalr';

class ChatService {
    private connection: HubConnection | null = null;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private reconnectDelay = 2000; // 2 seconds
    private isConnecting = false;
    private messageHandlers: ((message: any) => void)[] = [];
    private userHandlers: ((user: any) => void)[] = [];
    private static instance: ChatService | null = null;

    // Singleton pattern to prevent multiple instances
    public static getInstance(): ChatService {
        if (!ChatService.instance) {
            ChatService.instance = new ChatService();
        }
        return ChatService.instance;
    }

    private constructor() {}

    getConnectionState(): HubConnectionState | null {
        return this.connection?.state || null;
    }

    isConnected(): boolean {
        return this.connection?.state === HubConnectionState.Connected;
    }

    isCurrentlyConnecting(): boolean {
        return this.isConnecting || this.connection?.state === HubConnectionState.Connecting;
    }

    canStartConnection(): boolean {
        return !this.isConnecting && 
               (!this.connection || 
                this.connection.state === HubConnectionState.Disconnected || 
                this.connection.state === HubConnectionState.Disconnecting);
    }

    async startConnection(): Promise<void> {
        // Check if already connected or connecting using HubConnectionState
        if (!this.canStartConnection()) {
            console.log('Connection already in progress or connected. Current state:', this.connection?.state);
            return;
        }

        this.isConnecting = true;
        
        try {
            console.log('Starting chat connection...');
            
            // Get the JWT token from localStorage
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('No authentication token found');
            }
            
            this.connection = new HubConnectionBuilder()
                .withUrl('http://localhost:5000/chathub', {
                    accessTokenFactory: () => token,
                    withCredentials: true,
                    skipNegotiation: true,
                    transport: signalR.HttpTransportType.WebSockets
                })
                .withAutomaticReconnect([0, 2000, 5000, 10000, 30000]) // Exponential backoff
                .configureLogging(LogLevel.Information)
                .build();

            // Set up connection event handlers
            this.connection.onclose((error) => {
                console.log('Connection closed to chat hub:', error);
                this.isConnecting = false;
                this.connection = null; // Clear the connection reference
                
                // Attempt manual reconnection if not at max attempts
                if (this.reconnectAttempts < this.maxReconnectAttempts) {
                    setTimeout(() => {
                        this.reconnectAttempts++;
                        console.log(`Attempting reconnection ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
                        this.startConnection();
                    }, this.reconnectDelay * this.reconnectAttempts);
                } else {
                    console.log('Max reconnection attempts reached');
                }
            });

            this.connection.onreconnecting((error) => {
                console.log('Reconnecting to chat hub:', error);
                this.isConnecting = true;
            });

            this.connection.onreconnected((connectionId) => {
                console.log('Reconnected to chat hub with connection ID:', connectionId);
                this.reconnectAttempts = 0; // Reset counter on successful reconnection
                this.isConnecting = false;
            });

            // Set up message handlers
            this.connection.on('ReceiveMessage', (message) => {
                console.log('Received message:', message);
                this.messageHandlers.forEach(handler => handler(message));
            });

            this.connection.on('ReceiveDirectMessage', (message) => {
                console.log('Direct message received:', message);
                this.messageHandlers.forEach(handler => handler(message));
            });

            this.connection.on('UserConnected', (user) => {
                console.log('User connected:', user);
                this.userHandlers.forEach(handler => handler(user));
            });

            this.connection.on('UserDisconnected', (user) => {
                console.log('User disconnected:', user);
                this.userHandlers.forEach(handler => handler(user));
            });

            // Only start if not already connected
            if (this.connection.state === HubConnectionState.Disconnected) {
                await this.connection.start();
                console.log('Chat service started successfully');
                this.isConnecting = false;
                this.reconnectAttempts = 0;
            } else {
                console.log('Connection already in state:', this.connection.state);
                this.isConnecting = false;
            }
        } catch (error) {
            console.error('Error starting chat connection:', error);
            this.isConnecting = false;
            this.connection = null;
            throw error;
        }
    }

    async stopConnection(): Promise<void> {
        if (this.connection) {
            try {
                // Only stop if actually connected
                if (this.connection.state === HubConnectionState.Connected) {
                    await this.connection.stop();
                    console.log('Chat service stopped successfully');
                } else {
                    console.log('Connection not in Connected state, current state:', this.connection.state);
                }
            } catch (error) {
                console.error('Error stopping chat connection:', error);
            } finally {
                this.connection = null;
                this.isConnecting = false;
                this.reconnectAttempts = 0;
            }
        } else {
            // Reset state even if no connection exists
            this.isConnecting = false;
            this.reconnectAttempts = 0;
        }
    }

    async sendMessage(message: any): Promise<void> {
        if (this.connection?.state === 'Connected') {
            try {
                if (message.receiverId) {
                    // Send direct message
                    await this.connection.invoke('SendDirectMessage', message.receiverId, message.content);
                } else {
                    // Send global message
                    await this.connection.invoke('SendMessageToAll', message.content);
                }
            } catch (error) {
                console.error('Failed to send message:', error);
                throw error;
            }
        } else {
            console.warn('Cannot send message - connection not established');
            throw new Error('Chat connection not available');
        }
    }

    onMessage(handler: (message: any) => void): void {
        this.messageHandlers.push(handler);
    }

    onUserUpdate(handler: (user: any) => void): void {
        this.userHandlers.push(handler);
    }

    removeMessageHandler(handler: (message: any) => void): void {
        this.messageHandlers = this.messageHandlers.filter(h => h !== handler);
    }

    removeUserHandler(handler: (user: any) => void): void {
        this.userHandlers = this.userHandlers.filter(h => h !== handler);
    }
}

export default ChatService.getInstance();
