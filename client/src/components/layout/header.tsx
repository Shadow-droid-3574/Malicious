import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";

const sectionData = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Monitor your bot\'s performance and activity'
  },
  '/bot-config': {
    title: 'Bot Configuration',
    subtitle: 'Configure your Telegram bot settings and connection'
  },
  '/media-manager': {
    title: 'Media Manager',
    subtitle: 'Upload and manage files, photos, and videos'
  },
  '/message-composer': {
    title: 'Message Composer',
    subtitle: 'Create and send custom messages to users'
  },
  '/automation': {
    title: 'Automation Control',
    subtitle: 'Set up automated responses and scheduled actions'
  },
  '/user-management': {
    title: 'User Management',
    subtitle: 'Manage user permissions and access control'
  },
  '/activity-logs': {
    title: 'Activity Logs',
    subtitle: 'Monitor bot activities and system events'
  }
};

export default function Header() {
  const [location] = useLocation();
  const { user } = useAuth();
  
  const currentSection = sectionData[location as keyof typeof sectionData] || sectionData['/'];

  return (
    <header className="bg-card border-b border-border p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-card-foreground" data-testid="text-page-title">
            {currentSection.title}
          </h1>
          <p className="text-muted-foreground" data-testid="text-page-subtitle">
            {currentSection.subtitle}
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span data-testid="text-bot-status">Bot Online</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-medium">
              {user?.username.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium" data-testid="text-admin-username">
              {user?.username}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
