
import { Router } from 'express';
import { GoogleGenAI } from '@google/genai';

const router = Router();

router.post('/', async (req, res) => {
  console.log('RescueBot request received');

  try {
    const { message, history = [] } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        message: 'GEMINI_API_KEY is missing from backend/.env'
      });
    }

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        message: 'Please enter a message.'
      });
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const safeHistory = Array.isArray(history)
      ? history.slice(-8).filter(item =>
          ['user', 'model'].includes(item.role) &&
          typeof item.text === 'string'
        )
      : [];

    const contents = [
      ...safeHistory.map(item => ({
        role: item.role,
        parts: [{ text: item.text.slice(0, 2000) }]
      })),
      {
        role: 'user',
        parts: [{ text: message.trim() }]
      }
    ];

    console.log('Sending request to Gemini...');

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents,
      config: {
        maxOutputTokens: 256,
        systemInstruction: `
          You are RescueBot, the AI assistant for ResourceRescue.

          ResourceRescue helps people donate surplus resources
          and connect with people who need them.

          When someone asks how to donate food, explain:
          1. Log in as a donor.
          2. Open the Add Resource page.
          3. Enter the food name, category, quantity and location.
          4. Add a description and image if available.
          5. Submit the listing.
          6. Interested receivers can request the food.
          7. Review requests through the Requests page.

          Answer questions about donating, claiming resources,
          volunteers, NGOs and reducing waste.

          Support English, Hindi and Kannada.
          Give simple, practical and friendly answers.
          Never claim to perform actions on behalf of users.
        `
      }
    });

    console.log('Gemini response received');

    res.json({
      reply: response.text ||
        'Sorry, I could not generate a response. Please try again.'
    });

  } catch (error) {
    console.error('RESCUEBOT ERROR:', error);

    res.status(500).json({
      message: error.message || 'RescueBot is temporarily unavailable.'
    });
  }
});

export default router;
