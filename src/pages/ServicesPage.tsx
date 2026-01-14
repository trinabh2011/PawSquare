import { Layout } from "@/components/layout/Layout";
import { Phone, MapPin, Star, Scissors, Heart, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import heroImage from "@/assets/hero-pets.jpg";

const services = [
  {
    id: "1",
    name: "Happy Paws Grooming",
    category: "Grooming",
    rating: 4.8,
    reviews: 124,
    location: "0.5 miles away",
    phone: "(555) 123-4567",
    description: "Professional pet grooming services including baths, haircuts, and nail trimming. Specializing in anxious pets.",
    icon: Scissors,
    image: "https://images.unsplash.com/photo-1583337115944-72c4a14f9c1c?w=400&h=300&fit=crop"
  },
  {
    id: "2",
    name: "City Vet Clinic",
    category: "Veterinary",
    rating: 4.9,
    reviews: 256,
    location: "0.8 miles away",
    phone: "(555) 987-6543",
    description: "Full-service veterinary clinic with emergency care, vaccinations, and wellness checkups.",
    icon: Stethoscope,
    image: "https://images.unsplash.com/photo-1559596348-986b580b0f25?w=400&h=300&fit=crop"
  },
  {
    id: "3",
    name: "Pawsitive Training",
    category: "Training",
    rating: 4.7,
    reviews: 89,
    location: "1.2 miles away",
    phone: "(555) 246-8135",
    description: "Positive reinforcement training for dogs of all ages and breeds. Group classes and private sessions available.",
    icon: Heart,
    image: "https://images.unsplash.com/photo-1601758225944-72c4a14f9c1c?w=400&h=300&fit=crop"
  },
  {
    id: "4",
    name: "Pet Paradise Hotel",
    category: "Boarding",
    rating: 4.6,
    reviews: 178,
    location: "2.0 miles away",
    phone: "(555) 369-2580",
    description: "Luxury pet boarding with spacious accommodations, play areas, and 24/7 supervision.",
    icon: Heart,
    image: "https://images.unsplash.com/photo-1601758225944-72c4a14f9c1c?w=400&h=300&fit=crop"
  }
];

const categoryColors = {
  "Grooming": "bg-sage/20 text-sage-dark",
  "Veterinary": "bg-primary/10 text-primary",
  "Training": "bg-amber/20 text-accent-foreground", 
  "Boarding": "bg-destructive/10 text-destructive"
};

export default function ServicesPage() {
  const [showDetails, setShowDetails] = useState<string | null>(null);
  const { toast } = useToast();

  const handleViewDetails = (serviceId: string, serviceName: string) => {
    setShowDetails(showDetails === serviceId ? null : serviceId);
    if (!showDetails) {
      toast({
        title: "Service Details",
        description: `Viewing details for ${serviceName}`,
      });
    }
  };

  const handleContact = (serviceName: string) => {
    toast({
      title: "Contact Initiated",
      description: `Contact request sent to ${serviceName}`,
    });
  };
  return (
    <Layout>
      <div className="py-8 sm:py-12 px-4">
        <div className="container mx-auto space-y-8">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-secondary-foreground text-sm">
              <Heart className="h-4 w-4" />
              <span>Local pet services</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">Pet Services</h1>
            <p className="text-muted-foreground max-w-md mx-auto">Find trusted pet care providers in your neighborhood</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map((service) => {
              const Icon = service.icon;
              return (
                <Card key={service.id} className="shadow-soft border-0 overflow-hidden hover:shadow-card transition-all duration-300">
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={service.image || heroImage} 
                      alt={service.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = heroImage;
                      }}
                    />
                    <div className="absolute top-3 left-3">
                      <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${categoryColors[service.category]}`}>
                        <Icon className="w-3 h-3" />
                        <span>{service.category}</span>
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-4 space-y-4">
                    <div>
                      <h3 className="text-lg font-bold text-foreground">{service.name}</h3>
                      <div className="flex items-center gap-4 mt-1">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-current text-amber-500" />
                          <span className="text-sm font-medium">{service.rating}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">({service.reviews} reviews)</span>
                      </div>
                    </div>
                    
                    <p className="text-foreground/90 leading-relaxed text-sm">{service.description}</p>
                    
                    {showDetails === service.id && (
                      <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                        <h4 className="font-semibold text-sm mb-2">Additional Information:</h4>
                        <ul className="text-xs text-muted-foreground space-y-1">
                          <li>• Professional and experienced staff</li>
                          <li>• Emergency services available</li>
                          <li>• Insurance accepted</li>
                          <li>• Flexible scheduling options</li>
                        </ul>
                      </div>
                    )}
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4" />
                        <span>{service.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="w-4 h-4" />
                        <span>{service.phone}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleViewDetails(service.id, service.name)}
                      >
                        {showDetails === service.id ? "Hide Details" : "View Details"}
                      </Button>
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleContact(service.name)}
                      >
                        Contact
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </Layout>
  );
}
