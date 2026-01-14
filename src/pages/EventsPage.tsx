import { Layout } from "@/components/layout/Layout";
import { Calendar, MapPin, Users, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import heroImage from "@/assets/hero-pets.jpg";

const events = [
  {
    id: "1",
    title: "Dog Park Meetup",
    date: "2026-01-20",
    time: "10:00 AM",
    location: "Central Park Dog Park",
    attendees: 24,
    description: "Join us for a fun morning at the dog park! Great for socialization and exercise.",
    image: "https://images.unsplash.com/photo-1559829714-00c5d2f6c4c8?w=400&h=200&fit=crop"
  },
  {
    id: "2", 
    title: "Cat Café Social",
    date: "2026-01-22",
    time: "2:00 PM",
    location: "Purrfect Cat Café",
    attendees: 15,
    description: "Bring your feline friends for a relaxed afternoon at our cat-friendly café.",
    image: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400&h=200&fit=crop"
  },
  {
    id: "3",
    title: "Pet Adoption Fair",
    date: "2026-01-25", 
    time: "11:00 AM",
    location: "Community Center",
    attendees: 85,
    description: "Meet adorable pets looking for their forever homes. Adoption applications on-site!",
    image: "https://images.unsplash.com/photo-1601758225944-72c4a14f9c1c?w=400&h=200&fit=crop"
  },
  {
    id: "4",
    title: "Pet Training Workshop",
    date: "2026-01-27",
    time: "3:00 PM", 
    location: "Pet Training Center",
    attendees: 12,
    description: "Learn basic training techniques from professional trainers. All pets welcome!",
    image: "https://images.unsplash.com/photo-1583337115943-ef5d26251f13?w=400&h=200&fit=crop"
  }
];

export default function EventsPage() {
  const [joinedEvents, setJoinedEvents] = useState<string[]>([]);
  const { toast } = useToast();

  const handleJoinEvent = (eventId: string, eventTitle: string) => {
    if (joinedEvents.includes(eventId)) {
      toast({
        title: "Already Joined",
        description: `You have already joined ${eventTitle}`,
      });
      return;
    }

    setJoinedEvents([...joinedEvents, eventId]);
    toast({
      title: "Event Joined! 🎉",
      description: `You have successfully joined ${eventTitle}`,
    });
  };
  return (
    <Layout>
      <div className="py-8 sm:py-12 px-4">
        <div className="container mx-auto space-y-8">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm">
              <Calendar className="h-4 w-4" />
              <span>Upcoming events</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground">Pet Events</h1>
            <p className="text-muted-foreground max-w-md mx-auto">Join local pet events and meetups in your area</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events.map((event) => (
              <Card key={event.id} className="shadow-soft border-0 overflow-hidden hover:shadow-card transition-all duration-300">
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={event.image || heroImage} 
                    alt={event.title}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = heroImage;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/50 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-lg font-bold text-foreground">{event.title}</h3>
                    <p className="text-sm text-muted-foreground">{event.date} at {event.time}</p>
                  </div>
                </div>
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>{event.location}</span>
                  </div>
                  <p className="text-foreground/90 leading-relaxed">{event.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>{event.attendees} attending</span>
                    </div>
                    <Button 
                    size="sm" 
                    onClick={() => handleJoinEvent(event.id, event.title)}
                    className={joinedEvents.includes(event.id) ? "bg-green-600 hover:bg-green-700" : ""}
                  >
                    {joinedEvents.includes(event.id) ? "Joined ✓" : "Join Event"}
                  </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
