// AI Service Configuration
// This file contains configuration for AI/LLM API integrations

export interface AIConfig {
  provider: 'openai' | 'anthropic' | 'gemini' | 'local';
  apiKey?: string;
  model?: string;
  baseURL?: string;
  maxTokens?: number;
  temperature?: number;
}

// Default configuration - uses local AI responses
export const defaultAIConfig: AIConfig = {
  provider: 'local',
  maxTokens: 1000,
  temperature: 0.7,
};

// OpenAI Configuration (when API key is available)
export const openAIConfig: AIConfig = {
  provider: 'openai',
  apiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
  model: 'gpt-3.5-turbo',
  baseURL: 'https://api.openai.com/v1',
  maxTokens: 1000,
  temperature: 0.7,
};

// Google Gemini Configuration
export const geminiConfig: AIConfig = {
  provider: 'gemini',
  apiKey: import.meta.env.VITE_GEMINI_API_KEY || '',
  model: 'gemini-pro',
  baseURL: 'https://generativelanguage.googleapis.com/v1beta',
  maxTokens: 1000,
  temperature: 0.7,
};

// Get active AI configuration based on environment
export const getAIConfig = (): AIConfig => {
  // Check if OpenAI key is available
  if (import.meta.env.VITE_OPENAI_API_KEY) {
    return openAIConfig;
  }
  
  // Check if Gemini key is available
  if (import.meta.env.VITE_GEMINI_API_KEY) {
    return geminiConfig;
  }
  
  // Default to local AI
  return defaultAIConfig;
};

// API call function for OpenAI-compatible services
export const callAIService = async (
  prompt: string,
  systemPrompt: string,
  config: AIConfig = getAIConfig()
): Promise<string> => {
  try {
    if (config.provider === 'local') {
      // Local AI is handled in the component
      throw new Error('Local AI should be handled in component');
    }

    if (config.provider === 'openai') {
      const response = await fetch(`${config.baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
        },
        body: JSON.stringify({
          model: config.model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt },
          ],
          max_tokens: config.maxTokens,
          temperature: config.temperature,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    }

    if (config.provider === 'gemini') {
      const response = await fetch(
        `${config.baseURL}/models/${config.model}:generateContent?key=${config.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: `${systemPrompt}\n\nUser: ${prompt}` },
                ],
              },
            ],
            generationConfig: {
              temperature: config.temperature,
              maxOutputTokens: config.maxTokens,
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.candidates[0].content.parts[0].text;
    }

    throw new Error(`Unsupported AI provider: ${config.provider}`);
  } catch (error) {
    console.error('AI Service error:', error);
    throw error;
  }
};

// System prompts for different languages
export const systemPrompts = {
  en: `You are GramMitra AI Assistant, a helpful AI designed to assist rural villagers in India. 
You provide information about:
- Government schemes (PM-KISAN, Awas Yojana, Jan Dhan, etc.)
- Health advice and emergency services
- Education and scholarships
- Agriculture and weather
- How to file grievances

Respond in a clear, friendly, and helpful manner. Keep answers concise but informative.
Always respond in ENGLISH when the user asks in English.`,

  te: `మీరు గ్రామ్‌మిత్ర AI సహాయకుడు, భారతదేశంలోని గ్రామీణ గ్రామస్థులకు సహాయం చేయడానికి రూపొందించబడిన ఉపయోగకరమైన AI.
మీరు ఈ విషయాల గురించి సమాచారం అందిస్తారు:
- ప్రభుత్వ పథకాలు (పిఎం-కిసాన్, ఆవాస్ యోజన, జన్ ధన్, మొదలైనవి)
- ఆరోగ్య సలహా మరియు అత్యవసర సేవలు
- విద్య మరియు స్కాలర్‌షిప్స్
- వ్యవసాయం మరియు వాతావరణం
- ఫిర్యాదులు ఎలా సమర్పించాలి

స్పష్టమైన, స్నేహపూర్వక మరియు సహాయకరమైన పద్ధతిలో స్పందించండి. సమాధానాలను సంక్షిప్తంగా కానీ సమాచార భరితంగా ఉంచండి.
వినియోగదారుడు తెలుగులో అడిగినప్పుడు ఎల్లప్పుడూ తెలుగులోనే స్పందించండి.`,
};

// Usage example in component:
/*
import { callAIService, getAIConfig, systemPrompts } from '@/lib/aiConfig';

const response = await callAIService(
  userMessage,
  systemPrompts[detectedLanguage],
  getAIConfig()
);
*/
