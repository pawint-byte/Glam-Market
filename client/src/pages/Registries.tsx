import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Gift, Calendar, Share2, ExternalLink } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertRegistrySchema, eventTypes, type Registry } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { SEO } from "@/components/SEO";

export default function Registries() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: registries = [], isLoading } = useQuery<Registry[]>({
    queryKey: ["/api/registries"],
    enabled: isAuthenticated,
  });

  const form = useForm({
    resolver: zodResolver(insertRegistrySchema),
    defaultValues: {
      title: "",
      eventType: "Birthday Party" as const,
      eventDate: "",
      description: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: { title: string; eventType: string; eventDate?: string; description?: string }) => {
      return apiRequest("POST", "/api/registries", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/registries"] });
      setDialogOpen(false);
      form.reset();
      toast({ title: "Registry created!", description: "Your gift registry has been created." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <SEO title="Gift Registries" description="Create and manage your gift registries" />
        <Gift className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <h1 className="text-2xl font-bold mb-2">Sign in to create registries</h1>
        <p className="text-muted-foreground mb-4">Create gift registries for your special events</p>
        <Link href="/login">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <SEO title="My Gift Registries" description="Manage your gift registries for birthdays, weddings, baby showers, and more" />
      
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Gift Registries</h1>
          <p className="text-muted-foreground">Create and manage registries for your special events</p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-registry">
              <Plus className="h-4 w-4 mr-2" />
              Create Registry
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Registry</DialogTitle>
              <DialogDescription>
                Start a gift registry for your upcoming event
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Registry Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Sarah's Baby Shower" {...field} data-testid="input-registry-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="eventType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Event Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-event-type">
                            <SelectValue placeholder="Select event type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {eventTypes.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="eventDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Event Date (Optional)</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-event-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Tell your guests about your event..." 
                          {...field} 
                          data-testid="input-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={createMutation.isPending}
                  data-testid="button-submit-registry"
                >
                  {createMutation.isPending ? "Creating..." : "Create Registry"}
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="h-4 bg-muted rounded w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : registries.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Gift className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No registries yet</h3>
            <p className="text-muted-foreground mb-4">Create your first gift registry to get started</p>
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Registry
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {registries.map((registry) => (
            <Card key={registry.id} className="hover-elevate" data-testid={`registry-card-${registry.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{registry.title}</CardTitle>
                    <CardDescription>{registry.eventType}</CardDescription>
                  </div>
                  <Badge variant="secondary">{registry.shareCode}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {registry.eventDate && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    {new Date(registry.eventDate).toLocaleDateString()}
                  </div>
                )}
                {registry.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{registry.description}</p>
                )}
                <div className="flex gap-2">
                  <Link href={`/registries/${registry.id}`}>
                    <Button variant="default" size="sm" data-testid={`button-view-registry-${registry.id}`}>
                      <ExternalLink className="h-4 w-4 mr-1" />
                      Manage
                    </Button>
                  </Link>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      const url = `${window.location.origin}/registry/${registry.shareCode}`;
                      navigator.clipboard.writeText(url);
                      toast({ title: "Link copied!", description: "Share this link with your guests" });
                    }}
                    data-testid={`button-share-${registry.id}`}
                  >
                    <Share2 className="h-4 w-4 mr-1" />
                    Share
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
