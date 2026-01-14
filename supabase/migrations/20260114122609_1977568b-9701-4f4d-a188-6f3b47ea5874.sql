-- =====================================================
-- PetCare Application Database Schema
-- =====================================================

-- 1. PROFILES TABLE (for storing user profile data)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  location TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Trigger to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data ->> 'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. POSTS TABLE
CREATE TABLE public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'Pet parent',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Posts are viewable by everyone"
  ON public.posts FOR SELECT USING (true);

CREATE POLICY "Anyone can create posts"
  ON public.posts FOR INSERT WITH CHECK (true);

-- 3. CLASSIFICATIONS TABLE
CREATE TABLE public.classifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE UNIQUE,
  category TEXT NOT NULL,
  urgency TEXT NOT NULL,
  confidence DECIMAL(5,4) NOT NULL,
  classified_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.classifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Classifications are viewable by everyone"
  ON public.classifications FOR SELECT USING (true);

CREATE POLICY "System can create classifications"
  ON public.classifications FOR INSERT WITH CHECK (true);

-- 4. AI RESPONSES TABLE
CREATE TABLE public.ai_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE UNIQUE,
  classification_id UUID NOT NULL REFERENCES public.classifications(id) ON DELETE CASCADE,
  response_text TEXT NOT NULL,
  prompt_used TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.ai_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "AI responses are viewable by everyone"
  ON public.ai_responses FOR SELECT USING (true);

CREATE POLICY "System can create AI responses"
  ON public.ai_responses FOR INSERT WITH CHECK (true);

-- 5. FLAGGED POSTS TABLE
CREATE TABLE public.flagged_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE UNIQUE,
  classification_id UUID NOT NULL REFERENCES public.classifications(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  flagged_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.flagged_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Flagged posts are viewable by everyone"
  ON public.flagged_posts FOR SELECT USING (true);

CREATE POLICY "System can create flagged posts"
  ON public.flagged_posts FOR INSERT WITH CHECK (true);

-- 6. PETS TABLE (for adoption listings)
CREATE TABLE public.pets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  species TEXT NOT NULL DEFAULT 'dog',
  breed TEXT,
  age TEXT,
  gender TEXT,
  description TEXT,
  image_url TEXT,
  location TEXT,
  personality TEXT[] DEFAULT '{}',
  adoption_status TEXT NOT NULL DEFAULT 'available',
  shelter_name TEXT,
  shelter_contact TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Pets are viewable by everyone"
  ON public.pets FOR SELECT USING (true);

-- 7. FAVORITE PETS TABLE
CREATE TABLE public.favorite_pets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, pet_id)
);

ALTER TABLE public.favorite_pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own favorites"
  ON public.favorite_pets FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can add their own favorites"
  ON public.favorite_pets FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own favorites"
  ON public.favorite_pets FOR DELETE USING (auth.uid() = user_id);

-- 8. ADOPTION INQUIRIES TABLE
CREATE TABLE public.adoption_inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  pet_id UUID NOT NULL REFERENCES public.pets(id) ON DELETE CASCADE,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.adoption_inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own inquiries"
  ON public.adoption_inquiries FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own inquiries"
  ON public.adoption_inquiries FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 9. NOTIFICATIONS TABLE
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications"
  ON public.notifications FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications"
  ON public.notifications FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications for any user"
  ON public.notifications FOR INSERT WITH CHECK (true);

-- 10. MESSAGES TABLE (for playdates messaging)
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own messages"
  ON public.messages FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can send messages"
  ON public.messages FOR INSERT WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update their received messages"
  ON public.messages FOR UPDATE USING (auth.uid() = receiver_id);

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- 11. EVENTS TABLE
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  event_date TIMESTAMP WITH TIME ZONE NOT NULL,
  image_url TEXT,
  organizer_name TEXT,
  max_attendees INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Events are viewable by everyone"
  ON public.events FOR SELECT USING (true);

-- 12. EVENT REGISTRATIONS TABLE
CREATE TABLE public.event_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, event_id)
);

ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own registrations"
  ON public.event_registrations FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can register for events"
  ON public.event_registrations FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can cancel their registrations"
  ON public.event_registrations FOR DELETE USING (auth.uid() = user_id);

-- 13. SERVICES TABLE
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT,
  price_range TEXT,
  location TEXT,
  provider_name TEXT,
  rating DECIMAL(2,1),
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Services are viewable by everyone"
  ON public.services FOR SELECT USING (true);

-- 14. BOOKINGS TABLE
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  booking_date TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own bookings"
  ON public.bookings FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own bookings"
  ON public.bookings FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own bookings"
  ON public.bookings FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can cancel their own bookings"
  ON public.bookings FOR DELETE USING (auth.uid() = user_id);

-- 15. FAVORITE POSTS TABLE
CREATE TABLE public.favorite_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, post_id)
);

ALTER TABLE public.favorite_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own favorite posts"
  ON public.favorite_posts FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can add favorite posts"
  ON public.favorite_posts FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can remove favorite posts"
  ON public.favorite_posts FOR DELETE USING (auth.uid() = user_id);

-- 16. Update timestamps function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Add update triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pets_updated_at
  BEFORE UPDATE ON public.pets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_adoption_inquiries_updated_at
  BEFORE UPDATE ON public.adoption_inquiries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 17. SEED DATA FOR PETS
INSERT INTO public.pets (name, species, breed, age, gender, description, image_url, location, personality, adoption_status, shelter_name, shelter_contact) VALUES
('Luna', 'dog', 'Border Collie', '2 years', 'Female', 'Luna is an energetic and intelligent Border Collie who loves to play fetch and go on long walks. She is great with children and other dogs.', 'https://images.unsplash.com/photo-1503256207526-0d5d80fa2f47?w=800', 'Downtown Area', ARRAY['Energetic', 'Playful', 'Loves fetch'], 'available', 'Happy Paws Shelter', 'happypaws@example.com'),
('Oliver', 'cat', 'Maine Coon', '4 years', 'Male', 'Oliver is a gentle giant who loves to cuddle. He is an indoor cat who enjoys lounging by the window and watching birds.', 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800', 'Eastside', ARRAY['Gentle', 'Indoor cat', 'Cuddly'], 'available', 'Feline Friends', 'felinefriends@example.com'),
('Charlie', 'dog', 'French Bulldog', '1 year', 'Male', 'Charlie is a friendly French Bulldog who gets along with everyone. He is small but full of personality!', 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800', 'Midtown', ARRAY['Friendly', 'Small dog friendly', 'Loves treats'], 'available', 'Happy Paws Shelter', 'happypaws@example.com'),
('Milo', 'dog', 'Labrador Mix', '3 years', 'Male', 'Milo is a calm and well-trained Labrador mix. He is great with kids and loves belly rubs.', 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800', 'Northside', ARRAY['Calm', 'Good with kids', 'Trained'], 'available', 'Rescue Ranch', 'rescueranch@example.com'),
('Bella', 'dog', 'Golden Retriever', '5 years', 'Female', 'Bella is a sweet Golden Retriever who loves swimming and outdoor adventures. She is very loyal and affectionate.', 'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800', 'Lakeside', ARRAY['Sweet', 'Loves swimming', 'Loyal'], 'available', 'Golden Hearts Rescue', 'goldenhearts@example.com'),
('Whiskers', 'cat', 'Persian', '2 years', 'Female', 'Whiskers is a beautiful Persian cat with a calm demeanor. She loves being brushed and pampered.', 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800', 'Westside', ARRAY['Calm', 'Loves grooming', 'Quiet'], 'available', 'Feline Friends', 'felinefriends@example.com');

-- 18. SEED DATA FOR EVENTS
INSERT INTO public.events (title, description, location, event_date, organizer_name, max_attendees) VALUES
('Dog Park Meetup', 'Join us for a fun afternoon at the local dog park! All friendly dogs welcome.', 'Central Dog Park', now() + interval '3 days', 'PawSquare Community', 50),
('Cat Cafe Social', 'Enjoy coffee and cuddles with our resident cats. A portion of proceeds goes to local shelters.', 'Whiskers Cat Cafe', now() + interval '5 days', 'Whiskers Cafe', 20),
('Pet Photography Workshop', 'Learn tips and tricks for taking amazing photos of your furry friends!', 'Community Center Room B', now() + interval '7 days', 'Pet Pics Pro', 15),
('Adoption Day Fair', 'Meet adoptable pets from local shelters. Find your new best friend!', 'City Plaza', now() + interval '10 days', 'Happy Paws Shelter', 100);

-- 19. SEED DATA FOR SERVICES
INSERT INTO public.services (name, category, description, price_range, location, provider_name, rating) VALUES
('Premium Dog Grooming', 'Grooming', 'Full grooming service including bath, haircut, nail trim, and ear cleaning.', '$50-$100', 'Downtown Pet Spa', 'Pampered Paws Spa', 4.8),
('Cat Boarding', 'Boarding', 'Comfortable boarding for cats with daily playtime and individual attention.', '$30-$50/night', 'Feline Haven', 'Whisker Inn', 4.6),
('Dog Walking Service', 'Walking', 'Daily dog walking services with GPS tracking and photo updates.', '$20-$35/walk', 'Citywide', 'Happy Trails Walking', 4.9),
('Pet Sitting at Home', 'Sitting', 'In-home pet sitting to keep your pet comfortable in their own environment.', '$40-$60/day', 'Your Home', 'Trusted Sitters Co', 4.7),
('Veterinary Checkup', 'Veterinary', 'Comprehensive health checkups and vaccinations for all pets.', '$75-$150', 'Pet Health Clinic', 'Dr. Sarah Vet Care', 4.9);