import OpenAI from "openai";
import { Product } from "../models/Product.js";
import dotenv from "dotenv";
dotenv.config();
const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

export const chatWithAI = async (req, res) => {
  try {
    const { message } = req.body;

    // fetch products
    const products = await Product.find().limit(5);

    const productList = products
      .map((p) => `${p.name} - ₹${p.price}`)
      .join("\n");

    const prompt = `
You are an AI assistant for a mobile store.

Available products:
${productList}

User: ${message}
`;

    const completion = await client.chat.completions.create({
      model: "openai/gpt-4o-mini", // free model
      messages: [
        { role: "user", content: prompt }
      ],
    });

    const reply = completion.choices[0].message.content;

    res.json({
      reply,
      products,
    });

  } catch (error) {
    console.log("AI ERROR:", error);
    res.status(500).json({ message: "AI failed" });
  }
};