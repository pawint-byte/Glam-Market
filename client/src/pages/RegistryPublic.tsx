import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gift, ExternalLink, Check, Calendar, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { SEO } from "@/components/SEO";
import { formatPrice } from "@/lib/utils";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface PublicRegistryItem {
  id: string;
  title: string;
  description?: string;
  price?: number;
  imageUrl?: string;
  externalUrl?: string;
  quantity: number;
  quantityReceived: number;
  priority: "low" | "medium" | "high";
}

interface PublicRegistry {
  id: string;
  title: string;
  eventType: string;
  eventDate?: string;
  description?: string;
  ownerName: string;
}

interface PublicRegistryData {
  registry: PublicRegistry;
  items: PublicRegistryItem[];
}

export default function RegistryPublic() {
  const { shareCode } = useParams<{ shareCode: string }>();
  const { toast } = useToast();

  const { data, isLoading, error } = useQuery<PublicRegistryData>({
    queryKey: ["/api/registry/share", shareCode],
    enabled: !!shareCode,
  });

  const markReceivedMutation = useMutation({
    mutationFn: async (itemId: string) => {
      return apiRequest("POST", `/api/registry-items/${itemId}/received`, { quantity: 1 });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/registry/share", shareCode] });
      toast({ title: "Marked as purchased!", description: "Thank you for your gift!" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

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
        <Gift className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
        <h1 className="text-2xl font-bold mb-2">Registry not found</h1>
        <p className="text-muted-foreground">This registry may have been removed or the link is incorrect.</p>
      </div>
    );
  }

  const { registry, items } = data;

  return (
    <div className="container mx-auto px-4 py-8">
      <SEO 
        title={`${registry.title} - Gift Registry`} 
        description={registry.description || `Gift registry for ${registry.eventType} by ${registry.ownerName}`} 
      />
      
      <div className="text-center mb-8">
        <Badge variant="secondary" className="mb-2">{registry.eventType}</Badge>
        <h1 className="text-3xl font-bold mb-2" data-testid="text-registry-title">{registry.title}</h1>
        <div className="flex items-center justify-center gap-4 text-muted-foreground">
          <span className="flex items-center gap-1">
            <User className="h-4 w-4" />
            {registry.ownerName}
          </span>
          {registry.eventDate && (
            <span className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(registry.eventDate).toLocaleDateString()}
            </span>
          )}
        </div>
        {registry.description && (
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">{registry.description}</p>
        )}
      </div>

      {items.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Gift className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">No items yet</h3>
            <p className="text-muted-foreground">Check back soon for gift ideas!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const isFullyReceived = item.quantityReceived >= item.quantity;
            
            return (
              <Card 
                key={item.id} 
                className={`overflow-hidden ${isFullyReceived ? 'opacity-60' : ''}`}
                data-testid={`item-card-${item.id}`}
              >
                {item.imageUrl && (
                  <div className="aspect-video bg-muted overflow-hidden relative">
                    <img 
                      src={item.imageUrl} 
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    {isFullyReceived && (
                      <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                        <Badge variant="default" className="text-lg px-4 py-2">
                          <Check className="h-5 w-5 mr-2" />
                          Purchased
                        </Badge>
                      </div>
                    )}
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
                      <span className="font-semibold text-lg">{formatPrice(item.price)}</span>
                    )}
                    <span className="text-muted-foreground">
                      {item.quantityReceived} / {item.quantity} purchased
                    </span>
                  </div>
                  
                  <div className="flex gap-2">
                    {item.externalUrl && (
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => window.open(item.externalUrl, '_blank')}
                        data-testid={`button-buy-${item.id}`}
                      >
                        <ExternalLink className="h-4 w-4 mr-1" />
                        Buy This
                      </Button>
                    )}
                    {!isFullyReceived && (
                      <Button 
                        variant="default" 
                        size="sm"
                        className="flex-1"
                        onClick={() => markReceivedMutation.mutate(item.id)}
                        disabled={markReceivedMutation.isPending}
                        data-testid={`button-mark-purchased-${item.id}`}
                      >
                        <Check className="h-4 w-4 mr-1" />
                        I Bought This
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
