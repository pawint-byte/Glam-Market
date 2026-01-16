import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, ArrowLeft, Gift, Trash2, ExternalLink, Share2, Copy, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertRegistryItemSchema, type Registry, type RegistryItem } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { SEO } from "@/components/SEO";
import { formatPrice } from "@/lib/utils";

interface RegistryData {
  registry: Registry;
  items: RegistryItem[];
}

export default function RegistryDetail() {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const { data, isLoading, error } = useQuery<RegistryData>({
    queryKey: ["/api/registries", id],
    enabled: isAuthenticated && !!id,
  });

  const form = useForm({
    resolver: zodResolver(insertRegistryItemSchema),
    defaultValues: {
      title: "",
      description: "",
      price: undefined as number | undefined,
      imageUrl: "",
      externalUrl: "",
      quantity: 1,
      priority: "medium" as const,
    },
  });

  const addItemMutation = useMutation({
    mutationFn: async (itemData: { title: string; description?: string; price?: number; imageUrl?: string; externalUrl?: string; quantity?: number; priority?: string }) => {
      return apiRequest("POST", `/api/registries/${id}/items`, itemData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/registries", id] });
      setAddItemOpen(false);
      form.reset();
      toast({ title: "Item added!", description: "The item has been added to your registry." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (itemId: string) => {
      return apiRequest("DELETE", `/api/registry-items/${itemId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/registries", id] });
      toast({ title: "Item deleted", description: "The item has been removed from your registry." });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <SEO title="Registry" description="View gift registry" />
        <Gift className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <h1 className="text-2xl font-bold mb-2">Sign in to view this registry</h1>
        <Link href="/login">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4" />
          <div className="h-4 bg-muted rounded w-1/2" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-muted rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <SEO title="Registry Not Found" description="The registry could not be found" />
        <h1 className="text-2xl font-bold mb-2">Registry not found</h1>
        <Link href="/registries">
          <Button>Back to Registries</Button>
        </Link>
      </div>
    );
  }

  const { registry, items } = data;
  const shareUrl = `${window.location.origin}/registry/${registry.shareCode}`;

  return (
    <div className="container mx-auto px-4 py-8">
      <SEO 
        title={`${registry.title} - Gift Registry`} 
        description={registry.description || `Gift registry for ${registry.eventType}`} 
      />
      
      <Link href="/registries" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Registries
      </Link>

      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold" data-testid="text-registry-title">{registry.title}</h1>
            <Badge variant="secondary">{registry.eventType}</Badge>
          </div>
          {registry.eventDate && (
            <p className="text-muted-foreground mt-1">
              Event Date: {new Date(registry.eventDate).toLocaleDateString()}
            </p>
          )}
          {registry.description && (
            <p className="text-muted-foreground mt-2">{registry.description}</p>
          )}
        </div>
        
        <div className="flex gap-2">
          <Dialog open={shareOpen} onOpenChange={setShareOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-share-registry">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Share Your Registry</DialogTitle>
                <DialogDescription>
                  Share this link with your guests so they can view your wishlist
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Input value={shareUrl} readOnly data-testid="input-share-url" />
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      navigator.clipboard.writeText(shareUrl);
                      toast({ title: "Copied!", description: "Link copied to clipboard" });
                    }}
                    data-testid="button-copy-link"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => {
                      window.open(`mailto:?subject=${encodeURIComponent(`Check out my ${registry.eventType} registry!`)}&body=${encodeURIComponent(`I've created a gift registry for my ${registry.eventType}. Check it out: ${shareUrl}`)}`);
                    }}
                    data-testid="button-share-email"
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  Share Code: <span className="font-mono font-bold">{registry.shareCode}</span>
                </p>
              </div>
            </DialogContent>
          </Dialog>
          
          <Dialog open={addItemOpen} onOpenChange={setAddItemOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-item">
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Add Item to Registry</DialogTitle>
                <DialogDescription>
                  Add a gift item you'd like to receive
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit((data) => addItemMutation.mutate(data))} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Item Name</FormLabel>
                        <FormControl>
                          <Input placeholder="KitchenAid Mixer" {...field} data-testid="input-item-title" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price (Optional)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="99.99" 
                              {...field}
                              onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                              data-testid="input-item-price"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantity</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="1" 
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                              data-testid="input-item-quantity"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={form.control}
                    name="externalUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Link (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="https://amazon.com/..." 
                            {...field} 
                            data-testid="input-item-url"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="imageUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Image URL (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="https://..." 
                            {...field}
                            data-testid="input-item-image"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-priority">
                              <SelectValue placeholder="Select priority" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="high">High - Really want this!</SelectItem>
                            <SelectItem value="medium">Medium - Would be nice</SelectItem>
                            <SelectItem value="low">Low - Optional</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Color preference, size, or other details..." 
                            {...field}
                            data-testid="input-item-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={addItemMutation.isPending}
                    data-testid="button-submit-item"
                  >
                    {addItemMutation.isPending ? "Adding..." : "Add Item"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {items.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Gift className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No items yet</h3>
            <p className="text-muted-foreground mb-4">Add items you'd like to receive as gifts</p>
            <Button onClick={() => setAddItemOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="overflow-hidden" data-testid={`item-card-${item.id}`}>
              {item.imageUrl && (
                <div className="aspect-video bg-muted overflow-hidden">
                  <img 
                    src={item.imageUrl} 
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-base">{item.title}</CardTitle>
                  <Badge 
                    variant={item.priority === "high" ? "destructive" : item.priority === "medium" ? "default" : "secondary"}
                  >
                    {item.priority}
                  </Badge>
                </div>
                {item.description && (
                  <CardDescription>{item.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  {item.price && (
                    <span className="font-semibold">{formatPrice(item.price)}</span>
                  )}
                  <span className="text-muted-foreground">
                    {item.quantityReceived} / {item.quantity} received
                  </span>
                </div>
                
                <div className="flex gap-2">
                  {item.externalUrl && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => window.open(item.externalUrl, '_blank')}
                      data-testid={`button-view-item-${item.id}`}
                    >
                      <ExternalLink className="h-4 w-4 mr-1" />
                      View
                    </Button>
                  )}
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => deleteItemMutation.mutate(item.id)}
                    disabled={deleteItemMutation.isPending}
                    data-testid={`button-delete-item-${item.id}`}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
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
