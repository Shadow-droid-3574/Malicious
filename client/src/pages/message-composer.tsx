import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Bold, Italic, Underline, Code, Link, Smile, Send, Save, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function MessageComposer() {
  const [messageType, setMessageType] = useState("text");
  const [content, setContent] = useState("");
  const [recipient, setRecipient] = useState("all");
  const [recipientDetails, setRecipientDetails] = useState("");
  const [options, setOptions] = useState({
    silent: false,
    disableWebPreview: false,
    schedule: false,
  });
  const { toast } = useToast();

  const sendMessageMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/messages', data);
      const message = await response.json();
      
      // Send the message
      await apiRequest('POST', `/api/messages/${message.id}/send`, {});
      return message;
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Message sent successfully!",
      });
      setContent("");
      setRecipientDetails("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message.",
        variant: "destructive",
      });
    },
  });

  const saveDraftMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/messages', data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Message saved as draft!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save draft.",
        variant: "destructive",
      });
    },
  });

  const handleSend = () => {
    if (!content.trim()) {
      toast({
        title: "Error",
        description: "Please enter message content.",
        variant: "destructive",
      });
      return;
    }

    const messageData = {
      content,
      type: messageType,
      recipient: recipient === "specific" ? recipientDetails : recipient,
      recipientType: recipient === "all" ? "all" : recipient === "channel" ? "channel" : "user",
      options,
    };

    sendMessageMutation.mutate(messageData);
  };

  const handleSaveDraft = () => {
    if (!content.trim()) {
      toast({
        title: "Error",
        description: "Please enter message content.",
        variant: "destructive",
      });
      return;
    }

    const messageData = {
      content,
      type: messageType,
      recipient: recipient === "specific" ? recipientDetails : recipient,
      recipientType: recipient === "all" ? "all" : recipient === "channel" ? "channel" : "user",
      options,
    };

    saveDraftMutation.mutate(messageData);
  };

  return (
    <div className="fade-in max-w-4xl">
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-6 text-card-foreground">Compose Message</h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Message Composition */}
            <div className="lg:col-span-2 space-y-4">
              <div>
                <Label className="text-card-foreground">Message Type</Label>
                <Select value={messageType} onValueChange={setMessageType}>
                  <SelectTrigger className="mt-2" data-testid="select-message-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text Message</SelectItem>
                    <SelectItem value="photo">Photo with Caption</SelectItem>
                    <SelectItem value="video">Video with Caption</SelectItem>
                    <SelectItem value="document">Document</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label className="text-card-foreground">Message Content</Label>
                <div className="border border-border rounded-md mt-2">
                  <div className="flex items-center space-x-2 p-2 border-b border-border">
                    <Button variant="ghost" size="sm" data-testid="button-bold">
                      <Bold className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" data-testid="button-italic">
                      <Italic className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" data-testid="button-underline">
                      <Underline className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" data-testid="button-code">
                      <Code className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" data-testid="button-link">
                      <Link className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" data-testid="button-emoji">
                      <Smile className="h-4 w-4" />
                    </Button>
                  </div>
                  <Textarea 
                    className="border-none resize-none focus-visible:ring-0" 
                    rows={8} 
                    placeholder="Type your message here..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    data-testid="textarea-message-content"
                  />
                </div>
              </div>
              
              <div>
                <Label className="text-card-foreground">Inline Keyboard (Optional)</Label>
                <div className="space-y-2 mt-2">
                  <div className="flex space-x-2">
                    <Input 
                      placeholder="Button text" 
                      className="flex-1"
                      data-testid="input-button-text"
                    />
                    <Input 
                      placeholder="Button URL or callback" 
                      className="flex-1"
                      data-testid="input-button-url"
                    />
                    <Button data-testid="button-add-button">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button variant="link" className="p-0 h-auto text-primary" data-testid="button-add-row">
                    + Add button row
                  </Button>
                </div>
              </div>
            </div>
            
            {/* Recipients & Options */}
            <div className="space-y-4">
              <div>
                <Label className="text-card-foreground">Send To</Label>
                <Select value={recipient} onValueChange={setRecipient}>
                  <SelectTrigger className="mt-2" data-testid="select-recipient">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Users</SelectItem>
                    <SelectItem value="specific">Specific User</SelectItem>
                    <SelectItem value="channel">Specific Channel</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              {recipient !== "all" && (
                <div>
                  <Label className="text-card-foreground">Recipient Details</Label>
                  <Input 
                    className="mt-2"
                    placeholder="@username or chat ID"
                    value={recipientDetails}
                    onChange={(e) => setRecipientDetails(e.target.value)}
                    data-testid="input-recipient-details"
                  />
                </div>
              )}
              
              <div className="space-y-3">
                <h4 className="font-medium text-card-foreground">Options</h4>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="silent"
                    checked={options.silent}
                    onCheckedChange={(checked) => setOptions(prev => ({ ...prev, silent: !!checked }))}
                    data-testid="checkbox-silent"
                  />
                  <Label htmlFor="silent" className="text-sm">Silent notification</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="disableWebPreview"
                    checked={options.disableWebPreview}
                    onCheckedChange={(checked) => setOptions(prev => ({ ...prev, disableWebPreview: !!checked }))}
                    data-testid="checkbox-disable-preview"
                  />
                  <Label htmlFor="disableWebPreview" className="text-sm">Disable web preview</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="schedule"
                    checked={options.schedule}
                    onCheckedChange={(checked) => setOptions(prev => ({ ...prev, schedule: !!checked }))}
                    data-testid="checkbox-schedule"
                  />
                  <Label htmlFor="schedule" className="text-sm">Schedule message</Label>
                </div>
              </div>
              
              <div className="pt-4 space-y-2">
                <Button 
                  className="w-full"
                  onClick={handleSend}
                  disabled={sendMessageMutation.isPending}
                  data-testid="button-send-message"
                >
                  <Send className="h-4 w-4 mr-2" />
                  {sendMessageMutation.isPending ? "Sending..." : "Send Message"}
                </Button>
                <Button 
                  variant="secondary" 
                  className="w-full"
                  onClick={handleSaveDraft}
                  disabled={saveDraftMutation.isPending}
                  data-testid="button-save-draft"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {saveDraftMutation.isPending ? "Saving..." : "Save as Draft"}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
