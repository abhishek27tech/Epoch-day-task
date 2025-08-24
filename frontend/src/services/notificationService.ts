import * as signalR from '@microsoft/signalr';
import type { Notification } from '../types/models';

// Create event emitter for notification events
export const notificationEvents = {
  onNewNotification: new EventTarget(),
};

let connection: signalR.HubConnection | null = null;
let isConnected = false;

export const initializeNotificationService = (token: string) => {
  if (isConnected) {
    console.log('Notification service already initialized');
    return;
  }

  console.log('Initializing notification service...');

  // Create SignalR connection with auth token
  connection = new signalR.HubConnectionBuilder()
    .withUrl('http://localhost:5000/hubs/notification', {
      accessTokenFactory: () => token,
      withCredentials: true, // Add this to include credentials
      skipNegotiation: true, // Skip negotiation
      transport: signalR.HttpTransportType.WebSockets // Force WebSockets
    })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Information)
    .build();

  // Handle connection events
  connection.onreconnecting((error) => {
    console.log('Reconnecting to notification hub:', error);
    isConnected = false;
  });

  connection.onreconnected(() => {
    console.log('Reconnected to notification hub');
    isConnected = true;
  });

  connection.onclose((error) => {
    console.log('Connection closed to notification hub:', error);
    isConnected = false;
  });

  // Register handler for receiving notifications
  connection.on('ReceiveNotification', (notification: Notification) => {
    console.log('New notification received:', notification);
    
    // Dispatch event with the new notification
    notificationEvents.onNewNotification.dispatchEvent(
      new CustomEvent('notification', { detail: notification })
    );
  });

  // Start the connection
  connection
    .start()
    .then(() => {
      console.log('Connected to notification hub');
      isConnected = true;
    })
    .catch((err) => {
      console.error('Error connecting to notification hub:', err);
      isConnected = false;
    });
};

export const stopNotificationService = async () => {
  if (connection && isConnected) {
    try {
      // Check the connection state before stopping
      if (connection.state === signalR.HubConnectionState.Connected) {
        await connection.stop();
        console.log('Notification service stopped');
      } else {
        console.log('Notification service not connected, skipping stop');
      }
      isConnected = false;
      connection = null;
    } catch (err) {
      console.error('Error stopping notification service:', err);
    }
  }
};

export default {
  initializeNotificationService,
  stopNotificationService,
  notificationEvents,
};
