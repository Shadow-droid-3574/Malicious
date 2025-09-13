import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Hash, Send, Bot } from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['/api/stats'],
  });

  const { data: activityLogs } = useQuery({
    queryKey: ['/api/activity-logs'],
  });

  if (isLoading) {
    return <div className="fade-in">Loading dashboard...</div>;
  }

  const recentLogs = activityLogs?.slice(0, 3) || [];

  return (
    <div className="fade-in">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Active Users</p>
                <p className="text-2xl font-bold text-card-foreground" data-testid="text-active-users">
                  {stats?.activeUsers || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-green-400 text-sm">+12.5%</span>
              <span className="text-muted-foreground text-sm ml-2">from last month</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Connected Channels</p>
                <p className="text-2xl font-bold text-card-foreground" data-testid="text-channels">
                  {stats?.channels || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-500/10 rounded-lg flex items-center justify-center">
                <Hash className="h-6 w-6 text-green-400" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-green-400 text-sm">+3</span>
              <span className="text-muted-foreground text-sm ml-2">new this week</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Messages Sent</p>
                <p className="text-2xl font-bold text-card-foreground" data-testid="text-messages-sent">
                  {stats?.messagesSent || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Send className="h-6 w-6 text-blue-400" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-green-400 text-sm">+8.2%</span>
              <span className="text-muted-foreground text-sm ml-2">from yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Automations</p>
                <p className="text-2xl font-bold text-card-foreground" data-testid="text-automations">
                  {stats?.automations || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-500/10 rounded-lg flex items-center justify-center">
                <Bot className="h-6 w-6 text-purple-400" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-green-400 text-sm">Active</span>
              <span className="text-muted-foreground text-sm ml-2">{stats?.automations || 0} running</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Activity Chart */}
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 text-card-foreground">Bot Activity (Last 7 Days)</h3>
            <div className="h-64 flex items-end space-x-2" data-testid="chart-activity">
              <div className="flex-1 chart-bar rounded-t" style={{ height: '60%' }}></div>
              <div className="flex-1 chart-bar rounded-t" style={{ height: '80%' }}></div>
              <div className="flex-1 chart-bar rounded-t" style={{ height: '45%' }}></div>
              <div className="flex-1 chart-bar rounded-t" style={{ height: '90%' }}></div>
              <div className="flex-1 chart-bar rounded-t" style={{ height: '70%' }}></div>
              <div className="flex-1 chart-bar rounded-t" style={{ height: '85%' }}></div>
              <div className="flex-1 chart-bar rounded-t" style={{ height: '95%' }}></div>
            </div>
            <div className="flex justify-between text-xs text-muted-foreground mt-2">
              <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 text-card-foreground">Recent Activity</h3>
            <div className="space-y-4" data-testid="recent-activity">
              {recentLogs.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No recent activity</p>
                </div>
              ) : (
                recentLogs.map((log) => (
                  <div key={log.id} className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                      {log.type === 'user_joined' && <Users className="h-4 w-4 text-primary" />}
                      {log.type === 'message_sent' && <Send className="h-4 w-4 text-blue-400" />}
                      {log.type === 'automation_triggered' && <Bot className="h-4 w-4 text-purple-400" />}
                      {!['user_joined', 'message_sent', 'automation_triggered'].includes(log.type) && 
                        <div className="h-4 w-4 bg-primary rounded-full"></div>
                      }
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-card-foreground">{log.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(log.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
