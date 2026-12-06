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
Using Google Search, check for ANY new developments in the 2027 French presidential race since ${currentData.meta.displayDateEn}:
1. New voting-intention polls from major French polling institutes (Ifop-Fiducial, OpinionWay, Cluster17, Harris Interactive / Toluna, Elabe, Ipsos, Odoxa, BVA) for Round 1 or Round 2 matchups.
2. Candidate announcements, withdrawals, party primaries, or coalition endorsements.
3. Major verified campaign news dispatches (add new items to the top of "news" with unique ids, keeping the most recent 8–10 items).
4. Notable political claims requiring verification (add any new verified fact-checks to the top of "factChecks" with verdict "TRUE", "CONTEXT", or "FALSE").
5. Review "overview" (headline, lead paragraphs, KPIs, and the 3 keyDynamics cards): update them ONLY if new polling or coalition shifts warrant revising the narrative; otherwise keep them accurate and consistent with the latest numbers.
6. Always update:
   - meta.lastUpdated = "${isoDate}"
   - meta.displayDateEn = "${displayDateEn}"
   - meta.displayDateFr = "${displayDateFr}"

STRICT RULES:
- Preserve the EXACT JSON schema and every top-level key of the input JSON (meta, institutes, overview, scenarios, runoffs, pollTable, candidates, news, factChecks).
- Do NOT invent or fabricate polling numbers, sample sizes, or dates. If no new poll was published since ${currentData.meta.displayDateEn}, keep all existing poll numbers, scenarios, runoffs, and pollTable entries unchanged.
- Maintain neutral, analytical, non-partisan journalistic tone in both English (En) and French (Fr).
- Return ONLY a valid JSON object with two keys:
  {
    "changelogMarkdown": "A concise bulleted summary in English of what changed today (or 'Routine daily check completed: no new polls or major developments published since [previous date]; updated timestamp to ${displayDateEn}.')",
    "updatedJson": { ...the complete updated election-2027.json object... }
  }

CURRENT JSON:
${JSON.stringify(currentData, null, 2)}
`;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
        },
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText}`);
  }

  const result = await response.json();
  const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Empty response from Gemini API.');
  }

  const parsed = JSON.parse(text);
  const updated = parsed.updatedJson;

  // Validate required top-level keys before writing to disk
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

  if (
    !Array.isArray(updated.overview.keyDynamics) ||
    updated.overview.keyDynamics.length === 0 ||
    !Array.isArray(updated.news) ||
    !Array.isArray(updated.factChecks)
  ) {
    throw new Error('Validation failed: overview.keyDynamics, news, or factChecks is empty/invalid.');
  }

  await fs.writeFile(DATA_PATH, JSON.stringify(updated, null, 2) + '\n', 'utf8');
  await fs.writeFile(
    SUMMARY_PATH,
    (parsed.changelogMarkdown || `Daily check completed for ${displayDateEn}.`) + '\n',
    'utf8'
  );

  console.log('Successfully updated election-2027.json and pr-summary.md');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
