import React, { useState, useMemo } from 'react';

const LABELS_2027 = {
  fr: ['Juin 2026', 'Juil. 2026', 'Août 2026', 'Sept. 2026', 'Oct. 2026', 'Nov. 2026', 'Déc. 2026'],
  en: ['June 2026', 'July 2026', 'Aug. 2026', 'Sept. 2026', 'Oct. 2026', 'Nov. 2026', 'Dec. 2026'],
};

const LABELS_2022 = {
  fr: ['Sept. 2021', 'Oct. 2021', 'Nov. 2021', 'Déc. 2021', 'Janv. 2022', 'Févr. 2022', 'Mars 2022', '10 Avr. 2022 (Réel)'],
  en: ['Sept. 2021', 'Oct. 2021', 'Nov. 2021', 'Dec. 2021', 'Jan. 2022', 'Feb. 2022', 'Mar. 2022', 'Apr. 10, 2022 (Actual)'],
};

const INITIAL_CANDIDATES_2027 = [
  {
    id: 'lepen27',
    label: 'Marine Le Pen (RN)',
    shortLabel: 'M. Le Pen',
    data: [30.0, 30.5, 31.0, 31.0, 31.5, 31.0, 32.0],
    color: '#0F2C59',
    isMeteor: false,
  },
  {
    id: 'melenchon27',
    label: 'Jean-Luc Mélenchon (LFI)',
    shortLabel: 'J.-L. Mélenchon',
    data: [15.0, 15.0, 15.5, 16.0, 16.5, 17.5, 17.5],
    color: '#DC2626',
    isMeteor: false,
  },
  {
    id: 'lisnard27',
    label: 'David Lisnard (Nouv. Énergie) 🚀',
    shortLabel: 'D. Lisnard 🚀',
    data: [5.0, 5.5, 6.0, 7.5, 9.0, 12.0, 17.0],
    color: '#D97706',
    isMeteor: true,
  },
  {
    id: 'philippe27',
    label: 'Édouard Philippe (Horizons)',
    shortLabel: 'É. Philippe',
    data: [17.0, 16.5, 15.5, 14.0, 12.0, 10.0, 7.0],
    color: '#0D9488',
    isMeteor: false,
  },
  {
    id: 'glucksmann27',
    label: 'Raphaël Glucksmann (PP/PS)',
    shortLabel: 'R. Glucksmann',
    data: [10.0, 10.0, 9.8, 9.5, 9.5, 9.0, 10.0],
    color: '#EC4899',
    isMeteor: false,
  },
  {
    id: 'attal27',
    label: 'Gabriel Attal (Renaissance)',
    shortLabel: 'G. Attal',
    data: [9.0, 8.5, 8.0, 7.5, 7.0, 6.5, 5.5],
    color: '#2563EB',
    isMeteor: false,
  },
  {
    id: 'retailleau27',
    label: 'Bruno Retailleau (LR)',
    shortLabel: 'B. Retailleau',
    data: [8.0, 8.0, 7.5, 7.5, 7.0, 6.5, 4.5],
    color: '#475569',
    isMeteor: false,
  },
  {
    id: 'zemmour27',
    label: 'Éric Zemmour (Reconquête)',
    shortLabel: 'É. Zemmour',
    data: [5.0, 5.0, 4.8, 4.5, 4.5, 4.0, 4.0],
    color: '#7C3AED',
    isMeteor: false,
  },
];

const INITIAL_CANDIDATES_2022 = [
  {
    id: 'macron22',
    label: 'Emmanuel Macron (LREM)',
    shortLabel: 'E. Macron',
    data: [24.0, 23.5, 23.0, 24.0, 24.5, 25.5, 28.0, 27.85],
    color: '#F59E0B',
    isMeteor: false,
  },
  {
    id: 'lepen22',
    label: 'Marine Le Pen (RN)',
    shortLabel: 'M. Le Pen',
    data: [18.0, 16.0, 15.0, 16.0, 17.0, 17.5, 21.0, 23.15],
    color: '#0F2C59',
    isMeteor: false,
  },
  {
    id: 'melenchon22',
    label: 'Jean-Luc Mélenchon (LFI)',
    shortLabel: 'J.-L. Mélenchon',
    data: [8.5, 8.5, 9.0, 9.0, 10.0, 11.5, 15.5, 21.95],
    color: '#DC2626',
    isMeteor: false,
  },
  {
    id: 'zemmour22',
    label: 'Éric Zemmour (Reconquête) 🚀',
    shortLabel: 'É. Zemmour 🚀',
    data: [7.0, 13.5, 17.0, 14.5, 13.0, 13.5, 10.5, 7.07],
    color: '#7C3AED',
    isMeteor: true,
  },
  {
    id: 'pecresse22',
    label: 'Valérie Pécresse (LR) 🚀',
    shortLabel: 'V. Pécresse 🚀',
    data: [10.0, 10.5, 11.0, 19.5, 16.5, 14.0, 10.0, 4.78],
    color: '#0284C7',
    isMeteor: true,
  },
  {
    id: 'jadot22',
    label: 'Yannick Jadot (EELV)',
    shortLabel: 'Y. Jadot',
    data: [8.0, 8.0, 7.5, 7.0, 6.5, 5.5, 5.5, 4.63],
    color: '#16A34A',
    isMeteor: false,
  },
];

function InteractiveLineChart({ labels, candidates, visibleIds, meteorMode, is2022, lang }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const width = 620;
  const height = 310;
  const pad = { top: 18, right: 20, bottom: 44, left: 42 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const maxY = 35;

  const getX = (i) => pad.left + (i / (labels.length - 1)) * plotW;
  const getY = (val) => pad.top + plotH - (val / maxY) * plotH;

  const activeCandidates = candidates.filter((c) => visibleIds.includes(c.id));

  // Sort so meteors render on top when highlighted
  const orderedCandidates = [...activeCandidates].sort((a, b) =>
    a.isMeteor === b.isMeteor ? 0 : a.isMeteor ? 1 : -1
  );

  const yTicks = [0, 5, 10, 15, 20, 25, 30, 35];

  const hoveredValues =
    hoverIdx !== null
      ? activeCandidates
          .map((c) => ({
            id: c.id,
            label: c.shortLabel,
            color: c.color,
            val: c.data[hoverIdx],
          }))
          .sort((a, b) => b.val - a.val)
      : [];

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        onMouseLeave={() => setHoverIdx(null)}
      >
        {/* Horizontal gridlines & Y-axis labels */}
        {yTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={pad.left}
                y1={y}
                x2={width - pad.right}
                y2={y}
                stroke="#F1F5F9"
                strokeWidth="1"
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[11px]"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {/* Vertical hover guide line */}
        {hoverIdx !== null && (
          <line
            x1={getX(hoverIdx)}
            y1={pad.top}
            x2={getX(hoverIdx)}
            y2={pad.top + plotH}
            stroke="#CBD5E1"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
        )}

        {/* X-axis labels */}
        {labels.map((lbl, i) => {
          const x = getX(i);
          return (
            <text
              key={lbl}
              x={x}
              y={height - 12}
              textAnchor="middle"
              className="fill-slate-500 text-[10px] sm:text-[11px] font-medium"
            >
              {lbl}
            </text>
          );
        })}

        {/* Candidate lines & data points */}
        {orderedCandidates.map((cand) => {
          const isDimmed = meteorMode && !cand.isMeteor;
          const isEmphasized = meteorMode && cand.isMeteor;

          const pathD = cand.data
            .map((val, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(val).toFixed(1)}`)
            .join(' ');

          return (
            <g key={cand.id} style={{ opacity: isDimmed ? 0.2 : 1, transition: 'opacity 0.2s' }}>
              <path
                d={pathD}
                fill="none"
                stroke={cand.color}
                strokeWidth={isEmphasized ? 3.8 : cand.isMeteor ? 2.8 : 2.1}
                strokeDasharray={isDimmed ? '4 4' : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {cand.data.map((val, i) => (
                <circle
                  key={i}
                  cx={getX(i)}
                  cy={getY(val)}
                  r={hoverIdx === i ? 5.5 : isEmphasized ? 4.5 : 3.2}
                  fill={cand.color}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
              ))}
            </g>
          );
        })}

        {/* Invisible hover columns for smooth scrubbing */}
        {labels.map((_, i) => {
          const colW = plotW / (labels.length - 1);
          return (
            <rect
              key={i}
              x={getX(i) - colW / 2}
              y={pad.top}
              width={colW}
              height={plotH}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoverIdx(i)}
            />
          );
        })}
      </svg>

      {/* Floating Tooltip */}
      {hoverIdx !== null && hoveredValues.length > 0 && (
        <div
          className="mt-2 sm:mt-0 sm:absolute sm:top-2 sm:right-2 bg-slate-900/95 text-white rounded-xl p-3 text-xs shadow-lg border border-slate-700 z-10 pointer-events-none min-w-[205px]"
        >
          <div className="font-bold text-slate-200 border-b border-slate-700 pb-1.5 mb-1.5 flex items-center justify-between">
            <span>{labels[hoverIdx]}</span>
            {is2022 && hoverIdx === 7 && (
              <span className="text-[10px] bg-blue-900/80 text-blue-200 px-1.5 py-0.5 rounded">
                {lang === 'fr' ? 'Officiel' : 'Actual'}
              </span>
            )}
          </div>
          <div className="space-y-1">
            {hoveredValues.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-slate-200">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}
                </span>
                <span className="font-semibold tabular-nums">
                  {item.val.toFixed(item.val % 1 === 0 ? 0 : 2)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function PollingEvolutionTab({ lang = 'en', data }) {
  const isFr = lang === 'fr';
  const [meteorMode, setMeteorMode] = useState(false);

  // Sync latest Dec 2026 scores from live election-2027.json if available
  const candidates2027 = useMemo(() => {
    const baseBars = data?.scenarios?.[0]?.bars || [];
    const scoreMap = {
      lepen27: baseBars.find((b) => b.id === 'lepen')?.score,
      melenchon27: baseBars.find((b) => b.id === 'melenchon')?.score,
      lisnard27: baseBars.find((b) => b.id === 'lisnard')?.score,
      philippe27: baseBars.find((b) => b.id === 'philippe')?.score,
      glucksmann27: baseBars.find((b) => b.id === 'glucksmann')?.score,
      attal27: baseBars.find((b) => b.id === 'attal')?.score,
      retailleau27: baseBars.find((b) => b.id === 'retailleau')?.score,
      zemmour27: baseBars.find((b) => b.id === 'zemmour')?.score,
    };

    return INITIAL_CANDIDATES_2027.map((cand) => {
      const liveScore = scoreMap[cand.id];
      if (typeof liveScore === 'number') {
        const updatedData = [...cand.data];
        updatedData[updatedData.length - 1] = liveScore;
        return { ...cand, data: updatedData };
      }
      return cand;
    });
  }, [data]);

  const [visible2027, setVisible2027] = useState(() =>
    INITIAL_CANDIDATES_2027.map((c) => c.id)
  );
  const [visible2022, setVisible2022] = useState(() =>
    INITIAL_CANDIDATES_2022.map((c) => c.id)
  );

  const toggleCandidate = (listSetter, id) => {
    listSetter((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleMeteor = () => {
    const next = !meteorMode;
    setMeteorMode(next);
    if (next) {
      setVisible2027(INITIAL_CANDIDATES_2027.map((c) => c.id));
      setVisible2022(INITIAL_CANDIDATES_2022.map((c) => c.id));
    }
  };

  const handleReset = () => {
    setMeteorMode(false);
    setVisible2027(INITIAL_CANDIDATES_2027.map((c) => c.id));
    setVisible2022(INITIAL_CANDIDATES_2022.map((c) => c.id));
  };

  const focusMilestone = (key) => {
    setMeteorMode(false);
    if (key === 'zemmour2021') {
      setVisible2022(['zemmour22', 'lepen22', 'macron22']);
      document.getElementById('chart-2022-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (key === 'pecresse2021') {
      setVisible2022(['pecresse22', 'macron22', 'lepen22']);
      document.getElementById('chart-2022-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (key === 'melenchon2022') {
      setVisible2022(['melenchon22', 'jadot22', 'macron22', 'lepen22']);
      document.getElementById('chart-2022-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (key === 'lisnard2026') {
      setVisible2027(['lisnard27', 'philippe27', 'retailleau27', 'lepen27']);
      document.getElementById('chart-2027-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="space-y-8">
      {/* Editorial Hero & Meteor Mode Controls */}
      <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="max-w-4xl">
          <div className="inline-flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-red-600 mb-2.5">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
            <span>
              {isFr
                ? 'Dossier Spécial • Volatilité Électorale'
                : 'Special Report • Electoral Volatility'}
            </span>
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 leading-tight mb-3">
            {isFr
              ? 'Évolution des sondages : 2027 vs 2022 — La dynamique des « fusées » électorales'
              : 'Polling Evolution: 2027 vs 2022 — The Dynamics of Electoral "Rockets"'}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
            {isFr
              ? "Alors que les enquêtes d'opinion publiées entre juin et décembre 2026 (Ipsos, Odoxa, Elabe, Ifop, Toluna-Harris Interactive) enregistrent une progression rapide de David Lisnard parallèlement au recul d'Édouard Philippe, la comparaison avec le cycle 2021–2022 rappelle combien les percées soudaines peuvent être spectaculaires — et réversibles — à quatre mois du premier tour."
              : 'While polls published between June and December 2026 (Ipsos, Odoxa, Elabe, Ifop, Toluna-Harris Interactive) show a rapid rise for David Lisnard alongside a decline for Édouard Philippe, comparing this to the 2021–2022 cycle highlights how sudden surges can appear quickly—and fade—four months before the first round.'}
          </p>

          {/* Control Bar */}
          <div className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start sm:items-center space-x-3">
              <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {isFr
                    ? 'Mode d’analyse : Trajectoires « Météores »'
                    : 'Analysis Mode: "Meteor" Trajectories'}
                </h3>
                <p className="text-xs text-slate-600">
                  {isFr
                    ? 'Mettez en relief les ascensions fulgurantes et reflux rapides (D. Lisnard en 2026 ; É. Zemmour & V. Pécresse en 2021–2022) face aux socles plus stables.'
                    : 'Highlight rapid surges and reversals (D. Lisnard in 2026; É. Zemmour & V. Pécresse in 2021–2022) against steadier polling bases.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleToggleMeteor}
                className={`inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white shadow-sm transition cursor-pointer ${
                  meteorMode ? 'bg-amber-600 hover:bg-amber-700' : 'bg-[#002395] hover:bg-blue-900'
                }`}
              >
                <span>
                  {meteorMode
                    ? isFr
                      ? 'Mode « Fusées » activé (Quitter)'
                      : '« Meteor » Mode Active (Exit)'
                    : isFr
                    ? 'Isoler les « fusées » électorales'
                    : 'Highlight « Meteor » Trajectories'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-white text-slate-700 border border-slate-300 hover:bg-slate-100 transition cursor-pointer"
              >
                {isFr ? 'Tout afficher' : 'Show All'}
              </button>
            </div>
          </div>

          {/* Quick Jump Anchor Links */}
          <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-100 text-xs">
            <span className="text-slate-400 font-semibold uppercase tracking-wider mr-1">
              {isFr ? 'Accès rapide :' : 'Jump to:'}
            </span>
            <a
              href="#jalons"
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition"
            >
              {isFr ? 'Chronologie & Points de bascule' : 'Milestones & Turning Points'}
            </a>
            <a
              href="#comparaison-decembre"
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition"
            >
              {isFr ? 'Déc. 2021 vs Déc. 2026 (J–4 mois)' : 'Dec. 2021 vs Dec. 2026 (T–4 months)'}
            </a>
          </div>
        </div>
      </section>

      {/* Dual Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* CHART A: 2027 */}
        <article
          id="chart-2027-card"
          className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
        >
          <div className="p-5 sm:p-6 border-b border-slate-100">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-[#002395] border border-blue-100">
                {isFr ? 'Cycle 2027 • En cours (J–4 mois)' : '2027 Cycle • Ongoing (T–4 months)'}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {isFr ? 'Moyennes mensuelles (%)' : 'Monthly averages (%)'}
              </span>
            </div>
            <h3 className="font-serif text-xl font-bold text-slate-900">
              {isFr
                ? 'Présidentielle 2027 — Dynamique récente (Juin – Décembre 2026)'
                : '2027 Presidential Race — Recent Dynamics (June – December 2026)'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {isFr
                ? 'Agrégation des intentions de vote au 1er tour (Ipsos, Odoxa, Elabe, Ifop, Toluna-Harris Interactive).'
                : 'Monthly 1st-round polling averages (Ipsos, Odoxa, Elabe, Ifop, Toluna-Harris Interactive).'}
            </p>
          </div>

          <div className="px-5 pt-3 pb-2 bg-slate-50/70 border-b border-slate-100">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              {isFr ? 'Cliquer pour filtrer les personnalités testées :' : 'Click to filter tested candidates:'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {candidates2027.map((cand) => {
                const active = visible2027.includes(cand.id);
                return (
                  <button
                    key={cand.id}
                    type="button"
                    onClick={() => toggleCandidate(setVisible2027, cand.id)}
                    className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                      active
                        ? 'bg-white text-slate-800 border-slate-300 shadow-2xs'
                        : 'bg-slate-100 text-slate-400 border-transparent opacity-60 line-through'
                    } ${meteorMode && cand.isMeteor && active ? 'ring-2 ring-amber-400 border-amber-400 font-bold' : ''}`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cand.color }} />
                    <span>{cand.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 sm:p-6 flex-grow flex flex-col justify-center">
            <InteractiveLineChart
              labels={LABELS_2027[isFr ? 'fr' : 'en']}
              candidates={candidates2027}
              visibleIds={visible2027}
              meteorMode={meteorMode}
              is2022={false}
              lang={lang}
            />
          </div>

          <div className="px-5 py-3.5 bg-amber-50/70 border-t border-amber-100 text-xs text-slate-700 flex items-start space-x-2.5">
            <span className="font-bold text-amber-800 shrink-0">
              {isFr ? 'Observation déc. 2026 :' : 'Dec. 2026 note:'}
            </span>
            <span>
              {isFr ? (
                <>
                  Selon les enquêtes Odoxa (terrain 2–3 déc., pub. 8 déc.) et Toluna Harris Interactive (terrain 2–3 déc., pub. 7 déc. 2026),{' '}
                  <strong>David Lisnard</strong> grimpe à 15 %–18 % (+10 à +12 pts depuis l’été), tandis qu’
                  <strong>Édouard Philippe</strong> recule de 17 % à 7 %–9 %. <strong>Marine Le Pen</strong> demeure stable autour de 31 %–32 %.
                </>
              ) : (
                <>
                  According to Odoxa (fieldwork Dec 2–3, pub. Dec 8) and Toluna Harris Interactive (fieldwork Dec 2–3, pub. Dec 7, 2026),{' '}
                  <strong>David Lisnard</strong> climbs to 15%–18% (+10 to +12 pts since summer), while{' '}
                  <strong>Édouard Philippe</strong> drops from 17% to 7%–9%. <strong>Marine Le Pen</strong> remains steady around 31%–32%.
                </>
              )}
            </span>
          </div>
        </article>

        {/* CHART B: 2022 */}
        <article
          id="chart-2022-card"
          className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col"
        >
          <div className="p-5 sm:p-6 border-b border-slate-100">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                {isFr ? 'Cycle 2022 • Référence historique' : '2022 Cycle • Historical Benchmark'}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {isFr ? 'Sondages & Résultat réel (%)' : 'Polls & Actual Result (%)'}
              </span>
            </div>
            <h3 className="font-serif text-xl font-bold text-slate-900">
              {isFr
                ? 'Présidentielle 2022 — Le précédent historique (Sept. 2021 – Avril 2022)'
                : '2022 Presidential Race — Historical Precedent (Sept. 2021 – April 2022)'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              {isFr
                ? "De la poussée d'Éric Zemmour (automne 2021) au pic post-congrès de Valérie Pécresse (déc. 2021), jusqu'au verdict du 10 avril 2022."
                : 'From Éric Zemmour’s autumn 2021 surge to Valérie Pécresse’s Dec. 2021 post-congress peak, through the April 10, 2022 vote.'}
            </p>
          </div>

          <div className="px-5 pt-3 pb-2 bg-slate-50/70 border-b border-slate-100">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
              {isFr ? 'Cliquer pour filtrer les candidats de 2022 :' : 'Click to filter 2022 candidates:'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {INITIAL_CANDIDATES_2022.map((cand) => {
                const active = visible2022.includes(cand.id);
                return (
                  <button
                    key={cand.id}
                    type="button"
                    onClick={() => toggleCandidate(setVisible2022, cand.id)}
                    className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition cursor-pointer ${
                      active
                        ? 'bg-white text-slate-800 border-slate-300 shadow-2xs'
                        : 'bg-slate-100 text-slate-400 border-transparent opacity-60 line-through'
                    } ${meteorMode && cand.isMeteor && active ? 'ring-2 ring-amber-400 border-amber-400 font-bold' : ''}`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cand.color }} />
                    <span>{cand.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 sm:p-6 flex-grow flex flex-col justify-center">
            <InteractiveLineChart
              labels={LABELS_2022[isFr ? 'fr' : 'en']}
              candidates={INITIAL_CANDIDATES_2022}
              visibleIds={visible2022}
              meteorMode={meteorMode}
              is2022={true}
              lang={lang}
            />
          </div>

          <div className="px-5 py-3.5 bg-slate-100/80 border-t border-slate-200 text-xs text-slate-700 flex items-start space-x-2.5">
            <span className="font-bold text-slate-900 shrink-0">
              {isFr ? 'Rappel avril 2022 :' : 'April 2022 recap:'}
            </span>
            <span>
              {isFr ? (
                <>
                  Après avoir culminé à <strong>17 %</strong> en novembre 2021 (É. Zemmour) et <strong>20 %</strong> en décembre 2021 (V. Pécresse), les deux candidats ont terminé respectivement à <strong>7,07 %</strong> et <strong>4,78 %</strong> au 1er tour (Ministère de l’Intérieur).
                </>
              ) : (
                <>
                  After peaking at <strong>17%</strong> in November 2021 (É. Zemmour) and <strong>20%</strong> in December 2021 (V. Pécresse), both candidates finished at <strong>7.07%</strong> and <strong>4.78%</strong> respectively in Round 1 (Ministry of the Interior).
                </>
              )}
            </span>
          </div>
        </article>
      </div>

      {/* Interactive Milestone Timeline Cards */}
      <section id="jalons" className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#002395]">
              {isFr ? 'Points de bascule' : 'Turning Points'}
            </span>
            <h3 className="font-serif text-2xl font-bold text-slate-900 mt-1">
              {isFr
                ? 'Anatomie des « bulles » et consolidations électorales'
                : 'Anatomy of Electoral Bubbles & Late Consolidations'}
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            {isFr
              ? 'Cliquez sur un jalon pour focaliser les graphiques correspondants'
              : 'Click any milestone to focus the matching chart curves'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => focusMilestone('zemmour2021')}
            className="text-left p-4 rounded-xl border border-slate-200 hover:border-purple-400 hover:bg-purple-50/30 transition group cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-purple-100 text-purple-800">
                  Oct.–Nov. 2021
                </span>
                <span className="text-xs text-slate-400 group-hover:text-purple-700 font-medium">2022 →</span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm mb-1.5">
                {isFr ? "L'ascension éclair d'Éric Zemmour" : 'Éric Zemmour’s Blitz Surge'}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isFr
                  ? 'Avant même sa déclaration officielle, les enquêtes Ipsos et Harris Interactive le portent de 7 % (sept.) à 17 % (nov. 2021), entamant temporairement le socle de Marine Le Pen (15 %).'
                  : 'Even before formally declaring, Ipsos and Harris Interactive polls lifted him from 7% (Sept.) to 17% (Nov. 2021), temporarily denting Marine Le Pen’s base (15%).'}
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] font-semibold text-purple-800">
              {isFr ? 'Score final 1er tour : 7,07 %' : 'Final Round 1 result: 7.07%'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => focusMilestone('pecresse2021')}
            className="text-left p-4 rounded-xl border border-slate-200 hover:border-sky-400 hover:bg-sky-50/30 transition group cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-sky-100 text-sky-800">
                  {isFr ? 'Décembre 2021' : 'December 2021'}
                </span>
                <span className="text-xs text-slate-400 group-hover:text-sky-700 font-medium">2022 →</span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm mb-1.5">
                {isFr ? "L'effet Congrès LR de Valérie Pécresse" : 'Valérie Pécresse’s LR Congress Bounce'}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isFr
                  ? 'Investie par Les Républicains début décembre 2021, elle bondit de 10 % à 20 % (et est testée gagnante au 2nd tour à 52 % dans un sondage Elabe) avant un effritement continu dès janvier 2022.'
                  : 'Nominated by Les Républicains in early Dec. 2021, she jumped from 10% to 20% (and led Macron 52%–48% in an Elabe runoff test) before steadily sliding from Jan. 2022 onward.'}
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] font-semibold text-sky-800">
              {isFr ? 'Score final 1er tour : 4,78 %' : 'Final Round 1 result: 4.78%'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => focusMilestone('melenchon2022')}
            className="text-left p-4 rounded-xl border border-slate-200 hover:border-red-400 hover:bg-red-50/30 transition group cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-red-100 text-red-800">
                  {isFr ? 'Mars–Avril 2022' : 'March–April 2022'}
                </span>
                <span className="text-xs text-slate-400 group-hover:text-red-700 font-medium">2022 →</span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm mb-1.5">
                {isFr ? 'Le « vote utile » tardif à gauche' : 'Late Left-Wing Tactical Consolidation'}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isFr
                  ? "Longtemps plafonné autour de 8–9 % à l'automne 2021, Jean-Luc Mélenchon agrège l'électorat de gauche dans les trois dernières semaines pour atteindre 21,95 % au soir du 10 avril."
                  : 'Stuck around 8–9% in autumn 2021, Jean-Luc Mélenchon consolidated left-wing tactical voters in the final three weeks to reach 21.95% on April 10.'}
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-slate-100 text-[11px] font-semibold text-red-800">
              {isFr ? 'Progression finale : +13 pts' : 'Final late surge: +13 pts'}
            </div>
          </button>

          <button
            type="button"
            onClick={() => focusMilestone('lisnard2026')}
            className="text-left p-4 rounded-xl border border-amber-300 bg-amber-50/30 hover:bg-amber-50/70 transition group cursor-pointer flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-amber-200 text-amber-900">
                  {isFr ? 'Oct.–Déc. 2026' : 'Oct.–Dec. 2026'}
                </span>
                <span className="text-xs text-amber-800 font-medium">2027 →</span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm mb-1.5">
                {isFr ? 'La « fusée » David Lisnard' : 'The David Lisnard "Rocket"'}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {isFr
                  ? "Crédité de 5 % à l'été 2026, le maire de Cannes grimpe à 9 % (oct.), 12 % (nov.) puis 15 %–18 % (déc. 2026, Odoxa / Toluna Harris), captant une part de l'électorat d'Édouard Philippe et de Bruno Retailleau."
                  : 'Polling at 5% in summer 2026, the Cannes mayor climbed to 9% (Oct.), 12% (Nov.), and 15%–18% (Dec. 2026, Odoxa / Toluna Harris), drawing support from Édouard Philippe and Bruno Retailleau.'}
              </p>
            </div>
            <div className="mt-3 pt-2 border-t border-amber-200/70 text-[11px] font-semibold text-amber-900">
              {isFr
                ? 'Test 2nd tour Odoxa (pub. 8 déc. 2026) : 53 % – 47 %'
                : 'Odoxa runoff test (pub. Dec 8, 2026): 53% – 47%'}
            </div>
          </button>
        </div>
      </section>

      {/* Side-by-Side Comparison: December 2021 vs December 2026 */}
      <section id="comparaison-decembre" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-red-600">
              {isFr ? 'Arrêt sur image • J–4 mois' : 'Snapshot • T–4 Months'}
            </span>
            <h3 className="font-serif text-2xl font-bold text-slate-900 mt-1">
              {isFr
                ? 'Même stade de la campagne : Décembre 2021 vs Décembre 2026'
                : 'Same Campaign Stage: December 2021 vs December 2026'}
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            {isFr
              ? 'Photographie comparative à quatre mois du premier tour'
              : 'Comparative snapshot four months ahead of Round 1'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card: December 2021 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {isFr ? 'Archives Électorales' : 'Electoral Archives'}
                </span>
                <h4 className="text-lg font-bold text-slate-900">
                  {isFr
                    ? 'Décembre 2021 (4 mois avant avril 2022)'
                    : 'December 2021 (4 months before April 2022)'}
                </h4>
              </div>
              <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                {isFr ? 'Cycle 2022' : '2022 Cycle'}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Emmanuel Macron (LREM)</span>
                  <span>
                    ~24.0% <span className="text-slate-400 font-normal">(Final: 27.85%)</span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-amber-500 h-2 rounded-full" style={{ width: '68%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-sky-800">
                    {isFr ? 'Valérie Pécresse (LR) • Pic post-congrès' : 'Valérie Pécresse (LR) • Post-congress peak'}
                  </span>
                  <span className="text-sky-800">
                    ~18.5% <span className="text-slate-400 font-normal">(Final: 4.78%)</span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-sky-600 h-2 rounded-full" style={{ width: '53%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Marine Le Pen (RN)</span>
                  <span>
                    ~16.0% <span className="text-slate-400 font-normal">(Final: 23.15%)</span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-blue-900 h-2 rounded-full" style={{ width: '46%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-purple-800">
                    {isFr ? 'Éric Zemmour (Reconquête) • Décrue post-pic' : 'Éric Zemmour (Reconquête) • Post-peak slide'}
                  </span>
                  <span className="text-purple-800">
                    ~14.5% <span className="text-slate-400 font-normal">(Final: 7.07%)</span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-purple-700 h-2 rounded-full" style={{ width: '41%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Jean-Luc Mélenchon (LFI)</span>
                  <span>
                    ~9.0% <span className="text-slate-400 font-normal">(Final: 21.95%)</span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-red-600 h-2 rounded-full" style={{ width: '26%' }} />
                </div>
              </div>
            </div>

            <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              {isFr ? (
                <>
                  <strong>Enseignement :</strong> En décembre 2021, deux candidats de droite (V. Pécresse et É. Zemmour) totalisaient ~33 % des intentions de vote, reléguant Marine Le Pen à 16 % et Jean-Luc Mélenchon à 9 %. Quatre mois plus tard, ces deux derniers accédaient au podium final (23,15 % et 21,95 %).
                </>
              ) : (
                <>
                  <strong>Key takeaway:</strong> In December 2021, two right-wing contenders (V. Pécresse and É. Zemmour) held ~33% combined, leaving Marine Le Pen at 16% and Jean-Luc Mélenchon at 9%. Four months later, Le Pen and Mélenchon finished 2nd and 3rd (23.15% and 21.95%).
                </>
              )}
            </p>
          </div>

          {/* Card: December 2026 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div>
                <span className="text-xs font-semibold text-[#002395] uppercase tracking-wider">
                  {isFr ? 'Baromètre Actuel' : 'Current Barometer'}
                </span>
                <h4 className="text-lg font-bold text-slate-900">
                  {isFr
                    ? 'Décembre 2026 (4 mois avant avril 2027)'
                    : 'December 2026 (4 months before April 2027)'}
                </h4>
              </div>
              <span className="px-3 py-1 rounded-lg bg-blue-50 text-[#002395] border border-blue-100 text-xs font-bold">
                {isFr ? 'Cycle 2027' : '2027 Cycle'}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Marine Le Pen (RN)</span>
                  <span>
                    ~31%–32%{' '}
                    <span className="text-slate-400 font-normal">
                      {isFr ? '(Socle stable)' : '(Steady base)'}
                    </span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-blue-900 h-2 rounded-full" style={{ width: '88%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Jean-Luc Mélenchon (LFI / Écologistes)</span>
                  <span>
                    ~17.5%–18%{' '}
                    <span className="text-slate-400 font-normal">
                      {isFr ? '(+3 pts depuis l’été)' : '(+3 pts since summer)'}
                    </span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-red-600 h-2 rounded-full" style={{ width: '51%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-amber-800">
                    {isFr
                      ? 'David Lisnard (Nouvelle Énergie) • Dynamique haussière'
                      : 'David Lisnard (Nouvelle Énergie) • Surging momentum'}
                  </span>
                  <span className="text-amber-800">
                    ~15%–18%{' '}
                    <span className="text-slate-400 font-normal">
                      {isFr ? '(+10 à +12 pts depuis l’été)' : '(+10 to +12 pts since summer)'}
                    </span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-amber-600 h-2 rounded-full" style={{ width: '48%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>
                    {isFr
                      ? 'Raphaël Glucksmann (PP) & Édouard Philippe (Horizons)'
                      : 'Raphaël Glucksmann (PP) & Édouard Philippe (Horizons)'}
                  </span>
                  <span>~7%–10%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-teal-600 h-2 rounded-full" style={{ width: '26%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Gabriel Attal (Ren.) & Bruno Retailleau (LR)</span>
                  <span>~4.5%–6%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-slate-500 h-2 rounded-full" style={{ width: '17%' }} />
                </div>
              </div>
            </div>

            <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
              {isFr ? (
                <>
                  <strong>Point de vigilance :</strong> À l’inverse de décembre 2021, Marine Le Pen conserve en décembre 2026 un socle élevé (~31 %–32 %). En revanche, le bloc central et la droite classique (D. Lisnard, É. Philippe, G. Attal, B. Retailleau) connaissent une forte recomposition interne.
                </>
              ) : (
                <>
                  <strong>Key watchpoint:</strong> Unlike December 2021, Marine Le Pen holds a high floor (~31%–32%) in December 2026. Meanwhile, the center and traditional right (D. Lisnard, É. Philippe, G. Attal, B. Retailleau) are undergoing major internal realignment.
                </>
              )}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

