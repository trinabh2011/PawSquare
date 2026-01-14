import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { X, Play, Heart, Users, MessageCircle, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface TutorialPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const tutorialSteps = [
  {
    title: "Welcome to PawSquare! 🐾",
    description: "Let's take a quick tour of your new favorite pet community platform.",
    icon: Sparkles,
    tips: ["Click the bell icon to see notifications", "Use the search bar to find pets", "Join events to meet other pet parents"]
  },
  {
    title: "Connect & Share",
    description: "Share your pet experiences and connect with other pet lovers in your area.",
    icon: Users,
    tips: ["Like posts to show appreciation", "Comment on posts to help others", "Share your own pet photos"]
  },
  {
    title: "Get Expert Help",
    description: "Our AI-powered PawBot is here to help with all your pet questions.",
    icon: MessageCircle,
    tips: ["Ask about health issues", "Get training advice", "Learn about nutrition", "24/7 availability"]
  },
  {
    title: "Find Your Match",
    description: "Browse adorable pets looking for their forever homes.",
    icon: Heart,
    tips: ["Filter by breed and age", "Save your favorites", "Contact shelters directly"]
  }
];

export default function TutorialPopup({ isOpen, onClose }: TutorialPopupProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  // Auto-close after 10 seconds of inactivity
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, 10000); // 10 seconds

      const activityTimer = setInterval(() => {
        setIsPlaying(true);
        setTimeout(() => setIsPlaying(false), 2000); // 2 seconds
      }, 5000); // Every 5 seconds

      return () => {
        clearTimeout(timer);
        clearInterval(activityTimer);
      };
    }
  }, [isOpen, onClose]);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handlePlayDemo = () => {
    setIsPlaying(true);
    setTimeout(() => setIsPlaying(false), 3000); // 3 seconds
  };

  if (!isOpen) return null;

  const step = tutorialSteps[currentStep];
  const StepIcon = step.icon;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md mx-auto shadow-elevated border-0">
        <CardContent className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-foreground">Quick Tutorial</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Progress */}
          <div className="flex items-center gap-2 mb-6">
            {tutorialSteps.map((_, index) => (
              <div
                key={index}
                className={cn(
                  "w-2 h-2 rounded-full transition-all duration-300",
                  index === currentStep ? "bg-primary" : "bg-muted"
                )}
              />
            ))}
          </div>

          {/* Content */}
          <div className="text-center space-y-6">
            {/* Icon */}
            <div className={cn(
              "w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center transition-all duration-500",
              isPlaying && "scale-110"
            )}>
              <StepIcon className="w-8 h-8 text-primary" />
            </div>

            {/* Title & Description */}
            <div className="space-y-3 animate-fade-in">
              <h3 className="text-2xl font-bold text-foreground mb-2">
                {step.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed max-w-sm mx-auto">
                {step.description}
              </p>
            </div>

            {/* Tips */}
            <div className="bg-muted/50 rounded-xl p-4">
              <h4 className="font-semibold text-sm mb-3 text-foreground">💡 Pro Tips:</h4>
              <ul className="text-sm text-muted-foreground space-y-2">
                {step.tips.map((tip, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary/10 flex items-center justify-center">
                      <Play className="w-3 h-3 text-primary" />
                    </div>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Demo Button */}
            <div className="bg-gradient-to-r from-primary to-accent p-4 rounded-xl">
              <Button
                onClick={handlePlayDemo}
                disabled={isPlaying}
                className="w-full text-lg font-semibold"
              >
                {isPlaying ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white/60 animate-spin rounded-full" />
                    Playing Demo...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Try Interactive Demo
                  </>
                )}
              </Button>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between pt-4">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className="gap-2"
              >
                Previous
              </Button>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                Step {currentStep + 1} of {tutorialSteps.length}
              </div>

              <Button
                onClick={handleNext}
                disabled={currentStep === tutorialSteps.length - 1}
                className="gap-2"
              >
                {currentStep === tutorialSteps.length - 1 ? "Get Started" : "Next"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
