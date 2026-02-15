const AI_PROVIDER = import.meta.env.VITE_AI_PROVIDER || 'groq';

// Provider configuration similar to your other project
const PROVIDER_CONFIG = {
  groq: {
    name: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    apiKey: import.meta.env.VITE_AI_API_KEY, // Keeping your current env var name
    defaultModel: 'llama-3.3-70b-versatile',
    models: ['llama-3.3-70b-versatile', 'mixtral-8x7b-32768', 'gemma-2-9b-it']
  },
  openrouter: {
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    apiKey: import.meta.env.VITE_AI_API_KEY,
    defaultModel: 'meta-llama/llama-3-8b-instruct:free',
    models: ['meta-llama/llama-3-8b-instruct:free']
  }
};

export async function generateEODReport(userName: string, todayTasks: string, tomorrowTasks: string) {
  const normalizedProvider = AI_PROVIDER?.toLowerCase().trim() as keyof typeof PROVIDER_CONFIG;
  const config = PROVIDER_CONFIG[normalizedProvider];

  if (!config) {
    throw new Error(`Unsupported AI Provider: ${AI_PROVIDER}`);
  }

  if (!config.apiKey) {
    throw new Error(`AI API Key is missing for ${config.name}. Please set VITE_AI_API_KEY in .env`);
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

  // Construct URL - appending /chat/completions to the base URL
  const url = `${config.baseUrl}/chat/completions`;

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${config.apiKey}`
  };

  // Add extra headers for OpenRouter if needed
  if (normalizedProvider === 'openrouter') {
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
        model: config.defaultModel,
        messages: [
          { role: "system", content: "You are a helpful assistant that formats work logs professionally." },
          { role: "user", content: prompt }
        ],
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`AI API Error (${config.name}): ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error: any) {
    console.error("AI Generation Failed:", error);
    throw error;
  }
}
