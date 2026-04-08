import type { GeneratedFit } from '../types'

const VITE_GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY

function newId() {
  return crypto.randomUUID()
}

export async function generateNewVibes(gender: string = 'any'): Promise<GeneratedFit[]> {
  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${VITE_GROQ_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama3-8b-8192",
        messages: [{
          role: "user",
          content: `Generate 3 extremely fresh, modern Gen-Z style outfit recommendations tailored specifically for a ${gender} fashion context. E.g., Opium Core, Y2K Cyber, Gorpcore, Blockette, Acubi. Return a JSON object with a single key 'fits' containing a list of exactly 3 objects. Each object must have: 'title' (short name of outfit), 'vibe' (2-3 word vibe), and 'prompt' (a very detailed prompt for DALL-E 3 to produce a realistic, full-body high-fashion portrait of a diverse young ${gender} model wearing this exact outfit in a matching cool environment).`
        }],
        temperature: 0.9,
        response_format: { type: "json_object" }
      })
    })

    if (!res.ok) {
      console.error("Groq generation failed", res.status, await res.text())
      throw new Error("Failed Groq API Call")
    }

    const data = await res.json()
    const content = data.choices?.[0]?.message?.content || '{"fits":[]}'
    const parsed = JSON.parse(content)

    const fits = parsed.fits || []
    
    if (fits.length === 0) {
        throw new Error("Empty fits returned.")
    }

    // Map the textual prompt from Groq to our proxy for OpenAI DALL-E 3 image generation.
    const imagePromises = fits.map(async (item: any) => {
        let imageUrl = '';
        try {
            const apiBase = import.meta.env.VITE_API_BASE ?? ''
            const imageRes = await fetch(`${apiBase}/api/generate-image`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    prompt: String(item.prompt) + ", photorealistic high fashion portrait, highly detailed"
                })
            });
            
            if (!imageRes.ok) {
               console.error("OpenAI Dall-E proxy error:", await imageRes.text());
               throw new Error("OpenAI proxy generation error");
            }
            const imgData = await imageRes.json();
            imageUrl = imgData.url;
        } catch (err) {
            console.error("Failed to generate image from prompt via proxy", err);
            // Fallback just in case
            imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(item.prompt)}?width=400&height=600&nologo=true`;
        }

        return {
            id: newId(),
            title: String(item.title || 'Fresh Look'),
            vibe: String(item.vibe || 'new aesthetic'),
            imageUrl
        };
    });

    return await Promise.all(imagePromises);

  } catch (e) {
    console.error('Failed to generate image vibes', e)
    const fallbackPrompt = "A full body cinematic fashion photo of a person wearing Y2K cyberpunk streetwear, neon accents"
    return [
      {
        id: newId(),
        title: 'Y2K Cyber',
        vibe: 'futuristic streetwear',
        imageUrl: `https://image.pollinations.ai/prompt/${encodeURIComponent(fallbackPrompt)}?width=400&height=600&nologo=true`
      }
    ]
  }
}
