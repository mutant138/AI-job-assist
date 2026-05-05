import axios from "axios";

export const tailorResume = async (req, res) => {
  const { resume, jobDescription } = req.body;

  const prompt = `
You are a resume optimization AI.

Return ONLY JSON.

Fields:
- summary
- skills
- improved_points

Resume:
${resume}

Job Description:
${jobDescription}
`;

  try {
    const response = await axios.post("http://localhost:11434/api/generate", {
      model: "gemma2:2b", // Using a more standard model name, user can change back if needed
      prompt,
      stream: false
    });

    let resultText = response.data.response;
    
    // Attempt to extract JSON if it's wrapped in markdown blocks
    const jsonMatch = resultText.match(/```json\n([\s\S]*?)\n```/) || resultText.match(/{[\s\S]*?}/);
    if (jsonMatch) {
      resultText = jsonMatch[1] || jsonMatch[0];
    }

    try {
      const parsedResult = JSON.parse(resultText);
      res.json(parsedResult);
    } catch (parseError) {
      // If parsing fails, return the raw text as a summary at least
      res.json({
        summary: resultText,
        skills: [],
        improved_points: ["Note: AI response was not in perfect JSON format."]
      });
    }

  } catch (error) {
    console.error("AI Service Error:", error.message);
    res.status(500).json({ error: "AI failed to respond. Ensure Ollama is running." });
  }
};