import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// TF-IDF-like keyword weights for classification
const urgencyKeywords = {
  high: [
    "emergency", "dying", "blood", "bleeding", "unconscious", "not breathing",
    "seizure", "poison", "poisoned", "ate chocolate", "hit by car", "accident",
    "choking", "collapsed", "paralyzed", "can't move", "broken bone", "fracture",
    "severe pain", "screaming", "won't eat", "not eating", "vomiting blood",
    "diarrhea blood", "swollen", "bloated", "can't stand", "trouble breathing",
    "difficulty breathing", "ingested", "toxic", "bitten by snake", "bee sting allergy"
  ],
  medium: [
    "limping", "scratching", "itching", "rash", "lump", "bump", "coughing",
    "sneezing", "runny nose", "ear infection", "shaking head", "lethargic",
    "tired", "not playing", "loss of appetite", "drinking more", "urinating more",
    "diarrhea", "vomiting", "throwing up", "constipated", "eye discharge",
    "bad breath", "weight loss", "weight gain", "behavior change", "anxious",
    "aggressive", "fearful", "hiding"
  ],
  low: [
    "curious", "playful", "training", "tips", "advice", "recommend",
    "suggestion", "normal", "healthy", "happy", "energetic", "food",
    "diet", "exercise", "grooming", "bath", "nail", "teeth", "brush",
    "toy", "play", "walk", "park", "friend", "social", "breed",
    "age", "puppy", "kitten", "adopt", "new pet"
  ]
};

const categoryKeywords = {
  health: [
    "sick", "ill", "pain", "hurt", "injury", "disease", "symptom", "vet",
    "veterinarian", "medicine", "medication", "treatment", "diagnosis",
    "infection", "allergy", "condition", "blood", "surgery", "hospital"
  ],
  query: [
    "why", "what", "how", "when", "should", "can", "is it normal",
    "advice", "recommend", "suggest", "help", "question", "wonder",
    "curious", "understand", "explain"
  ],
  general: [
    "share", "story", "update", "today", "experience", "happy",
    "proud", "cute", "funny", "adorable", "love", "best friend"
  ]
};

function calculateScore(text: string, keywords: string[]): number {
  const lowerText = text.toLowerCase();
  let score = 0;
  
  for (const keyword of keywords) {
    if (lowerText.includes(keyword)) {
      // Weight by keyword length (longer = more specific = higher weight)
      score += 1 + (keyword.split(" ").length * 0.5);
    }
  }
  
  return score;
}

function classifyUrgency(text: string): { urgency: string; confidence: number } {
  const highScore = calculateScore(text, urgencyKeywords.high);
  const mediumScore = calculateScore(text, urgencyKeywords.medium);
  const lowScore = calculateScore(text, urgencyKeywords.low);
  
  const total = highScore + mediumScore + lowScore + 0.1; // avoid division by zero
  
  if (highScore > mediumScore && highScore > lowScore) {
    return { urgency: "High", confidence: Math.min(0.95, highScore / total + 0.3) };
  } else if (mediumScore > lowScore) {
    return { urgency: "Medium", confidence: Math.min(0.85, mediumScore / total + 0.2) };
  } else {
    return { urgency: "Low", confidence: Math.min(0.9, lowScore / total + 0.4) };
  }
}

function classifyCategory(text: string): string {
  const healthScore = calculateScore(text, categoryKeywords.health);
  const queryScore = calculateScore(text, categoryKeywords.query);
  const generalScore = calculateScore(text, categoryKeywords.general);
  
  if (healthScore > queryScore && healthScore > generalScore) {
    return "health";
  } else if (queryScore > generalScore) {
    return "query";
  } else {
    return "general";
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { postId, content } = await req.json();

    if (!postId || !content) {
      throw new Error("Missing postId or content");
    }

    // Perform ML-like classification
    const { urgency, confidence } = classifyUrgency(content);
    const category = classifyCategory(content);

    // Store classification in database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data, error } = await supabase
      .from("classifications")
      .insert({
        post_id: postId,
        category,
        urgency,
        confidence,
      })
      .select("id")
      .single();

    if (error) throw error;

    // Flag high urgency posts
    if (urgency === "High") {
      await supabase.from("flagged_posts").insert({
        post_id: postId,
        classification_id: data.id,
        reason: "High urgency detected - pet may need immediate attention",
      });
    }

    return new Response(
      JSON.stringify({
        classificationId: data.id,
        category,
        urgency,
        confidence,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Classification error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
