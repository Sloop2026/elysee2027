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
You are the senior bilingual (English & French) editorial and polling data researcher for Élysée 2027 (elysee2027.eu), an independent observatory tracking the 2027 French presidential election (Round 1: April 18, 2027; Round 2: May 2, 2027).

Today's date is ${displayDateEn} (${isoDate}).

MANDATORY GOOGLE SEARCH PROTOCOL:
Before writing any JSON, you MUST run multiple targeted Google Searches covering ALL 5 areas below for events up to ${displayDateEn}:
1. SEARCH 1 (Latest Polls): Search "sondage présidentielle 2027" + current month/year, "Toluna Harris Interactive 2027", "Ifop Fiducial 2027", "Odoxa 2027", "Elabe 2027", "OpinionWay 2027", "Cluster17 2027" to capture every newly released Round 1 and Round 2 survey (including sample size, runoff sub-sample size, fieldwork dates, commissioning media, and exact percentages).
2. SEARCH 2 (Polling Averages): Search "Sondax présidentielle 2027" and "La Sonde présidentielle 2027" for the latest rolling averages and runoff probabilities.
3. SEARCH 3 (Right & Centre Race): Run dedicated French searches for "tribune parlementaires débat présidentielle 2027", "David Lisnard", "Édouard Philippe", "Bruno Retailleau", and "Gabriel Attal" to capture joint op-eds, primary negotiations, debate acceptances, and endorsements.
4. SEARCH 4 (Left & Far-Right Race): Search "Raphaël Glucksmann", "Jean-Luc Mélenchon", "Marine Le Pen", "Karim Bouamrane", "Marine Tondelier" for major rallies, withdrawals, and alliances.
5. SEARCH 5 (Fact-Checks): Search "fact check présidentielle 2027" or "vrai ou faux élection 2027" for recent viral claims requiring verification.

JSON UPDATE REQUIREMENTS:
- **news**: Include ALL significant verified developments from the last 7 days up to ${displayDateEn} (do not omit major polls, parliamentary op-eds, debates, or major rallies). Prepend new items with unique IDs and keep the 10 most recent items. Fix any name typos (e.g., "Marine Tondelier").
- **pollTable & institutes (STRICT 4-COLUMN MATRIX + ODOXA STATUTORY TRACKING)**:
  - The 4-column first-round polling matrix ("pollTable") tracks ONLY the latest baseline wave from four fixed institute IDs: "ifop" (Ifop-Fiducial), "opinionway" (OpinionWay), "cluster17" (Cluster17), and "harris" (Toluna Harris Interactive). Do NOT add a 5th column to "pollTable".
  - Whenever any of those four institutes publishes a newer first-round presidential survey than the dates currently listed in "institutes", you MUST overwrite that institute's existing entry in "institutes" with the new fieldwork dates in both English ("datesEn", e.g., "2–3 Dec 2026") and French ("datesFr", e.g., "2–3 déc. 2026") and the new sample size ("sample", e.g., "2,103"), and simultaneously overwrite every candidate's corresponding column ("ifop", "opinionway", "cluster17", or "harris") in "pollTable".
  - **Odoxa Statutory Entry in "institutes"**: Whenever Odoxa publishes a presidential poll used in "runoffs", "scenarios", or "overview", maintain an entry with id "odoxa" in "institutes" with accurate "datesEn", "datesFr", overall sample size ("sample"), commissioning media (e.g., Public Sénat, Le Nouvel Obs, Presse Régionale), and sub-sample/margin details so every poll cited on the site complies with the French Law of 19 July 1977.
- **runoffs & scenarios (INCLUDE ODOXA)**:
  - Track Odoxa alongside Ifop-Fiducial and Toluna Harris Interactive in "runoffs" and "scenarios".
  - Whenever Odoxa publishes new second-round head-to-head matchups (such as David Lisnard vs. Marine Le Pen, Édouard Philippe vs. Marine Le Pen, Raphaël Glucksmann vs. Marine Le Pen, or Jean-Luc Mélenchon vs. Marine Le Pen) or multi-hypothesis Round 1 configurations, update "runoffs" and "scenarios" so the Runoff and Scenarios tabs always reflect the exact figures cited in "overview" and "news".
- **overview**: Update headlineEn/Fr, leadEn/Fr, kpis, and the 3 keyDynamics cards whenever polling averages, runoff matchups, or coalition dynamics change.
- **factChecks**: Prepend any newly verified political fact-checks (verdict: "TRUE", "CONTEXT", or "FALSE").
- **meta**: Always set:
  - meta.lastUpdated = "${isoDate}"
  - meta.displayDateEn = "${displayDateEn}"
  - meta.displayDateFr = "${displayDateFr}"

STRICT RULES:
- RUNOFF HEADERS: For every entry in "runoffs", keep "poll1Label" (e.g., "IFOP-FIDUCIAL (27–30 NOV 2026)" or "TOLUNA HARRIS INTERACTIVE (2–3 DEC 2026)") and "poll2Label" (e.g., "ODOXA (2–3 DEC 2026)") strictly matched to the institute and fieldwork dates of the two polls shown in that matchup.
- NO MARKDOWN BOLDING IN DATA VALUES: Never wrap institute names, candidate names, or labels in markdown asterisks (e.g., write "Odoxa", never "**Odoxa**").
- FULL OBJECT REPLACEMENT FOR SCENARIOS & RUNOFFS: Whenever a new poll updates the headline Round 1 scenarios or Round 2 runoff matchups, overwrite EVERY field in the affected "scenarios" and "runoffs" entries (including "institute", "source", "date", "displayDateEn", "displayDateFr", and "sampleSize") so no stale pollster name remains attached to new percentages.
- CROSS-SECTION CONSISTENCY (CRITICAL): Whenever you update polling numbers in "overview", "scenarios", "runoffs", or "pollTable", you MUST synchronize the institute name, fieldwork dates, publication date, and sample size across ALL of those sections (including "institutes") so they never cite an older poll. Never leave any poll citation undated—always include both fieldwork dates and publication date (e.g. "Odoxa, fieldwork Dec 2–3, published Dec 8, 2026").
- Preserve the EXACT JSON schema and every top-level key of the input JSON (meta, institutes, overview, scenarios, runoffs, pollTable, candidates, news, factChecks). Do not rename camelCase keys ('datesEn', 'datesFr') to snake_case.
- Do NOT invent or fabricate polling numbers, sample sizes, or dates. Only include polls and events verified via Google Search.
- Output ONLY raw valid JSON (no markdown fences, no commentary outside the JSON) with two keys:
  {
    "changelogMarkdown": "A detailed bulleted summary in English listing every poll, news item, and overview metric updated today.",
    "updatedJson": { ...the complete updated election-2027.json object... }
  }


CURRENT JSON:
${JSON.stringify(currentData, null, 2)}
`;

  const host = 'generativelanguage.googleapis.com';
  const model = 'gemini-3.5-flash-lite';
  const apiUrl = `https://${host}/v1beta/models/${model}:generateContent?key=${API_KEY}`;

    const response = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      tools: [{ google_search: {} }],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 32768,
        thinkingConfig: {
          thinkingLevel: 'HIGH',
        },
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText}`);
  }

  const result = await response.json();
  let text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Empty response from Gemini API.');
  }

  text = text.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (parseErr) {
    const lines = text.split('\n');
    const start = Math.max(0, 535);
    const end = Math.min(lines.length, 548);
    console.error('JSON parse failed. Total response length:', text.length);
    console.error(
      'Lines around error:\n' +
        lines
          .slice(start, end)
          .map((l, idx) => `${start + idx + 1}: ${l}`)
          .join('\n')
    );
    throw parseErr;
  }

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
