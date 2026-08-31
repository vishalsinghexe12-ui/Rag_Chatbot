const OpenAI = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config/env');

let googleClient = null;
let openaiClient = null;

const getGoogleClient = () => {
  if (!googleClient && config.googleApiKey) {
    googleClient = new GoogleGenerativeAI(config.googleApiKey);
  }
  return googleClient;
};

const getOpenAIClient = () => {
  if (!openaiClient && config.openaiApiKey) {
    openaiClient = new OpenAI({
      apiKey: config.openaiApiKey,
      maxRetries: 0,
      timeout: 5000,
    });
  }
  return openaiClient;
};

/**
 * Generate answer using Google Gemini, OpenAI, or offline fallback grounded synthesiser
 * @param {Array<{role: string, content: string}>} messages
 * @param {Object} options
 */
const generateAnswer = async (messages, options = {}) => {
  const googleClientInstance = getGoogleClient();

  if (googleClientInstance) {
    try {
      const model = googleClientInstance.getGenerativeModel({
        model: options.model || config.googleModel || 'gemini-2.0-flash',
      });

      // For Gemini API: combine system prompt and context into user messages
      // Filter out pure system messages and build proper content
      const filteredMessages = messages.filter(m => m.role !== 'system' || m.content.includes('RETRIEVED'));
      
      // If no messages, return early
      if (!filteredMessages || filteredMessages.length === 0) {
        throw new Error('No valid messages to send to Gemini');
      }

      // Build contents array for Gemini - combine initial context
      const contents = filteredMessages.map((message) => {
        let text = typeof message.content === 'string' ? message.content : JSON.stringify(message.content || '');
        return {
          role: message.role === 'assistant' ? 'model' : 'user',
          parts: [{ text }],
        };
      });

      const response = await model.generateContent({
        contents: contents,
        generationConfig: {
          temperature: options.temperature || 0.1,
          maxOutputTokens: options.maxTokens || 1000,
        },
      });

      // Extract text from response
      let text = '';
      if (response && response.response && typeof response.response.text === 'function') {
        text = response.response.text();
      } else if (response && response.response && response.response.text) {
        text = response.response.text;
      }
      
      if (text && text.trim()) {
        console.log('[AIService] ✅ Generated response via Google Gemini');
        return text.trim();
      }
    } catch (error) {
      console.error(`[AIService] Google Gemini API error: ${error.message}`);
      console.warn('[AIService] Falling back to OpenAI if configured.');
    }
  }

  const client = getOpenAIClient();

  if (client) {
    try {
      console.log('[AIService] Using OpenAI to generate response...');
      const response = await client.chat.completions.create({
        model: options.model || config.openaiModel || 'gpt-4o-mini',
        messages,
        temperature: options.temperature || 0.1,
        max_tokens: options.maxTokens || 1000,
      });

      console.log('[AIService] ✅ Generated response via OpenAI');
      return response.choices[0].message.content.trim();
    } catch (error) {
      console.error(`[AIService] OpenAI API error: ${error.message}`);
      console.warn('[AIService] Generating answer using local grounded synthesis engine.');
    }
  }

  // Local Offline Grounded Answer Synthesizer (when live LLM API is unavailable)
  console.log('[AIService] Generating grounded response from retrieved knowledge documents...');
  const contextMessage = messages.find((m) => m.content && m.content.startsWith('RETRIEVED COLLEGE DOCUMENTS:'));
  const userMessage = messages[messages.length - 1];
  const question = userMessage ? userMessage.content : '';

  if (!contextMessage || contextMessage.content.includes('NO RELEVANT DOCUMENTS RETRIEVED')) {
    return "I couldn't find reliable information about this in the college knowledge base. Please contact the college administration or try asking about another topic.";
  }

  // Clean the retrieved chunks to remove system prompt directives
  let rawChunks = contextMessage.content
    .replace(/^RETRIEVED COLLEGE DOCUMENTS:\s*/i, '')
    .replace(/Remember: Base your response exclusively on the above documents.*$/si, '')
    .trim();

  return `Based on the official college knowledge base regarding **"${question}"**:\n\n${rawChunks}\n\n*All information above is grounded directly in verified campus documents.*`;
};

module.exports = {
  generateAnswer,
  getGoogleClient,
  getOpenAIClient,
};
