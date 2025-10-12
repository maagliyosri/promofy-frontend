import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import SockJS from "sockjs-client";
import { Client, IMessage } from "@stomp/stompjs";

interface Notif {
  id?: number;
  type?: string;
  message: string;
  timestamp?: string;
  read?: boolean;
}

interface NotificationContextValue {
  notifications: Notif[];
  unreadCount: number;
  markAllRead: () => void;
  clear: () => void;
  connected: boolean;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(undefined);

export const useNotifications = () => {
  const c = useContext(NotificationContext);
  if (!c) throw new Error("useNotifications must be used inside NotificationProvider");
  return c;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notif[]>([]);
  const [connected, setConnected] = useState(false);
  const clientRef = useRef<Client | null>(null);

  const token = localStorage.getItem('token');
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    if (!userId) {
      console.warn("⚠️ No userId found, WebSocket not connected");
      return;
    }

    console.log("🔧 Initializing WebSocket for userId:", userId);

    const client = new Client({
  webSocketFactory: () => new SockJS(`http://localhost:8080/api/v1/ws?userId=${userId}`),
      
      debug: (str) => {
        console.log("STOMP:", str);
      },
      
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      
      connectHeaders: token ? {
        Authorization: `Bearer ${token}`,
      } : {},
      
      onConnect: (frame) => {
        console.log("✅ WebSocket Connected");
        setConnected(true);
        
        // Subscribe to user-specific queue
        const userSub = client.subscribe(`/user/${userId}/queue/notifications`, (msg: IMessage) => {
          console.log("📩 User notification received:", msg.body);
          console.log("📊 Current notifications count:", notifications.length);
          
          try {
            const body = JSON.parse(msg.body);
            console.log("📦 Parsed notification:", body);
            
            const notif: Notif = {
              ...body,
              read: false,
              timestamp: body.timestamp || new Date().toISOString()
            };
            
            setNotifications(prev => {
              const updated = [notif, ...prev];
              console.log("✨ Updated notifications:", updated);
              return updated;
            });
            
            // Show browser notification
            if (Notification.permission === "granted") {
              new Notification("ParkIT Alert", {
                body: notif.message,
                icon: "/logo.png"
              });
            }
          } catch (e) {
            console.error("❌ Failed to parse notification:", e);
            const fallbackNotif = { 
              message: msg.body, 
              read: false, 
              timestamp: new Date().toISOString() 
            };
            setNotifications(prev => [fallbackNotif, ...prev]);
          }
        });
        
        console.log("✅ Subscribed to:", `/user/${userId}/queue/notifications`);

        // Subscribe to global notifications
        // Subscribe to global/broadcast notifications
client.subscribe("/topic/notifications", (msg: IMessage) => {
  console.log("📢 Notification received:", msg.body);
  try {
    const body = JSON.parse(msg.body);
    
    // Filter: only show if it's for this user or it's a global notification
    if (!body.targetUserId || body.targetUserId.toString() === userId) {
      const notif: Notif = {
        ...body,
        read: false,
        timestamp: body.timestamp || new Date().toISOString()
      };
      setNotifications(prev => [notif, ...prev]);
      
      // Show browser notification
      if (Notification.permission === "granted") {
        new Notification("ParkIT Alert", {
          body: notif.message,
          icon: "/logo.png"
        });
      }
    } else {
      console.log("📭 Notification not for this user, ignoring");
    }
  } catch (e) {
    console.error("❌ Failed to parse notification:", e);
  }
});
        
        console.log("✅ Subscribed to: /topic/notifications");
      },
      
      onStompError: (frame) => {
        console.error("❌ STOMP error:", frame.headers.message);
        console.error("Error details:", frame);
        setConnected(false);
      },
      
      onWebSocketError: (error) => {
        console.error("❌ WebSocket error:", error);
        setConnected(false);
      },
      
      onDisconnect: () => {
        console.log("🔌 WebSocket Disconnected");
        setConnected(false);
      }
    });

    client.activate();
    clientRef.current = client;

    // Request browser notification permission
    if (Notification.permission === "default") {
      Notification.requestPermission().then(permission => {
        console.log("🔔 Notification permission:", permission);
      });
    }

    return () => {
      console.log("🛑 Deactivating WebSocket client");
      client.deactivate();
      clientRef.current = null;
      setConnected(false);
    };
  }, [token, userId]);

  // Log when notifications change
  useEffect(() => {
    console.log("📝 Notifications state updated:", notifications);
  }, [notifications]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clear = () => {
    setNotifications([]);
  };

  return (
    <NotificationContext.Provider 
      value={{ notifications, unreadCount, markAllRead, clear, connected }}
    >
      {children}
    </NotificationContext.Provider>
  );
};