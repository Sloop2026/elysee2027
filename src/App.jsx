import React, { useState, useEffect } from 'react';
import {
  BarChart3, Compass, Scale, Calendar, Newspaper, CheckCircle2,
  AlertTriangle, XCircle, Clock, ArrowRight, ShieldCheck, Home,
  TrendingUp, Users, Vote, Landmark, FileSignature, Tv, FileText,
  X, Info, Lock, LogOut, MessageSquare
} from 'lucide-react';

const EXPECTED_USER = import.meta.env.VITE_SITE_USER || 'elysee';
const EXPECTED_PASS = import.meta.env.VITE_SITE_PASS || '2027';
const AUTH_STORAGE_KEY = 'elysee2027_auth_ok';

// Contact email and Formspree endpoint
const CONTACT_EMAIL = 'contact@elysee2027.eu';
const FEEDBACK_ENDPOINT = ''; // e.g. 'https://formspree.io/f/yourFormId'

export default function App() {
  const [authenticated, setAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem(AUTH_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [loggedOut, setLoggedOut] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);

  const [data, setData] = useState(null);
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedScenario, setSelectedScenario] = useState('fragmented');
  const [selectedRunoff, setSelectedRunoff] = useState('lisnard');
  const [selectedCandidateId, setSelectedCandidateId] = useState('lepen');
  const [blocFilter, setBlocFilter] = useState('all');
  const [showWithdrawn, setShowWithdrawn] = useState(true);
  const [compareIds, setCompareIds] = useState(['lepen', 'lisnard', 'melenchon']);
  const [factFilter, setFactFilter] = useState('ALL');
  const [legalModalTab, setLegalModalTab] = useState(null);

  // Feedback modal state
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [fbRating, setFbRating] = useState('Prefer not to say');
  const [fbMessage, setFbMessage] = useState('');
  const [fbName, setFbName] = useState('');
  const [fbEmail, setFbEmail] = useState('');
  const [fbOrg, setFbOrg] = useState('');
  const [fbStatus, setFbStatus] = useState('idle'); // 'idle' | 'sending' | 'sent' | 'error'

  useEffect(() => {
    if (!authenticated) return;
    fetch('/data/election-2027.json')
      .then((res) => res.json())
      .then((json) => setData(json))
      .catch((err) => console.error('Failed to load election data:', err));
  }, [authenticated]);

  const isEn = lang === 'en';

  const handleLogin = (e) => {
    e.preventDefault();
    if (
      usernameInput.trim() === EXPECTED_USER &&
      passwordInput === EXPECTED_PASS
    ) {
      setAuthenticated(true);
      setLoggedOut(false);
      setAuthError(false);
      setPasswordInput('');
      try {
        sessionStorage.setItem(AUTH_STORAGE_KEY, '1');
      } catch {
        // Ignore storage errors in restricted browsing modes
      }
    } else {
      setAuthError(true);
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setLoggedOut(true);
    setPasswordInput('');
    setAuthError(false);
    try {
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const openFeedbackModal = () => {
    setFbStatus('idle');
    setFeedbackOpen(true);
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!fbMessage.trim()) return;

    const currentPageLabel = `/${activeTab}`;

    if (FEEDBACK_ENDPOINT) {
      setFbStatus('sending');
      try {
        const formData = new FormData();
        formData.append('_subject', `[Élysée 2027 Feedback] Page ${currentPageLabel}`);
        formData.append('site', 'elysee2027.eu');
        formData.append('page', currentPageLabel);
        formData.append('language', lang.toUpperCase());
        formData.append('ease_of_use', fbRating);
        formData.append('message', fbMessage.trim());
        if (fbName.trim()) formData.append('name', fbName.trim());
        if (fbEmail.trim()) formData.append('email', fbEmail.trim());
        if (fbOrg.trim()) formData.append('organisation_or_role', fbOrg.trim());

        const res = await fetch(FEEDBACK_ENDPOINT, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
          },
          body: formData,
        });
        if (!res.ok) throw new Error('Submission failed');
        setFbStatus('sent');
        setFbMessage('');
      } catch {
        setFbStatus('error');
      }
      return;
    }

    // Default zero-backend mailto fallback pre-filled with all fields
    const subject = encodeURIComponent(`[Élysée 2027 Feedback] Page ${currentPageLabel}`);
    const bodyLines = [
      `Page: ${currentPageLabel} (${lang.toUpperCase()})`,
      `Ease of use (1-5): ${fbRating}`,
      ``,
      `Feedback:`,
      fbMessage.trim(),
      ``,
      `--- About the sender ---`,
      `Name: ${fbName.trim() || 'Not provided'}`,
      `Email: ${fbEmail.trim() || 'Not provided'}`,
      `Organisation or role: ${fbOrg.trim() || 'Not provided'}`,
    ];
    const body = encodeURIComponent(bodyLines.join('\n'));
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setFbStatus('sent');
    setFbMessage('');
  };

  if (!authenticated && loggedOut) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-3 rounded overflow-hidden">
                <span className="w-1 bg-blue-600" />
                <span className="w-1 bg-white" />
                <span className="w-1 bg-red-600" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold tracking-tight">ÉLYSÉE 2027</h1>
                <p className="text-xs text-slate-400">elysee2027.eu</p>
              </div>
            </div>

            <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-md transition ${
                  isEn ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('fr')}
                className={`px-2.5 py-1 rounded-md transition ${
                  !isEn ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                FR
              </button>
            </div>
          </div>

          <div className="space-y-3 py-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-950/70 border border-emerald-800/60 px-2.5 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isEn ? 'Signed out' : 'Déconnecté'}
            </div>
            <h2 className="text-xl font-bold leading-snug">
              {isEn
                ? 'Thank you for your visit. We hope you found it useful. You are now logged out.'
                : 'Merci de votre visite. Nous espérons que vous l’avez trouvée utile. Vous êtes maintenant déconnecté.'}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setLoggedOut(false)}
            className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition cursor-pointer"
          >
            {isEn ? 'Sign in again' : 'Se reconnecter'}
          </button>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-3 rounded overflow-hidden">
                <span className="w-1 bg-blue-600" />
                <span className="w-1 bg-white" />
                <span className="w-1 bg-red-600" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold tracking-tight">ÉLYSÉE 2027</h1>
                <p className="text-xs text-slate-400">elysee2027.eu</p>
              </div>
            </div>

            <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-md transition ${
                  isEn ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('fr')}
                className={`px-2.5 py-1 rounded-md transition ${
                  !isEn ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                FR
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-300 bg-blue-950/80 border border-blue-800/60 px-2.5 py-1 rounded-full">
              <Lock className="w-3.5 h-3.5" />
              {isEn ? 'Restricted access' : 'Accès réservé'}
            </div>
            <h2 className="text-xl font-bold">
              {isEn ? 'Sign in to the observatory' : 'Connexion à l’Observatoire'}
            </h2>
            <p className="text-xs text-slate-400">
              {isEn
                ? 'Enter your username and password to view 2027 polling, scenarios, and analysis.'
                : 'Saisissez votre identifiant et votre mot de passe pour accéder aux données 2027.'}
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-300">
                {isEn ? 'Username' : 'Identifiant'}
              </label>
              <input
                type="text"
                autoComplete="username"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-300">
                {isEn ? 'Password' : 'Mot de passe'}
              </label>
              <input
                type="password"
                autoComplete="current-password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
                required
              />
            </div>

            {authError && (
              <div className="text-xs text-red-300 bg-red-950/60 border border-red-800/70 rounded-lg px-3 py-2">
                {isEn
                  ? 'Incorrect username or password. Please try again.'
                  : 'Identifiant ou mot de passe incorrect. Veuillez réessayer.'}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition cursor-pointer"
            >
              {isEn ? 'Unlock observatory' : 'Accéder à l’observatoire'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center space-y-2">
          <div className="text-xl font-bold tracking-tight">ÉLYSÉE 2027</div>
          <div className="text-sm text-slate-400">Loading observatory data...</div>
        </div>
      </div>
    );
  }

  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(data.meta.electionRound1) - new Date()) / (1000 * 60 * 60 * 24))
  );

  const scenario = data.scenarios.find((s) => s.id === selectedScenario) || data.scenarios[0];
  const runoff = data.runoffs.find((r) => r.id === selectedRunoff) || data.runoffs[0];
  const activeCandidate =
    data.candidates.find((c) => c.id === selectedCandidateId) || data.candidates[0];

  const filteredCandidates = data.candidates.filter((c) => {
    const matchesBloc = blocFilter === 'all' || c.bloc === blocFilter;
    const matchesStatus = showWithdrawn || !c.withdrawn;
    return matchesBloc && matchesStatus;
  });

  const toggleCompare = (id) => {
    if (compareIds.includes(id)) {
      if (compareIds.length > 2) setCompareIds(compareIds.filter((x) => x !== id));
    } else if (compareIds.length < 4) {
      setCompareIds([...compareIds, id]);
    }
  };

  const tabs = [
    { id: 'overview', icon: Home, labelEn: 'Overview', labelFr: 'Vue d’ensemble' },
    { id: 'polls', icon: BarChart3, labelEn: 'Polls & scenarios', labelFr: 'Sondages & Scénarios' },
    { id: 'compass', icon: Compass, labelEn: 'Candidates & compass', labelFr: 'Candidats & Boussole' },
    { id: 'comparator', icon: Scale, labelEn: 'Policy comparator', labelFr: 'Comparateur' },
    { id: 'roadmap', icon: Calendar, labelEn: 'Road to the Élysée', labelFr: 'Route vers l’Élysée' },
    { id: 'news', icon: Newspaper, labelEn: 'News & fact-check', labelFr: 'Actus & Fact-Check' },
  ];

  const keyDynamics = [
    {
      icon: ShieldCheck,
      titleEn: 'Erosion of the “republican front”',
      titleFr: 'Érosion du « Front républicain »',
      bodyEn:
        'Historically, mainstream left- and right-wing voters united in the second round to block the far right. Current polling indicates that cross-bloc voting has weakened significantly, particularly when Le Pen faces figures associated with Emmanuel Macron’s coalition (such as Édouard Philippe or Gabriel Attal, both of whom have lost 5 to 6 runoff points since August 2026) or the radical left.',
      bodyFr:
        'Historiquement, les électeurs de gauche et de droite se rassemblaient au second tour pour faire barrage à l’extrême droite. Les enquêtes actuelles montrent un net affaiblissement de ce report républicain, en particulier face aux figures associées à la coalition d’Emmanuel Macron (comme Édouard Philippe ou Gabriel Attal, tous deux en recul de 5 à 6 points au second tour depuis août 2026) ou à la gauche radicale.',
    },
    {
      icon: Users,
      titleEn: 'The left-right paradox',
      titleFr: 'Le paradoxe gauche-droite',
      bodyEn:
        'While Jean-Luc Mélenchon consistently places second in multi-candidate first-round polls, he suffers from the highest rejection rate in a head-to-head runoff, with large shares of centre and traditional right voters either abstaining or backing Le Pen. Conversely, David Lisnard is better positioned to retain traditional conservative voters while attracting moderate voters reluctant to back Le Pen, though he still struggles to reach the second round unless the centre-right consolidates behind him.',
      bodyFr:
        'Si Jean-Luc Mélenchon occupe régulièrement la deuxième place dans les sondages de premier tour à candidatures multiples, il subit le taux de rejet le plus élevé en duel de second tour, une large part des électeurs du centre et de la droite traditionnelle choisissant l’abstention ou le vote Le Pen. À l’inverse, David Lisnard est mieux placé pour retenir l’électorat conservateur tout en attirant des modérés réticents face à Le Pen, même s’il peine encore à atteindre le second tour sans union préalable de la droite et du centre.',
    },
    {
      icon: Vote,
      titleEn: 'High abstention & blank ballots',
      titleFr: 'Forte abstention et votes blancs',
      bodyEn:
        'Pollsters note that in almost every tested runoff, high levels of abstention, blank votes, or undecided respondents mean that neither candidate commands an outright majority of all registered French voters.',
      bodyFr:
        'Les instituts soulignent que dans la quasi-totalité des duels testés, l’ampleur de l’abstention, des votes blancs ou des indécis signifie qu’aucun des deux finalistes ne réunit la majorité absolue des électeurs inscrits.',
    },
  ];

  const institutionalPillars = [
    {
      icon: Landmark,
      titleEn: 'Two-round majority system',
      titleFr: 'Scrutin uninominal majoritaire à deux tours',
      bodyEn:
        'Elected by direct universal suffrage for a five-year term (the quinquennat). If no candidate secures over 50% of valid ballots cast in Round 1, only the top two finishers advance to a decisive head-to-head runoff two weeks later—making strategic alliances and second-round vote transfers decisive.',
      bodyFr:
        'Élu au suffrage universel direct pour cinq ans (le quinquennat). Si aucun candidat n’obtient plus de 50 % des suffrages exprimés au premier tour, seuls les deux candidats arrivés en tête accèdent au duel décisif quinze jours plus tard — rendant déterminants les reports de voix et les accords d’appareil.',
    },
    {
      icon: FileSignature,
      titleEn: 'The 500 parrainages filter',
      titleFr: 'Le filtre des 500 parrainages d’élus',
      bodyEn:
        'To qualify for the ballot, contenders must collect at least 500 signed endorsements from mayors, parliamentarians, or regional/departmental councillors across at least 30 departments, with no more than 10% from a single department. All names are published publicly by the Constitutional Council.',
      bodyFr:
        'Pour figurer sur la ligne de départ, tout prétendant doit recueillir au moins 500 signatures d’élus habilités (maires, parlementaires, conseillers régionaux ou départementaux) réparties dans au moins 30 départements, sans qu’un seul département ne dépasse 10 % du total. Le Conseil constitutionnel publie l’intégralité des noms.',
    },
    {
      icon: Tv,
      titleEn: 'Strict equal airtime & blackout rules',
      titleFr: 'Égalité stricte du temps de parole et réserve',
      bodyEn:
        'Once the official campaign opens two weeks before Round 1, France’s audiovisual regulator (ARCOM) enforces strict minute-for-minute broadcast equality among every validated candidate. Polling publication and campaigning halt entirely at midnight on the Friday before each Sunday vote.',
      bodyFr:
        'Dès l’ouverture de la campagne officielle deux semaines avant le premier tour, l’ARCOM impose une égalité stricte du temps de parole audiovisuel entre tous les candidats officiels. Toute publication de sondage et toute propagande électorale s’interrompent le vendredi à minuit précédant chaque dimanche de scrutin.',
    },
  ];

  const roadmapSteps = [
    {
      dateEn: 'Nov 2026 – Jan 2027',
      dateFr: 'Nov. 2026 – Janv. 2027',
      titleEn: 'Primary debates & coalition negotiations',
      titleFr: 'Négociations d’alliances et candidatures uniques',
      descEn: 'Centre-right (Lisnard, Philippe, Retailleau) and centre-left (Glucksmann) weigh consolidation while Les Écologistes vote Dec 10–13 on ratifying their Nov 30 pact backing Jean-Luc Mélenchon.',
      descFr: 'La droite/centre et la gauche réformiste arbitrent d’éventuelles candidatures uniques tandis que Les Écologistes votent du 10 au 13 déc. sur la ratification de leur accord du 30 nov. avec Jean-Luc Mélenchon.',
    },
    {
      dateEn: 'Feb – Mid-March 2027',
      dateFr: 'Fév. – Mi-mars 2027',
      titleEn: '500 elected endorsements (parrainages)',
      titleFr: 'Recueil des 500 parrainages d’élus',
      descEn: 'Candidates must gather 500 validated signatures from mayors or MPs across at least 30 departments before the Constitutional Council publishes the official candidate list.',
      descFr: 'Chaque candidat doit réunir 500 parrainages validés par le Conseil constitutionnel dans au moins 30 départements avant la publication de la liste officielle.',
    },
    {
      dateEn: 'April 5, 2027',
      dateFr: '5 avril 2027',
      titleEn: 'Official campaign & equal airtime rule',
      titleFr: 'Ouverture de la campagne officielle (égalité stricte)',
      descEn: 'ARCOM enforces strict equal broadcast speaking time for all validated presidential candidates across television and radio.',
      descFr: 'L’ARCOM applique la règle d’égalité stricte du temps de parole entre tous les candidats officiels à la télévision et à la radio.',
    },
    {
      dateEn: 'April 18, 2027',
      dateFr: '18 avril 2027',
      titleEn: 'First round of the presidential election',
      titleFr: 'Premier tour de l’élection présidentielle',
      descEn: 'Polling stations open across metropolitan France (and the Saturday prior in overseas territories). Top two finishers qualify for the decisive runoff.',
      descFr: 'Ouverture des bureaux de vote en métropole (et dès le samedi dans plusieurs collectivités d’outre-mer). Les deux candidats en tête se qualifient pour le second tour.',
    },
    {
      dateEn: 'May 2, 2027',
      dateFr: '2 mai 2027',
      titleEn: 'Second-round runoff & presidential election',
      titleFr: 'Second tour et élection du Président de la République',
      descEn: 'Following the traditional televised head-to-head debate between the two finalists, French voters elect their President for a five-year term, with inauguration taking place by mid-May 2027.',
      descFr: 'Après le traditionnel débat télévisé d’entre-deux-tours, les Français élisent le Président de la République pour cinq ans ; la passation de pouvoirs intervient avant la mi-mai 2027.',
    },
  ];

  const ratingOptions = ['1', '2', '3', '4', '5', 'Prefer not to say'];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-slate-950 text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-3 cursor-pointer"
          >
            <div className="flex h-8 w-3 rounded overflow-hidden">
              <span className="w-1 bg-blue-600" />
              <span className="w-1 bg-white" />
              <span className="w-1 bg-red-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight">ÉLYSÉE 2027</h1>
                <span className="text-[11px] uppercase tracking-wider bg-blue-900/70 text-blue-200 px-2 py-0.5 rounded border border-blue-700/60">
                  elysee2027.eu
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {isEn
                  ? 'French presidential election observatory — polls, compass & policy tracker'
                  : 'Observatoire de l’Élection Présidentielle — Sondages, Boussole & Programmes'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 text-xs bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-300">
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              <span>
                {isEn ? `Updated: ${data.meta.displayDateEn}` : `Mis à jour : ${data.meta.displayDateFr}`}
              </span>
              <span className="text-slate-600">|</span>
              <span className="font-semibold text-amber-400">
                {isEn ? `T-${daysLeft}d` : `J-${daysLeft}`}
              </span>
            </div>

            {/* EN / FR Switcher */}
            <div className="flex items-center bg-slate-900 border border-slate-700 rounded-lg p-0.5 text-xs font-semibold">
              <button
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-md transition ${
                  isEn ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLang('fr')}
                className={`px-2.5 py-1 rounded-md transition ${
                  !isEn ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                FR
              </button>
            </div>

            <button
              onClick={handleLogout}
              title={isEn ? 'Log out' : 'Déconnexion'}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-medium transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{isEn ? 'Log out' : 'Déconnexion'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="max-w-7xl mx-auto px-4 flex overflow-x-auto gap-1 border-t border-slate-900">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap transition ${
                  active
                    ? 'border-blue-500 text-white bg-slate-900/60'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {isEn ? tab.labelEn : tab.labelFr}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 space-y-6">
        {/* TAB 0: OPENING OVERVIEW PAGE */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Hero Briefing Card */}
            <section className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider bg-blue-500/20 text-blue-200 border border-blue-400/30 px-3 py-1 rounded-full">
                  <TrendingUp className="w-3.5 h-3.5" />
                  {isEn ? 'State of the 2027 race' : 'État des forces — Présidentielle 2027'}
                </span>
                <span className="text-xs text-slate-400">
                  {isEn
                    ? `Data as of ${data.meta.displayDateEn} • Round 1: April 18, 2027`
                    : `Données au ${data.meta.displayDateFr} • 1er tour : 18 avril 2027`}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug max-w-4xl">
                {isEn
                  ? 'Marine Le Pen leads every tested second-round runoff, while Cannes mayor David Lisnard emerges as closest challenger'
                  : 'Marine Le Pen en tête de tous les duels de second tour testés, David Lisnard émerge comme son principal challenger'}
              </h2>

              <div className="mt-4 space-y-3 text-sm sm:text-base text-slate-200 leading-relaxed max-w-4xl">
                <p>
                  {isEn
                    ? 'Marine Le Pen currently leads every hypothetical second-round runoff matchup tested by major French polling firms, though the margin varies sharply depending on her opponent.'
                    : 'Marine Le Pen devance actuellement tous ses adversaires potentiels dans les hypothèses de second tour testées par les principaux instituts de sondage français, même si l’écart varie fortement selon la configuration du duel.'}
                </p>
                <p>
                  {isEn
                    ? 'In the latest late-November 2026 surveys, Cannes mayor David Lisnard emerges as her closest challenger, while Jean-Luc Mélenchon—her most frequent second-round opponent in first-round projections—trails by more than 35 percentage points.'
                    : 'Dans les dernières enquêtes de fin novembre 2026, le maire de Cannes David Lisnard s’impose comme son opposant le plus compétitif, tandis que Jean-Luc Mélenchon — son adversaire le plus fréquent dans les projections de premier tour — accuse un retard de plus de 35 points.'}
                </p>
              </div>

              {/* Snapshot KPI Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-6 border-t border-slate-800">
                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
                  <div className="text-xs text-slate-400">
                    {isEn ? '1st-round frontrunner (Marine Le Pen)' : 'Favorite du 1er tour (Marine Le Pen)'}
                  </div>
                  <div className="text-2xl font-mono font-extrabold text-white mt-1">28.5% – 35%</div>
                  <div className="text-xs text-blue-300 mt-0.5">
                    {isEn ? 'Leads all multi-candidate & coalition polls' : 'En tête dans toutes les configurations'}
                  </div>
                </div>
                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
                  <div className="text-xs text-slate-400">
                    {isEn ? 'Closest runoff matchup (vs. David Lisnard)' : 'Duel le plus serré (face à David Lisnard)'}
                  </div>
                  <div className="text-2xl font-mono font-extrabold text-sky-400 mt-1">53% – 47%</div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    {isEn ? 'Ifop-Fiducial (55%–45% in OpinionWay)' : 'Ifop-Fiducial (55 %–45 % chez OpinionWay)'}
                  </div>
                </div>
                <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4">
                  <div className="text-xs text-slate-400">
                    {isEn ? 'Widest runoff margin (vs. J.-L. Mélenchon)' : 'Écart le plus large (face à J.-L. Mélenchon)'}
                  </div>
                  <div className="text-2xl font-mono font-extrabold text-amber-400 mt-1">68% – 32%</div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    {isEn ? '+36 to +38 pt Le Pen advantage' : '+36 à +38 pts d’avance pour Le Pen'}
                  </div>
                </div>
              </div>
            </section>

            {/* Key Second-Round Dynamics Section */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">
                    {isEn ? 'Key second-round dynamics' : 'Les Trois Dynamiques Clés du Second Tour'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isEn
                      ? 'Structural forces shaping head-to-head runoff projections ahead of May 2, 2027'
                      : 'Les ressorts électoraux qui structurent les projections de second tour avant le 2 mai 2027'}
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('polls')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg transition"
                >
                  {isEn ? 'Explore full polling & runoff simulator' : 'Explorer les sondages et simulateurs'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {keyDynamics.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <article
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2.5">
                        <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-blue-100 text-blue-700">
                          <Icon className="w-5 h-5" />
                        </div>
                        <h4 className="text-base font-bold text-slate-900">
                          {isEn ? item.titleEn : item.titleFr}
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {isEn ? item.bodyEn : item.bodyFr}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Quick Navigation Cards to Other Pages */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  tab: 'polls',
                  icon: BarChart3,
                  titleEn: 'Polls & scenarios',
                  titleFr: 'Sondages & Scénarios',
                  descEn: 'Compare 4 first-round coalition hypotheses & 6 head-to-head runoff matchups.',
                  descFr: 'Comparez 4 hypothèses de 1er tour et 6 duels de second tour.',
                },
                {
                  tab: 'compass',
                  icon: Compass,
                  titleEn: 'Candidates & compass',
                  titleFr: 'Candidats & Boussole',
                  descEn: 'Click candidate nodes on the 2D political map to inspect bios & platforms.',
                  descFr: 'Cliquez sur les candidats sur la carte 2D pour voir leurs programmes.',
                },
                {
                  tab: 'comparator',
                  icon: Scale,
                  titleEn: 'Policy comparator',
                  titleFr: 'Comparateur',
                  descEn: 'Place 2 to 4 contenders side by side across key economic and social issues.',
                  descFr: 'Comparez de 2 à 4 candidats côte à côte sur leurs mesures clés.',
                },
                {
                  tab: 'news',
                  icon: Newspaper,
                  titleEn: 'News & fact-check',
                  titleFr: 'Actus & Fact-Check',
                  descEn: 'Read dated campaign dispatches and verified claim checks.',
                  descFr: 'Consultez les dépêches datées et les vérifications de déclarations.',
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.tab}
                    onClick={() => setActiveTab(card.tab)}
                    className="text-left bg-white hover:border-blue-400 rounded-xl border border-slate-200 p-4 shadow-sm transition group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Icon className="w-5 h-5 text-blue-600" />
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
                    </div>
                    <div className="font-bold text-sm text-slate-900">
                      {isEn ? card.titleEn : card.titleFr}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {isEn ? card.descEn : card.descFr}
                    </p>
                  </button>
                );
              })}
            </section>
          </div>
        )}

        {/* TAB 1: POLLS & SCENARIOS */}
        {activeTab === 'polls' && (
          <div className="space-y-6">
            {/* Multi-Scenario Simulator */}
            <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-lg font-bold">
                    {isEn
                      ? 'First-round multi-scenario hypothesis simulator'
                      : 'Simulateur Multi-Scénarios de Premier Tour'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {isEn ? scenario.descEn : scenario.descFr}
                  </p>
                </div>
                <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md font-medium">
                  {isEn ? '1st round: April 18, 2027' : '1er Tour : 18 avril 2027'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 mb-6">
                {data.scenarios.map((sc) => (
                  <button
                    key={sc.id}
                    onClick={() => setSelectedScenario(sc.id)}
                    className={`text-left p-3 rounded-lg border text-xs transition ${
                      selectedScenario === sc.id
                        ? 'border-blue-600 bg-blue-50/70 text-blue-950 font-semibold shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    {isEn ? sc.titleEn : sc.titleFr}
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {scenario.bars.map((bar, idx) => (
                  <div key={bar.id} className="space-y-1">
                    <div className="flex justify-between text-xs sm:text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800">{bar.name}</span>
                        <span className="text-xs text-slate-500">({bar.party})</span>
                        {idx < 2 && (
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                            {isEn ? 'Runoff qual.' : 'Qualifié 2nd tour'}
                          </span>
                        )}
                      </div>
                      <div className="font-mono font-bold text-slate-900">
                        {bar.score.toFixed(1)}%{' '}
                        <span className="text-xs font-normal text-slate-400">({bar.range})</span>
                      </div>
                    </div>
                    <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, bar.score * 2.2)}%`, backgroundColor: bar.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Second Round Simulator */}
            <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h2 className="text-lg font-bold mb-1">
                {isEn
                  ? 'Second-round runoff matchups vs. Marine Le Pen'
                  : 'Simulations de Second Tour face à Marine Le Pen'}
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                {isEn
                  ? 'Select an opponent to compare Ifop-Fiducial (Nov 27–30) and OpinionWay (Nov 25–26) head-to-head projections.'
                  : 'Sélectionnez un adversaire pour comparer les duels Ifop-Fiducial (27–30 nov.) et OpinionWay (25–26 nov.).'}
              </p>

              <div className="flex flex-wrap gap-2 mb-5">
                {data.runoffs.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelectedRunoff(r.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      selectedRunoff === r.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    vs. {r.opponent}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
                    Ifop-Fiducial (27–30 Nov 2026)
                  </div>
                  <div className="flex justify-between text-sm font-bold mb-1.5">
                    <span className="text-blue-900">Marine Le Pen: {runoff.lePenIfop}%</span>
                    <span className="text-sky-700">
                      {runoff.opponent}: {runoff.oppIfop}%
                    </span>
                  </div>
                  <div className="w-full h-4 rounded-full overflow-hidden flex">
                    <div
                      className="bg-blue-900 h-full"
                      style={{ width: `${runoff.lePenIfop}%` }}
                    />
                    <div
                      className="bg-sky-600 h-full"
                      style={{ width: `${runoff.oppIfop}%` }}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-xs font-semibold text-slate-500 uppercase mb-2">
                    OpinionWay (25–26 Nov 2026)
                  </div>
                  {runoff.lePenOw ? (
                    <>
                      <div className="flex justify-between text-sm font-bold mb-1.5">
                        <span className="text-blue-900">Marine Le Pen: {runoff.lePenOw}%</span>
                        <span className="text-sky-700">
                          {runoff.opponent}: {runoff.oppOw}%
                        </span>
                      </div>
                      <div className="w-full h-4 rounded-full overflow-hidden flex">
                        <div
                          className="bg-blue-900 h-full"
                          style={{ width: `${runoff.lePenOw}%` }}
                        />
                        <div
                          className="bg-sky-600 h-full"
                          style={{ width: `${runoff.oppOw}%` }}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-slate-400 italic py-2">
                      {isEn
                        ? 'Matchup not tested in this OpinionWay wave.'
                        : 'Duel non testé dans cette vague OpinionWay.'}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-3 text-xs text-slate-600 bg-blue-50/60 border border-blue-100 rounded-lg p-3">
                <strong>{isEn ? 'Key dynamic: ' : 'Dynamique clé : '}</strong>
                {isEn ? runoff.noteEn : runoff.noteFr}
              </div>
            </section>

            {/* Full 4-Poll Table + Statutory Disclosure */}
            <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm overflow-x-auto space-y-4">
              <h2 className="text-lg font-bold">
                {isEn
                  ? 'Latest multi-candidate polling matrix (baseline)'
                  : 'Tableau Comparatif des Derniers Sondages (Scénario de Référence)'}
              </h2>
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2.5 pr-4">{isEn ? 'Candidate' : 'Candidat'}</th>
                    <th className="py-2.5 px-3">{isEn ? 'Party' : 'Parti'}</th>
                    <th className="py-2.5 px-3">Ifop-Fiducial<br /><span className="text-[11px] font-normal">27–30 Nov</span></th>
                    <th className="py-2.5 px-3">OpinionWay<br /><span className="text-[11px] font-normal">25–26 Nov</span></th>
                    <th className="py-2.5 px-3">Cluster17<br /><span className="text-[11px] font-normal">24–26 Nov</span></th>
                    <th className="py-2.5 pl-3">Harris Int.<br /><span className="text-[11px] font-normal">18–19 Nov</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.pollTable.map((row) => (
                    <tr key={row.candidate} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-4 font-semibold text-slate-900">{row.candidate}</td>
                      <td className="py-2.5 px-3 text-slate-500">{row.party}</td>
                      <td className="py-2.5 px-3 font-mono font-semibold">{row.ifop}</td>
                      <td className="py-2.5 px-3 font-mono">{row.opinionway}</td>
                      <td className="py-2.5 px-3 font-mono">{row.cluster17}</td>
                      <td className="py-2.5 pl-3 font-mono">{row.harris}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-slate-800">
                    {isEn ? 'Statutory disclosure (Law of 19 July 1977): ' : 'Mentions obligatoires (Loi du 19 juillet 1977) : '}
                  </span>
                  {data.institutes
                    .map((inst) => `${inst.name} (${isEn ? inst.datesEn : inst.datesFr}, n=${inst.sample})`)
                    .join(' • ')}
                  .{' '}
                  {isEn
                    ? 'Polls measure snapshots of opinion within statistical margins of error, not election predictions.'
                    : 'Les sondages mesurent un rapport de force à un instant donné dans la limite des marges d’erreur, et non une prédiction.'}
                </div>
                <button
                  onClick={() => setLegalModalTab('methodology')}
                  className="text-blue-700 hover:underline font-semibold whitespace-nowrap"
                >
                  {isEn ? 'Full methodology & Commission des sondages →' : 'Méthodologie & Commission des sondages →'}
                </button>
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: CANDIDATES & COMPASS */}
        {activeTab === 'compass' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="text-lg font-bold">
                  {isEn ? '2027 interactive political compass' : 'Boussole Politique Interactive 2027'}
                </h2>
                <div className="flex flex-wrap items-center gap-1 text-xs">
                  {[
                    { id: 'all', labelEn: 'All', labelFr: 'Tous' },
                    { id: 'left', labelEn: 'Left', labelFr: 'Gauche' },
                    { id: 'center', labelEn: 'Centre', labelFr: 'Centre' },
                    { id: 'right', labelEn: 'Right', labelFr: 'Droite' },
                    { id: 'far-right', labelEn: 'Nationalist', labelFr: 'Droite Nat.' },
                  ].map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setBlocFilter(b.id)}
                      className={`px-2.5 py-1 rounded border ${
                        blocFilter === b.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {isEn ? b.labelEn : b.labelFr}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 mb-4 text-xs text-slate-500 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" />
                    {isEn ? 'Active contender' : 'Candidat actif'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3 h-3 rounded-full border-2 border-dashed border-amber-600 bg-emerald-600/70 inline-block" />
                    {isEn ? 'Withdrawn / allied' : 'Retrait / Rallié'}
                  </span>
                </div>
                <label className="inline-flex items-center gap-1.5 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={showWithdrawn}
                    onChange={(e) => setShowWithdrawn(e.target.checked)}
                    className="rounded border-slate-300 text-blue-600"
                  />
                  {isEn ? 'Show withdrawn' : 'Afficher les retraits'}
                </label>
              </div>

              <div className="relative aspect-square max-w-md mx-auto bg-slate-50 rounded-xl border border-slate-200 p-4">
                <svg viewBox="-115 -115 230 230" className="w-full h-full overflow-visible">
                  <line x1="-100" y1="0" x2="100" y2="0" stroke="#cbd5e1" strokeWidth="1.5" />
                  <line x1="0" y1="-100" x2="0" y2="100" stroke="#cbd5e1" strokeWidth="1.5" />
                  <rect x="-100" y="-100" width="200" height="200" fill="none" stroke="#e2e8f0" strokeWidth="1" />

                  <text x="0" y="-104" textAnchor="middle" className="text-[7px] fill-slate-500 font-semibold">
                    {isEn ? 'AUTHORITY / SOVEREIGNISM' : 'AUTORITÉ / SOUVERAINISME'}
                  </text>
                  <text x="0" y="111" textAnchor="middle" className="text-[7px] fill-slate-500 font-semibold">
                    {isEn ? 'SOCIETAL LIBERALISM / EU' : 'LIBÉRALISME SOCIÉTAL / UE'}
                  </text>
                  <text x="-102" y="-4" textAnchor="start" className="text-[7px] fill-slate-500 font-semibold">
                    {isEn ? 'STATE INTERVENTION' : 'INTERVENTIONNISME'}
                  </text>
                  <text x="102" y="-4" textAnchor="end" className="text-[7px] fill-slate-500 font-semibold">
                    {isEn ? 'FREE MARKET' : 'LIBÉRALISME ÉCO.'}
                  </text>

                  {filteredCandidates.map((cand) => {
                    const isSelected = cand.id === activeCandidate.id;
                    const isWithdrawn = Boolean(cand.withdrawn);
                    return (
                      <g
                        key={cand.id}
                        transform={`translate(${cand.x}, ${-cand.y})`}
                        onClick={() => setSelectedCandidateId(cand.id)}
                        className="cursor-pointer"
                        opacity={isWithdrawn && !isSelected ? 0.72 : 1}
                      >
                        {isWithdrawn && (
                          <circle
                            r={isSelected ? 16 : 13}
                            fill="none"
                            stroke="#d97706"
                            strokeWidth="1.5"
                            strokeDasharray="2.5 2"
                          />
                        )}
                        <circle
                          r={isSelected ? 13 : 10}
                          fill={cand.color}
                          stroke={isSelected ? '#0f172a' : '#ffffff'}
                          strokeWidth={isSelected ? 2.5 : 1.5}
                        />
                        <text
                          y="3"
                          textAnchor="middle"
                          className="text-[6.5px] fill-white font-bold pointer-events-none"
                        >
                          {cand.initials}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <p className="text-center text-xs text-slate-400 mt-2">
                {isEn
                  ? 'Click any dot on the compass to inspect the candidate’s profile, alliance status, and platform.'
                  : 'Cliquez sur un point de la boussole pour afficher la fiche, les ralliements et le programme.'}
              </p>
            </div>

            <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span
                        className="inline-block text-xs font-bold text-white px-2.5 py-0.5 rounded"
                        style={{ backgroundColor: activeCandidate.color }}
                      >
                        {activeCandidate.party}
                      </span>
                      {activeCandidate.withdrawn && (
                        <span className="inline-block text-[11px] font-extrabold uppercase tracking-wide bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded">
                          {isEn ? 'Withdrawn / allied' : 'Retrait / Rallié'}
                        </span>
                      )}
                    </div>
                    <h3 className="text-xl font-extrabold text-slate-900">{activeCandidate.name}</h3>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-slate-400">{isEn ? 'Status / avg' : 'Statut / Moy.'}</div>
                    <div className="text-sm sm:text-base font-mono font-extrabold text-slate-900">
                      {activeCandidate.pollAvg}
                    </div>
                  </div>
                </div>

                <div
                  className={`text-xs font-medium px-3 py-2 rounded-lg border ${
                    activeCandidate.withdrawn
                      ? 'bg-amber-50 text-amber-950 border-amber-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {isEn ? activeCandidate.statusEn : activeCandidate.statusFr}
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {isEn ? activeCandidate.bioEn : activeCandidate.bioFr}
                </p>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    {isEn ? 'Core platform & coalition pillars' : 'Axes Programmatiques & Accords Clés'}
                  </h4>
                  <ul className="space-y-2">
                    {(isEn ? activeCandidate.pillarsEn : activeCandidate.pillarsFr).map((p, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-800">
                        <ArrowRight className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 mt-6 border-t border-slate-100 flex flex-wrap gap-1.5">
                {data.candidates.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedCandidateId(c.id)}
                    className={`text-xs px-2 py-1 rounded border flex items-center gap-1 ${
                      c.id === activeCandidate.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : c.withdrawn
                        ? 'bg-amber-50/70 text-amber-900 border-amber-200 hover:bg-amber-100/70'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>{c.name.split(' ').pop()}</span>
                    {c.withdrawn && (
                      <span className="text-[10px] opacity-75">
                        {isEn ? '(Out)' : '(Retrait)'}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: POLICY COMPARATOR */}
        {activeTab === 'comparator' && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div>
              <h2 className="text-lg font-bold">
                {isEn ? 'Side-by-side policy comparator' : 'Comparateur de Programmes Côte à Côte'}
              </h2>
              <p className="text-xs text-slate-500">
                {isEn
                  ? 'Select 2 to 4 candidates to compare their platform priorities and coalition agreements.'
                  : 'Sélectionnez de 2 à 4 candidats pour comparer leurs priorités et accords de coalition.'}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {data.candidates.map((c) => {
                const active = compareIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    onClick={() => toggleCompare(c.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                      active
                        ? 'bg-blue-600 text-white border-blue-600'
                        : c.withdrawn
                        ? 'bg-amber-50/70 text-amber-900 border-amber-200 hover:bg-amber-100/70'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {c.name} {c.withdrawn ? (isEn ? '(Withdrawn)' : '(Retrait)') : ''}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              {compareIds.map((id) => {
                const c = data.candidates.find((x) => x.id === id);
                if (!c) return null;
                return (
                  <div
                    key={c.id}
                    className={`rounded-xl border p-4 space-y-3 ${
                      c.withdrawn
                        ? 'border-amber-300 bg-amber-50/40'
                        : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="text-[11px] font-bold text-white px-2 py-0.5 rounded"
                          style={{ backgroundColor: c.color }}
                        >
                          {c.party}
                        </span>
                        {c.withdrawn && (
                          <span className="text-[10px] font-extrabold uppercase bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.5 rounded">
                            {isEn ? 'Withdrawn' : 'Retrait'}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold mt-1.5">{c.name}</h3>
                      <div className="text-xs font-mono text-slate-500">{c.pollAvg}</div>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-700">
                      {(isEn ? c.pillarsEn : c.pillarsFr).map((pillar, i) => (
                        <li key={i} className="p-2 bg-white rounded border border-slate-200">
                          {pillar}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: ROAD TO THE ÉLYSÉE */}
        {activeTab === 'roadmap' && (
          <div className="space-y-6">
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    {isEn ? 'Institutional guide' : 'Guide Institutionnel'}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5">
                    {isEn
                      ? 'How France elects its president: rules, endorsements & timeline'
                      : 'Comment la France élit son Président : règles, parrainages et calendrier'}
                  </h2>
                </div>
                <div className="bg-amber-50 border border-amber-200 text-amber-900 px-3.5 py-2 rounded-lg text-xs font-bold shrink-0">
                  {isEn ? `${daysLeft} days until Round 1` : `${daysLeft} jours avant le 1er tour`}
                </div>
              </div>

              <div className="space-y-3 text-sm text-slate-700 leading-relaxed max-w-4xl">
                <p>
                  {isEn
                    ? 'The French presidential election is the centrepiece of the Fifth Republic’s institutional calendar. Elected directly by universal suffrage for a five-year term (the quinquennat), the President of the Republic serves as head of state, commander-in-chief of the armed forces, and primary architect of foreign and defence policy, with constitutional power to appoint the Prime Minister and dissolve the National Assembly.'
                    : 'L’élection présidentielle constitue la clé de voûte de la vie politique sous la Ve République. Élu au suffrage universel direct pour un mandat de cinq ans (le quinquennat), le Président de la République est le chef de l’État, le chef des armées et le garant des institutions ; il nomme le Premier ministre et dispose du pouvoir de dissolution de l’Assemblée nationale.'}
                </p>
                <p>
                  {isEn
                    ? 'Because France uses a two-round majority voting system, the race unfolds in two distinct strategic phases. In the first round (April 18, 2027), a fragmented multi-party field competes to finish in the top two; unless a candidate wins an outright majority of valid votes cast—a feat never achieved in the Fifth Republic—the two frontrunners advance to a decisive head-to-head runoff two weeks later (May 2, 2027). Reaching the Élysée therefore depends not only on core partisan support, but on the ability to assemble broad second-round voter transfers.'
                    : 'Organisé selon un scrutin uninominal majoritaire à deux tours, le processus se déroule en deux temps bien distincts. Au premier tour (18 avril 2027), de nombreux candidats s’affrontent pour décrocher l’une des deux premières places ; sauf majorité absolue dès le premier tour — jamais atteinte sous la Ve République — les deux finalistes s’opposent lors d’un duel décisif quinze jours plus tard (2 mai 2027). L’accès à l’Élysée repose ainsi autant sur la mobilisation d’un socle électoral que sur la capacité de rassemblement au second tour.'}
                </p>
                <p>
                  {isEn
                    ? 'Before any contender appears on the official ballot, they must clear France’s constitutional sponsorship hurdle (the 500 parrainages) and abide by strict campaign finance caps and broadcast airtime equality enforced by the Constitutional Council and ARCOM.'
                    : 'Avant de figurer sur les bulletins de vote officiels, chaque prétendant doit franchir l’étape constitutionnelle des 500 parrainages d’élus et respecter un plafonnement strict des dépenses ainsi que l’égalité du temps de parole contrôlés par le Conseil constitutionnel et l’ARCOM.'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {institutionalPillars.map((pillar, idx) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2"
                    >
                      <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-100 text-blue-700">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">
                        {isEn ? pillar.titleEn : pillar.titleFr}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {isEn ? pillar.bodyEn : pillar.bodyFr}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {isEn ? 'Key milestones & official calendar (2026–2027)' : 'Calendrier Officiel et Étapes Clés (2026–2027)'}
                </h3>
                <p className="text-xs text-slate-500">
                  {isEn
                    ? 'Chronological roadmap from party nominations through the May 2027 presidential inauguration.'
                    : 'Chronologie complète des investitures jusqu’à la passation de pouvoirs en mai 2027.'}
                </p>
              </div>

              <div className="space-y-5 border-l-2 border-blue-600 ml-3 pl-5">
                {roadmapSteps.map((step, idx) => (
                  <div key={idx} className="relative">
                    <span className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-white" />
                    <div className="text-xs font-bold text-blue-700 uppercase">
                      {isEn ? step.dateEn : step.dateFr}
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-slate-900">
                      {isEn ? step.titleEn : step.titleFr}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                      {isEn ? step.descEn : step.descFr}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* TAB 5: NEWS & FACT-CHECK */}
        {activeTab === 'news' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h2 className="text-lg font-bold">
                {isEn ? 'Latest campaign dispatches' : 'Dernières Dépêches de Campagne'}
              </h2>
              <div className="space-y-3">
                {data.news.map((item) => (
                  <article key={item.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 space-y-1">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-blue-700">
                        {isEn ? item.dateEn : item.dateFr}
                      </span>
                      <span>{item.source}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {isEn ? item.titleEn : item.titleFr}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {isEn ? item.summaryEn : item.summaryFr}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            <section className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                  {isEn ? 'Fact-checking desk' : 'Cellule Fact-Checking'}
                </h2>
                <div className="flex gap-1 text-xs">
                  {['ALL', 'TRUE', 'CONTEXT', 'FALSE'].map((v) => (
                    <button
                      key={v}
                      onClick={() => setFactFilter(v)}
                      className={`px-2 py-1 rounded border ${
                        factFilter === v
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {data.factChecks
                  .filter((fc) => factFilter === 'ALL' || fc.verdict === factFilter)
                  .map((fc) => (
                    <div key={fc.id} className="p-3.5 rounded-lg border border-slate-200 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">{isEn ? fc.dateEn : fc.dateFr}</span>
                        <span
                          className={`inline-flex items-center gap-1 font-bold px-2 py-0.5 rounded ${
                            fc.verdict === 'TRUE'
                              ? 'bg-emerald-100 text-emerald-800'
                              : fc.verdict === 'FALSE'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {fc.verdict === 'TRUE' && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {fc.verdict === 'CONTEXT' && <AlertTriangle className="w-3.5 h-3.5" />}
                          {fc.verdict === 'FALSE' && <XCircle className="w-3.5 h-3.5" />}
                          {fc.verdict}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-slate-900">
                        {isEn ? fc.claimEn : fc.claimFr}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {isEn ? fc.analysisEn : fc.analysisFr}
                      </p>
                    </div>
                  ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Feedback Strip Banner (Above Footer on Every Page) */}
      <section className="bg-amber-100/90 border-t border-amber-200/90 mt-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <MessageSquare className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                {isEn ? 'Observatory feedback' : 'Votre avis sur l’observatoire'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 mt-0.5">
                {isEn
                  ? 'This is a development version of the Élysée2027 Observatory. Please tell us what works, what doesn’t work, and any other data you would like to see.'
                  : 'Ceci est une version de développement de l’Observatoire Élysée2027. Dites-nous ce qui fonctionne bien, ce qui ne fonctionne pas et quelles autres données vous aimeriez voir.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={openFeedbackModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs sm:text-sm font-semibold shadow-xs transition cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              {isEn ? 'Send feedback' : 'Donner mon avis'}
            </button>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-xs sm:text-sm text-slate-800 underline hover:text-blue-800 font-medium"
            >
              {isEn ? `or email ${CONTACT_EMAIL}` : `ou écrire à ${CONTACT_EMAIL}`}
            </a>
          </div>
        </div>
      </section>

      {/* Bilingual Footer */}
      <footer className="bg-slate-950 text-slate-400 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <div className="text-slate-200 font-semibold">
              ÉLYSÉE 2027 — elysee2027.eu
            </div>
            <p>
              {isEn
                ? 'Independent bilingual electoral observatory. No tracking cookies or personal data collected.'
                : 'Observatoire électoral bilingue indépendant. Aucun cookie traceur ni donnée personnelle collectée.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setLegalModalTab('legal')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition font-medium"
            >
              <FileText className="w-3.5 h-3.5 text-blue-400" />
              {isEn ? 'Legal notice (LCEN)' : 'Mentions légales'}
            </button>
            <button
              onClick={() => setLegalModalTab('methodology')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition font-medium"
            >
              <Info className="w-3.5 h-3.5 text-blue-400" />
              {isEn ? 'Polling methodology & 1977 Law' : 'Méthodologie & Loi de 1977'}
            </button>
          </div>
        </div>
      </footer>

      {/* Feedback Modal */}
      {feedbackOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setFeedbackOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl p-6 sm:p-7 space-y-5 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setFeedbackOpen(false)}
              aria-label="Close"
              className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1.5 pr-8">
              <h3 className="text-xl font-extrabold text-slate-900">
                {isEn ? 'Send feedback on Élysée 2027' : 'Envoyer un commentaire sur Élysée 2027'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {isEn
                  ? 'Thank you for visiting elysee2027.eu. Your feedback goes straight to the observatory team. Only the feedback box is required.'
                  : 'Merci de consulter elysee2027.eu. Vos remarques sont transmises directement à l’équipe de l’observatoire. Seul le champ commentaire est obligatoire.'}
              </p>
            </div>

            <div className="bg-slate-100 text-slate-700 text-xs sm:text-sm px-4 py-2.5 rounded-xl">
              {isEn
                ? `We'll include the page you came from (/${activeTab}), so you don't need to say where you were.`
                : `Nous inclurons automatiquement la section consultée (/${activeTab}), inutile de la préciser.`}
            </div>

            {fbStatus === 'sent' ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2 text-sm text-emerald-900">
                <div className="font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  {isEn ? 'Thank you — feedback prepared!' : 'Merci — votre retour a bien été pris en compte !'}
                </div>
                <p className="text-xs text-emerald-800">
                  {FEEDBACK_ENDPOINT
                    ? isEn
                      ? 'Your message has been delivered directly.'
                      : 'Votre message a bien été transmis.'
                    : isEn
                    ? `Your email draft to ${CONTACT_EMAIL} has been opened with your details pre-filled.`
                    : `Votre message pré-rempli à destination de ${CONTACT_EMAIL} a été ouvert dans votre messagerie.`}
                </p>
                <button
                  onClick={() => setFeedbackOpen(false)}
                  className="mt-2 px-4 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition"
                >
                  {isEn ? 'Back to observatory' : 'Retour à l’observatoire'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} className="space-y-5">
                {/* Ease of Use 1–5 + Prefer not to say */}
                <div className="space-y-1.5">
                  <div className="text-sm font-bold text-slate-900">
                    {isEn ? 'How easy was it to use?' : 'Le site vous a-t-il paru facile à utiliser ?'}
                  </div>
                  <div className="text-xs text-slate-500">
                    {isEn ? '1 means very hard, 5 means very easy.' : '1 signifie très difficile, 5 signifie très facile.'}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {ratingOptions.map((opt) => {
                      const selected = fbRating === opt;
                      const label =
                        opt === 'Prefer not to say'
                          ? isEn
                            ? 'Prefer not to say'
                            : 'Ne se prononce pas'
                          : opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setFbRating(opt)}
                          className={`px-3.5 py-2 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                            selected
                              ? 'border-blue-700 bg-blue-50/70 text-blue-950 ring-1 ring-blue-700'
                              : 'border-slate-200 bg-white text-slate-800 hover:border-slate-300'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Required Feedback Box */}
                <div className="space-y-1.5">
                  <label className="block text-sm font-bold text-slate-900">
                    {isEn ? 'Your feedback' : 'Votre commentaire'}
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={fbMessage}
                    onChange={(e) => setFbMessage(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Write your thoughts, corrections, or suggestions...'
                        : 'Partagez vos remarques, corrections ou suggestions...'
                    }
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
                  />
                  <p className="text-xs text-slate-500">
                    {isEn
                      ? 'What worked well? What was confusing, slow or missing? Which page or data were you looking at?'
                      : 'Qu’est-ce qui a bien fonctionné ? Qu’est-ce qui était confus ou manquant ?'}
                  </p>
                </div>

                {/* Optional About You Section */}
                <div className="space-y-3 pt-1">
                  <div>
                    <h4 className="text-base font-extrabold text-slate-900">
                      {isEn ? 'About you' : 'À propos de vous'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {isEn
                        ? 'All optional. Leave your email only if you would like a reply.'
                        : 'Tous les champs sont facultatifs. Indiquez votre e-mail uniquement si vous souhaitez une réponse.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-800">
                        {isEn ? 'Your name' : 'Votre nom'}{' '}
                        <span className="font-normal text-slate-400">
                          {isEn ? '(optional)' : '(facultatif)'}
                        </span>
                      </label>
                      <input
                        type="text"
                        value={fbName}
                        onChange={(e) => setFbName(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-800">
                        {isEn ? 'Your email' : 'Votre e-mail'}{' '}
                        <span className="font-normal text-slate-400">
                          {isEn ? '(optional)' : '(facultatif)'}
                        </span>
                      </label>
                      <input
                        type="email"
                        value={fbEmail}
                        onChange={(e) => setFbEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-800">
                      {isEn ? 'Your organisation or role' : 'Votre organisation ou fonction'}{' '}
                      <span className="font-normal text-slate-400">
                        {isEn ? '(optional)' : '(facultatif)'}
                      </span>
                    </label>
                    <input
                      type="text"
                      value={fbOrg}
                      onChange={(e) => setFbOrg(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                {fbStatus === 'error' && (
                  <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                    {isEn
                      ? `Could not submit automatically. You can email ${CONTACT_EMAIL} directly.`
                      : `L’envoi automatique a échoué. Vous pouvez écrire directement à ${CONTACT_EMAIL}.`}
                  </div>
                )}

                <div className="space-y-3 pt-1">
                  <button
                    type="submit"
                    disabled={fbStatus === 'sending'}
                    className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold transition cursor-pointer"
                  >
                    {fbStatus === 'sending'
                      ? isEn
                        ? 'Sending...'
                        : 'Envoi...'
                      : isEn
                      ? 'Send feedback'
                      : 'Envoyer le commentaire'}
                  </button>

                  <p className="text-xs sm:text-sm text-slate-600">
                    {isEn ? 'You can also email ' : 'Vous pouvez également écrire à '}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="text-blue-700 hover:underline font-medium"
                    >
                      {CONTACT_EMAIL}
                    </a>
                    .
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Legal Notice & Polling Methodology Modal */}
      {legalModalTab && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLegalModalTab(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col border border-slate-200 shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setLegalModalTab('legal')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    legalModalTab === 'legal'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {isEn ? 'Legal notice (LCEN)' : 'Mentions légales'}
                </button>
                <button
                  onClick={() => setLegalModalTab('methodology')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    legalModalTab === 'methodology'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {isEn ? 'Polling methodology' : 'Méthodologie des sondages'}
                </button>
              </div>
              <button
                onClick={() => setLegalModalTab(null)}
                aria-label="Close"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
              {legalModalTab === 'legal' ? (
                <>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {isEn
                      ? 'Legal notice — French Digital Economy Law (LCEN)'
                      : 'Mentions légales — Loi pour la confiance dans l’économie numérique (LCEN)'}
                  </h3>

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-slate-900">
                      {isEn ? '1. Site publisher & publication director' : '1. Éditeur du site et Directeur de la publication'}
                    </h4>
                    <p>
                      {isEn
                        ? `Website: elysee2027.eu — Published on a non-professional, independent informational basis by John Brand, Publication Director. Contact: ${CONTACT_EMAIL}. Pursuant to Article 6-III-2 of French Law No. 2004-575 of 21 June 2004 (LCEN), the publisher’s personal residential address has been duly communicated to the hosting provider and domain registrar.`
                        : `Site : elysee2027.eu — Édité à titre non professionnel et indépendant par John Brand, Directeur de la publication. Contact : ${CONTACT_EMAIL}. Conformément à l’article 6-III-2 de la loi n° 2004-575 du 21 juin 2004 (LCEN), les coordonnées personnelles de l’éditeur ont été communiquées à l’hébergeur et au bureau d’enregistrement.`}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-slate-900">
                      {isEn ? '2. Hosting provider' : '2. Hébergement'}
                    </h4>
                    <p>
                      {isEn
                        ? 'Hosted by Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States (https://vercel.com). Domain registration managed via One.com.'
                        : 'Hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis (https://vercel.com). Nom de domaine enregistré auprès de One.com.'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-slate-900">
                      {isEn ? '3. Intellectual property & editorial sources' : '3. Propriété intellectuelle et sources éditoriales'}
                    </h4>
                    <p>
                      {isEn
                        ? 'Original visualisations, interface code, and analytical summaries are the property of elysee2027.eu. Polling figures and public institutional dates remain the property of their respective polling institutes and public bodies and are cited strictly for informational and analytical purposes with source attribution.'
                        : 'Les visualisations originales, le code de l’interface et les synthèses analytiques sont propres à elysee2027.eu. Les données de sondage et dates institutionnelles demeurent la propriété de leurs instituts et organismes respectifs et sont citées à titre purement informatif et analytique avec mention de leur source.'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-slate-900">
                      {isEn ? '4. Privacy & cookies (GDPR / RGPD)' : '4. Données personnelles et cookies (RGPD)'}
                    </h4>
                    <p>
                      {isEn
                        ? 'elysee2027.eu does not use advertising trackers, behavioural profiling, or third-party cookies, and collects no personal data from visitors.'
                        : 'Le site elysee2027.eu n’utilise aucun cookie publicitaire, traceur comportemental ou outil de profilage tiers, et ne collecte aucune donnée personnelle auprès de ses visiteurs.'}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {isEn
                      ? 'Polling methodology & French electoral regulations'
                      : 'Méthodologie des sondages et cadre légal français'}
                  </h3>

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-slate-900">
                      {isEn
                        ? '1. Mandatory disclosures (Law of 19 July 1977)'
                        : '1. Mentions obligatoires (Loi du 19 juillet 1977)'}
                    </h4>
                    <p>
                      {isEn
                        ? 'In accordance with French Law No. 77-808 of 19 July 1977 relating to the publication and broadcasting of certain opinion polls, each survey cited on this site specifies the polling institute, fieldwork dates, and sample size:'
                        : 'Conformément à la loi n° 77-808 du 19 juillet 1977 relative à la publication et à la diffusion de certains sondages d’opinion, chaque enquête présentée précise l’institut réalisateur, les dates de terrain et la taille de l’échantillon :'}
                    </p>
                    <ul className="list-disc pl-5 space-y-1 text-slate-600">
                      {data.institutes.map((inst) => (
                        <li key={inst.id}>
                          <strong>{inst.name}</strong> — {isEn ? inst.datesEn : inst.datesFr} (
                          {isEn ? `sample: ${inst.sample} respondents, quota method` : `échantillon : ${inst.sample} personnes, méthode des quotas`})
                        </li>
                      ))}
                    </ul>
                    <p className="pt-1">
                      {isEn
                        ? 'Every voter has the right to consult the complete technical notice filed by each polling institute with the French Commission des sondages (https://www.commission-des-sondages.fr).'
                        : 'Tout citoyen dispose du droit de consulter la notice technique complète déposée par chaque institut auprès de la Commission des sondages (https://www.commission-des-sondages.fr).'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-slate-900">
                      {isEn ? '2. Margins of error & interpretation' : '2. Marges d’erreur et interprétation'}
                    </h4>
                    <p>
                      {isEn
                        ? 'Opinion polls provide an indicative snapshot of voting intentions at the time of fieldwork, not a forecast of election outcomes. For samples of 900 to 2,100 respondents at a 95% confidence level, statistical margins of error typically range between ±1.4 and ±3.2 percentage points depending on the score observed.'
                        : 'Les sondages constituent une photographie indicative des intentions de vote au moment du terrain et non une prévision du résultat final. Pour des échantillons de 900 à 2 100 personnes (intervalle de confiance à 95 %), les marges d’erreur statistiques se situent généralement entre ±1,4 et ±3,2 points selon le niveau du score mesuré.'}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-slate-900">
                      {isEn ? '3. Pre-election blackout period (Période de réserve)'
                      : '3. Période de réserve électorale (Code électoral)'}
                    </h4>
                    <p>
                      {isEn
                        ? 'Pursuant to Article L. 52-2 of the French Electoral Code and Article 11 of the Law of 19 July 1977, publication or commentary on any electoral poll is suspended from midnight on the Friday preceding each ballot—specifically April 17–18, 2027 (Round 1) and May 1–2, 2027 (Round 2)—until polls close at 20:00 CET.'
                        : 'En application de l’article L. 52-2 du Code électoral et de l’article 11 de la loi du 19 juillet 1977, toute publication ou commentaire de sondage électoral est suspendu à compter du vendredi à minuit précédant chaque tour de scrutin — soit les 17–18 avril 2027 (1er tour) et 1er–2 mai 2027 (2nd tour) — jusqu’à la fermeture des derniers bureaux de vote à 20 h.'}
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setLegalModalTab(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition"
              >
                {isEn ? 'Close' : 'Fermer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
