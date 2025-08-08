const fetch = (...args) => import('node-fetch').then(mod => mod.default(...args));

async function gptCall(context, question) {
  apiKey = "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";
  const url = "https://api.openai.com/v1/chat/completions";

  const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${apiKey}`
  };

  const data = {
    model: "gpt-4o", // gpt-4o is the correct model name
    messages: [
      {
        role: "system",
        content: context
      },
      {
        role: "user",
        content: question
      }
    ]
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: headers,
      body: JSON.stringify(data)
    });

    if (response.status === 200) {
      const json = await response.json();
      console.log(json.choices[0].message.content);
      return json.choices[0].message.content;
    } else {
      console.error("Non-200 response:", response.status, await response.text());
      return "error";
    }
  } catch (error) {
    console.error("API call failed:", error);
    return "error";
  }
}

module.exports = gptCall;
