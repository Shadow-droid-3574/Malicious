import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Send, Users, Bot, AlertTriangle, Settings } from "lucide-react";

export default function ActivityLogs() {
  const [filter, setFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  const { data: logs, isLoading } = useQuery({
    queryKey: ['/api/activity-logs'],
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "message_sent":
        return <Send className="h-4 w-4 text-blue-400" />;
      case "user_joined":
      case "user_updated":
        return <Users className="h-4 w-4 text-green-400" />;
      case "automation_triggered":
      case "automation_created":
      case "automation_deleted":
        return <Bot className="h-4 w-4 text-purple-400" />;
      case "bot_config_created":
        return <Settings className="h-4 w-4 text-blue-400" />;
      case "error":
        return <AlertTriangle className="h-4 w-4 text-red-400" />;
      default:
        return <div className="h-4 w-4 bg-primary rounded-full"></div>;
    }
  };

  const filteredLogs = logs?.filter((log: any) => {
    if (filter !== "all" && log.type !== filter) return false;
    if (dateFilter && !log.timestamp.includes(dateFilter)) return false;
    return true;
  }) || [];

  if (isLoading) {
    return <div className="fade-in">Loading activity logs...</div>;
  }

  return (
    <div className="fade-in">
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-card-foreground">Activity Logs</h3>
            <div className="flex items-center space-x-2">
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-40" data-testid="select-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Activities</SelectItem>
                  <SelectItem value="user_joined">User Actions</SelectItem>
                  <SelectItem value="message_sent">Bot Commands</SelectItem>
                  <SelectItem value="automation_triggered">System Events</SelectItem>
                </SelectContent>
              </Select>
              <Input 
                type="date" 
                className="w-40"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                data-testid="input-date-filter"
              />
              <Button variant="secondary" data-testid="button-export-logs">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
          
          <div className="space-y-3" data-testid="activity-logs-list">
            {filteredLogs.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No activity logs found</p>
              </div>
            ) : (
              filteredLogs.map((log: any) => (
                <div 
                  key={log.id} 
                  className="flex items-start space-x-4 p-4 hover:bg-accent/50 rounded-lg transition-colors"
                  data-testid={`log-item-${log.id}`}
                >
                  <div className="w-8 h-8 bg-blue-500/10 rounded-full flex items-center justify-center flex-shrink-0">
                    {getActivityIcon(log.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-card-foreground" data-testid={`log-description-${log.id}`}>
                        {log.description}
                      </p>
                      <span className="text-xs text-muted-foreground" data-testid={`log-timestamp-${log.id}`}>
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Type: {log.type.replace('_', ' ')}
                    </p>
                    {log.metadata && Object.keys(log.metadata).length > 0 && (
                      <div className="flex items-center space-x-4 mt-2 text-xs text-muted-foreground">
                        {log.userId && <span>User: {log.userId}</span>}
                        {log.metadata.configId && <span>Config ID: {log.metadata.configId}</span>}
                        {log.metadata.automationId && <span>Automation ID: {log.metadata.automationId}</span>}
                        {log.metadata.fileId && <span>File ID: {log.metadata.fileId}</span>}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
          
          {filteredLogs.length > 0 && (
            <div className="flex items-center justify-center mt-6">
              <Button variant="secondary" data-testid="button-load-more">
                Load More Activities
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
