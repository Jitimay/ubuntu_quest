import { useState, useEffect } from 'react';

interface Notification {
  id: string;
  type: 'achievement' | 'mission' | 'village' | 'streak';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}

interface NotificationSystemProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  user: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  villages: any[];
}

export const NotificationSystem = ({ user, villages }: NotificationSystemProps) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    // Generate notifications based on user progress
    const newNotifications: Notification[] = [];

    // Achievement notifications
    if (user.completedMissions.length === 1) {
      newNotifications.push({
        id: 'first_mission',
        type: 'achievement',
        title: '🎯 First Mission Complete!',
        message: "You've completed your first Ubuntu mission. Your journey begins!",
        timestamp: new Date(),
        read: false,
      });
    }

    // Streak notifications
    if (user.streak >= 3) {
      newNotifications.push({
        id: 'streak_3',
        type: 'streak',
        title: '🔥 3-Day Streak!',
        message: "You're building a great Ubuntu habit. Keep it up!",
        timestamp: new Date(),
        read: false,
      });
    }

    // Village ranking notifications
    const sortedVillages = villages.sort((a, b) => b.totalTokens - a.totalTokens);
    const villageRank = sortedVillages.findIndex((v) => v.village === user.village) + 1;

    if (villageRank === 1) {
      newNotifications.push({
        id: 'village_first',
        type: 'village',
        title: '👑 Village Champion!',
        message: 'Your village is leading the Ubuntu community!',
        timestamp: new Date(),
        read: false,
      });
    }

    // Level up notifications
    if (user.level > 1) {
      newNotifications.push({
        id: `level_${user.level}`,
        type: 'achievement',
        title: `⬆️ Level ${user.level} Reached!`,
        message: `You've grown stronger in the Ubuntu community!`,
        timestamp: new Date(),
        read: false,
      });
    }

    setNotifications(newNotifications);
  }, [user, villages]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'achievement':
        return '🏆';
      case 'mission':
        return '🎯';
      case 'village':
        return '🏘️';
      case 'streak':
        return '🔥';
      default:
        return '📢';
    }
  };

  return (
    <div className="relative">
      {/* Notification Bell */}
      <button
        onClick={() => setShowNotifications(!showNotifications)}
        className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {unreadCount > 0 && (
          <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
            {unreadCount}
          </div>
        )}
      </button>

      {/* Notification Dropdown */}
      {showNotifications && (
        <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              {unreadCount > 0 && (
                <button
                  onClick={markAllAsRead}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Mark all read
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                <div className="text-4xl mb-2">🔔</div>
                <p>No notifications yet</p>
                <p className="text-sm">Complete missions to earn achievements!</p>
              </div>
            ) : (
              <div className="space-y-1">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => markAsRead(notification.id)}
                    className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                      !notification.read ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="text-2xl">{getNotificationIcon(notification.type)}</div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 text-sm">{notification.title}</h4>
                        <p className="text-gray-600 text-sm mt-1">{notification.message}</p>
                        <p className="text-gray-400 text-xs mt-2">
                          {notification.timestamp.toLocaleTimeString()}
                        </p>
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
