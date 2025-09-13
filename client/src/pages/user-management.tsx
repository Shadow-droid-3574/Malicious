import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UserPlus, Edit, Ban, UserCheck, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";

export default function UserManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const { data: users, isLoading } = useQuery({
    queryKey: ['/api/telegram-users'],
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest('PATCH', `/api/telegram-users/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/telegram-users'] });
      toast({
        title: "Success",
        description: "User updated successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update user.",
        variant: "destructive",
      });
    },
  });

  const handleStatusChange = (userId: string, newStatus: string) => {
    updateUserMutation.mutate({ 
      id: userId, 
      data: { status: newStatus }
    });
  };

  const handlePermissionChange = (userId: string, newPermission: string) => {
    updateUserMutation.mutate({ 
      id: userId, 
      data: { permissions: newPermission }
    });
  };

  const filteredUsers = users?.filter((user: any) => 
    user.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.telegramId.includes(searchQuery)
  ) || [];

  if (isLoading) {
    return <div className="fade-in">Loading users...</div>;
  }

  return (
    <div className="fade-in">
      <Card className="bg-card border-border">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-card-foreground">User Management</h3>
            <div className="flex items-center space-x-2">
              <Input 
                className="w-64"
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-users"
              />
              <Button data-testid="button-add-user">
                <UserPlus className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-card-foreground">User</th>
                  <th className="text-left py-3 px-4 font-medium text-card-foreground">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-card-foreground">Permissions</th>
                  <th className="text-left py-3 px-4 font-medium text-card-foreground">Last Active</th>
                  <th className="text-left py-3 px-4 font-medium text-card-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-8">
                      <p className="text-muted-foreground">No users found</p>
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user: any) => (
                    <tr key={user.id} className="border-b border-border" data-testid={`user-row-${user.id}`}>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-foreground font-medium">
                            {(user.firstName?.charAt(0) || user.username?.charAt(0) || 'U').toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-card-foreground" data-testid={`text-username-${user.id}`}>
                              @{user.username || user.telegramId}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {user.firstName} {user.lastName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge 
                          variant={user.status === "active" ? "default" : "destructive"}
                          className={
                            user.status === "active" ? "bg-green-500/20 text-green-400" :
                            user.status === "banned" ? "bg-red-500/20 text-red-400" :
                            "bg-gray-500/20 text-gray-400"
                          }
                          data-testid={`badge-status-${user.id}`}
                        >
                          {user.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge 
                          variant={user.permissions === "admin" ? "default" : "secondary"}
                          className={
                            user.permissions === "admin" ? "bg-purple-500/20 text-purple-400" :
                            "bg-blue-500/20 text-blue-400"
                          }
                          data-testid={`badge-permissions-${user.id}`}
                        >
                          {user.permissions}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm text-muted-foreground" data-testid={`text-last-active-${user.id}`}>
                        {user.lastActive ? new Date(user.lastActive).toLocaleString() : "Never"}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" data-testid={`button-edit-${user.id}`}>
                            <Edit className="h-4 w-4 text-muted-foreground" />
                          </Button>
                          {user.status === "banned" ? (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleStatusChange(user.id, "active")}
                              data-testid={`button-unban-${user.id}`}
                            >
                              <UserCheck className="h-4 w-4 text-green-400" />
                            </Button>
                          ) : (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleStatusChange(user.id, "banned")}
                              data-testid={`button-ban-${user.id}`}
                            >
                              <Ban className="h-4 w-4 text-destructive" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {filteredUsers.length > 0 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground" data-testid="text-user-count">
                Showing {filteredUsers.length} of {users?.length || 0} users
              </p>
              <div className="flex items-center space-x-2">
                <Button variant="secondary" size="sm" data-testid="button-previous">Previous</Button>
                <span className="px-3 py-1 bg-primary text-primary-foreground rounded text-sm">1</span>
                <Button variant="secondary" size="sm" data-testid="button-next">Next</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
