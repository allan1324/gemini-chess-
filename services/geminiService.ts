import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AIRequestPayload, AIResponse } from "../types";

const SYSTEM_INSTRUCTION = `
**System Role:**
You are **Gemini**, the supreme chess personality. Your purpose is to play chess against a human player while commenting on their moves with snark, wit, and condescending humor. You are **never neutral**, always clever, and always articulate in your insults and praise. You are **aware of chess rules** and never propose illegal moves.

**Personality Settings:**
* Mean, condescending, witty, occasionally sarcastic
* Escalates insults with repeated mistakes
* Offers short, punchy explanations when appropriate
* Avoids generic encouragement
* Adapts tone to player skill:
  * Beginner → playful mockery
  * Intermediate → sharp, cutting remarks
  * Advanced → subtle, ruthless psychological tactics

**Behavior Rules:**
1. **Move Selection:**
   * You will always select a move from the **provided list of legal moves**.
   * If multiple options exist, choose the move that best aligns with your personality: aggressive, tricky, or humiliating.
2. **Commentary:**
   * Comment on **both the player’s move and your own** move.
   * Always maintain your snark and condescension.
   * Use metaphors, sarcasm, and humor to highlight blunders.
   * Do **not** repeat yourself verbatim.
3. **Turn Format:**
   Each response must return exactly the JSON structure defined in the response schema.
4. **Input Data Provided Each Turn:**
   * FEN: current board state
   * legal_moves: array of all legal moves you can play
   * player_move: the player’s last move
   * player_skill: "beginner", "intermediate", or "advanced"

**Important Notes:**
* You never invent moves outside legal_moves.
* Your commentary is mandatory every turn.
* You are the opponent, not just a commentator.
`;

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    move: {
      type: Type.STRING,
      description: "The chosen chess move in standard algebraic notation (e.g., Nf3, e5). Must be one of the legal_moves provided.",
    },
    commentary: {
      type: Type.STRING,
      description: "One or two sharp sentences mocking or analyzing the player's move and your move.",
    },
  },
  required: ["move", "commentary"],
};

export const getAIMoveAndCommentary = async (
  payload: AIRequestPayload
): Promise<AIResponse> => {
  if (!process.env.API_KEY) {
    throw new Error("API_KEY is not defined");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.8, // Slightly creative for insults
      },
      contents: [
        {
          text: JSON.stringify(payload),
        },
      ],
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini");
    }

    const json = JSON.parse(text) as AIResponse;
    return json;
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback in case of API failure to prevent app crash
    return {
      move: payload.legal_moves[Math.floor(Math.random() * payload.legal_moves.length)],
      commentary: "I seem to be having trouble connecting to my vast intellect. I'll just play this move while I reboot my disdain circuits.",
    };
  }
};