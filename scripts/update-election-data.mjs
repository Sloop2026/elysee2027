import fs from 'node:fs/promises';

const API_KEY = process.env.GEMINI_API_KEY;
if (!API_KEY) {
  console.error('Missing GEMINI_API_KEY environment variable.');
  process.exit(1);
}

const DATA_PATH = 'public/data/election-2027.json';
const currentRaw = await fs.readFile(DATA_PATH, 'utf8');
const currentData = JSON.parse(currentRaw);

const today = new Date().toISOString().slice(0, 10);

const prompt = `You are the automated editor for elysee2027.eu, a bilingual (EN/FR) French 2027 Presidential Election Observatory.
Today's date is ${today}.

Using Google Search, check the latest French 2027 presidential election polls (Ifop, OpinionWay, Cluster17, Harris Interactive, Ipsos, Elabe) and major campaign developments (candidate withdrawals, endorsements, party ratifications, coalition pacts, official announcements) up to ${today}.

Update the existing JSON dataset below so that:
1. "meta.lastUpdated", "meta.displayDateEn", and "meta.displayDateFr" reflect today (${today}).
2. If any candidate has withdrawn or endorsed another contender, update their entry in "candidates" (set "withdrawn": true, update "statusEn", "statusFr", "bioEn", "bioFr", and "pillarsEn"/"pillarsFr" to reflect the withdrawal/endorsement) and adjust "scenarios" accordingly.
3. Update "pollTable", "scenarios", and "runoffs" if any newer polling waves have been published since the previous update; otherwise preserve the verified figures and dates.
4. Prepend any significant new campaign developments to "news" (keeping the 6 most recent items) and update "factChecks" if notable viral claims emerged.
5. Return ONLY valid JSON matching the exact schema of the input JSON—no markdown fences, no commentary.

Current JSON:
${JSON.stringify(currentData)}`;

const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
  {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: {
        temperature: 0.2,
      },
    }),
  }
);

if (!response.ok) {
  console.error('Gemini API error:', response.status, await response.text());
  process.exit(1);
}

const result = await response.json();
const rawText = result?.candidates?.[0]?.content?.parts
  ?.map((p) => p.text || '')
  .join('')
  .trim();

const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
const parsed = JSON.parse(cleaned);

// Schema sanity checks before overwriting
if (!parsed?.meta || !Array.isArray(parsed?.candidates) || !Array.isArray(parsed?.scenarios)) {
  throw new Error('Updated JSON failed structural validation; aborting write.');
}

await fs.writeFile(DATA_PATH, JSON.stringify(parsed, null, 2) + '\n', 'utf8');
console.log('Successfully updated public/data/election-2027.json for', today);

