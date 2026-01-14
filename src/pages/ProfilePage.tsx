import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  User, 
  Heart, 
  Plus, 
  Edit, 
  Camera,
  MapPin,
  Calendar,
  Star,
  Trash2,
  Settings
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { User as SupabaseUser } from "@supabase/supabase-js";

interface Pet {
  id: string;
  name: string;
  breed: string;
  age: string;
  qualities: string[];
  image?: string;
}

interface UserProfile {
  id: string;
  display_name: string;
  bio?: string;
  location?: string;
  joined_at: string;
  pets: Pet[];
}

const randomQualities = [
  "Playful", "Friendly", "Loyal", "Energetic", "Calm", "Intelligent", 
  "Affectionate", "Protective", "Curious", "Independent", "Social", "Gentle"
];

const randomBreeds = [
  "Golden Retriever", "Labrador", "German Shepherd", "Bulldog", "Poodle", "Beagle",
  "Siamese", "Persian", "Maine Coon", "British Shorthair", "Ragdoll", "Bengal"
];

export default function ProfilePage() {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    display_name: "",
    bio: "",
    location: "",
    pets: [] as Pet[]
  });
  const { toast } = useToast();

  useEffect(() => {
    // Get current user
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      
      if (user) {
        // Mock profile data - in real app, this would come from database
        const mockProfile: UserProfile = {
          id: user.id,
          display_name: user.user_metadata?.display_name || "Pet Parent",
          bio: "Passionate about creating the best community for pet lovers! 🐾",
          location: "San Francisco, CA",
          joined_at: new Date().toISOString(),
          pets: [
            {
              id: "1",
              name: "Luna",
              breed: "Golden Retriever",
              age: "3 years",
              qualities: ["Playful", "Friendly", "Loyal"],
              image: "https://images.unsplash.com/photo-1559829714-00c5d2f6c4c8?w=200&h=200&fit=crop"
            },
            {
              id: "2", 
              name: "Whiskers",
              breed: "Siamese",
              age: "2 years",
              qualities: ["Curious", "Independent", "Affectionate"],
              image: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=200&h=200&fit=crop"
            }
          ]
        };
        setProfile(mockProfile);
        setEditForm({
          display_name: mockProfile.display_name,
          bio: mockProfile.bio || "",
          location: mockProfile.location || "",
          pets: mockProfile.pets
        });
      }
    };

    getUser();
  }, []);

  const handleAddPet = () => {
    const newPet: Pet = {
      id: Date.now().toString(),
      name: "",
      breed: "",
      age: "",
      qualities: []
    };
    setEditForm({
      ...editForm,
      pets: [...editForm.pets, newPet]
    });
  };

  const handleRemovePet = (petId: string) => {
    setEditForm({
      ...editForm,
      pets: editForm.pets.filter(pet => pet.id !== petId)
    });
  };

  const handleUpdatePet = (petId: string, field: keyof Pet, value: string) => {
    const updatedPets = editForm.pets.map(pet => {
      if (pet.id === petId) {
        return { ...pet, [field]: value };
      }
      return pet;
    });
    
    setEditForm({
      ...editForm,
      pets: updatedPets
    });
  };

  const handleUpdatePetQualities = (petId: string, qualities: string[]) => {
    const updatedPets = editForm.pets.map((pet) => {
      if (pet.id === petId) {
        return { ...pet, qualities };
      }
      return pet;
    });

    setEditForm({
      ...editForm,
      pets: updatedPets,
    });
  };

  const handleSave = async () => {
    // In real app, this would save to Supabase
    toast({
      title: "Profile Updated! 🎉",
      description: "Your profile has been successfully updated."
    });
    setIsEditing(false);
  };

  const handleAddRandomQualities = (petId: string) => {
    const shuffled = [...randomQualities].sort(() => Math.random() - 0.5);
    const selectedQualities = shuffled.slice(0, 3);
    handleUpdatePetQualities(petId, selectedQualities);
  };

  return (
    <Layout>
      <div className="py-8 sm:py-12 px-4">
        <div className="container max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-10 h-10 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold text-foreground">
                  {profile?.display_name || "Pet Parent"}
                </h1>
                <p className="text-muted-foreground">
                  📍 {profile?.location || "Location not set"}
                </p>
              </div>
            </div>
            
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSave}>
                    Save Profile
                  </Button>
                </>
              ) : (
                <Button onClick={() => setIsEditing(true)}>
                  <Edit className="w-4 h-4" />
                  Edit Profile
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* About Section */}
            <Card className="shadow-soft border-0">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <User className="w-5 h-5" />
                  About Me
                </h2>
                
                {isEditing ? (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="display_name">Display Name</Label>
                      <Input
                        id="display_name"
                        value={editForm.display_name}
                        onChange={(e) => setEditForm({...editForm, display_name: e.target.value})}
                        placeholder="Your name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={editForm.bio}
                        onChange={(e) => setEditForm({...editForm, bio: e.target.value})}
                        placeholder="Tell us about yourself..."
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={editForm.location}
                        onChange={(e) => setEditForm({...editForm, location: e.target.value})}
                        placeholder="Your location"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-foreground leading-relaxed">
                      {profile?.bio || "No bio set"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Member since {profile?.joined_at ? new Date(profile.joined_at).toLocaleDateString() : "Unknown"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* My Pets Section */}
            <Card className="shadow-soft border-0 lg:col-span-2">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    My Pets
                  </h2>
                  
                  {isEditing && (
                    <Button size="sm" onClick={handleAddPet}>
                      <Plus className="w-4 h-4" />
                      Add Pet
                    </Button>
                  )}
                </div>

                <div className="space-y-4">
                  {editForm.pets.length === 0 ? (
                    <div className="text-center py-8">
                      <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">No pets added yet</p>
                      {isEditing && (
                        <Button onClick={handleAddPet} className="mt-4">
                          <Plus className="w-4 h-4" />
                          Add Your First Pet
                        </Button>
                      )}
                    </div>
                  ) : (
                    editForm.pets.map((pet, index) => (
                      <Card key={pet.id} className="border border-border/50">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            {pet.image && (
                              <div className="w-16 h-16 rounded-full overflow-hidden">
                                <img 
                                  src={pet.image} 
                                  alt={pet.name}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                            
                            <div className="flex-1 space-y-3">
                              <div className="flex items-center justify-between">
                                <h3 className="font-semibold text-foreground">Pet {index + 1}</h3>
                                {isEditing && (
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleRemovePet(pet.id)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                )}
                              </div>
                              
                              {isEditing ? (
                                <>
                                  <div className="grid grid-cols-2 gap-2">
                                    <div>
                                      <Label htmlFor={`name-${pet.id}`}>Name</Label>
                                      <Input
                                        id={`name-${pet.id}`}
                                        value={pet.name}
                                        onChange={(e) => handleUpdatePet(pet.id, "name", e.target.value)}
                                        placeholder="Pet name"
                                      />
                                    </div>
                                    <div>
                                      <Label htmlFor={`breed-${pet.id}`}>Breed</Label>
                                      <select
                                        id={`breed-${pet.id}`}
                                        value={pet.breed}
                                        onChange={(e) => handleUpdatePet(pet.id, "breed", e.target.value)}
                                        className="w-full px-3 py-2 border border-border rounded-lg bg-background"
                                      >
                                        <option value="">Select breed</option>
                                        {randomBreeds.map((breed) => (
                                          <option key={breed} value={breed}>{breed}</option>
                                        ))}
                                      </select>
                                    </div>
                                    <div>
                                      <Label htmlFor={`age-${pet.id}`}>Age</Label>
                                      <Input
                                        id={`age-${pet.id}`}
                                        value={pet.age}
                                        onChange={(e) => handleUpdatePet(pet.id, "age", e.target.value)}
                                        placeholder="Age"
                                      />
                                    </div>
                                  </div>

                                  <div>
                                    <Label>Qualities</Label>
                                    <div className="flex flex-wrap gap-2 mb-2">
                                      {pet.qualities.map((quality, qIndex) => (
                                        <span
                                          key={qIndex}
                                          className="px-3 py-1 bg-sage/20 text-sage-dark rounded-full text-sm"
                                        >
                                          {quality}
                                        </span>
                                      ))}
                                    </div>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleAddRandomQualities(pet.id)}
                                      className="w-full"
                                    >
                                      <Star className="w-4 h-4" />
                                      Random Qualities
                                    </Button>
                                  </div>
                                </> 
                              ) : (
                                <div className="space-y-2">
                                  <div className="text-sm text-muted-foreground">
                                    <span className="font-medium text-foreground">Breed:</span> {pet.breed || "—" }
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    <span className="font-medium text-foreground">Age:</span> {pet.age || "—" }
                                  </div>
                                  <div className="flex flex-wrap gap-2 pt-1">
                                    {pet.qualities.map((quality, qIndex) => (
                                      <span
                                        key={qIndex}
                                        className="px-3 py-1 bg-sage/20 text-sage-dark rounded-full text-sm"
                                      >
                                        {quality}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );

}
