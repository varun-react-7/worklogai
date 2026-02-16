// AI Service Configuration
// This service is agnostic to the specific AI provider.
// Control the provider (Groq, OpenRouter, DeepSeek, etc.) purely via environment variables.

const AI_CONFIG = {
  apiKey: import.meta.env.VITE_AI_API_KEY,
  baseUrl: import.meta.env.VITE_AI_BASE_URL,
  model: import.meta.env.VITE_AI_MODEL,
};

export async function generateEODReport(userName: string, todayTasks: string, tomorrowTasks: string) {
  if (!AI_CONFIG.apiKey) {
    throw new Error("AI API Key is missing. Please set VITE_AI_API_KEY in .env");
  }

  const today = new Date().toLocaleDateString('en-GB').split('/').join('-');
  const tomorrow = new Date(new Date().setDate(new Date().getDate() + 1)).toLocaleDateString('en-GB').split('/').join('-');

  const prompt = `
    You are a professional assistant. Convert the following raw daily work logs into a structured, professional report with emojis.

    User: ${userName}

    ${todayTasks ? `Raw Input - Done Today:
    ${todayTasks}` : ''}

    ${tomorrowTasks ? `Raw Input - Plan for Tomorrow:
    ${tomorrowTasks}` : ''}

    Format the output strictly as follows:

    ${todayTasks ? `📌 End of Day (EOD) Update
    📅 Date: ${today}

    ✅ Completed Tasks:
    [Select a relevant emoji for each task, e.g., 🎨 for design, 🔍 for research, 💻 for coding, 🐞 for bug fixes, 📝 for documentation, 🗣️ for meetings] [Professional rephrasing of task 1]
    [Emoji] [Professional rephrasing of task 2]
    ...
    ` : ''}

    ${tomorrowTasks ? `📌 Plan of Action (POA)
    📅 Date: ${tomorrow}

    ✅ [Professional rephrasing of plan 1]
    ✅ [Professional rephrasing of plan 2]
    ...
    ` : ''}

    Keep it concise and professional. Do not add any conversational filler.
    `;

  // Construct URL - ensuring no double slashes if user puts / at end of base url
  // Some APIs need /chat/completions, others might be different, but OpenAI-compatible usually use this.
  const cleanBaseUrl = AI_CONFIG.baseUrl.replace(/\/$/, ""); 
  const url = `${cleanBaseUrl}/chat/completions`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${AI_CONFIG.apiKey}`
  };

  // Add OpenRouter-specific headers if using OpenRouter (implied by URL)
  if (cleanBaseUrl.includes('openrouter')) {
    Object.assign(headers, {
      'HTTP-Referer': window.location.origin,
      'X-Title': 'WorkLogAI'
    });
  }

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        model: AI_CONFIG.model,
        messages: [
          { role: "system", content: "You are a helpful assistant that formats work logs professionally." },
          { role: "user", content: prompt }
        ],
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = `AI API Error: ${response.status} ${response.statusText}`;
      
      try {
        // Try parsing JSON error response
        const errorJson = JSON.parse(errorText);
        if (errorJson.error?.message) {
            errorMessage += ` - ${errorJson.error.message}`;
        }
      } catch {
        // Fallback to text if JSON parse fails
        errorMessage += ` - ${errorText}`;
      }
      
      throw new Error(errorMessage);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error: any) {
    console.error("AI Generation Failed:", error);
    throw error;
  }
}
