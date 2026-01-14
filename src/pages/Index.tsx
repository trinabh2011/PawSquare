import { useEffect, useState } from "react";
import { Bot, Dog, MapPin, Heart, Calendar, Users, Search, PawPrint } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { GetStarted } from "@/components/GetStarted";
import heroImage from "@/assets/hero-pets.jpg";

const Index = () => {
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    const completed = localStorage.getItem("pawsquare-onboarding-complete");
    if (!completed) setShowOnboarding(true);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <Dialog open={showOnboarding} onOpenChange={setShowOnboarding}>
        <DialogContent
          className="max-w-3xl border-0 bg-transparent p-0 shadow-none"
          onEscapeKeyDown={(e) => e.preventDefault()}
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          <GetStarted isModal onComplete={() => setShowOnboarding(false)} />
        </DialogContent>
      </Dialog>
      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <img src={heroImage} alt="Happy pets and families" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/80 to-background/40" />
          </div>
          
          <div className="container relative mx-auto px-4 py-20 lg:py-32">
            <div className="max-w-2xl space-y-8 animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-sage/20 text-sage-dark px-4 py-2 rounded-full text-sm font-medium">
                <MapPin className="w-4 h-4" />
                Your neighborhood pet community
              </div>

              <h1 className="text-4xl lg:text-6xl font-display font-extrabold leading-tight">
                Where Pet Parents{" "}
                <span className="text-gradient-warm">Come Together</span>
              </h1>

              <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
                Join your local pet community. Find playdates, share recommendations,
                reunite lost pets, and connect with fellow pet lovers in your neighborhood.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link to="/auth">
                  <Button className="btn-primary-gradient h-12 px-8 text-base rounded-xl">
                    <Dog className="w-5 h-5" />
                    Join the Pack
                  </Button>
                </Link>
                <Link to="/community">
                  <Button variant="outline" className="h-12 px-8 text-base rounded-xl">
                    <Users className="w-5 h-5" />
                    Explore Community
                  </Button>
                </Link>
              </div>

              <div className="flex gap-8 pt-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">2,400+</div>
                  <div className="text-sm text-muted-foreground">Pet Parents</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-secondary-foreground">850+</div>
                  <div className="text-sm text-muted-foreground">Pets Reunited</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent-foreground">120+</div>
                  <div className="text-sm text-muted-foreground">Weekly Events</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="py-12 px-4">
          <div className="container mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { icon: PawPrint, label: "Create Post", desc: "Share with community", href: "/share", color: "bg-primary/10 text-primary" },
                { icon: Search, label: "Find Playmate", desc: "Match with nearby pets", href: "/community", color: "bg-sage/20 text-sage-dark" },
                { icon: Calendar, label: "Browse Events", desc: "Local pet meetups", href: "/events", color: "bg-amber/20 text-accent-foreground" },
                { icon: Heart, label: "Adopt a Pet", desc: "Find your new friend", href: "/adoption", color: "bg-destructive/10 text-destructive" },
              ].map((action) => (
                <Link key={action.label} to={action.href} className={`${action.color} p-4 rounded-2xl transition-all hover:scale-[1.02] shadow-soft`}>
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-card flex items-center justify-center shadow-sm">
                      <action.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold">{action.label}</div>
                      <div className="text-sm opacity-80">{action.desc}</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      
      <Link to="/share">
        <Button className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg z-40 btn-primary-gradient" size="icon">
          <Bot className="w-6 h-6" />
        </Button>
      </Link>
    </div>
  );
};

export default Index;
