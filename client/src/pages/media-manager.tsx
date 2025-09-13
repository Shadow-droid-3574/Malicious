import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CloudUpload, Image, Video, File, Send, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function MediaManager() {
  const [selectedFilter, setSelectedFilter] = useState("all");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const { data: mediaFiles, isLoading } = useQuery({
    queryKey: ['/api/media'],
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/media/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Upload failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/media'] });
      toast({
        title: "Success",
        description: "File uploaded successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to upload file.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/media/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Delete failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/media'] });
      toast({
        title: "Success",
        description: "File deleted successfully!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete file.",
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const filteredFiles = mediaFiles?.filter((file: any) => {
    if (selectedFilter === "all") return true;
    return file.type === selectedFilter;
  }) || [];

  if (isLoading) {
    return <div className="fade-in">Loading media files...</div>;
  }

  return (
    <div className="fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Upload Area */}
      <div className="lg:col-span-1">
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 text-card-foreground">Upload Media</h3>
            <div 
              className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              onClick={() => fileInputRef.current?.click()}
              data-testid="upload-area"
            >
              <CloudUpload className="h-12 w-12 text-muted-foreground mb-4 mx-auto" />
              <p className="text-muted-foreground mb-2">Drag & drop files here</p>
              <p className="text-sm text-muted-foreground">or click to browse</p>
              <input 
                ref={fileInputRef}
                type="file" 
                className="hidden" 
                accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
                onChange={handleFileSelect}
                data-testid="input-file-upload"
              />
            </div>
            
            <div className="mt-4 space-y-2">
              <Button 
                className="w-full"
                onClick={() => {
                  fileInputRef.current?.setAttribute('accept', 'image/*');
                  fileInputRef.current?.click();
                }}
                data-testid="button-upload-images"
              >
                <Image className="h-4 w-4 mr-2" />
                Upload Images
              </Button>
              <Button 
                variant="secondary" 
                className="w-full"
                onClick={() => {
                  fileInputRef.current?.setAttribute('accept', 'video/*');
                  fileInputRef.current?.click();
                }}
                data-testid="button-upload-videos"
              >
                <Video className="h-4 w-4 mr-2" />
                Upload Videos
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  fileInputRef.current?.setAttribute('accept', '.pdf,.doc,.docx,.txt');
                  fileInputRef.current?.click();
                }}
                data-testid="button-upload-documents"
              >
                <File className="h-4 w-4 mr-2" />
                Upload Documents
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Media Library */}
      <div className="lg:col-span-2">
        <Card className="bg-card border-border">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Media Library</h3>
              <div className="flex items-center space-x-2">
                <Select value={selectedFilter} onValueChange={setSelectedFilter}>
                  <SelectTrigger className="w-32" data-testid="select-media-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Media</SelectItem>
                    <SelectItem value="image">Images</SelectItem>
                    <SelectItem value="video">Videos</SelectItem>
                    <SelectItem value="document">Documents</SelectItem>
                  </SelectContent>
                </Select>
                <Button 
                  variant="destructive" 
                  size="sm"
                  data-testid="button-delete-selected"
                >
                  <Trash2 className="h-4 w-4 mr-1" />
                  Delete Selected
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4" data-testid="media-grid">
              {filteredFiles.length === 0 ? (
                <div className="col-span-full text-center py-8">
                  <p className="text-muted-foreground">No media files uploaded yet</p>
                </div>
              ) : (
                filteredFiles.map((file: any) => (
                  <div key={file.id} className="relative group cursor-pointer" data-testid={`media-item-${file.id}`}>
                    {file.type === 'image' ? (
                      <div className="w-full h-24 bg-muted rounded-lg flex items-center justify-center">
                        <Image className="h-8 w-8 text-muted-foreground" />
                      </div>
                    ) : file.type === 'video' ? (
                      <div className="w-full h-24 bg-muted rounded-lg flex items-center justify-center">
                        <Video className="h-8 w-8 text-muted-foreground" />
                      </div>
                    ) : (
                      <div className="w-full h-24 bg-muted rounded-lg flex items-center justify-center">
                        <File className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center space-x-2">
                      <Button size="sm" variant="secondary" data-testid={`button-send-${file.id}`}>
                        <Send className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => deleteMutation.mutate(file.id)}
                        data-testid={`button-delete-${file.id}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 truncate">{file.originalName}</p>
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
