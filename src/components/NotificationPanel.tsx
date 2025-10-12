// src/components/NotificationPanel.tsx
import React from "react";
import { useNotifications } from "@/contexts/NotificationContext";
import { format } from "date-fns";

const NotificationPanel: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { notifications, markAllRead, clear } = useNotifications();

  return (
    <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg z-[3000] border border-gray-200">
      <div className="px-4 py-3 border-b flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">Notifications</h3>
        <div className="flex items-center gap-2">
          {notifications.length > 0 && (
            <>
              <button 
                onClick={() => markAllRead()} 
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Mark all read
              </button>
              <button 
                onClick={() => clear()} 
                className="text-sm text-gray-500 hover:text-gray-700 font-medium"
              >
                Clear
              </button>
            </>
          )}
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600 ml-2"
          >
            ✕
          </button>
        </div>
      </div>

      <div className="max-h-80 overflow-auto">
        {notifications.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-gray-400 mb-2">
              <Bell className="h-12 w-12 mx-auto" />
            </div>
            <p className="text-sm text-gray-500">No notifications yet</p>
          </div>
        ) : (
          notifications.map((n, idx) => (
            <div 
              key={idx} 
              className={`p-4 border-b hover:bg-gray-50 transition-colors ${
                n.read ? "bg-white" : "bg-blue-50"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-1">
                  <div className="text-sm text-gray-900 leading-relaxed">
                    {n.message}
                  </div>
                  {n.timestamp && (
                    <div className="text-xs text-gray-500 mt-1">
                      {format(new Date(n.timestamp), "MMM dd, yyyy 'at' HH:mm")}
                    </div>
                  )}
                </div>
                {!n.read && (
                  <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-1"></div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Add Bell import
import { Bell } from "lucide-react";

export default NotificationPanel;