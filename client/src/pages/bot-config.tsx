import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { CheckCircle, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";

export default function BotConfig() {
  const [token, setToken] = useState("");
  const { toast } = useToast();

  const { data: config, isLoading } = useQuery({
    queryKey: ['/api/bot-config'],
  });

  const createConfigMutation = useMutation({
    mutationFn: async (data: { token: string }) => {
      const response = await apiRequest('POST', '/api/bot-config', data);
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to configure bot');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bot-config'] });
      toast({
        title: "Success",
        description: "Bot configured successfully!",
      });
      setToken("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to configure bot. Please check your token.",
        variant: "destructive",
      });
    },
  });

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) {
      toast({
        title: "Error",
        description: "Please enter a bot token.",
        variant: "destructive",
      });
      return;
    }
    createConfigMutation.mutate({ token });
  };

  if (isLoading) {
    return <div className="fade-in">Loading bot configuration...</div>;
  }

  return (
    <div className="fade-in max-w-2xl">
      <Card className="bg-card border-border mb-6">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 text-card-foreground">Bot Token Configuration</h3>
          <form onSubmit={handleConnect} className="space-y-4">
            <div>
              <Label htmlFor="token" className="text-card-foreground">Bot Token</Label>
              <div className="flex space-x-2 mt-2">
                <Input
                  id="token"
                  type="password"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Enter your Telegram Bot Token"
                  className="flex-1"
                  data-testid="input-bot-token"
                />
                <Button 
                  type="submit" 
                  disabled={createConfigMutation.isPending}
                  data-testid="button-connect"
                >
                  {createConfigMutation.isPending ? "Connecting..." : "Connect"}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Get your bot token from @BotFather on Telegram
              </p>
            </div>
          </form>
          
          {config && (
            <div className="mt-4 p-4 bg-green-500/10 border border-green-500/20 rounded-md" data-testid="bot-connected-status">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-400" />
                <span className="text-sm text-green-400">Bot Connected Successfully</span>
              </div>
              <div className="mt-2 text-sm text-card-foreground">
                <p><strong>Bot Name:</strong> <span data-testid="text-bot-name">{config.name || "Unknown"}</span></p>
                <p><strong>Username:</strong> <span data-testid="text-bot-username">@{config.username || "unknown"}</span></p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4 text-card-foreground">Bot Settings</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-card-foreground">Auto-respond to private messages</p>
                <p className="text-sm text-muted-foreground">Enable automatic responses in private chats</p>
              </div>
              <Switch defaultChecked data-testid="switch-auto-respond" />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-card-foreground">Group chat commands</p>
                <p className="text-sm text-muted-foreground">Allow bot to respond to commands in groups</p>
              </div>
              <Switch defaultChecked data-testid="switch-group-commands" />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-card-foreground">Logging</p>
                <p className="text-sm text-muted-foreground">Log all bot interactions and commands</p>
              </div>
              <Switch defaultChecked data-testid="switch-logging" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
