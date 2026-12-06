import fs from 'node:fs/promises';
import path from 'node:path';

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.error('Missing GEMINI_API_KEY environment variable.');
  process.exit(1);
}

const DATA_PATH = path.resolve('public/data/election-2027.json');
const SUMMARY_PATH = path.resolve('pr-summary.md');

const now = new Date();
const isoDate = now.toISOString().slice(0, 10);
const displayDateEn = now.toLocaleDateString('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'Europe/Paris',
});
const displayDateFr = now.toLocaleDateString('fr-FR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Paris',
});

async function main() {
  const raw = await fs.readFile(DATA_PATH, 'utf8');
  const currentData = JSON.parse(raw);

  const prompt = `
You are the bilingual (English & French) editorial and polling data researcher for Élysée 2027 (elysee2027.eu), an independent observatory tracking the 2027 French presidential election (Round 1: April 18, 2027; Round 2: May 2, 2027).

Today's date is ${displayDateEn} (${isoDate}).

TASK:
Use Google Search to find all verified developments in the 2027 French presidential race up to ${displayDateEn} that are newer than the latest items currently in the JSON below:
1. New voting-intention polls from major French polling institutes (Ifop-Fiducial, OpinionWay, Cluster17, Harris Interactive / Toluna, Elabe, Ipsos, Odoxa, BVA) for Round 1 or Round 2 matchups.
2. Candidate announcements, withdrawals, party primaries, debates, or coalition endorsements.
3. Major verified campaign news dispatches (prepend new items to the top of "news" with unique ids, keeping the most recent 8–10 items). Also fix any spelling typos in existing names (e.g., Marine Tondelier).
4. Notable political claims requiring verification (prepend any new verified fact-checks to the top of "factChecks" with verdict "TRUE", "CONTEXT", or "FALSE").
5. Review "overview" (headline, lead paragraphs, KPIs, and the 3 keyDynamics cards): update them if new polling or coalition shifts warrant revising the narrative.
6. Always update:
   - meta.lastUpdated = "${isoDate}"
   - meta.displayDateEn = "${displayDateEn}"
   - meta.displayDateFr = "${displayDateFr}"

STRICT RULES:
- Preserve the EXACT JSON schema and every top-level key of the input JSON (meta, institutes, overview, scenarios, runoffs, pollTable, candidates, news, factChecks).
- Do NOT invent or fabricate polling numbers, sample sizes, or dates. Only add polls and events verified via Google Search.
- Output ONLY raw valid JSON (no markdown fences, no commentary outside the JSON) with two keys:
  {
    "changelogMarkdown": "A concise bulleted summary in English of what changed today.",
    "updatedJson": { ...the complete updated election-2027.json object... }
  }

CURRENT JSON:
${JSON.stringify(currentData, null, 2)}
`;

  const response = await fetch(
    `[https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$](https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=$){API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: {
          temperature: 0.1,
        },
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText}`);
  }

  const result = await response.json();
  let text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Empty response from Gemini API.');
  }

  // Strip markdown code fences if present
  text = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();

  const parsed = JSON.parse(text);
  const updated = parsed.updatedJson;

  const requiredKeys = [
    'meta',
    'institutes',
    'overview',
    'scenarios',
    'runoffs',
    'pollTable',
    'candidates',
    'news',
    'factChecks',
  ];
  for (const key of requiredKeys) {
    if (!updated || !(key in updated)) {
      throw new Error(`Validation failed: missing required top-level key "${key}"`);
    }
  }

  await fs.writeFile(DATA_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf8');
  await fs.writeFile(
    SUMMARY_PATH,
    (parsed.changelogMarkdown || `Daily check completed for ${displayDateEn}.`) + '\n',
    'utf8'
  );

  console.log('Changelog:\n', parsed.changelogMarkdown);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
