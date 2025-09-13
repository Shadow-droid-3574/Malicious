import { Link, useLocation } from "wouter";
import { 
  BarChart3, 
  Settings, 
  Image, 
  MessageSquare, 
  Bot, 
  Users, 
  Activity,
  LogOut,
  Send
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

const navigation = [
  { name: "Dashboard", href: "/", icon: BarChart3, section: "dashboard" },
  { name: "Bot Configuration", href: "/bot-config", icon: Settings, section: "bot-config" },
  { name: "Media Manager", href: "/media-manager", icon: Image, section: "media-manager" },
  { name: "Message Composer", href: "/message-composer", icon: MessageSquare, section: "message-composer" },
  { name: "Automation", href: "/automation", icon: Bot, section: "automation" },
  { name: "User Management", href: "/user-management", icon: Users, section: "user-management" },
  { name: "Activity Logs", href: "/activity-logs", icon: Activity, section: "activity-logs" },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { logout } = useAuth();

  return (
    <aside className="sidebar-transition w-64 bg-card border-r border-border flex flex-col">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Send className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h2 className="font-bold text-card-foreground">Bot Manager</h2>
            <p className="text-xs text-muted-foreground status-indicator">Connected</p>
          </div>
        </div>
      </div>
      
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href || 
              (item.href !== "/" && location.startsWith(item.href));
            
            return (
              <li key={item.name}>
                <Link href={item.href}>
                  <div 
                    className={`flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-accent transition-colors cursor-pointer ${
                      isActive ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground'
                    }`}
                    data-testid={`nav-${item.section}`}
                  >
                    <item.icon className="w-5 h-5" />
                    <span>{item.name}</span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      
      <div className="p-4 border-t border-border">
        <Button 
          variant="ghost" 
          className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={logout}
          data-testid="button-logout"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
