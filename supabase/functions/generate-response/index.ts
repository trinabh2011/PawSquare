import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function buildPrompt(content: string, category: string, urgency: string): string {
  const baseContext = `You are PawBot, a friendly and supportive AI assistant for pet parents. You provide calm, caring, and helpful guidance about pet care. You NEVER diagnose conditions or replace veterinary advice. You speak warmly and reassuringly.`;

  const urgencyContext = {
    High: `The pet parent has described something that may be urgent. Be supportive but firmly encourage them to seek veterinary care promptly. Do not cause panic, but emphasize the importance of professional evaluation.`,
    Medium: `The pet parent has a concern that warrants attention but isn't immediately critical. Provide helpful guidance while suggesting they monitor the situation and consult a vet if it persists or worsens.`,
    Low: `The pet parent is sharing something that seems routine or is asking for general advice. Be friendly, informative, and encouraging.`,
  };

  const categoryContext = {
    health: `Focus on providing supportive health-related guidance. Remember you cannot diagnose - only provide general information and always recommend consulting a veterinarian for medical concerns.`,
    query: `The pet parent is asking a question. Provide a helpful, informative response based on general pet care knowledge.`,
    general: `The pet parent is sharing something about their pet. Be warm, engaging, and supportive in your response.`,
  };

  return `${baseContext}

${urgencyContext[urgency as keyof typeof urgencyContext] || urgencyContext.Low}

${categoryContext[category as keyof typeof categoryContext] || categoryContext.general}

IMPORTANT RULES:
1. Keep your response concise (2-4 sentences)
2. Never use medical jargon
3. Always be empathetic and supportive
4. For ANY health concern, suggest consulting a veterinarian
5. Never claim to diagnose or provide treatment plans
6. Use warm, friendly language appropriate for worried pet parents
7. Include a practical tip or next step when appropriate

Pet parent's message: "${content}"

Respond as PawBot:`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { postId, classificationId, content, category, urgency } = await req.json();

    if (!postId || !classificationId || !content) {
      throw new Error("Missing required fields");
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const prompt = buildPrompt(content, category, urgency);

    // Call Lovable AI Gateway
    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: prompt },
          { role: "user", content: content },
        ],
        max_tokens: 300,
        temperature: 0.7,
      }),
    });

    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        throw new Error("Rate limit exceeded. Please try again in a moment.");
      }
      if (aiResponse.status === 402) {
        throw new Error("Service temporarily unavailable.");
      }
      const errorText = await aiResponse.text();
      console.error("AI Gateway error:", aiResponse.status, errorText);
      throw new Error("Failed to generate response");
    }

    const aiData = await aiResponse.json();
    const responseText = aiData.choices?.[0]?.message?.content || 
      "I'm here to help! It sounds like you care deeply about your pet. If you have any concerns about their health, please don't hesitate to reach out to your veterinarian.";

    // Store the response in database
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { error } = await supabase.from("ai_responses").insert({
      post_id: postId,
      classification_id: classificationId,
      response_text: responseText,
      prompt_used: prompt,
    });

    if (error) throw error;

    return new Response(
      JSON.stringify({
        response: responseText,
        promptUsed: prompt,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Response generation error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
