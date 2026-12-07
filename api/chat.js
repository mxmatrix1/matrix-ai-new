
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        error: "OpenAI API key is not configured."
      });
    }

    const { message, image } = req.body || {};

    if (!message && !image) {
      return res.status(400).json({
        error: "Please provide a message or image."
      });
    }

    const content = [];

    if (message) {
      content.push({
        type: "text",
        text: String(message).slice(0, 12000)
      });
    }

    if (image) {
      if (
        typeof image !== "string" ||
        !/^data:image\/(jpeg|png|webp|gif);base64,/i.test(image)
      ) {
        return res.status(400).json({
          error: "Invalid image format."
        });
      }

      content.push({
        type: "image_url",
        image_url: {
          url: image
        }
      });
    }

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          messages: [
            {
              role: "system",
              content: "You are MATRIX, a helpful, intelligent AI assistant. Give clear, accurate and friendly answers."
            },
            {
              role: "user",
              content
            }
          ],
          max_tokens: 1500
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "OpenAI API request failed."
      });
    }

    const reply =
      data.choices?.[0]?.message?.content;

    return res.status(200).json({
      success: true,
      reply: reply || "No response received."
    });

  } catch (error) {
    return res.status(500).json({
      error: "MATRIX backend error."
    });
  }
}
