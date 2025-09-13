import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Bot, Clock, UserPlus, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";

export default function Automation() {
  const [newAutomation, setNewAutomation] = useState({
    name: "",
    trigger: "command",
    triggerValue: "",
    responseType: "text",
    responseContent: "",
  });
  const { toast } = useToast();

  const { data: automations, isLoading } = useQuery({
    queryKey: ['/api/automations'],
  });

  const createAutomationMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/automations', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/automations'] });
      toast({
        title: "Success",
        description: "Automation created successfully!",
      });
      setNewAutomation({
        name: "",
        trigger: "command",
        triggerValue: "",
        responseType: "text",
        responseContent: "",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create automation.",
        variant: "destructive",
      });
    },
  });

  const deleteAutomationMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/automations/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Delete failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/automations'] });
      toast({
        title: "Success",
        description: "Automation deleted successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete automation.",
        variant: "destructive",
      });
    },
  });

  const handleCreate = () => {
    if (!newAutomation.name || !newAutomation.triggerValue || !newAutomation.responseContent) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    createAutomationMutation.mutate(newAutomation);
  };

  const getAutomationIcon = (trigger: string) => {
    switch (trigger) {
      case "command":
      case "keyword":
        return <Bot className="h-5 w-5 text-green-400" />;
      case "schedule":
        return <Clock className="h-5 w-5 text-blue-400" />;
      case "join":
        return <UserPlus className="h-5 w-5 text-purple-400" />;
      default:
        return <Bot className="h-5 w-5 text-green-400" />;
    }
  };

  if (isLoading) {
    return <div className="fade-in">Loading automations...</div>;
  }

  return (
    <div className="fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Create Automation */}
      <div className="lg:col-span-1">
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 text-card-foreground">Create Automation</h3>
            <div className="space-y-4">
              <div>
                <Label className="text-card-foreground">Name</Label>
                <Input 
                  className="mt-2"
                  placeholder="Automation name"
                  value={newAutomation.name}
                  onChange={(e) => setNewAutomation(prev => ({ ...prev, name: e.target.value }))}
                  data-testid="input-automation-name"
                />
              </div>

              <div>
                <Label className="text-card-foreground">Trigger</Label>
                <Select 
                  value={newAutomation.trigger} 
                  onValueChange={(value) => setNewAutomation(prev => ({ ...prev, trigger: value }))}
                >
                  <SelectTrigger className="mt-2" data-testid="select-trigger">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="command">Command</SelectItem>
                    <SelectItem value="keyword">Keyword</SelectItem>
                    <SelectItem value="join">Join Event</SelectItem>
                    <SelectItem value="leave">Leave Event</SelectItem>
                    <SelectItem value="schedule">Schedule</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-card-foreground">Trigger Value</Label>
                <Input 
                  className="mt-2"
                  placeholder="/start, hello, etc."
                  value={newAutomation.triggerValue}
                  onChange={(e) => setNewAutomation(prev => ({ ...prev, triggerValue: e.target.value }))}
                  data-testid="input-trigger-value"
                />
              </div>
              
              <div>
                <Label className="text-card-foreground">Response Type</Label>
                <Select 
                  value={newAutomation.responseType} 
                  onValueChange={(value) => setNewAutomation(prev => ({ ...prev, responseType: value }))}
                >
                  <SelectTrigger className="mt-2" data-testid="select-response-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text Message</SelectItem>
                    <SelectItem value="photo">Photo</SelectItem>
                    <SelectItem value="document">Document</SelectItem>
                    <SelectItem value="action">Custom Action</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-card-foreground">Response Content</Label>
                <Textarea 
                  className="mt-2" 
                  rows={4} 
                  placeholder="Enter response message..."
                  value={newAutomation.responseContent}
                  onChange={(e) => setNewAutomation(prev => ({ ...prev, responseContent: e.target.value }))}
                  data-testid="textarea-response-content"
                />
              </div>
              
              <Button 
                className="w-full"
                onClick={handleCreate}
                disabled={createAutomationMutation.isPending}
                data-testid="button-create-automation"
              >
                <Plus className="h-4 w-4 mr-2" />
                {createAutomationMutation.isPending ? "Creating..." : "Create Automation"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Automation List */}
      <div className="lg:col-span-2">
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Active Automations</h3>
              <div className="flex items-center space-x-2">
                <Button variant="secondary" size="sm" data-testid="button-import">
                  Import
                </Button>
                <Button variant="outline" size="sm" data-testid="button-export">
                  Export
                </Button>
              </div>
            </div>
            
            <div className="space-y-3" data-testid="automations-list">
              {!automations || automations.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No automations created yet</p>
                </div>
              ) : (
                automations.map((automation: any) => (
                  <div 
                    key={automation.id} 
                    className="flex items-center justify-between p-4 bg-accent/50 rounded-lg"
                    data-testid={`automation-item-${automation.id}`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
                        {getAutomationIcon(automation.trigger)}
                      </div>
                      <div>
                        <p className="font-medium text-card-foreground">{automation.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {automation.trigger === 'command' && `Responds to ${automation.triggerValue} command`}
                          {automation.trigger === 'keyword' && `Responds to "${automation.triggerValue}" keyword`}
                          {automation.trigger === 'join' && 'Responds when users join'}
                          {automation.trigger === 'leave' && 'Responds when users leave'}
                          {automation.trigger === 'schedule' && `Scheduled: ${automation.triggerValue}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge 
                        variant={automation.isActive ? "default" : "secondary"}
                        className={automation.isActive ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}
                      >
                        {automation.isActive ? "Active" : "Paused"}
                      </Badge>
                      <Button variant="ghost" size="sm" data-testid={`button-edit-${automation.id}`}>
                        <Edit className="h-4 w-4 text-muted-foreground" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => deleteAutomationMutation.mutate(automation.id)}
                        data-testid={`button-delete-${automation.id}`}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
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
