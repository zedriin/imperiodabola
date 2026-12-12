"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";

type Player = {
  id: number;
  name: string;
  age: number;
  position: string;
  ovr: number;
  potential: number;
  salary: number;
  marketValue: number;
  starter: boolean;
  contractUntil?: number;
};

type Fixture = {
  id: number;
  round: number;
  date?: string;
  home: string;
  away: string;
  homeRating: number;
  awayRating: number;
  homeGoals: number | null;
  awayGoals: number | null;
  possession: number | null;
  shotsHome: number | null;
  shotsAway: number | null;
  yellowCards: number | null;
  redCards: number | null;
};

type CupTie = {
  id: number;
  round: number;
  home: string;
  away: string;
  homeGoals: number | null;
  awayGoals: number | null;
  homePenalties?: number | null;
  awayPenalties?: number | null;
  winner: string | null;
};

type Standing = {
  team: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
};

type SeasonRecord = {
  season: number;
  division: string;
  position: number;
  points: number;
  champion: string;
  prize: number;
  access: boolean;
  relegation: boolean;
};

type Club = {
  name: string;
  acronym: string;
  city: string;
  state: string;
  color: string;
  badge: string;
  season: number;
  calendarDate?: string;
  division: string;
  balance: number;
  formation: string;
  players?: Player[];
  marketPlayers?: Player[];
  lineup?: Record<string, number>;
  fixtures?: Fixture[];
  currentRound?: number;

  stateFixtures?: Fixture[];
  stateCurrentRound?: number;

  cupTies?: CupTie[];
cupCurrentRound?: number;
cupEliminated?: boolean;
cupQualified?: boolean;

  history?: SeasonRecord[];
};

type TeamInfo = { name: string; rating: number };

const STORAGE_KEY = "imperio-club";
const STARTING_BALANCE = 500000;

const states = [
  ["AC", "Acre"], ["AL", "Alagoas"], ["AP", "Amapá"],
  ["AM", "Amazonas"], ["BA", "Bahia"], ["CE", "Ceará"],
  ["DF", "Distrito Federal"], ["ES", "Espírito Santo"],
  ["GO", "Goiás"], ["MA", "Maranhão"], ["MT", "Mato Grosso"],
  ["MS", "Mato Grosso do Sul"], ["MG", "Minas Gerais"],
  ["PA", "Pará"], ["PB", "Paraíba"], ["PR", "Paraná"],
  ["PE", "Pernambuco"], ["PI", "Piauí"], ["RJ", "Rio de Janeiro"],
  ["RN", "Rio Grande do Norte"], ["RS", "Rio Grande do Sul"],
  ["RO", "Rondônia"], ["RR", "Roraima"], ["SC", "Santa Catarina"],
  ["SP", "São Paulo"], ["SE", "Sergipe"], ["TO", "Tocantins"],
];

const colors = [
  { name: "Verde", value: "#16a34a" },
  { name: "Azul", value: "#2563eb" },
  { name: "Vermelho", value: "#dc2626" },
  { name: "Preto", value: "#27272a" },
  { name: "Amarelo", value: "#eab308" },
  { name: "Roxo", value: "#9333ea" },
];

const badges = ["🛡️", "🦁", "🐺", "🦅", "🐉", "⭐", "⚽", "👑"];

const formations = [
  { name: "4-2-3-1", description: "Dois volantes e três meias ofensivos." },
  { name: "4-3-3", description: "Três atacantes e meio-campo equilibrado." },
  { name: "4-4-2", description: "Duas linhas de quatro e dois atacantes." },
  { name: "3-5-2", description: "Três zagueiros, alas e dois atacantes." },
  { name: "3-4-3", description: "Três zagueiros e um trio ofensivo." },
  { name: "4-1-4-1", description: "Um volante protegendo a defesa." },
  { name: "5-3-2", description: "Defesa reforçada e dois atacantes." },
  { name: "4-2-2-2", description: "Dois volantes, dois meias e dois atacantes." },
];

const divisionOrder = ["Série D", "Série C", "Série B", "Série A"];

const divisionRatings: Record<string, number> = {
  "Série D": 56,
  "Série C": 62,
  "Série B": 69,
  "Série A": 77,
};

const rivalNames = [
  "Atlético do Vale",
  "União Serrana",
  "Esportivo Central",
  "Real do Norte",
  "Ferroviário Regional",
  "Independente FC",
  "Nacional Atlético",
];

const cupRivalNames = [
  "Flamengo",
  "Palmeiras",
  "Corinthians",
  "São Paulo",
  "Santos",
  "Grêmio",
  "Internacional",
  "Atlético Mineiro",
  "Cruzeiro",
  "Botafogo",
  "Fluminense",
  "Vasco",
  "Bahia",
  "Fortaleza",
  "Athletico Paranaense",
  "Coritiba",
  "Sport",
  "Vitória",
  "Ceará",
  "Goiás",
  "América Mineiro",
  "Cuiabá",
  "Paysandu",
];

const stateRivalNames = [
  "União Metropolitana",
  "Atlético Imperial",
  "Grêmio Esportivo",
  "Real Esportivo",
  "Associação Central",
  "Desportivo Brasil",
  "Estrela do Sul",
  "Nacional Esporte Clube",
  "Portuários FC",
  "Juventude Atlética",
  "Sporting Nacional",
];

const positions = [
  "GOL", "LD", "ZAG", "LE", "VOL", "MC",
  "MEI", "PD", "PE", "ATA",
];

const formationPositions: Record<string, string[]> = {
  "4-2-3-1": ["GOL", "LE", "ZAG", "ZAG", "LD", "VOL", "VOL", "PE", "MEI", "PD", "ATA"],
  "4-3-3": ["GOL", "LE", "ZAG", "ZAG", "LD", "MC", "MC", "MC", "PE", "ATA", "PD"],
  "4-4-2": ["GOL", "LE", "ZAG", "ZAG", "LD", "PE", "MC", "MC", "PD", "ATA", "ATA"],
  "3-5-2": ["GOL", "ZAG", "ZAG", "ZAG", "LE", "MC", "VOL", "MC", "LD", "ATA", "ATA"],
  "3-4-3": ["GOL", "ZAG", "ZAG", "ZAG", "LE", "MC", "MC", "LD", "PE", "ATA", "PD"],
  "4-1-4-1": ["GOL", "LE", "ZAG", "ZAG", "LD", "VOL", "PE", "MC", "MC", "PD", "ATA"],
  "5-3-2": ["GOL", "LE", "ZAG", "ZAG", "ZAG", "LD", "MC", "VOL", "MC", "ATA", "ATA"],
  "4-2-2-2": ["GOL", "LE", "ZAG", "ZAG", "LD", "VOL", "VOL", "MEI", "MEI", "ATA", "ATA"],
};

const fieldCoordinates = [
  [50, 89], [13, 70], [38, 73], [62, 73], [87, 70],
  [30, 54], [70, 54], [15, 32], [50, 35], [85, 32], [50, 13],
];

function generatePlayers(): Player[] {
  const data = [
    ["Gabriel Nascimento", 27, "GOL", 59, 63, 6500, 420000, true],
    ["Lucas Ferreira", 22, "GOL", 52, 66, 2800, 180000, false],
    ["Rafael Martins", 20, "GOL", 48, 64, 1800, 110000, false],
    ["Bruno Lopes", 25, "LD", 57, 62, 4200, 320000, true],
    ["Diego Alves", 21, "LD", 50, 65, 2200, 150000, false],
    ["Matheus Ribeiro", 28, "ZAG", 59, 60, 5800, 350000, true],
    ["André Costa", 24, "ZAG", 57, 64, 4500, 310000, true],
    ["Felipe Santos", 22, "ZAG", 52, 67, 2800, 210000, false],
    ["João Pedro", 20, "ZAG", 49, 66, 1900, 130000, false],
    ["Caio Oliveira", 26, "LE", 56, 61, 4000, 290000, true],
    ["Pedro Henrique", 21, "LE", 50, 65, 2200, 160000, false],
    ["Eduardo Lima", 27, "VOL", 58, 61, 5200, 360000, true],
    ["Thiago Souza", 23, "VOL", 55, 66, 3800, 300000, false],
    ["Gustavo Rocha", 25, "MC", 58, 63, 5000, 380000, true],
    ["Vinícius Melo", 22, "MC", 54, 67, 3400, 270000, false],
    ["Leonardo Silva", 20, "MC", 49, 68, 2000, 170000, false],
    ["Samuel Barros", 26, "MEI", 57, 62, 4800, 340000, true],
    ["Murilo Castro", 19, "MEI", 50, 68, 2100, 190000, false],
    ["Wesley Cardoso", 24, "PD", 58, 65, 5000, 430000, true],
    ["Igor Mendes", 21, "PD", 52, 67, 2900, 240000, false],
    ["Renan Carvalho", 25, "PE", 57, 64, 4700, 390000, true],
    ["Alexandre Dias", 20, "PE", 50, 66, 2200, 180000, false],
    ["Rodrigo Almeida", 28, "ATA", 60, 61, 7000, 520000, true],
    ["Vitor Gabriel", 23, "ATA", 55, 65, 3900, 330000, false],
    ["Enzo Martins", 19, "ATA", 48, 69, 1800, 160000, false],
  ] as const;

  return data.map((p, index) => ({
    id: index + 1,
    name: p[0],
    age: p[1],
    position: p[2],
    ovr: p[3],
    potential: p[4],
    salary: p[5],
    marketValue: p[6],
    starter: p[7],
  }));
}

function generateMarketPlayers(): Player[] {
  const data = [
    ["Henrique Barros", 24, "GOL", 61, 68, 7500, 550000],
    ["Marcelo Farias", 30, "GOL", 64, 64, 10500, 850000],
    ["Caetano Souza", 20, "LD", 55, 72, 4200, 480000],
    ["Alex Sandro", 27, "LD", 63, 66, 8500, 900000],
    ["Davi Moreira", 22, "ZAG", 59, 70, 6500, 750000],
    ["Ruan Carvalho", 29, "ZAG", 65, 65, 11000, 1200000],
    ["Arthur Mendes", 21, "LE", 56, 71, 4500, 500000],
    ["Leandro Pires", 28, "LE", 62, 65, 8000, 850000],
    ["Breno Lima", 23, "VOL", 62, 70, 8500, 1100000],
    ["Otávio Nunes", 31, "VOL", 66, 66, 13000, 1400000],
    ["Daniel Freitas", 20, "MC", 57, 73, 5000, 650000],
    ["Fábio Reis", 26, "MC", 64, 68, 9500, 1200000],
    ["Luan Batista", 22, "MEI", 61, 72, 8500, 1300000],
    ["César Augusto", 30, "MEI", 67, 67, 15000, 1800000],
    ["Yuri Campos", 21, "PD", 60, 73, 7500, 1100000],
    ["Patrick Gomes", 27, "PD", 65, 68, 12000, 1600000],
    ["Rafael Tavares", 23, "PE", 62, 72, 9000, 1400000],
    ["João Vitor", 29, "PE", 66, 67, 14000, 1900000],
    ["Anderson Melo", 22, "ATA", 61, 73, 9000, 1500000],
    ["Douglas Ribeiro", 28, "ATA", 67, 68, 16000, 2200000],
    ["Miguel Santos", 19, "ATA", 55, 75, 5000, 800000],
    ["Eduardo Ramos", 25, "ZAG", 61, 69, 7500, 950000],
    ["Lucas Azevedo", 24, "MC", 60, 70, 7000, 900000],
    ["Felipe Rocha", 32, "GOL", 65, 65, 12000, 1000000],
  ] as const;

  return data.map((p, index) => ({
    id: 101 + index,
    name: p[0],
    age: p[1],
    position: p[2],
    ovr: p[3],
    potential: p[4],
    salary: p[5],
    marketValue: p[6],
    starter: false,
  }));
}

function buildLineup(players: Player[], formation: string): Record<string, number> {
  const required = formationPositions[formation] ?? formationPositions["4-2-3-1"];
  const available = [...players].sort(
    (a, b) => Number(b.starter) - Number(a.starter) || b.ovr - a.ovr
  );
  const used = new Set<number>();
  const lineup: Record<string, number> = {};

  required.forEach((position, index) => {
    const player =
      available.find((p) => !used.has(p.id) && p.position === position) ??
      available.find((p) => !used.has(p.id));

    if (player) {
      lineup[`slot${index}`] = player.id;
      used.add(player.id);
    }
  });

  return lineup;
}

function generateFixtures(
  clubName: string,
  division: string,
  season: number
): Fixture[] {
  const base = divisionRatings[division] ?? 56;
  const teams: TeamInfo[] = [
    { name: clubName, rating: 0 },
    ...rivalNames.map((name, index) => ({
      name,
      rating: base + (index % 5) - 2,
    })),
  ];

  const rotation = [...teams];
  const firstHalf: Fixture[] = [];

  for (let round = 1; round <= 7; round++) {
    for (let i = 0; i < 4; i++) {
      const first = rotation[i];
      const second = rotation[7 - i];
      const home = round % 2 === 0 ? second : first;
      const away = round % 2 === 0 ? first : second;

      firstHalf.push({
        id: firstHalf.length + 1,
        round,
        date: new Date(
  Date.UTC(season, 3, 3 + (round - 1) * 14)
).toISOString().slice(0, 10),
        home: home.name,
        away: away.name,
        homeRating: home.rating,
        awayRating: away.rating,
        homeGoals: null,
        awayGoals: null,
        possession: null,
        shotsHome: null,
        shotsAway: null,
        yellowCards: null,
        redCards: null,
      });
    }

    const last = rotation.pop()!;
    rotation.splice(1, 0, last);
  }

  const secondHalf = firstHalf.map((match, index) => ({
    ...match,
    id: firstHalf.length + index + 1,
    round: match.round + 7,
    date: new Date(
  Date.UTC(season, 3, 3 + (match.round + 7) * 14)
).toISOString().slice(0, 10),
    home: match.away,
    away: match.home,
    homeRating: match.awayRating,
    awayRating: match.homeRating,
  }));

  return [...firstHalf, ...secondHalf];
}

function generateStateFixtures(clubName: string, season: number): Fixture[] {
  const teams: TeamInfo[] = [
    { name: clubName, rating: 0 },
    ...stateRivalNames.map((name, index) => ({
      name,
      rating: 58 + (index % 5) - 2,
    })),
  ];

  const rotation = [...teams];
  const fixtures: Fixture[] = [];

  for (let round = 1; round <= 11; round++) {
    for (let i = 0; i < 6; i++) {
      const first = rotation[i];
      const second = rotation[11 - i];

      const home = round % 2 === 0 ? second : first;
      const away = round % 2 === 0 ? first : second;

      fixtures.push({
        id: fixtures.length + 1,
        round,
        date: new Date(
          Date.UTC(season, 0, 10 + (round - 1) * 7)
        ).toISOString().slice(0, 10),
        home: home.name,
        away: away.name,
        homeRating: home.rating,
        awayRating: away.rating,
        homeGoals: null,
        awayGoals: null,
        possession: null,
        shotsHome: null,
        shotsAway: null,
        yellowCards: null,
        redCards: null,
      });
    }

    const last = rotation.pop()!;
    rotation.splice(1, 0, last);
  }

  return fixtures;
}


function getTeamPower(club: Club): number {
  const players = club.players ?? [];
  const lineup = club.lineup ?? buildLineup(players, club.formation);
  const starters = Object.values(lineup)
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p));

  if (!starters.length) return 50;

  return Math.round(
    (starters.reduce((sum, p) => sum + p.ovr, 0) / starters.length) * 10
  ) / 10;
}

function randomGoals(power: number, opponent: number): number {
  const expected = Math.max(0.25, Math.min(2.8, 1.15 + (power - opponent) / 20));
  return Math.min(5, Math.floor(Math.random() * (expected + 1.5)));
}

function simulateFixture(
  fixture: Fixture,
  clubName: string,
  clubPower: number
): Fixture {
  const homeIsClub = fixture.home === clubName;
  const awayIsClub = fixture.away === clubName;

  let homePower = fixture.homeRating || 55;
  let awayPower = fixture.awayRating || 55;

  if (homeIsClub) homePower = clubPower + 3;
  if (awayIsClub) awayPower = clubPower;

  const homeGoals = randomGoals(homePower, awayPower);
  const awayGoals = randomGoals(awayPower, homePower);
  const possession = Math.max(
    30,
    Math.min(70, Math.round(50 + (homePower - awayPower) * 1.2 + (Math.random() * 10 - 5)))
  );

  return {
    ...fixture,
    homeGoals,
    awayGoals,
    possession,
    shotsHome: Math.max(homeGoals, Math.round(7 + Math.random() * 8 + (homePower - awayPower) / 4)),
    shotsAway: Math.max(awayGoals, Math.round(7 + Math.random() * 8 + (awayPower - homePower) / 4)),
    yellowCards: Math.floor(Math.random() * 6),
    redCards: Math.random() < 0.12 ? 1 : 0,
  };
}

function calculateStandings(fixtures: Fixture[], teams: string[]): Standing[] {
  const table: Record<string, Standing> = {};

  teams.forEach((team) => {
    table[team] = {
      team,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      points: 0,
    };
  });

  fixtures.filter((m) => m.homeGoals !== null).forEach((match) => {
    const home = table[match.home];
    const away = table[match.away];
    if (!home || !away) return;

    const hg = match.homeGoals ?? 0;
    const ag = match.awayGoals ?? 0;

    home.played++;
    away.played++;
    home.goalsFor += hg;
    home.goalsAgainst += ag;
    away.goalsFor += ag;
    away.goalsAgainst += hg;

    if (hg > ag) {
      home.wins++;
      away.losses++;
      home.points += 3;
    } else if (hg < ag) {
      away.wins++;
      home.losses++;
      away.points += 3;
    } else {
      home.draws++;
      away.draws++;
      home.points++;
      away.points++;
    }
  });

  return Object.values(table).sort((a, b) =>
    b.points - a.points ||
    (b.goalsFor - b.goalsAgainst) - (a.goalsFor - a.goalsAgainst) ||
    b.goalsFor - a.goalsFor
  );
}

function getPrize(position: number): number {
  if (position === 1) return 400000;
  if (position === 2) return 250000;
  if (position <= 4) return 100000;
  return 30000;
}

function getNextDivision(current: string, movement: number): string {
  const index = divisionOrder.indexOf(current);
  const next = Math.max(0, Math.min(divisionOrder.length - 1, index + movement));
  return divisionOrder[next];
}

function money(value: number) {
  const safeValue = Number.isFinite(value) ? value : 0;

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(safeValue);
}

function getContractStatus(contractUntil: number, season: number) {
  const remaining = contractUntil - season;

  if (remaining < 0) return "Vencido";
  if (remaining === 0) return "Vence nesta temporada";
  if (remaining === 1) return "Vence na próxima temporada";
  if (remaining === 2) return "Atenção";
  return "Contrato estável";
}

function AppButton({
  children,
  onClick,
  secondary = false,
}: {
  children: ReactNode;
  onClick: () => void;
  secondary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-xl px-5 py-3 text-sm font-bold transition ${
        secondary
          ? "border border-zinc-700 bg-zinc-900 text-zinc-300 hover:bg-zinc-800"
: "bg-gradient-to-r from-red-600 to-zinc-950 text-white border border-red-700 hover:from-red-500 hover:to-red-950 shadow-lg shadow-red-950/40"      }`}
    >
      {children}
    </button>
  );
}

export default function Home() {
  const [club, setClub] = useState<Club | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState("Visão geral");
  const [filter, setFilter] = useState("Todos");
  const [marketFilter, setMarketFilter] = useState("Todos");
  const [marketOffers, setMarketOffers] = useState<Record<number, string>>({});
  const [saleOffers, setSaleOffers] = useState<Record<number, string>>({});
  const [contractOffers, setContractOffers] = useState<Record<number, string>>({});
  const [contractDurations, setContractDurations] = useState<Record<number, string>>({});

  const [name, setName] = useState("");
  const [acronym, setAcronym] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("PR");
  const [color, setColor] = useState("#16a34a");
  const [badge, setBadge] = useState("🛡️");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved) as Club;
        const safeBalance =
          typeof parsed.balance === "number" && Number.isFinite(parsed.balance)
            ? parsed.balance
            : STARTING_BALANCE;

        const validFormation = formations.some((item) => item.name === parsed.formation)
          ? parsed.formation
          : "4-2-3-1";

        const loadedPlayers = parsed.players?.length ? parsed.players : generatePlayers();

        // Migração automática: carreiras antigas recebem contratos sem perder progresso.
        const migratedPlayers = loadedPlayers.map((player) => ({
          ...player,
          contractUntil:
            typeof player.contractUntil === "number"
              ? player.contractUntil
              : (parsed.season ?? 2027) + (player.age >= 30 ? 2 : 3),
        }));

        const lineup = parsed.lineup ?? buildLineup(migratedPlayers, validFormation);
        const fixtures = parsed.fixtures?.length
          ? parsed.fixtures
          : generateFixtures(parsed.name, parsed.division || "Série D");

        const updated: Club = {
          ...parsed,
          balance: safeBalance,
          formation: validFormation,
          players: migratedPlayers,
          marketPlayers: parsed.marketPlayers ?? generateMarketPlayers(),
          lineup,
          fixtures,
          currentRound: parsed.currentRound ?? 1,
          history: parsed.history ?? [],
        };

        setClub(updated);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }
    } catch (loadError) {
      console.error("Erro ao carregar carreira:", loadError);
      localStorage.removeItem(STORAGE_KEY);
    }

    setLoaded(true);
  }, []);

  function saveClub(updatedClub: Club) {
    setClub(updatedClub);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedClub));
  }

  function createClub(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (name.trim().length < 3) {
      setError("O nome do clube precisa ter pelo menos 3 caracteres.");
      return;
    }

    if (acronym.trim().length < 2 || acronym.trim().length > 5) {
      setError("A sigla deve ter entre 2 e 5 caracteres.");
      return;
    }

    if (city.trim().length < 2) {
      setError("Informe uma cidade válida.");
      return;
    }

    const newPlayers = generatePlayers();
    const formation = "4-2-3-1";
    const lineup = buildLineup(newPlayers, formation);
    const starters = new Set(Object.values(lineup));

    const newClub: Club = {
      name: name.trim(),
      acronym: acronym.trim().toUpperCase(),
      city: city.trim(),
      state,
      color,
      badge,
      season: 2027,
      calendarDate: "2027-01-01",
      division: "Série D",
      balance: STARTING_BALANCE,
      formation,
      players: newPlayers.map((player) => ({
        ...player,
        starter: starters.has(player.id),
        contractUntil: 2030,
      })),
      marketPlayers: generateMarketPlayers(),
      lineup,
      fixtures: generateFixtures(name.trim(), "Série D", 2027),
      currentRound: 1,
      stateFixtures: generateStateFixtures(name.trim(), 2027),
      stateCurrentRound: 1,
      cupTies: [],
      cupCurrentRound: 0,
      cupEliminated: false,
      cupQualified: false,
      history: [],
    };

    saveClub(newClub);
    setActiveTab("Visão geral");
  }

  function resetClub() {
    const confirmed = window.confirm(
      "Tem certeza? Isso apagará o clube e o elenco salvos neste navegador."
    );

    if (!confirmed) return;

    localStorage.removeItem(STORAGE_KEY);
    setClub(null);
    setActiveTab("Visão geral");
    setName("");
    setAcronym("");
    setCity("");
    setState("PR");
    setColor("#16a34a");
    setBadge("🛡️");
  }

  const players = club?.players ?? [];
  const marketPlayers = club?.marketPlayers ?? [];

  const totalSalary = useMemo(
    () => players.reduce((sum, player) => sum + player.salary, 0),
    [players]
  );

  const totalValue = useMemo(
    () => players.reduce((sum, player) => sum + player.marketValue, 0),
    [players]
  );

  const averageOvr = players.length
    ? Math.round(players.reduce((sum, player) => sum + player.ovr, 0) / players.length)
    : 0;

  const filteredPlayers = players.filter((player) => {
    if (filter === "Titulares") return player.starter;
    if (filter === "Reservas") return !player.starter;
    if (filter !== "Todos") return player.position === filter;
    return true;
  });

  const filteredMarketPlayers = marketPlayers.filter(
    (player) => marketFilter === "Todos" || player.position === marketFilter
  );

  function buyPlayer(playerId: number) {
    if (!club) return;

    const target = marketPlayers.find((player) => player.id === playerId);
    if (!target) return;

    const offer = Number(marketOffers[playerId] ?? target.marketValue);
    const minimumOffer = Math.round(target.marketValue * 0.8);

    if (!Number.isFinite(offer) || offer <= 0) {
      alert("Digite um valor válido para a proposta.");
      return;
    }

    if (offer < minimumOffer) {
      alert(`A proposta foi recusada. O mínimo aceitável nesta negociação é ${money(minimumOffer)}.`);
      return;
    }

    if (offer > club.balance) {
      alert("O clube não possui dinheiro suficiente para essa contratação.");
      return;
    }

    if (players.length >= 35) {
      alert("O elenco já atingiu o limite de 35 jogadores.");
      return;
    }

    const confirmed = window.confirm(
      `CONFIRMAR CONTRATAÇÃO?\n\n${target.name}\nOVR: ${target.ovr}\nSalário mensal: ${money(target.salary)}\nContrato: 3 temporadas\nValor negociado: ${money(offer)}\n\nDeseja contratar este jogador?`
    );

    if (!confirmed) return;

    const newId = Math.max(0, ...players.map((player) => player.id)) + 1;
    const newPlayer: Player = {
      ...target,
      id: newId,
      starter: false,
      contractUntil: club.season + 3,
    };

    const updatedPlayers = [...players, newPlayer];
    const updatedMarket = marketPlayers.filter((player) => player.id !== playerId);

    saveClub({
      ...club,
      players: updatedPlayers,
      marketPlayers: updatedMarket,
      balance: club.balance - offer,
    });

    setMarketOffers((current) => {
      const next = { ...current };
      delete next[playerId];
      return next;
    });

    alert(
      `${target.name} foi contratado!\nValor pago: ${money(offer)}.\nContrato até o fim de ${club.season + 3}.`
    );
  }

  function sellPlayer(playerId: number) {
    if (!club) return;

    if (players.length <= 18) {
      alert("O elenco precisa manter pelo menos 18 jogadores.");
      return;
    }

    const target = players.find((player) => player.id === playerId);
    if (!target) return;

    const offer = Number(
      saleOffers[playerId] ?? Math.round(target.marketValue * 0.85)
    );

    if (!Number.isFinite(offer) || offer <= 0) {
      alert("Digite um valor válido para a venda.");
      return;
    }

    if (offer < Math.round(target.marketValue * 0.5)) {
      alert("A proposta é muito baixa. O valor mínimo para aceitar é 50% do valor de mercado.");
      return;
    }

    const confirmed = window.confirm(
      `VENDER JOGADOR?\n\n${target.name}\nOVR: ${target.ovr}\nValor de mercado: ${money(target.marketValue)}\nValor da proposta: ${money(offer)}\n\nDeseja confirmar a venda?`
    );

    if (!confirmed) return;

    const updatedPlayers = players
      .filter((player) => player.id !== playerId)
      .map((player) => ({ ...player, starter: false }));

    const updatedLineup = buildLineup(updatedPlayers, club.formation);
    const starters = new Set(Object.values(updatedLineup));

    const finalPlayers = updatedPlayers.map((player) => ({
      ...player,
      starter: starters.has(player.id),
    }));

    saveClub({
      ...club,
      players: finalPlayers,
      lineup: updatedLineup,
      balance: club.balance + offer,
    });

    setSaleOffers((current) => {
      const next = { ...current };
      delete next[playerId];
      return next;
    });

    alert(`${target.name} foi vendido!\nReceita: ${money(offer)}.`);
  }

  function renewContract(playerId: number) {
    if (!club) return;

    const player = players.find((item) => item.id === playerId);
    if (!player) return;

    const offeredSalary = Number(contractOffers[playerId] ?? player.salary);
    const duration = Number(contractDurations[playerId] ?? "3");

    if (!Number.isFinite(offeredSalary) || offeredSalary <= 0) {
      alert("Digite um salário válido para a proposta.");
      return;
    }

    if (![1, 2, 3, 4, 5].includes(duration)) {
      alert("Escolha uma duração válida para o novo contrato.");
      return;
    }

    const minimumSalary = Math.round(player.salary * 0.8);

    if (offeredSalary < minimumSalary) {
      alert(
        `${player.name} recusou a proposta.\n\nO jogador exige pelo menos ${money(minimumSalary)} por mês, equivalente a 80% do salário atual.`
      );
      return;
    }

    // Propostas entre 80% e 89% podem ser recusadas.
    if (offeredSalary < player.salary * 0.9 && Math.random() > 0.65) {
      alert(
        `${player.name} recusou a proposta salarial de ${money(offeredSalary)}.\n\nTente melhorar a oferta.`
      );
      return;
    }

    const newContractUntil = club.season + duration;

    const confirmed = window.confirm(
      `PROPOSTA DE RENOVAÇÃO\n\n` +
      `Jogador: ${player.name}\n` +
      `Salário atual: ${money(player.salary)}\n` +
      `Novo salário mensal: ${money(offeredSalary)}\n` +
      `Novo contrato: até o fim de ${newContractUntil}\n\n` +
      `Deseja formalizar a renovação?`
    );

    if (!confirmed) return;

    const updatedPlayers = players.map((item) =>
      item.id === playerId
        ? {
            ...item,
            salary: offeredSalary,
            contractUntil: newContractUntil,
          }
        : item
    );

    saveClub({ ...club, players: updatedPlayers });

    setContractOffers((current) => {
      const next = { ...current };
      delete next[playerId];
      return next;
    });

    alert(
      `Renovação concluída!\n\n${player.name} permanecerá no clube até o fim de ${newContractUntil}.\nNovo salário mensal: ${money(offeredSalary)}.`
    );
  }

  function changeLineupPlayer(slotIndex: number, playerId: number) {
    if (!club?.players) return;

    const lineup = { ...(club.lineup ?? buildLineup(club.players, club.formation)) };
    const slotId = `slot${slotIndex}`;
    const previousSlot = Object.keys(lineup).find((key) => lineup[key] === playerId);

    if (previousSlot && previousSlot !== slotId) {
      alert("Esse jogador já está escalado em outra posição.");
      return;
    }

    lineup[slotId] = playerId;
    const starters = new Set(Object.values(lineup));

    const updatedPlayers = club.players.map((player) => ({
      ...player,
      starter: starters.has(player.id),
    }));

    saveClub({ ...club, players: updatedPlayers, lineup });
  }

  function changeFormation(newFormation: string) {
    if (!club?.players) return;

    const lineup = buildLineup(club.players, newFormation);
    const starters = new Set(Object.values(lineup));

    const updatedPlayers = club.players.map((player) => ({
      ...player,
      starter: starters.has(player.id),
    }));

    saveClub({
      ...club,
      formation: newFormation,
      lineup,
      players: updatedPlayers,
    });
  }

function advanceCalendar() {
  if (!club) return;

  const leagueFixtures = club.fixtures ?? [];
  const stateFixtures = club.stateFixtures ?? [];

  function getMatchDate(match: Fixture, competition: "league" | "state") {
    if (match.date) return match.date;

    // Compatibilidade com calendários salvos antes da inclusão das datas.
    if (competition === "state") {
      return new Date(
        Date.UTC(club.season, 0, 10 + (match.round - 1) * 7)
      ).toISOString().slice(0, 10);
    }

    const dayOffset =
      match.round <= 7
        ? 3 + (match.round - 1) * 14
        : 3 + match.round * 14;

    return new Date(
      Date.UTC(club.season, 3, dayOffset)
    ).toISOString().slice(0, 10);
  }

  const pendingMatches = [
    ...leagueFixtures
      .filter((match) => match.homeGoals === null)
      .map((match) => ({
        date: getMatchDate(match, "league"),
        competition: "league" as const,
      })),
    ...stateFixtures
      .filter((match) => match.homeGoals === null)
      .map((match) => ({
        date: getMatchDate(match, "state"),
        competition: "state" as const,
      })),
  ];

  if (pendingMatches.length === 0) {
    alert("Todas as partidas das competições foram concluídas.");
    return;
  }

  const nextDate = pendingMatches
    .map((match) => match.date)
    .sort()[0];

  const power = getTeamPower(club);

  const updatedFixtures = leagueFixtures.map((match) => {
    if (
      match.homeGoals !== null ||
      getMatchDate(match, "league") !== nextDate
    ) {
      return match;
    }

    return simulateFixture(match, club.name, power);
  });

  const updatedStateFixtures = stateFixtures.map((match) => {
    if (
      match.homeGoals !== null ||
      getMatchDate(match, "state") !== nextDate
    ) {
      return match;
    }

    return simulateFixture(match, club.name, power);
  });

  saveClub({
    ...club,
    calendarDate: nextDate,
    fixtures: updatedFixtures,
    stateFixtures: updatedStateFixtures,
    currentRound:
      updatedFixtures.find((match) => match.homeGoals === null)?.round ?? 15,
    stateCurrentRound:
      updatedStateFixtures.find((match) => match.homeGoals === null)?.round ?? 12,
  });

  alert(
    `Calendário avançado para ${new Date(
      `${nextDate}T12:00:00`
    ).toLocaleDateString("pt-BR")}.\n\nAs partidas programadas para essa data foram disputadas.`
  );
}

  function finishSeason() {
    if (!club?.fixtures) return;

    const fixtures = club.fixtures;
    const teams = [club.name, ...rivalNames];
    const standings = calculateStandings(fixtures, teams);

    if (fixtures.some((match) => match.homeGoals === null)) {
      alert("Ainda existem partidas pendentes nesta temporada.");
      return;
    }

    const position = standings.findIndex((row) => row.team === club.name) + 1;
    const clubStanding = standings.find((row) => row.team === club.name);
    const champion = standings[0]?.team ?? "Indefinido";
    const prize = getPrize(position);

    let newDivision = club.division;
    let movementMessage = "O clube permanece na mesma divisão.";

    if (position <= 2 && club.division !== "Série A") {
      newDivision = getNextDivision(club.division, 1);
      movementMessage = `ACESSO! Seu clube subiu para ${newDivision}.`;
    } else if (position >= 7 && club.division !== "Série D") {
      newDivision = getNextDivision(club.division, -1);
      movementMessage = `REBAIXAMENTO. Seu clube caiu para ${newDivision}.`;
    } else if (club.division === "Série D" && position >= 7) {
      movementMessage = "O clube permanece na Série D, a divisão mais baixa.";
    } else if (club.division === "Série A" && position >= 7) {
      movementMessage = "O clube permanece na Série A nesta versão do campeonato.";
    }

    const record: SeasonRecord = {
      season: club.season,
      division: club.division,
      position,
      points: clubStanding?.points ?? 0,
      champion,
      prize,
      access:
        newDivision !== club.division &&
        divisionOrder.indexOf(newDivision) > divisionOrder.indexOf(club.division),
      relegation:
        newDivision !== club.division &&
        divisionOrder.indexOf(newDivision) < divisionOrder.indexOf(club.division),
    };

    // Jogadores cujo contrato termina nesta temporada deixam o clube.
    const departingPlayers = players.filter(
      (player) => (player.contractUntil ?? club.season + 2) <= club.season
    );

    const remainingPlayers = players.filter(
      (player) => (player.contractUntil ?? club.season + 2) > club.season
    );

    if (remainingPlayers.length < 18) {
      alert(
        `Não é possível encerrar a temporada ainda.\n\n` +
        `${departingPlayers.length} jogador(es) sairão por término de contrato, ` +
        `e o elenco ficaria com apenas ${remainingPlayers.length} atletas.\n\n` +
        `Renove contratos suficientes para manter pelo menos 18 jogadores.`
      );
      setActiveTab("Contratos");
      return;
    }

    const departureMessage = departingPlayers.length
      ? `\n\nSaídas por fim de contrato:\n${departingPlayers.map((player) => `• ${player.name}`).join("\n")}`
      : "\n\nNenhum jogador deixará o clube por término de contrato.";

    const confirmed = window.confirm(
      `ENCERRAR TEMPORADA ${club.season}?\n\n` +
      `Colocação: ${position}º lugar\n` +
      `Pontuação: ${clubStanding?.points ?? 0}\n` +
      `Campeão: ${champion}\n` +
      `Premiação: ${money(prize)}\n\n` +
      `${movementMessage}` +
      `${departureMessage}\n\n` +
      "Deseja confirmar e iniciar a próxima temporada?"
    );

    if (!confirmed) return;

    const updatedLineup = buildLineup(remainingPlayers, club.formation);
    const starters = new Set(Object.values(updatedLineup));

    const finalPlayers = remainingPlayers.map((player) => ({
      ...player,
      starter: starters.has(player.id),
    }));

    const nextSeason = club.season + 1;

    const updatedClub: Club = {
  ...club,
  season: nextSeason,
  division: newDivision,
  calendarDate: `${nextSeason}-01-01`,
  balance: club.balance + prize,
  players: finalPlayers,
  lineup: updatedLineup,
  fixtures: generateFixtures(club.name, newDivision, nextSeason),
  stateFixtures: generateStateFixtures(club.name, nextSeason),
  stateCurrentRound: 1,
  currentRound: 1,
  history: [...(club.history ?? []), record],
};

    saveClub(updatedClub);
    setActiveTab("Visão geral");

    alert(
      `Temporada ${record.season} encerrada!\n\n` +
      `${movementMessage}\n` +
      `Premiação recebida: ${money(prize)}\n` +
      (departingPlayers.length
        ? `Jogadores que saíram: ${departingPlayers.map((player) => player.name).join(", ")}\n`
        : "Nenhum jogador saiu por fim de contrato.\n") +
      `Temporada ${nextSeason} iniciada.`
    );
  }

  if (!loaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        Carregando Império da Bola...
      </main>
    );
  }

  if (!club) {
    return (
      <main className="min-h-screen bg-zinc-950 px-4 py-10 text-white">
        <div className="mx-auto max-w-2xl">
          <div className="mb-10 text-center">
            <div className="mb-3 text-5xl">⚽</div>
            <h1 className="text-4xl font-black tracking-tight">
              IMPÉRIO <span className="text-red-400">DA BOLA</span>
            </h1>
            <p className="mt-3 text-zinc-400">Seu clube. Suas decisões. Sua história.</p>
          </div>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl md:p-8">
            <h2 className="text-2xl font-bold">Crie seu clube</h2>
            <p className="mb-7 mt-2 text-sm text-zinc-400">
              Sua jornada começa aqui. Construa seu império desde as divisões inferiores.
            </p>

            <form onSubmit={createClub} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">Nome do clube</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Atlético Imperial"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Sigla</label>
                <input
                  value={acronym}
                  onChange={(e) => setAcronym(e.target.value)}
                  maxLength={5}
                  placeholder="Ex.: IMP"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 uppercase outline-none focus:border-red-500"
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">Cidade</label>
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Sua cidade"
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">Estado</label>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3"
                  >
                    {states.map(([code, stateName]) => (
                      <option key={code} value={code}>{stateName}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold">Cor principal</label>
                <div className="flex flex-wrap gap-3">
                  {colors.map((item) => (
                    <button
                      type="button"
                      key={item.value}
                      title={item.name}
                      onClick={() => setColor(item.value)}
                      className={`h-10 w-10 rounded-full border-4 ${
                        color === item.value ? "border-white scale-110" : "border-zinc-700"
                      }`}
                      style={{ backgroundColor: item.value }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold">Escudo</label>
                <div className="flex flex-wrap gap-2">
                  {badges.map((item) => (
                    <button
                      type="button"
                      key={item}
                      onClick={() => setBadge(item)}
                      className={`rounded-xl border p-3 text-2xl ${
                        badge === item
                          ? "border-red-400 bg-red-950"
                          : "border-zinc-700 bg-zinc-950"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <p className="rounded-lg bg-red-950 p-3 text-sm text-red-300">{error}</p>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-red-500 py-4 font-black text-black hover:bg-red-400"
              >
                FUNDAR MEU CLUBE
              </button>
            </form>
          </section>

          <p className="mt-6 text-center text-xs text-zinc-600">
            Temporada 2027 • Início na Série D • Dificuldade Difícil
          </p>
        </div>
      </main>
    );
  }

  const tabs = [
    "Visão geral", "Escalação", "Elenco", "Contratos", "Partidas",
    "Classificação", "Mercado", "Competições", "Calendário",
    "Finanças", "Estrutura", "Notícias",
  ];

  const requiredPositions = formationPositions[club.formation] ?? formationPositions["4-2-3-1"];
  const lineup = club.lineup ?? buildLineup(players, club.formation);
  const reserves = players.filter((player) => !player.starter);
  const fixtures = club.fixtures ?? generateFixtures(club.name, club.division);
  const teams = [club.name, ...rivalNames];
  const stateFixtures = club.stateFixtures ?? [];
const stateTeams = [club.name, ...stateRivalNames];
const stateStandings = calculateStandings(stateFixtures, stateTeams);
const stateClubStanding = stateStandings.find(
  (team) => team.team === club.name
);
const stateClubPosition =
  stateStandings.findIndex((team) => team.team === club.name) + 1;
const stateCurrentRound = club.stateCurrentRound ?? 1;
const stateSeasonFinished = stateCurrentRound > 11;
  const standings = calculateStandings(fixtures, teams);
  const currentRound = club.currentRound ?? 1;
  const playedMatches = fixtures.filter((match) => match.homeGoals !== null);
  const nextRoundMatches = fixtures.filter((match) => match.round === currentRound);
  const lastRound = fixtures.filter((match) => match.round === currentRound - 1);
  const clubStanding = standings.find((row) => row.team === club.name);
  const clubMatches = playedMatches.filter(
    (match) => match.home === club.name || match.away === club.name
  );
  const seasonFinished = currentRound > 14;
  const clubPosition = standings.findIndex((row) => row.team === club.name) + 1;

  const expiringContracts = players.filter(
    (player) => (player.contractUntil ?? club.season + 2) <= club.season + 1
  );

  return (
<main className="min-h-screen bg-gradient-to-br from-black via-zinc-950 to-red-950 text-white">      <header className="sticky top-0 z-50 border-b border-zinc-800 bg-zinc-900 shadow-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-12 w-12 items-center justify-center rounded-xl text-2xl"
              style={{ backgroundColor: club.color }}
            >
              {club.badge}
            </div>
            <div>
              <h1 className="font-black tracking-wide">{club.name}</h1>
              <p className="text-xs text-zinc-400">{club.acronym} • {club.city}/{club.state}</p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="text-right">
              <p className="text-xs text-zinc-400">Temporada</p>
              <p className="font-bold text-red-400">{club.season}</p>
              <p className="text-xs text-zinc-400">{club.division}</p>
            </div>
            <div className="rounded-xl border border-red-700/50 bg-red-950/50 px-4 py-2">
              <p className="text-xs text-red-300">CAIXA DO CLUBE</p>
              <p className="text-lg font-black text-red-400">{money(club.balance)}</p>
            </div>
          </div>
        </div>

        <nav className="border-t border-zinc-800 bg-zinc-900/95">
          <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold ${
                  activeTab === tab
                    ? "border-red-400 text-red-400"
                    : "border-transparent text-zinc-400 hover:text-white"
                }`}
              >
                {tab}
                {tab === "Contratos" && expiringContracts.length > 0 && (
                  <span className="ml-2 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-black text-black">
                    {expiringContracts.length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8">
        {activeTab === "Visão geral" && (
          <div className="space-y-6">
            <section
              className="rounded-2xl border border-zinc-800 p-6"
              style={{ background: `linear-gradient(120deg, ${club.color}40, #18181b 70%)` }}
            >
              <p className="text-sm font-semibold text-zinc-300">BEM-VINDO AO SEU CLUBE</p>
              <h2 className="mt-2 text-3xl font-black">{club.name}</h2>
              <p className="mt-2 text-zinc-300">
                {club.city} • {club.division} • Temporada {club.season}
              </p>
              <div className="mt-5 inline-flex rounded-lg bg-black/30 px-4 py-2 text-sm font-bold">
                <span className="mr-2 text-red-400">●</span>
                {seasonFinished ? "Temporada pronta para encerramento." : "Temporada em andamento."}
              </div>
            </section>

            {expiringContracts.length > 0 && (
              <button
                onClick={() => setActiveTab("Contratos")}
                className="w-full rounded-xl border border-amber-800 bg-amber-950/40 p-4 text-left hover:bg-amber-950/70"
              >
                <p className="font-bold text-amber-300">⚠ Atenção aos contratos</p>
                <p className="mt-1 text-sm text-amber-100">
                  {expiringContracts.length} jogador(es) têm contratos que vencem nesta ou na próxima temporada.
                  Clique para administrar as renovações.
                </p>
              </button>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Jogadores", value: players.length.toString() },
                { label: "Média do elenco", value: `${averageOvr} OVR` },
                { label: "Folha salarial mensal", value: money(totalSalary) },
                { label: "Valor do elenco", value: money(totalValue) },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                  <p className="text-sm text-zinc-400">{item.label}</p>
                  <p className="mt-3 text-2xl font-black text-red-400">{item.value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
                <h3 className="text-xl font-bold">Situação no campeonato</h3>
                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Posição</span>
                    <strong>{clubPosition}º lugar</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Pontos</span>
                    <strong className="text-red-400">{clubStanding?.points ?? 0}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Partidas disputadas</span>
                    <strong>{clubStanding?.played ?? 0}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Rodada seguinte</span>
                    <strong>{seasonFinished ? "Encerrada" : currentRound}</strong>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab("Classificação")}
                  className="mt-5 rounded-xl border border-zinc-700 px-4 py-2 text-sm font-bold hover:bg-zinc-800"
                >
                  Ver classificação
                </button>
              </section>

              <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
                <h3 className="text-xl font-bold">Próxima partida</h3>
                {!seasonFinished ? (
                  <>
                    <p className="mt-3 text-sm text-zinc-400">Rodada {currentRound}</p>
                    {nextRoundMatches
                      .filter((match) => match.home === club.name || match.away === club.name)
                      .map((match) => (
                        <div key={match.id} className="mt-4 rounded-xl bg-zinc-950 p-4">
                          <p className="text-center text-xs text-zinc-500">
                            {match.home === club.name ? "MANDANTE" : "VISITANTE"}
                          </p>
                          <div className="mt-2 flex items-center justify-center gap-3 text-center">
                            <strong className="flex-1">{match.home}</strong>
                            <span className="text-zinc-500">×</span>
                            <strong className="flex-1">{match.away}</strong>
                          </div>
                        </div>
                      ))}
                    <button
  onClick={advanceCalendar}
  className="mt-5 rounded-xl bg-red-500 px-5 py-3 text-sm font-bold text-black hover:bg-red-400"
>
  PRÓXIMA PARTIDA
</button>
                  </>
                ) : (
                  <div className="mt-4">
                    <p className="text-zinc-400">A fase de grupos foi encerrada.</p>
                    <button
                      onClick={() => setActiveTab("Partidas")}
                      className="mt-5 rounded-xl bg-red-500 px-5 py-3 text-sm font-bold text-black"
                    >
                      Encerrar temporada
                    </button>
                  </div>
                )}
              </section>
            </div>

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <h3 className="text-xl font-bold">Formação tática</h3>
              <p className="mt-2 text-sm text-zinc-400">
                Escolha o esquema que seu clube utilizará.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {formations.map((formation) => (
                  <button
                    key={formation.name}
                    onClick={() => changeFormation(formation.name)}
                    className={`rounded-xl border p-4 text-left ${
                      club.formation === formation.name
                        ? "border-red-400 bg-red-950/60"
                        : "border-zinc-700 bg-zinc-950 hover:border-zinc-500"
                    }`}
                  >
                    <p className="text-xl font-black">{formation.name}</p>
                    <p className="mt-2 text-xs text-zinc-400">{formation.description}</p>
                    {club.formation === formation.name && (
                      <p className="mt-3 text-xs font-bold text-red-400">✓ SELECIONADA</p>
                    )}
                  </button>
                ))}
              </div>
            </section>

            {(club.history?.length ?? 0) > 0 && (
              <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
                <h3 className="mb-4 text-xl font-bold">Histórico de temporadas</h3>
                <div className="space-y-3">
                  {[...(club.history ?? [])].reverse().map((record) => (
                    <div key={record.season} className="rounded-xl bg-zinc-950 p-4">
                      <div className="flex flex-wrap justify-between gap-3">
                        <strong>Temporada {record.season} • {record.division}</strong>
                        <strong className="text-red-400">{record.position}º lugar</strong>
                      </div>
                      <p className="mt-2 text-sm text-zinc-400">
                        {record.points} pontos • Campeão: {record.champion}
                      </p>
                      <p className="mt-1 text-sm text-red-400">
                        Premiação recebida: {money(record.prize)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === "Escalação" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-black">Escalação titular</h2>
                <p className="mt-2 text-sm text-zinc-400">
                  Organize os 11 jogadores que começarão as partidas.
                </p>
              </div>
              <div className="rounded-xl border border-red-800 bg-red-950/40 px-4 py-3">
                <p className="text-xs text-red-300">FORMAÇÃO ATUAL</p>
                <p className="text-xl font-black text-red-400">{club.formation}</p>
              </div>
            </div>

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <label className="mb-2 block text-sm font-semibold">Alterar formação</label>
              <select
                value={club.formation}
                onChange={(e) => changeFormation(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 md:max-w-sm"
              >
                {formations.map((formation) => (
                  <option key={formation.name} value={formation.name}>{formation.name}</option>
                ))}
              </select>
            </section>

            <div className="grid items-start gap-6 xl:grid-cols-[1.3fr_0.7fr]">
              <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 md:p-6">
                <h3 className="mb-4 font-bold">Campo tático</h3>
<div className="relative mx-auto aspect-[3/4] w-full max-w-[540px] overflow-hidden rounded-xl border-2 border-white/70 bg-gradient-to-b from-emerald-700 to-emerald-900">                  <div className="absolute inset-3 border border-white/50" />
                  <div className="absolute left-3 right-3 top-1/2 border-t border-white/60" />
                  <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/60" />
                  <div className="absolute left-1/2 top-3 h-12 w-36 -translate-x-1/2 border border-white/60" />
                  <div className="absolute bottom-3 left-1/2 h-12 w-36 -translate-x-1/2 border border-white/60" />

                  {requiredPositions.map((position, index) => {
                    const player = players.find((p) => p.id === lineup[`slot${index}`]);
                    const [x, y] = fieldCoordinates[index];

                    return (
                      <div
                        key={index}
                        className="absolute z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                        style={{ left: `${x}%`, top: `${y}%` }}
                      >
                        <div
                          className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white text-xs font-black text-white shadow-lg sm:h-12 sm:w-12 sm:text-sm"
                          style={{ backgroundColor: club.color }}
                        >
                          {player?.ovr ?? "?"}
                        </div>
                        <span className="mt-1 max-w-[90px] truncate rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold text-white">
                          {player?.name ?? "Vazio"}
                        </span>
                        <span className="rounded bg-black/60 px-1 text-[8px] font-bold text-red-300">
                          {position}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                <h3 className="text-lg font-bold">Definir jogadores</h3>
                <div className="mt-4 space-y-3">
                  {requiredPositions.map((position, index) => {
                    const selectedId = lineup[`slot${index}`];
                    const selectedPlayer = players.find((p) => p.id === selectedId);

                    return (
                      <div key={index} className="rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                        <div className="mb-2 flex justify-between gap-2">
                          <span className="text-xs font-black text-red-400">{position}</span>
                          <span className="truncate text-xs text-zinc-400">
                            {selectedPlayer?.name ?? "Sem jogador"}
                          </span>
                        </div>
                        <select
                          value={selectedId ?? ""}
                          onChange={(e) => changeLineupPlayer(index, Number(e.target.value))}
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
                        >
                          {players.map((player) => {
                            const usedElsewhere = Object.entries(lineup).some(
                              ([otherSlot, id]) => otherSlot !== `slot${index}` && id === player.id
                            );

                            return (
                              <option key={player.id} value={player.id} disabled={usedElsewhere}>
                                {player.name} — {player.position} — OVR {player.ovr}
                                {usedElsewhere ? " (escalado)" : ""}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <h3 className="mb-4 text-lg font-bold">Banco de reservas</h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {reserves.map((player) => (
                  <div key={player.id} className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-3">
                    <div>
                      <p className="text-sm font-bold">{player.name}</p>
                      <p className="mt-1 text-xs text-zinc-400">{player.position} • {player.age} anos</p>
                    </div>
                    <strong className="text-red-400">{player.ovr}</strong>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === "Elenco" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-3xl font-black">Elenco profissional</h2>
                <p className="mt-2 text-sm text-zinc-400">{players.length} atletas • Formação {club.formation}</p>
              </div>
              <div className="rounded-xl bg-zinc-900 px-4 py-3">
                <p className="text-xs text-zinc-400">Folha salarial mensal</p>
                <p className="font-black text-red-400">{money(totalSalary)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {["Todos", "Titulares", "Reservas", ...positions].map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={`rounded-lg px-4 py-2 text-xs font-bold ${
                    filter === item ? "bg-red-500 text-black" : "bg-zinc-900 text-zinc-400 hover:text-white"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-zinc-800">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-zinc-900 text-xs uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-4">Jogador</th>
                    <th className="px-4 py-4">Pos.</th>
                    <th className="px-4 py-4">Idade</th>
                    <th className="px-4 py-4">OVR</th>
                    <th className="px-4 py-4">Potencial</th>
                    <th className="px-4 py-4">Salário/mês</th>
                    <th className="px-4 py-4">Contrato até</th>
                    <th className="px-4 py-4">Valor</th>
                    <th className="px-4 py-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPlayers.map((player) => (
                    <tr key={player.id} className="border-t border-zinc-800 hover:bg-zinc-900/70">
                      <td className="px-4 py-4 font-semibold">{player.name}</td>
                      <td className="px-4 py-4">{player.position}</td>
                      <td className="px-4 py-4 text-zinc-300">{player.age}</td>
                      <td className="px-4 py-4 font-black text-red-400">{player.ovr}</td>
                      <td className="px-4 py-4 text-zinc-300">{player.potential}</td>
                      <td className="px-4 py-4 text-zinc-300">{money(player.salary)}</td>
                      <td className="px-4 py-4 text-zinc-300">{player.contractUntil ?? club.season + 2}</td>
                      <td className="px-4 py-4 text-zinc-300">{money(player.marketValue)}</td>
                      <td className="px-4 py-4">
                        <span className={`rounded-lg px-3 py-2 text-xs font-bold ${
                          player.starter ? "bg-red-950 text-red-400" : "bg-zinc-800 text-zinc-400"
                        }`}>
                          {player.starter ? "Titular" : "Reserva"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

                {activeTab === "Contratos" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-black">Gestão de contratos</h2>
              <p className="mt-2 text-sm text-zinc-400">
                Gerencie os vínculos, negocie salários e evite perder jogadores de graça.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                <p className="text-xs text-zinc-400">Contratos no elenco</p>
                <p className="mt-1 text-2xl font-black text-red-400">{players.length}</p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                <p className="text-xs text-zinc-400">Vencendo nesta temporada</p>
                <p className="mt-1 text-2xl font-black text-red-400">
                  {players.filter((p) => (p.contractUntil ?? club.season + 2) <= club.season).length}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-4">
                <p className="text-xs text-zinc-400">Vencendo até a próxima temporada</p>
                <p className="mt-1 text-2xl font-black text-amber-400">
                  {expiringContracts.length}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-amber-900/60 bg-amber-950/30 p-4 text-sm text-amber-100">
              <strong>Importante:</strong> jogadores com contrato terminando nesta temporada
              sairão gratuitamente ao encerramento da temporada. Renove os vínculos antes disso.
              O elenco precisa manter pelo menos 18 jogadores.
            </div>

            <section className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 p-4">
                <div>
                  <h3 className="font-bold">Contratos do elenco</h3>
                  <p className="mt-1 text-xs text-zinc-400">
                    Ordenados pelo vencimento mais próximo.
                  </p>
                </div>
                <span className="rounded-lg bg-zinc-800 px-3 py-2 text-xs font-bold text-zinc-300">
                  {players.length} jogadores
                </span>
              </div>

              <div className="divide-y divide-zinc-800">
                {players
                  .slice()
                  .sort((a, b) =>
                    (a.contractUntil ?? club.season + 2) -
                    (b.contractUntil ?? club.season + 2)
                  )
                  .map((player) => {
                    const contractUntil = player.contractUntil ?? club.season + 2;
                    const remaining = contractUntil - club.season;
                    const status = getContractStatus(contractUntil, club.season);

                    const statusClass =
                      remaining <= 0
                        ? "border-red-800 bg-red-950/60 text-red-300"
                        : remaining === 1
                          ? "border-amber-800 bg-amber-950/60 text-amber-300"
                          : remaining === 2
                            ? "border-yellow-800 bg-yellow-950/60 text-yellow-300"
                            : "border-red-900 bg-red-950/40 text-red-300";

                    return (
                      <details
                        key={player.id}
                        className="group"
                      >
                        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-4 transition hover:bg-zinc-800/50">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-sm font-black text-red-400">
                            {player.ovr}
                          </div>

                          <div className="min-w-[150px] flex-1">
                            <p className="font-bold">{player.name}</p>
                            <p className="mt-1 text-xs text-zinc-400">
                              {player.position} • {player.age} anos • {player.starter ? "Titular" : "Reserva"}
                            </p>
                          </div>

                          <div className="hidden min-w-[120px] sm:block">
                            <p className="text-[10px] uppercase text-zinc-500">Salário</p>
                            <p className="text-sm font-semibold">{money(player.salary)}/mês</p>
                          </div>

                          <div className="min-w-[90px]">
                            <p className="text-[10px] uppercase text-zinc-500">Vencimento</p>
                            <p className="text-sm font-semibold">{contractUntil}</p>
                          </div>

                          <span className={`rounded-lg border px-3 py-2 text-[11px] font-bold ${statusClass}`}>
                            {status}
                          </span>

                          <span className="text-zinc-500 transition group-open:rotate-180">
                            ▼
                          </span>
                        </summary>

                        <div className="border-t border-zinc-800 bg-zinc-950/70 p-4">
                          <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div className="rounded-lg bg-zinc-900 p-3">
                              <p className="text-[10px] uppercase text-zinc-500">Salário atual</p>
                              <p className="mt-1 text-sm font-bold">{money(player.salary)}</p>
                            </div>

                            <div className="rounded-lg bg-zinc-900 p-3">
                              <p className="text-[10px] uppercase text-zinc-500">Fim do contrato</p>
                              <p className="mt-1 text-sm font-bold">Temporada {contractUntil}</p>
                            </div>

                            <div className="rounded-lg bg-zinc-900 p-3">
                              <p className="text-[10px] uppercase text-zinc-500">Tempo restante</p>
                              <p className="mt-1 text-sm font-bold">
                                {remaining < 0
                                  ? "Vencido"
                                  : remaining === 0
                                    ? "Última temporada"
                                    : `${remaining} temporada(s)`}
                              </p>
                            </div>

                            <div className="rounded-lg bg-zinc-900 p-3">
                              <p className="text-[10px] uppercase text-zinc-500">Valor de mercado</p>
                              <p className="mt-1 text-sm font-bold">{money(player.marketValue)}</p>
                            </div>
                          </div>

                          <div className="border-t border-zinc-800 pt-4">
                            <h4 className="mb-3 text-sm font-bold text-red-400">
                              RENOVAR CONTRATO
                            </h4>

                            <div className="grid gap-3 md:grid-cols-[1fr_180px_auto] md:items-end">
                              <div>
                                <label className="mb-2 block text-xs font-semibold text-zinc-400">
                                  Novo salário mensal (R$)
                                </label>
                                <input
                                  type="number"
                                  min={Math.round(player.salary * 0.8)}
                                  value={contractOffers[player.id] ?? String(player.salary)}
                                  onChange={(e) =>
                                    setContractOffers((current) => ({
                                      ...current,
                                      [player.id]: e.target.value,
                                    }))
                                  }
                                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 outline-none focus:border-red-500"
                                />
                                <p className="mt-1 text-xs text-zinc-500">
                                  Mínimo exigido: {money(Math.round(player.salary * 0.8))}
                                </p>
                              </div>

                              <div>
                                <label className="mb-2 block text-xs font-semibold text-zinc-400">
                                  Duração
                                </label>
                                <select
                                  value={contractDurations[player.id] ?? "3"}
                                  onChange={(e) =>
                                    setContractDurations((current) => ({
                                      ...current,
                                      [player.id]: e.target.value,
                                    }))
                                  }
                                  className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3"
                                >
                                  {[1, 2, 3, 4, 5].map((years) => (
                                    <option key={years} value={years}>
                                      {years} {years === 1 ? "temporada" : "temporadas"}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <button
                                onClick={() => renewContract(player.id)}
                                className="rounded-xl bg-red-500 px-5 py-3 text-sm font-black text-black transition hover:bg-red-400"
                              >
                                RENOVAR CONTRATO
                              </button>
                            </div>
                          </div>
                        </div>
                      </details>
                    );
                  })}
              </div>
            </section>
          </div>
        )}

        {activeTab === "Mercado" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-black">Mercado de transferências</h2>
              <p className="mt-2 text-sm text-zinc-400">
                Negocie contratações e vendas para fortalecer seu elenco.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                <p className="text-sm text-zinc-400">Disponível em caixa</p>
                <p className="mt-2 text-2xl font-black text-red-400">{money(club.balance)}</p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                <p className="text-sm text-zinc-400">Jogadores no elenco</p>
                <p className="mt-2 text-2xl font-black">{players.length} / 35</p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                <p className="text-sm text-zinc-400">Folha salarial mensal</p>
                <p className="mt-2 text-2xl font-black">{money(totalSalary)}</p>
              </div>
            </div>

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold">Jogadores disponíveis</h3>
                  <p className="mt-1 text-sm text-zinc-400">
                    Faça uma proposta de pelo menos 80% do valor de mercado.
                  </p>
                </div>
                <span className="rounded-lg bg-zinc-800 px-3 py-2 text-xs font-bold text-zinc-300">
                  {marketPlayers.length} disponíveis
                </span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {["Todos", ...positions].map((position) => (
                  <button
                    key={position}
                    onClick={() => setMarketFilter(position)}
                    className={`rounded-lg px-3 py-2 text-xs font-bold ${
                      marketFilter === position
                        ? "bg-red-500 text-black"
                        : "bg-zinc-950 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {position}
                  </button>
                ))}
              </div>

              {filteredMarketPlayers.length === 0 ? (
                <p className="mt-6 rounded-xl bg-zinc-950 p-5 text-center text-zinc-400">
                  Não há jogadores disponíveis nesta posição.
                </p>
              ) : (
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {filteredMarketPlayers.map((player) => (
                    <div key={player.id} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-bold">{player.name}</h4>
                          <p className="mt-1 text-xs text-zinc-400">
                            {player.position} • {player.age} anos
                          </p>
                        </div>
                        <div className="rounded-lg bg-red-950 px-3 py-2 text-center">
                          <p className="text-xs text-red-300">OVR</p>
                          <p className="text-xl font-black text-red-400">{player.ovr}</p>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-zinc-500">Potencial</p>
                          <p className="font-bold">{player.potential}</p>
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500">Salário mensal</p>
                          <p className="font-bold">{money(player.salary)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500">Valor de mercado</p>
                          <p className="font-bold">{money(player.marketValue)}</p>
                        </div>
                        <div>
                          <p className="text-xs text-zinc-500">Proposta mínima</p>
                          <p className="font-bold text-amber-400">
                            {money(Math.round(player.marketValue * 0.8))}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4">
                        <label className="mb-2 block text-xs font-semibold text-zinc-400">
                          Sua proposta (R$)
                        </label>
                        <input
                          type="number"
                          min={Math.round(player.marketValue * 0.8)}
                          value={marketOffers[player.id] ?? String(player.marketValue)}
                          onChange={(e) =>
                            setMarketOffers((current) => ({
                              ...current,
                              [player.id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-3 outline-none focus:border-red-500"
                        />
                      </div>

                      <button
                        onClick={() => buyPlayer(player.id)}
                        disabled={players.length >= 35}
                        className="mt-3 w-full rounded-xl bg-red-500 py-3 text-sm font-black text-black hover:bg-red-400 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        CONTRATAR JOGADOR
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <div>
                <h3 className="text-xl font-bold">Negociar vendas</h3>
                <p className="mt-1 text-sm text-zinc-400">
                  Escolha um atleta do seu elenco e defina o valor desejado.
                </p>
              </div>

              <div className="mt-5 space-y-3">
                {players.map((player) => (
                  <div
                    key={player.id}
                    className="grid gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4 md:grid-cols-[1.3fr_0.7fr_1fr_auto] md:items-center"
                  >
                    <div>
                      <p className="font-bold">{player.name}</p>
                      <p className="mt-1 text-xs text-zinc-400">
                        {player.position} • {player.age} anos • OVR {player.ovr}
                        {player.starter ? " • Titular" : " • Reserva"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-zinc-500">Valor de mercado</p>
                      <p className="font-bold">{money(player.marketValue)}</p>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs text-zinc-500">Valor pedido (R$)</label>
                      <input
                        type="number"
                        min={Math.round(player.marketValue * 0.5)}
                        value={saleOffers[player.id] ?? String(Math.round(player.marketValue * 0.85))}
                        onChange={(e) =>
                          setSaleOffers((current) => ({
                            ...current,
                            [player.id]: e.target.value,
                          }))
                        }
                        className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 outline-none focus:border-amber-500"
                      />
                    </div>

                    <button
                      onClick={() => sellPlayer(player.id)}
                      disabled={players.length <= 18}
                      className="rounded-xl bg-amber-400 px-4 py-3 text-xs font-black text-black hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      VENDER
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <div className="rounded-xl border border-amber-900/60 bg-amber-950/30 p-4 text-sm text-amber-200">
              <strong>Atenção:</strong> as contratações descontam o valor negociado do caixa.
              As vendas acrescentam a receita ao caixa. Os salários dos jogadores contratados
              passam a integrar a folha salarial mensal. Cada contratação recebe contrato de
              três temporadas. O jogo exige que o elenco mantenha pelo menos 18 atletas.
            </div>
          </div>
        )}

        {activeTab === "Partidas" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-black">Partidas da {club.division}</h2>
              <p className="mt-2 text-sm text-zinc-400">
                Fase de grupos • 8 clubes • 14 rodadas • Turno e returno
              </p>
            </div>

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-zinc-400">
                    {seasonFinished ? "TEMPORADA ENCERRADA" : "PRÓXIMA RODADA"}
                  </p>
                  <h3 className="mt-1 text-2xl font-black">
                    {seasonFinished ? "Fim da fase de grupos" : `Rodada ${currentRound}`}
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400">
                    Força média do seu time: {getTeamPower(club)} OVR
                  </p>
                </div>

                {!seasonFinished ? (
                  <button
  onClick={advanceCalendar}
  className="rounded-xl bg-red-500 px-6 py-4 font-black text-black hover:bg-red-400"
>
  AVANÇAR CALENDÁRIO
</button>
                ) : (
                  <button
                    onClick={finishSeason}
                    className="rounded-xl bg-amber-400 px-6 py-4 font-black text-black hover:bg-amber-300"
                  >
                    ENCERRAR TEMPORADA
                  </button>
                )}
              </div>
            </section>

            {currentRound > 1 && (
              <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                <h3 className="mb-4 text-lg font-bold">Resultados da última rodada</h3>
                <div className="space-y-3">
                  {lastRound.map((match) => (
                    <div key={match.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-950 p-4">
                      <span className="flex-1 text-sm font-semibold">{match.home}</span>
                      <strong className="rounded-lg bg-zinc-800 px-4 py-2 text-xl">
                        {match.homeGoals} × {match.awayGoals}
                      </strong>
                      <span className="flex-1 text-right text-sm font-semibold">{match.away}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {clubMatches.length > 0 && (
              <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                <h3 className="mb-4 text-lg font-bold">Histórico do seu clube</h3>
                <div className="space-y-3">
                  {[...clubMatches].reverse().map((match) => {
                    const homeIsClub = match.home === club.name;
                    const goalsFor = homeIsClub ? match.homeGoals : match.awayGoals;
                    const goalsAgainst = homeIsClub ? match.awayGoals : match.homeGoals;
                    const opponent = homeIsClub ? match.away : match.home;

                    return (
                      <div key={match.id} className="rounded-xl bg-zinc-950 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs text-zinc-500">RODADA {match.round}</p>
                            <p className="mt-1 font-bold">{opponent}</p>
                            <p className="mt-1 text-xs text-zinc-400">
                              {homeIsClub ? "Em casa" : "Fora de casa"}
                            </p>
                          </div>
                          <p className={`text-2xl font-black ${
                            (goalsFor ?? 0) > (goalsAgainst ?? 0)
                              ? "text-red-400"
                              : goalsFor === goalsAgainst
                                ? "text-amber-400"
                                : "text-red-400"
                          }`}>
                            {goalsFor} × {goalsAgainst}
                          </p>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-zinc-800 pt-3 text-xs text-zinc-400 sm:grid-cols-4">
                          <p>Posse: {homeIsClub ? match.possession : 100 - (match.possession ?? 50)}% / {homeIsClub ? 100 - (match.possession ?? 50) : match.possession}%</p>
                          <p>Finalizações: {homeIsClub ? match.shotsHome : match.shotsAway} / {homeIsClub ? match.shotsAway : match.shotsHome}</p>
                          <p>Amarelos: {match.yellowCards}</p>
                          <p>Vermelhos: {match.redCards}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <h3 className="mb-4 text-lg font-bold">Calendário completo</h3>
              <div className="space-y-2">
                {Array.from({ length: 14 }, (_, index) => index + 1).map((round) => {
                  const matches = fixtures.filter((match) => match.round === round);
                  const isPlayed = matches.every((match) => match.homeGoals !== null);
                  const isCurrent = round === currentRound;

                  return (
                    <details
                      key={round}
                      open={isCurrent || round === currentRound - 1}
                      className="rounded-xl border border-zinc-800 bg-zinc-950"
                    >
                      <summary className="flex cursor-pointer items-center justify-between p-4">
                        <span className="font-bold">Rodada {round}</span>
                        <span className={`text-xs font-bold ${
                          isPlayed ? "text-red-400" : isCurrent ? "text-amber-400" : "text-zinc-500"
                        }`}>
                          {isPlayed ? "Concluída" : isCurrent ? "Próxima" : "Pendente"}
                        </span>
                      </summary>
                      <div className="space-y-2 border-t border-zinc-800 p-3">
                        {matches.map((match) => (
                          <div key={match.id} className="flex items-center justify-between gap-2 py-2 text-xs sm:text-sm">
                            <span className="flex-1 text-right">{match.home}</span>
                            <strong className="min-w-14 text-center">
                              {match.homeGoals === null ? "×" : `${match.homeGoals} × ${match.awayGoals}`}
                            </strong>
                            <span className="flex-1">{match.away}</span>
                          </div>
                        ))}
                      </div>
                    </details>
                  );
                })}
              </div>
            </section>

<section className="rounded-2xl border border-red-900/60 bg-zinc-900 p-5">
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h3 className="text-xl font-black">Campeonato Estadual</h3>
      <p className="mt-1 text-sm text-zinc-400">
        12 clubes • 11 rodadas • Turno único
      </p>
    </div>
  </div>

  <div className="mt-5 space-y-2">
    {Array.from({ length: 11 }, (_, index) => index + 1).map((round) => {
      const matches = stateFixtures.filter(
        (match) => match.round === round
      );
      const isPlayed = matches.every(
        (match) => match.homeGoals !== null
      );
      const isCurrent = round === stateCurrentRound;

      return (
        <details
          key={round}
          open={isCurrent || round === stateCurrentRound - 1}
          className="rounded-xl border border-zinc-800 bg-zinc-950"
        >
          <summary className="flex cursor-pointer items-center justify-between p-4">
            <span className="font-bold">Rodada {round}</span>
            <span className={`text-xs font-bold ${
              isPlayed
                ? "text-red-400"
                : isCurrent
                  ? "text-amber-400"
                  : "text-zinc-500"
            }`}>
              {isPlayed ? "Concluída" : isCurrent ? "Próxima" : "Pendente"}
            </span>
          </summary>

          <div className="space-y-2 border-t border-zinc-800 p-3">
            {matches.map((match) => (
              <div
                key={match.id}
                className="flex items-center justify-between gap-2 py-2 text-xs sm:text-sm"
              >
                <span className="flex-1 text-right">{match.home}</span>
                <strong className="min-w-14 text-center">
                  {match.homeGoals === null
                    ? "×"
                    : `${match.homeGoals} × ${match.awayGoals}`}
                </strong>
                <span className="flex-1">{match.away}</span>
              </div>
            ))}
          </div>
        </details>
      );
    })}
  </div>
</section>

          </div>
        )}

        {activeTab === "Classificação" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-black">Classificação</h2>
              <p className="mt-2 text-sm text-zinc-400">
                {club.division} • Grupo demonstrativo • Temporada {club.season}
              </p>
            </div>

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-bold">Tabela do campeonato</h3>
                <span className="text-xs text-zinc-400">
                  {playedMatches.length / 4} de 14 rodadas disputadas
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead className="bg-zinc-950 text-xs text-zinc-400">
                    <tr>
                      <th className="p-3">#</th>
                      <th className="p-3">Clube</th>
                      <th className="p-3">J</th>
                      <th className="p-3">V</th>
                      <th className="p-3">E</th>
                      <th className="p-3">D</th>
                      <th className="p-3">GP</th>
                      <th className="p-3">GC</th>
                      <th className="p-3">SG</th>
                      <th className="p-3">PTS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {standings.map((row, index) => (
                      <tr
                        key={row.team}
                        className={`border-t border-zinc-800 ${
                          row.team === club.name ? "bg-red-950/50" : ""
                        }`}
                      >
                        <td className="p-3 font-bold">{index + 1}º</td>
                        <td className="p-3 font-semibold">
                          {row.team}
                          {row.team === club.name && (
                            <span className="ml-2 text-xs text-red-400">(Você)</span>
                          )}
                        </td>
                        <td className="p-3">{row.played}</td>
                        <td className="p-3">{row.wins}</td>
                        <td className="p-3">{row.draws}</td>
                        <td className="p-3">{row.losses}</td>
                        <td className="p-3">{row.goalsFor}</td>
                        <td className="p-3">{row.goalsAgainst}</td>
                        <td className="p-3">{row.goalsFor - row.goalsAgainst}</td>
                        <td className="p-3 font-black text-red-400">{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 space-y-2 text-xs text-zinc-400">
                <p>J = jogos • V = vitórias • E = empates • D = derrotas</p>
                <p>GP = gols pró • GC = gols contra • SG = saldo de gols • PTS = pontos</p>
                <p className="text-red-400">1º e 2º: acesso à divisão superior, quando disponível.</p>
                <p className="text-red-400">7º e 8º: rebaixamento, exceto na Série D.</p>
              </div>
            </section>

<section className="rounded-2xl border border-red-900/60 bg-zinc-900 p-5">
  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
    <div>
      <h3 className="text-lg font-bold">Campeonato Estadual</h3>
      <p className="mt-1 text-xs text-zinc-400">
        Temporada {club.season} • 12 clubes
      </p>
    </div>
    <span className="text-xs text-zinc-400">
      {stateFixtures.filter((match) => match.homeGoals !== null).length / 6} de 11 rodadas
    </span>
  </div>

  <div className="overflow-x-auto">
    <table className="w-full min-w-[650px] text-left text-sm">
      <thead className="bg-zinc-950 text-xs text-zinc-400">
        <tr>
          <th className="p-3">#</th>
          <th className="p-3">Clube</th>
          <th className="p-3">J</th>
          <th className="p-3">V</th>
          <th className="p-3">E</th>
          <th className="p-3">D</th>
          <th className="p-3">GP</th>
          <th className="p-3">GC</th>
          <th className="p-3">SG</th>
          <th className="p-3">PTS</th>
        </tr>
      </thead>
      <tbody>
        {stateStandings.map((row, index) => (
          <tr
            key={row.team}
            className={`border-t border-zinc-800 ${
              row.team === club.name ? "bg-red-950/50" : ""
            }`}
          >
            <td className="p-3 font-bold">{index + 1}º</td>
            <td className="p-3 font-semibold">
              {row.team}
              {row.team === club.name && (
                <span className="ml-2 text-xs text-red-400">(Você)</span>
              )}
            </td>
            <td className="p-3">{row.played}</td>
            <td className="p-3">{row.wins}</td>
            <td className="p-3">{row.draws}</td>
            <td className="p-3">{row.losses}</td>
            <td className="p-3">{row.goalsFor}</td>
            <td className="p-3">{row.goalsAgainst}</td>
            <td className="p-3">{row.goalsFor - row.goalsAgainst}</td>
            <td className="p-3 font-black text-red-400">{row.points}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>

  <p className="mt-4 text-xs text-zinc-400">
    J = jogos • V = vitórias • E = empates • D = derrotas • GP = gols pró • GC = gols contra • SG = saldo de gols • PTS = pontos.
  </p>
</section>

          </div>
        )}

{activeTab === "Competições" && (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-black">Competições</h2>
      <p className="mt-2 text-sm text-zinc-400">
        Acompanhe os campeonatos disputados pelo seu clube.
      </p>
    </div>

    <section className="overflow-hidden rounded-2xl border border-red-900/60 bg-gradient-to-br from-red-950/80 to-zinc-950">
      <div className="border-b border-red-900/50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded-md bg-red-500 px-3 py-1 text-xs font-black text-black">
              COMPETIÇÃO NACIONAL
            </span>
            <h3 className="mt-4 text-3xl font-black">{club.division}</h3>
            <p className="mt-2 text-sm text-zinc-300">
              Temporada {club.season} • Fase de grupos
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-zinc-400">SITUAÇÃO</p>
            <p className="mt-1 font-black text-red-400">
              {seasonFinished ? "FINALIZADA" : "EM ANDAMENTO"}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <div className="mb-2 flex justify-between text-xs">
            <span className="text-zinc-400">Progresso do campeonato</span>
            <strong>{Math.min(14, currentRound - 1)} / 14 rodadas</strong>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-red-600 to-red-400 transition-all"
              style={{
                width: `${seasonFinished ? 100 : ((currentRound - 1) / 14) * 100}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4 p-6 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-black/40 p-4">
          <p className="text-xs text-zinc-400">Sua colocação</p>
          <p className="mt-2 text-3xl font-black text-red-400">
            {clubPosition}º
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-black/40 p-4">
          <p className="text-xs text-zinc-400">Pontuação</p>
          <p className="mt-2 text-3xl font-black">
            {clubStanding?.points ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-black/40 p-4">
          <p className="text-xs text-zinc-400">Jogos disputados</p>
          <p className="mt-2 text-3xl font-black">
            {clubStanding?.played ?? 0}
          </p>
        </div>
      </div>

      <div className="border-t border-red-900/50 p-6">
        <h4 className="font-bold">Regulamento da competição</h4>
        <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-lg bg-black/30 p-3">
            <p className="font-bold text-red-400">Formato</p>
            <p className="mt-1 text-zinc-300">
              8 clubes • Turno e returno • 14 rodadas
            </p>
          </div>
          <div className="rounded-lg bg-black/30 p-3">
            <p className="font-bold text-red-400">Acesso</p>
            <p className="mt-1 text-zinc-300">
              Os dois primeiros sobem de divisão, quando disponível.
            </p>
          </div>
          <div className="rounded-lg bg-black/30 p-3">
            <p className="font-bold text-red-400">Rebaixamento</p>
            <p className="mt-1 text-zinc-300">
              Os dois últimos caem, exceto na Série D.
            </p>
          </div>
          <div className="rounded-lg bg-black/30 p-3">
            <p className="font-bold text-red-400">Premiação</p>
            <p className="mt-1 text-zinc-300">
              Campeão: {money(400000)} • Vice: {money(250000)}
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            onClick={() => setActiveTab("Classificação")}
            className="rounded-xl bg-red-500 px-5 py-3 text-sm font-black text-black hover:bg-red-400"
          >
            VER CLASSIFICAÇÃO
          </button>
          <button
            onClick={() => setActiveTab("Partidas")}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3 text-sm font-bold hover:bg-zinc-800"
          >
            VER JOGOS
          </button>
        </div>
      </div>
    </section>

    <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <h3 className="text-xl font-bold">Próximas competições</h3>
      <p className="mt-2 text-sm text-zinc-400">
        As inscrições, os regulamentos e os calendários serão implementados
        nas próximas etapas.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
       <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
  <p className="font-bold">🏆 Campeonato Estadual</p>
  <p className="mt-1 text-xs text-red-400">
    {stateSeasonFinished ? "Finalizado" : "Em andamento"}
  </p>
  <p className="mt-3 text-sm text-zinc-300">
    {stateClubPosition}º lugar • {stateClubStanding?.points ?? 0} pontos
  </p>
  <p className="mt-1 text-xs text-zinc-500">
    {Math.min(11, stateCurrentRound - 1)} de 11 rodadas disputadas
  </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <p className="font-bold">🏆 Copa do Brasil</p>
          <p className="mt-1 text-xs text-amber-400">A implementar</p>
        </div>
      </div>
    </section>
  </div>
)}

        {activeTab !== "Visão geral" &&
          activeTab !== "Escalação" &&
          activeTab !== "Elenco" &&
          activeTab !== "Contratos" &&
          activeTab !== "Partidas" &&
          activeTab !== "Classificação" &&
          activeTab !== "Competições" &&
          activeTab !== "Mercado" && (
            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
              <p className="text-sm font-bold text-red-400">IMPÉRIO DA BOLA</p>
              <h2 className="mt-3 text-3xl font-black">{activeTab}</h2>
              <p className="mt-3 max-w-xl text-zinc-400">
                Esta área será desenvolvida nas próximas etapas.
              </p>
            </section>
          )}

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-6">
          <p className="text-xs text-zinc-500">
            Império da Bola • Protótipo local • Temporada {club.season}
          </p>
          <AppButton secondary onClick={resetClub}>
            Apagar carreira e criar outro clube
          </AppButton>
        </footer>
      </div>
    </main>
  );
}