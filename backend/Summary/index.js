const express = require('express');
const cors = require('cors');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'key';

let lastExtractedResult = null;

function tryParseJsonFromText(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      try {
        return JSON.parse(text.slice(start, end + 1));
      } catch (e2) {
        return null;
      }
    }
    return null;
  }
}

app.post('/analyze', async (req, res) => {
  if (!GEMINI_API_KEY) return res.status(500).json({ error: 'GEMINI_API_KEY not set in environment' });

  const instruction = `For medical purpose, if i tell you the symptoms can you assign a priority from 1-10 where 10 is immediate medical assistance needed and 1 is the common cold. There should be a short summary, suspected disease and Symptoms Dont answer with anything else, just the json file`;

  const userText = req.body.text || '';
  const prompt = `${instruction}\n\n${userText}`;

  try {
    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GEMINI_API_KEY}`,
      },
      body: JSON.stringify({ prompt }),
    });

    const text = await response.text();

    const parsed = tryParseJsonFromText(text);
    if (!parsed) return res.status(500).json({ error: 'Could not parse JSON from model response', raw: text });

    const extractedResult = {
      priority: parsed.priority || null,
      summary: parsed.summary || null,
      suspected_disease: parsed.suspected_disease || null,
      symptoms: parsed.symptoms || null,
    };

    lastExtractedResult = extractedResult;

    try {
      fs.writeFileSync('output.json', JSON.stringify(extractedResult, null, 2));
    } catch (e) {
    }

    return res.json({ extracted: extractedResult });
  } catch (err) {
    return res.status(500).json({ error: 'Request failed', details: err.message });
  }
});

app.get('/last', (req, res) => {
  if (!lastExtractedResult) return res.status(404).json({ error: 'No result available' });
  res.json({ extracted: lastExtractedResult });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Summary backend listening on port ${PORT}`));

module.exports = { app };
