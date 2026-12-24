/**
 * Ponte entre o site e o motor de corrida do Umalator (versão Global).
 *
 * Roda a mesma corrida várias vezes, com os sorteios do jogo (chance de skill pela Wit,
 * ponto de ativação, variação de velocidade por trecho, modo descida, rushed, pace down
 * atrás de um Front Runner de referência, spot struggle e Fully Charged), e resume:
 * sobra de HP na conta do spurt, % de corridas com spurt completo, stamina necessária,
 * tempo e uma corrida típica para o gráfico.
 *
 * Baseado em uma-skill-tools / uma-tools (alpha123) e na adaptação ao Global de
 * uma-course-skill-ranker (thdabezt). GPL-3.0-or-later.
 */
import { RaceSolverBuilder, uniqueLevelModifier } from './vendor/RaceSolverBuilder';
import { registerCourses, registerSkills } from './vendor/data';
import { GameHpPolicy, type HpPolicy, type HpStatus } from './vendor/HpPolicy';
import { CourseHelpers, type CourseData, type Phase } from './vendor/CourseData';
import type { HorseParameters } from './vendor/HorseTypes';
import type { GroundCondition, Mood } from './vendor/RaceParameters';
import type { RaceSolver, RaceState } from './vendor/RaceSolver';
import { Perspective } from './vendor/RaceSolver';
import { Rule30CARng, type PRNG } from './vendor/Random';
import { Region, type RegionList } from './vendor/Region';
import type { ActivationSamplePolicy } from './vendor/ActivationSamplePolicy';
import { setRivalEstimate } from './vendor/ActivationConditions';

/**
 * Skill presa num ponto (metros) em vez do sorteio: só vale se as condições fixas da skill
 * podem valer ali (dentro de um dos trechos possíveis); fora deles a skill não ativa.
 */
function fixedPolicy(pos: number): ActivationSamplePolicy {
  const p: any = {
    sample(regions: RegionList) {
      const r = regions.find((x) => x.start <= pos && pos < x.end);
      return r ? [new Region(pos, Math.min(pos + 10, r.end))] : [];
    },
  };
  for (const k of ['reconcile', 'reconcileImmediate', 'reconcileDistributionRandom', 'reconcileRandom', 'reconcileStraightRandom', 'reconcileAllCornerRandom'])
    p[k] = () => p;
  return p as ActivationSamplePolicy;
}

declare const COURSE_DATA: Record<string, CourseData>;
declare const SKILL_DATA: Record<string, any>;
// peso das skills que dependem das outras Umas, por estilo (tools/update-situational.js)
declare const SITUATIONAL: Record<string, Record<string, number>>;

registerCourses(COURSE_DATA);
// Debuffs recebidos: a Uma que usa o debuff não está na corrida simulada, então as condições
// sobre ela (estilo, posição, bloqueio…) saem; ficam as da pista e da fase. "Contra Fronts"
// (running_style_count_nige_otherself) vira "se esta Uma é Front". Ficam com id "x" + id.
const STYLE_OF: Record<string, number> = { nige: 1, senko: 2, sashi: 3, oikomi: 4 };
const DEBUFF_IDS = Object.keys(SKILL_DATA).filter((id) =>
  SKILL_DATA[id].alternatives.some((a: any) =>
    // ExtendKakari (Frenzied …): deixa a Uma rushed por mais tempo
    a.effects.some((e: any) => e.target !== 1 && (e.modifier < 0 || e.type === 13)),
  ),
);
const stripCond = (c: string) =>
  c &&
  c
    .split('@')
    .map(
      (alt) =>
        alt
          .split('&')
          .map((t) => {
            const m = /^running_style_count_(\w+?)_otherself>=1$/.exec(t);
            if (m) return STYLE_OF[m[1]] ? `running_style==${STYLE_OF[m[1]]}` : '';
            // "se um rival (deste estilo) está rushed" vira "se esta Uma está rushed (e é deste estilo)"
            const r = /^running_style_temptation_opponent_count_(\w+?)>=1$/.exec(t);
            if (r) return STYLE_OF[r[1]] ? `running_style==${STYLE_OF[r[1]]}&is_temptation==1` : '';
            if (/^temptation_opponent_count_(behind|infront)>=1$/.test(t)) return 'is_temptation==1';
            // estado da Uma que usa a skill
            if (t === 'is_temptation==0') return '';
            return /^(running_style==|order|blocked_front|bashin_diff|is_other_character|temptation_opponent)/.test(t) ? '' : t;
          })
          .filter(Boolean)
          .join('&') || 'accumulatetime>=0',
    )
    .join('@');
// Debuffs dourados: quem leva costuma levar a única herdada da Gold Ship (Summer) (564
// Escapades), que ativa uma skill dourada num ponto sorteado da segunda metade da corrida. Então
// eles ativam pela condição própria ou, se ela não acontecer, nesse ponto (como a única faz).
const GOLSHI_AT = 'distance_rate_after_random==50';
const isGold = (id: string) => SKILL_DATA[id].rarity === 2;
for (const id of DEBUFF_IDS)
  SKILL_DATA['x' + id] = {
    ...SKILL_DATA[id],
    alternatives: SKILL_DATA[id].alternatives.map((a: any) =>
      isGold(id)
        ? { ...a, condition: `${stripCond(a.condition)}@${GOLSHI_AT}`, precondition: '' }
        : { ...a, condition: stripCond(a.condition), precondition: stripCond(a.precondition) },
    ),
  };
registerSkills(SKILL_DATA);

const DT = 1 / 15;
const LAST_LEG: HpStatus = { phase: 2 as Phase, isPaceDown: false, isDownhillMode: false, isItidoriarasoi: false, isKakari: false };
const STRATEGY: Record<string, string> = {
  'Front Runner': 'Nige',
  'Pace Chaser': 'Senkou',
  'Late Surger': 'Sasi',
  'End Closer': 'Oikomi',
  Runaway: 'Oonige',
};
// posição suposta por estilo, para condições de colocação (9 corredoras, como no Umalator)
const ORDER: Record<string, [number, number]> = {
  Nige: [1, 1],
  Oonige: [1, 1],
  Senkou: [2, 4],
  Sasi: [5, 9],
  Oikomi: [5, 9],
};
/** Faixa de posições do motor; numa sala maior (LoH) as de trás vão até o fim da sala. */
const orderFor = (strategy: string, n: number): [number, number] => {
  const [a, b] = ORDER[strategy];
  return b === 9 ? [a, n] : [a, b];
};
const HP_COEF: Record<string, number> = { Nige: 0.95, Senkou: 0.89, Sasi: 1.0, Oikomi: 0.995, Oonige: 0.86 };

/** HP real, guardando o saldo que o próprio jogo calcula ao decidir o spurt. */
class TrackedHp implements HpPolicy {
  w: GameHpPolicy;
  balance = NaN;
  full = false;
  downhillSave = 0;
  constructor(course: CourseData, ground: GroundCondition, rng: PRNG) {
    this.w = new GameHpPolicy(course, ground, rng);
  }
  init(h: HorseParameters) {
    this.w.init(h);
  }
  tick(s: RaceState, dt: number) {
    if (s.isDownhillMode)
      this.downhillSave +=
        (this.w.hpPerSecond({ ...s, isDownhillMode: false } as any, s.currentSpeed) - this.w.hpPerSecond(s as any, s.currentSpeed)) * dt;
    this.w.tick(s, dt);
  }
  remainingHp() {
    return this.w.remainingHp();
  }
  hpRatioRemaining() {
    return this.w.hpRatioRemaining();
  }
  recover(m: number) {
    this.w.recover(m);
  }
  getLastSpurtPair(s: RaceState, max: number, bts2: number): [number, number] {
    const d = this.w.distance;
    const secs = (d - CourseHelpers.phaseStart(d, 2) - 60) / max;
    this.balance = this.w.hp - this.w.hpPerSecond(LAST_LEG, max) * secs;
    this.full = this.balance >= 0;
    return this.w.getLastSpurtPair(s, max, bts2);
  }
}

/** Conta o HP que a corrida pede (com o spurt inteiro), a partir de zero. */
class RequiredHp implements HpPolicy {
  w: GameHpPolicy;
  constructor(course: CourseData, ground: GroundCondition, rng: PRNG) {
    this.w = new GameHpPolicy(course, ground, rng);
  }
  get used() {
    return -this.w.hp;
  }
  init(h: HorseParameters) {
    this.w.init(h);
    this.w.hp = 0;
  }
  tick(s: RaceState, dt: number) {
    this.w.tick(s, dt);
  }
  remainingHp() {
    return this.w.maxHp;
  }
  hpRatioRemaining() {
    return 1;
  }
  recover(m: number) {
    this.w.recover(m);
  }
  getLastSpurtPair(_s: RaceState, max: number, _b: number): [number, number] {
    const d = this.w.distance;
    this.w.hp -= this.w.hpPerSecond(LAST_LEG, max) * ((d - CourseHelpers.phaseStart(d, 2) - 60) / max);
    return [-1, max];
  }
}

export interface SimInput {
  courseId: number;
  /** 0 Firm, 1 Good, 2 Soft, 3 Heavy */
  ground: number;
  /** -2 (Awful) … 2 (Great) */
  mood: number;
  /** 1 Sunny, 2 Cloudy, 3 Rainy, 4 Snowy (condições de algumas skills) */
  weather?: number;
  /** 1 Spring, 2 Summer, 3 Autumn, 4 Winter */
  season?: number;
  style: string;
  /** números da tela: Speed, Stamina, Power, Guts, Wit */
  st: number[];
  /** letras S…G */
  distApt: string;
  surfApt: string;
  styleApt: string;
  skills: string[];
  /** debuffs de outras Umas que atingem esta (Perspective.Other, como no Umalator) */
  debuffs?: string[];
  /** troca de faixa: contar as skills de faixa como se a Uma estivesse sempre mudando de faixa (teto) */
  assumeLane?: boolean;
  /** false: toda skill ativa sem a chance pela Wit (como o padrão do Umalator) */
  witChecks?: boolean;
  /** Umas na sala: 9 (CM, padrão) ou 12 (LoH, 6 delas NPCs) */
  numUmas?: number;
  /**
   * Colocações reais do estilo nas salas do jogador (replays): cada item é [início, meio, fim,
   * reta final]. Com POS_OBS_MIN ou mais, o Finder usa isso no lugar da tabela POS.
   */
  posObs?: number[][];
  /** false: Front Runner sem a disputa pela ponta (spot struggle), como quando corre sozinho */
  spotStruggle?: boolean;
  /** true: dueling na reta final assim que der (como se uma rival ficasse ao lado) */
  dueling?: boolean;
  /** skill → única versão dela a usar (para medir uma versão sozinha) */
  onlyAlt?: Record<string, number>;
  /** skill → ponto (metros) onde ela fica presa, no lugar do ponto sorteado */
  fixedAt?: Record<string, number>;
  uniqueLv?: number;
  samples?: number;
  seed?: number;
}

/**
 * Skills da pista: brancas e douradas (2xxxxx) cujas condições dependem da pista, do clima,
 * da estação, do terreno ou da distância básica, e que podem ativar nesta corrida.
 * ground: 0–3 (Firm…Heavy); weather e season: 1–4, como no simulate.
 */
const COURSE_KEYS = ['track_id', 'rotation', 'season', 'weather', 'ground_condition', 'ground_type', 'is_basis_distance'];
/**
 * Skills que o motor não consegue rodar nesta pista (condição ou efeito que ele não conhece):
 * saem da simulação em vez de derrubar a corrida inteira. Testa cada uma sozinha, uma vez.
 */
const okCache = new Map<string, boolean>();
export function supported(id: string, courseId: number, other = false, style?: string): boolean {
  if (other && id.includes('#')) {
    ensureDup(id);
    id = baseId(id);
  }
  const sid = other ? 'x' + id : id;
  if (!(sid in SKILL_DATA)) return false;
  if (style && badFor.has(sid + '|' + courseId + '|' + style)) return false;
  const k = sid + '|' + courseId;
  let ok = okCache.get(k);
  if (ok == null) {
    try {
      const d = CourseHelpers.getCourse(courseId).distance;
      const h = { speed: 1200, stamina: 1200, power: 1200, guts: 1200, wisdom: 1200, strategy: 'Senkou', distanceAptitude: 'A', surfaceAptitude: 'A', strategyAptitude: 'A', mood: 2 };
      const b = new RaceSolverBuilder(1).seed(1, 0).course(courseId).numUmas(9);
      b.horse(h as any).otherHorse(h as any);
      b.addSkill(sid, other ? Perspective.Other : Perspective.Self);
      const s = b.build().next().value as RaceSolver;
      while (s.pos < d) s.step(DT);
      s.cleanup();
      ok = true;
    } catch {
      ok = false;
    }
    okCache.set(k, ok);
  }
  return ok;
}
// skills que derrubaram uma corrida com esta entrada (estilo etc.): id|pista|estilo
const badFor = new Set<string>();
const badKey = (id: string, o: SimInput) => id + '|' + o.courseId + '|' + o.style;
/**
 * Roda `run`; se uma skill derrubar a corrida numa situação que o teste de supported() não pegou
 * (outro estilo, outra posição), acha qual foi testando cada uma com esta entrada, tira e roda de novo.
 */
function guard<T>(o: SimInput, run: (o: SimInput) => T): T {
  try {
    return run(o);
  } catch (e) {
    const q = { ...o, samples: Math.min(o.samples ?? 200, 30) };
    let found = false;
    for (const id of o.skills) {
      try {
        simulate0({ ...q, skills: [id], debuffs: [] });
      } catch {
        badFor.add(badKey(id, o));
        found = true;
      }
    }
    for (const id of o.debuffs || []) {
      try {
        simulate0({ ...q, skills: [], debuffs: [id] });
      } catch {
        badFor.add(badKey('x' + id, o));
        found = true;
      }
    }
    if (!found) throw e;
    return run(clean(o));
  }
}
/**
 * O mesmo debuff mais de uma vez (de debuffers diferentes) vem como "201161#2", "201161#3":
 * cada cópia vira uma skill própria, com os mesmos dados.
 */
const baseId = (id: string) => id.split('#')[0];
function ensureDup(id: string) {
  if (!id.includes('#') || 'x' + id in SKILL_DATA) return;
  const b = baseId(id);
  if (!(b in SKILL_DATA) || !('x' + b in SKILL_DATA)) return;
  SKILL_DATA[id] = SKILL_DATA[b];
  SKILL_DATA['x' + id] = SKILL_DATA['x' + b];
  // a tabela do motor é uma cópia: ela também precisa das novas
  registerSkills(SKILL_DATA);
}
const clean = (o: SimInput): SimInput => {
  for (const id of o.debuffs || []) ensureDup(id);
  const skills = o.skills.filter(
    (id) => !(id in SKILL_DATA) || (supported(id, o.courseId) && !badFor.has(badKey(id, o))),
  );
  const debuffs =
    o.debuffs &&
    o.debuffs.filter(
      (id) => !('x' + id in SKILL_DATA) || (supported(id, o.courseId, true) && !badFor.has(badKey('x' + id, o))),
    );
  return skills.length === o.skills.length && (debuffs || []).length === (o.debuffs || []).length ? o : { ...o, skills, debuffs };
};

export function courseSkills(courseId: string, ground: number, weather: number, season: number) {
  const c: any = COURSE_DATA[courseId];
  if (!c) return [];
  const env: Record<string, number> = {
    track_id: c.raceTrackId,
    rotation: c.turn,
    season,
    weather,
    ground_condition: ground + 1,
    ground_type: c.surface,
    is_basis_distance: c.distance % 400 === 0 ? 1 : 0,
  };
  const atom = (t: string) => {
    const m = /^([a-z_]+)(==|!=|>=|<=|>|<)(-?\d+)$/.exec(t);
    if (!m || !(m[1] in env)) return true; // condição da corrida em si: pode acontecer
    const a = env[m[1]], b = +m[3];
    return m[2] === '==' ? a === b : m[2] === '!=' ? a !== b : m[2] === '>=' ? a >= b : m[2] === '<=' ? a <= b : m[2] === '>' ? a > b : a < b;
  };
  const ok = (cond: string) => !cond || cond.split('@').some((alt) => alt.split('&').every(atom));
  const uses = (cond: string) => COURSE_KEYS.some((k) => (cond || '').includes(k));
  return Object.keys(SKILL_DATA).filter((id) => {
    if (!/^2\d{5}$/.test(id)) return false;
    const alts = SKILL_DATA[id].alternatives || [];
    return alts.some((x: any) => uses(x.condition) || uses(x.precondition)) && alts.some((x: any) => ok(x.precondition) && ok(x.condition));
  });
}

/** Dados da skill no motor (condições, efeitos, duração), para a tela de detalhes. */
/**
 * Cada condição da skill nesta pista e com esta Uma: onde pode valer (metros) e se ainda
 * depende da corrida; e quais versões (alternatives) da skill a corrida usa.
 */
export function skillCheck(o: SimInput, id: string) {
  if (!(id in SKILL_DATA)) return null;
  const strategy = STRATEGY[o.style] || 'Senkou';
  const mood = o.mood as Mood;
  const horse = {
    speed: o.st[0] || 1,
    stamina: o.st[1] || 1,
    power: o.st[2] || 1,
    guts: o.st[3] || 1,
    wisdom: o.st[4] || 1,
    strategy,
    distanceAptitude: o.distApt,
    surfaceAptitude: o.surfApt,
    strategyAptitude: o.styleApt,
    mood,
  };
  const b = new RaceSolverBuilder(1)
    .course(o.courseId)
    .ground((o.ground + 1) as GroundCondition)
    .mood(mood)
    .weather((o.weather || 1) as any)
    .season((o.season || 1) as any)
    .order(...orderFor(strategy, o.numUmas || 9))
    .numUmas(o.numUmas || 9)
    .successionCount(o.skills.filter((id) => /^9/.test(id)).length);
  b.horse(horse as any).otherHorse(horse as any);
  return b.checkSkill(id);
}

/** Quanto o nível da única multiplica um efeito (tipo do efeito, nível 1–10). */
export function uniqueScale(type: number, lv: number) {
  return uniqueLevelModifier(type, Math.max(1, Math.min(10, lv || 1)));
}

export function skill(id: string) {
  return SKILL_DATA[id] || null;
}
/** Pista (raceTrackId) de um percurso; 0 se não existe. */
export function trackOf(courseId: number): number {
  try {
    return CourseHelpers.getCourse(courseId).raceTrackId || 0;
  } catch {
    return 0;
  }
}
// efeitos que duram um tempo (velocidade, aceleração, troca de faixa); os outros são instantâneos
const TIMED = new Set([21, 22, 27, 28, 31, 35]);
const isTimed = (id: string) =>
  (SKILL_DATA[id]?.alternatives || []).some((a: any) => a.baseDuration > 0 && a.effects.some((e: any) => TIMED.has(e.type)));
/** Debuffs: skills com efeito em outras Umas e valor negativo. */
export const debuffList = () => DEBUFF_IDS.slice();

const sorted = (a: number[]) => a.slice().sort((x, y) => x - y);
const pct = (s: number[], p: number) => (s.length ? s[Math.min(s.length - 1, Math.max(0, Math.ceil(s.length * p) - 1))] : 0);
const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

/** HP máximo → stamina da tela (desfaz a metade acima de 1200 e o mood). */
function hpToStamina(strategy: string, hp: number, d: number, mood: number) {
  let s = (1.25 * (hp - d)) / HP_COEF[strategy] / (1 + 0.02 * mood);
  if (s > 1200) s = 1200 + (s - 1200) * 2;
  return Math.max(0, Math.ceil(s));
}

export function simulate(o: SimInput) {
  return guard(clean(o), simulate0);
}
function simulate0(o: SimInput) {
  const n = o.samples ?? 200;
  const strategy = STRATEGY[o.style] || 'Senkou';
  const course = CourseHelpers.getCourse(o.courseId);
  const d = course.distance;
  const mood = o.mood as Mood;
  const horse = {
    speed: o.st[0] || 1,
    stamina: o.st[1] || 1,
    power: o.st[2] || 1,
    guts: o.st[3] || 1,
    wisdom: o.st[4] || 1,
    strategy,
    distanceAptitude: o.distApt,
    surfaceAptitude: o.surfApt,
    strategyAptitude: o.styleApt,
    mood,
  };
  const seed = o.seed ?? 20260708;
  const b0 = new RaceSolverBuilder(n)
    .seed(seed, 0)
    .course(o.courseId)
    .ground((o.ground + 1) as GroundCondition)
    .mood(mood)
    .weather((o.weather || 1) as any)
    .season((o.season || 1) as any)
    .order(...orderFor(strategy, o.numUmas || 9))
    .numUmas(o.numUmas || 9)
    .successionCount(o.skills.filter((id) => /^9/.test(id)).length)
    .assumeLaneMove(!!o.assumeLane)
    .dueling(!!o.dueling)
    .onlyAlternatives(o.onlyAlt);
  b0.horse(horse as any).otherHorse(horse as any);
  const wisdomSeeds = new Map<string, [number, number]>();
  const wrng = new Rule30CARng(seed, 0);
  for (let i = 0; i < 20; ++i) wrng.pair();
  const known = o.skills.filter((id) => id in SKILL_DATA);
  const timed = new Set(known.filter(isTimed));
  const timedD = new Set((o.debuffs || []).filter((id) => id in SKILL_DATA && isTimed(id)).map((id) => 'x' + id));
  for (const id of known) {
    wisdomSeeds.set(id, wrng.pair());
    const unique = SKILL_DATA[id].rarity >= 3 && SKILL_DATA[id].rarity <= 5;
    const at = o.fixedAt && o.fixedAt[id];
    b0.addSkill(id, Perspective.Self, unique ? o.uniqueLv ?? 1 : 1, at != null ? fixedPolicy(at) : undefined);
  }
  const debuffs = (o.debuffs || []).map((id) => 'x' + id).filter((id) => id in SKILL_DATA);
  for (const id of debuffs) {
    if (!wisdomSeeds.has(id)) wisdomSeeds.set(id, wrng.pair());
    b0.addSkill(id, Perspective.Other);
  }
  b0.withAsiwotameru();
  b0.useDefaultPacer();
  if (o.spotStruggle !== false) b0.withItidoriarasoi();
  if (o.witChecks !== false) b0.withWisdomChecks(wisdomSeeds);
  const b1 = b0.fork().hpPolicyFactory((c, p, r) => new RequiredHp(c, p.groundCondition, r));
  b0.hpPolicyFactory((c, p, r) => new TrackedHp(c, p.groundCondition, r));

  // skills que ativaram nesta corrida: id → [início, fim]
  let acts = new Map<string, [number, number]>();
  // e quando (segundos): id → [início, fim]; fim -1 = ainda ativa na chegada
  let secs = new Map<string, [number, number]>();
  // versão (alternative) que ativou: id → índice
  let altOf = new Map<string, number>();
  // ativações seguintes (skills com recarga curta): id → [[início, fim], ...]
  let again = new Map<string, [number, number][]>();
  let flags = { kakari: false, downhill: false, charged: false, struggle: false, dueling: false };
  b0.onSkillActivate((s: RaceSolver, id: string, p: Perspective, alt?: number) => {
    if (p !== Perspective.Self) {
      const k = 'd:' + id.slice(1);
      if (debuffs.includes(id) && !acts.has(k)) acts.set(k, [s.pos, timedD.has(id) ? -1 : s.pos]);
      return;
    }

    if (id === 'kakari') flags.kakari = true;
    else if (id === 'downhill') flags.downhill = true;
    else if (id === 'asitame') flags.charged = true;
    else if (id === 'itidoriarasoi') flags.struggle = true;
    else if (id === 'dueling') flags.dueling = true;
    else if (!acts.has(id)) {
      acts.set(id, [s.pos, timed.has(id) ? -1 : s.pos]);
      if (timed.has(id)) secs.set(id, [s.accumulatetime.t, -1]);
      if (alt != null) altOf.set(id, alt);
    } else {
      const l = again.get(id) || [];
      l.push([s.pos, timed.has(id) ? -1 : s.pos]);
      again.set(id, l);
    }
  });
  b0.onSkillDeactivate((s: RaceSolver, id: string, p: Perspective) => {
    const l = p === Perspective.Self ? again.get(id) : undefined;
    const open = l && l.find((x) => x[1] < 0);
    if (open) {
      open[1] = Math.min(s.pos, d);
      return;
    }
    const a = acts.get(p === Perspective.Self ? id : 'd:' + id.slice(1));
    if (a && a[1] < 0) a[1] = Math.min(s.pos, d);
    const t = p === Perspective.Self ? secs.get(id) : undefined;
    if (t && t[1] < 0 && s.pos < d) t[1] = s.accumulatetime.t;
  });

  const g0 = b0.build();
  const g1 = b1.build();
  const runs: any[] = [];
  const required: number[] = [];
  let maxHp = 0;
  for (let i = 0; i < n; ++i) {
    acts = new Map();
    secs = new Map();
    altOf = new Map();
    again = new Map();
    flags = { kakari: false, downhill: false, charged: false, struggle: false, dueling: false };
    const s = g0.next().value as RaceSolver;
    const hp = s.hp as TrackedHp;
    const curve: number[][] = [[0, 0, 3]];
    let next = d / 120;
    let t2 = -1,
      tTop = -1;
    let p0 = 0,
      t0 = 0;
    while (s.pos < d) {
      p0 = s.pos;
      t0 = s.accumulatetime.t;
      s.step(DT);
      if (t2 < 0 && s.phase >= 2) t2 = s.accumulatetime.t;
      if (t2 >= 0 && tTop < 0 && s.currentSpeed >= s.lastSpurtSpeed - 0.01) tTop = s.accumulatetime.t - t2;
      if (s.pos >= next) {
        curve.push([Math.min(d, s.pos), hp.w.hp, s.currentSpeed]);
        next += d / 120;
      }
    }
    // instante exato em que cruzou a chegada
    const tFin = t0 + ((d - p0) / Math.max(s.pos - p0, 1e-6)) * (s.accumulatetime.t - t0);
    s.cleanup();
    maxHp = hp.w.maxHp;
    curve[0][1] = maxHp;
    runs.push({
      time: tFin,
      // HP que sobra na chegada com o spurt inteiro (como o Umalator): se faltou, o que faltou
      balance: hp.full ? Math.min(hp.balance, hp.w.hp) : hp.balance,
      full: hp.full,
      check: hp.balance,
      hpEnd: hp.w.hp,
      downhillSave: hp.downhillSave,
      spurt: s.lastSpurtSpeed,
      vEnd: s.currentSpeed,
      toTop: tTop,
      acts,
      secs,
      altOf,
      again,
      ...flags,
      curve,
    });
    const r = g1.next().value as RaceSolver;
    while (r.pos < d) {
      r.step(DT);
      if (r.isLastSpurt) break;
    }
    required.push((r.hp as RequiredHp).used);
  }

  const bal = sorted(runs.map((r) => r.balance));
  const times = sorted(runs.map((r) => r.time));
  const req = sorted(required);
  const median = pct(times, 0.5);
  const typical = runs.reduce((a, b) => (Math.abs(b.time - median) < Math.abs(a.time - median) ? b : a));
  const skillStats: Record<string, { rate: number; at: number; end: number; dur?: number; cut?: number; alts?: Record<number, number>; twice?: number; at2?: number }> = {};
  for (const id of [...known, ...debuffs.map((x) => 'd:' + x.slice(1))]) {
    const hits = runs.map((r) => r.acts.get(id)).filter(Boolean) as [number, number][];
    skillStats[id] = {
      rate: hits.length / n,
      at: hits.length ? pct(sorted(hits.map((h) => h[0])), 0.5) : -1,
      end: hits.length ? pct(sorted(hits.map((h) => (h[1] < 0 ? d : h[1]))), 0.5) : -1,
    };
    // skills com recarga curta: em quantas corridas ativaram de novo, e onde (mediana)
    if (SKILL_DATA[id] && SKILL_DATA[id].alternatives.some((a: any) => a.cooldown != null)) {
      const seconds = runs.map((r) => r.again.get(id)).filter(Boolean) as [number, number][][];
      skillStats[id].twice = seconds.length / n;
      if (seconds.length) skillStats[id].at2 = pct(sorted(seconds.map((l) => l[0][0])), 0.5);
    }
    // quantas corridas ativou cada versão (skills com mais de uma)
    if (SKILL_DATA[id] && SKILL_DATA[id].alternatives.length > 1) {
      const alts: Record<number, number> = {};
      for (const r of runs) {
        const a = r.altOf.get(id);
        if (a != null) alts[a] = (alts[a] || 0) + 1 / n;
      }
      skillStats[id].alts = alts;
    }
    // tempo em que a skill ficou ativa de verdade (cortada pela chegada ou não)
    const ts = runs.map((r) => [r.secs.get(id), r.time]).filter(([x]) => x) as [[number, number], number][];
    if (ts.length) {
      skillStats[id].dur = avg(ts.map(([[a, b], fin]) => (b < 0 ? Math.max(0, fin - a) : b - a)));
      skillStats[id].cut = ts.filter(([[, b]]) => b < 0).length / ts.length;
    }
  }
  const pack = (x: any) => ({
    time: x.time,
    balance: x.balance,
    check: x.check,
    toTop: x.toTop,
    rushed: x.kakari,
    curve: x.curve.map(([m, h, v]: number[]) => [Math.round(m), Math.round(h), Math.round(v * 100) / 100]),
    acts: [
      ...[...x.acts].map(([id, [a, b]]: [string, [number, number]]) => [id, Math.round(a), Math.round(b < 0 ? d : b)]),
      // ativações seguintes como "id#2", "id#3"…
      ...[...x.again].flatMap(([id, l]: [string, [number, number][]]) =>
        l.map(([a, b], j) => [`${id}#${j + 2}`, Math.round(a), Math.round(b < 0 ? d : b)]),
      ),
    ],
  });
  const rate = (k: string) => runs.filter((r) => r[k]).length / n;
  // chance de passar na checagem de Wit (com mood; acima de 1200 conta metade)
  const wit = (o.st[4] > 1200 ? 1200 + (o.st[4] - 1200) / 2 : o.st[4] || 1) * (1 + 0.02 * o.mood);
  return {
    samples: n,
    witChance: o.witChecks === false ? 1 : Math.max(1 - 90 / wit, 0.2),
    maxHp,
    balance: { median: pct(bal, 0.5), worst: pct(bal, 0.1), min: bal[0], max: bal[bal.length - 1] },
    fullSpurt: rate('full'),
    staminaFor: {
      50: hpToStamina(strategy, pct(req, 0.5), d, o.mood),
      80: hpToStamina(strategy, pct(req, 0.8), d, o.mood),
      90: hpToStamina(strategy, pct(req, 0.9), d, o.mood),
      95: hpToStamina(strategy, pct(req, 0.95), d, o.mood),
      100: hpToStamina(strategy, req[req.length - 1], d, o.mood),
    },
    time: { median, best: times[0], worst: times[times.length - 1] },
    rushed: rate('kakari'),
    downhill: rate('downhill'),
    downhillSave: avg(runs.map((r) => r.downhillSave)),
    charged: rate('charged'),
    struggle: rate('struggle'),
    dueling: rate('dueling'),
    spurt: typical.spurt,
    toTop: typical.toTop,
    // corridas para o gráfico: a típica (tempo mediano), a melhor e a pior
    // tempo e velocidade na chegada de cada corrida, na ordem dos sorteios (para comparar em corpos)
    finish: runs.map((r) => [Math.round(r.time * 1000) / 1000, Math.round(r.vEnd * 100) / 100]),
    races: {
      typical: pack(typical),
      best: pack(runs.reduce((a, b) => (b.time < a.time ? b : a))),
      worst: pack(runs.reduce((a, b) => (b.time > a.time ? b : a))),
    },
    skills: skillStats,
    curve: typical.curve.map(([m, h, v]: number[]) => [Math.round(m), Math.round(h), Math.round(v * 100) / 100]),
    typicalActs: [...typical.acts].map(([id, [a, b]]: [string, [number, number]]) => [id, Math.round(a), Math.round(b < 0 ? d : b)]),
  };
}

/**
 * Quanto cada skill vale, em corpos (2,5 m): a mesma corrida com e sem ela, com os
 * mesmos sorteios. A skill testada entra por último, para não mudar os sorteios das outras.
 * Conta a chance de ativar pela Wit, como no jogo.
 */
export function skillGain(o: SimInput, id: string, samples = 100) {
  if (!supported(id, o.courseId)) return null;
  if (!(id in SKILL_DATA)) return null;
  return guard(clean(o), (o) => {
    if (badFor.has(badKey(id, o))) return null;
    const others = o.skills.filter((x) => x !== id);
    return gainBetween(o, [others, o.debuffs || []], [[...others, id], o.debuffs || []], samples);
  });
}

/**
 * Quanto um debuff recebido custa (corpos, negativo = perde): com todos os debuffs contra
 * todos menos ele. id null: todos os debuffs juntos (com contra sem).
 */
export function debuffGain(o: SimInput, id: string | null, samples = 100) {
  if (id != null && !supported(id, o.courseId, true)) return null;
  return guard(clean(o), (o) => {
    const all = o.debuffs || [];
    if (id != null && badFor.has(badKey('x' + id, o))) return null;
    // todas as cópias desse debuff saem juntas
    const without = id == null ? [] : all.filter((x) => baseId(x) !== baseId(id));
    return gainBetween(o, [o.skills, without], [o.skills, all], samples);
  });
}

/**
 * Tempo e velocidade na chegada de cada corrida. As sementes da Wit saem da ordem de
 * `others` (as skills de todas as versões comparadas) e `allDeb`, então a mesma skill tem
 * a mesma semente em qualquer versão: dá para comparar corrida a corrida.
 */
function finishRuns(o: SimInput, others: string[], allDeb: string[], [skills, debs]: [string[], string[]], samples: number) {
  const n = samples;
  const strategy = STRATEGY[o.style] || 'Senkou';
  const course = CourseHelpers.getCourse(o.courseId);
  const d = course.distance;
  const mood = o.mood as Mood;
  const horse = {
    speed: o.st[0] || 1,
    stamina: o.st[1] || 1,
    power: o.st[2] || 1,
    guts: o.st[3] || 1,
    wisdom: o.st[4] || 1,
    strategy,
    distanceAptitude: o.distApt,
    surfaceAptitude: o.surfApt,
    strategyAptitude: o.styleApt,
    mood,
  };
  const seed = o.seed ?? 20260708;
  const b = new RaceSolverBuilder(n)
    .seed(seed, 0)
    .course(o.courseId)
    .ground((o.ground + 1) as GroundCondition)
    .mood(mood)
    .weather((o.weather || 1) as any)
    .season((o.season || 1) as any)
    .order(...orderFor(strategy, o.numUmas || 9))
    .numUmas(o.numUmas || 9)
    .successionCount(o.skills.filter((id) => /^9/.test(id)).length)
    .assumeLaneMove(!!o.assumeLane)
    .dueling(!!o.dueling)
    .onlyAlternatives(o.onlyAlt);
  b.horse(horse as any).otherHorse(horse as any);
  const ws = new Map<string, [number, number]>();
  const wrng = new Rule30CARng(seed, 0);
  for (let i = 0; i < 20; ++i) wrng.pair();
  // sementes da Wit por id, iguais nas duas versões
  const all = others.filter((x) => x in SKILL_DATA);
  const seeds = new Map(all.map((x) => [x, wrng.pair()] as [string, [number, number]]));
  for (const x of skills.filter((x) => x in SKILL_DATA)) {
    ws.set(x, seeds.get(x)!);
    const unique = SKILL_DATA[x].rarity >= 3 && SKILL_DATA[x].rarity <= 5;
    const at = o.fixedAt && o.fixedAt[x];
    b.addSkill(x, Perspective.Self, unique ? o.uniqueLv ?? 1 : 1, at != null ? fixedPolicy(at) : undefined);
  }
  // sementes dos debuffs: as mesmas nas duas versões
  for (const x of allDeb.map((x) => 'x' + x).filter((x) => x in SKILL_DATA)) if (!seeds.has(x)) seeds.set(x, wrng.pair());
  for (const x of debs.map((x) => 'x' + x).filter((x) => x in SKILL_DATA)) {
    if (!seeds.has(x)) seeds.set(x, wrng.pair());
    ws.set(x, seeds.get(x)!);
    b.addSkill(x, Perspective.Other);
  }
  b.withAsiwotameru();
  b.useDefaultPacer();
  if (o.spotStruggle !== false) b.withItidoriarasoi();
  if (o.witChecks !== false) b.withWisdomChecks(ws);
  const g = b.build();
  const out: [number, number][] = [];
  for (let i = 0; i < n; ++i) {
    const s = g.next().value as RaceSolver;
    let prevPos = 0,
      prevT = 0;
    while (s.pos < d) {
      prevPos = s.pos;
      prevT = s.accumulatetime.t;
      s.step(DT);
    }
    // instante exato em que cruzou a chegada
    const t = prevT + ((d - prevPos) / Math.max(s.pos - prevPos, 1e-6)) * (s.accumulatetime.t - prevT);
    out.push([t, s.currentSpeed]);
    s.cleanup();
  }
  return out;
}

const gainOf = (a: [number, number][], b: [number, number][]) => {
  const gains = a.map(([t0], i) => ((t0 - b[i][0]) * b[i][1]) / 2.5);
  const g = sorted(gains);
  return { mean: avg(gains), median: pct(g, 0.5), min: g[0], max: g[g.length - 1] };
};

/** Corpos que a versão B chega na frente da A (mesmas corridas sorteadas). */
function gainBetween(o: SimInput, A: [string[], string[]], B: [string[], string[]], samples: number) {
  const others = [...new Set([...A[0], ...B[0]])];
  const allDeb = [...new Set([...A[1], ...B[1]])];
  return gainOf(finishRuns(o, others, allDeb, A, samples), finishRuns(o, others, allDeb, B, samples));
}

/**
 * Busca de skills: as corridas da build sem a skill nova, uma vez só (servem para todas
 * as skills testadas com o mesmo número de corridas).
 */
export function baseRuns(o: SimInput, samples = 100) {
  return guard(clean(o), (o) => finishRuns(o, o.skills, o.debuffs || [], [o.skills, o.debuffs || []], samples));
}

/** Ganho da skill `id` (já em o.skills, no fim) contra as corridas de baseRuns. */
export function skillGainVs(o: SimInput, id: string, base: [number, number][]) {
  if (!supported(id, o.courseId)) return null;
  const g = guard(clean(o), (o) => {
    if (badFor.has(badKey(id, o))) return null;
    const others = [...o.skills.filter((x) => x !== id), id];
    const debs = o.debuffs || [];
    return gainOf(base, finishRuns(o, others, debs, [others, debs], base.length));
  });
  if (!g) return null;
  // Finder: skills que dependem das outras Umas pesam pelo quanto ativam de verdade numa sala
  // (base Hakuraku); sem essa base, as de rival rushed usam a estimativa
  const pw = positionWeight(o, id);
  const sw = situationalWeight(id, o.style);
  // colocação pela tabela de posições; Hakuraku só quando a skill também depende de outra coisa
  const w = pw == null ? sw : sw != null && OTHER_SIT.test(condsOf(id)) ? Math.min(pw, sw) : pw;
  if (w != null) return { mean: g.mean * w, median: g.median * w, min: g.min * w, max: g.max * w };
  const c = rivalChance(o, id);
  return c == null ? g : { mean: g.mean * c, median: g.median * c, min: g.min * c, max: g.max * c, chance: c };
}

/**
 * Skills que dependem de uma rival rushed (temptation_opponent_count_*): o simulador supõe que
 * acontece; para o Finder, a chance de acontecer, pela estimativa com 8 rivais de Wit 1200 (~10%
 * de rushed cada, como nos replays): ativações com a estimativa / ativações supondo.
 */
export function situationalWeight(id: string, style: string): number | null {
  const t = typeof SITUATIONAL !== 'undefined' ? SITUATIONAL[id] : null;
  const w = t && t[style === 'Runaway' ? 'Runaway' : style];
  return w == null ? null : w;
}

/**
 * Colocação típica de cada estilo (num CM de 9) no início/meio, no fim e na reta final,
 * por distância. Tabela combinada com o usuário (guias de CM do JP como base).
 */
type Rng = [number, number];
const POS: Record<string, { early: Rng; end: Record<string, [Rng, Rng]> }> = {
  Runaway: { early: [1, 2], end: { s: [[1, 2], [1, 2]], m: [[1, 2], [1, 2]], d: [[1, 2], [1, 2]], l: [[1, 2], [1, 2]] } },
  'Front Runner': { early: [1, 2], end: { s: [[1, 2], [1, 2]], m: [[1, 2], [1, 2]], d: [[1, 2], [1, 2]], l: [[1, 2], [1, 2]] } },
  'Pace Chaser': { early: [2, 5], end: { s: [[1, 4], [1, 4]], m: [[1, 4], [1, 4]], d: [[1, 4], [1, 4]], l: [[1, 4], [1, 4]] } },
  'Late Surger': { early: [5, 7], end: { s: [[5, 7], [4, 7]], m: [[3, 6], [3, 6]], d: [[3, 6], [3, 6]], l: [[3, 6], [2, 6]] } },
  'End Closer': { early: [7, 9], end: { s: [[6, 9], [5, 9]], m: [[4, 8], [4, 8]], d: [[4, 8], [4, 8]], l: [[3, 7], [3, 7]] } },
};
const N_UMAS = 9;
const POS_OBS_MIN = 20;
/**
 * LoH: 12 Umas, 6 delas NPCs bem mais fracas. Início/meio: as de 9 esticadas para 12; no fim as
 * NPCs ficam no fundo e as jogadoras disputam as 6 primeiras posições.
 */
const LOH_EARLY: Record<string, Rng> = { Runaway: [1, 2], 'Front Runner': [1, 3], 'Pace Chaser': [3, 6], 'Late Surger': [6, 9], 'End Closer': [9, 12] };
const LOH_END: Record<string, Rng> = { Runaway: [1, 2], 'Front Runner': [1, 2], 'Pace Chaser': [1, 4], 'Late Surger': [2, 5], 'End Closer': [3, 6] };
const OTHER_SIT = /overtake|blocked|near_count|near_lane|bashin_diff|change_order|surrounded|temptation|compete_fight|is_behind_in|visiblehorse|distance_diff/;
const condsOf = (id: string) => ((SKILL_DATA[id] || { alternatives: [] }).alternatives as any[]).map((a) => a.precondition + '&' + a.condition).join('@');

/** Posições que a parte da condição pede (null se não fala de colocação). */
function orderRange(terms: string[], n = N_UMAS): Rng | null {
  let lo = 1, hi = n, any = false;
  const at = (r: number) => Math.round((r * n) / 100);
  for (const t of terms) {
    let m = t.match(/^order(<=|>=|==|<|>)(\d+)$/);
    if (m) {
      const v = +m[2]; any = true;
      if (m[1] === '<=' ) hi = Math.min(hi, v); else if (m[1] === '<') hi = Math.min(hi, v - 1);
      else if (m[1] === '>=') lo = Math.max(lo, v); else if (m[1] === '>') lo = Math.max(lo, v + 1);
      else { lo = Math.max(lo, v); hi = Math.min(hi, v); }
      continue;
    }
    m = t.match(/^order_rate(<=|>=|<|>)(\d+)$/);
    if (m) {
      const v = at(+m[2]); any = true;
      if (m[1][0] === '<') hi = Math.min(hi, v); else lo = Math.max(lo, v + (m[1] === '>' ? 1 : 0));
      continue;
    }
    m = t.match(/^order_rate_(in|out)(\d+)_continue==1$/);
    if (m) {
      const v = at(+m[2]); any = true;
      if (m[1] === 'in') hi = Math.min(hi, v); else lo = Math.max(lo, v + 1);
    }
  }
  return any ? [lo, hi] : null;
}

/** Fase em que a parte da condição se passa: 0 início/meio, 1 fim, 2 reta final. */
function phaseOf(terms: string[]): number {
  const j = terms.join('&');
  if (/last_straight|is_lastspurt|phase(_random)?==3|phase>=3/.test(j)) return 2;
  const rd = j.match(/remain_distance<=?(\d+)/);
  if (rd && +rd[1] <= 500) return 2;
  if (/phase(_random|_laterhalf_random|_firsthalf_random|_firstquarter_random)?(==|>=)2|is_finalcorner|final_corner|remain_distance/.test(j)) return 1;
  const dr = j.match(/distance_rate>=?(\d+)/);
  if (dr && +dr[1] >= 67) return 1;
  return 0;
}

const distKey = (d: number) => (d <= 1400 ? 's' : d <= 1800 ? 'm' : d <= 2400 ? 'd' : 'l');
const spurtCache = new Map<string, number>();
function fullSpurtOf(o: SimInput): number {
  const k = [o.numUmas, o.courseId, o.style, o.ground, o.weather, o.season, o.st.join(','), o.distApt, o.surfApt, o.styleApt, o.skills.join(',')].join('|');
  if (!spurtCache.has(k)) {
    let f = 1;
    try {
      f = simulate({ ...o, fixedAt: undefined, onlyAlt: undefined, samples: 100 }).fullSpurt;
    } catch {
      f = 1;
    }
    spurtCache.set(k, f);
  }
  return spurtCache.get(k)!;
}

/**
 * Finder: peso de uma skill que pede colocação (order/order_rate) para o estilo: a fração das
 * posições típicas do estilo (tabela POS, deslocada 1 posição a favor da skill) que a skill aceita.
 * No fim da corrida, cada 25% de corridas sem spurt completo empurra a faixa 1 posição para trás
 * (no máximo 2). Mínimo 0,1. null se a skill não pede colocação.
 */
export function positionWeight(o: SimInput, id: string): number | null {
  const def = SKILL_DATA[id];
  const tab = POS[o.style];
  if (!def || !tab) return null;
  const branches: string[][] = [];
  for (const a of def.alternatives as any[]) {
    const pre = a.precondition ? a.precondition.split('@') : [''];
    for (const p of pre) for (const c of String(a.condition || '').split('@')) branches.push([...p.split('&'), ...c.split('&')].filter(Boolean));
  }
  const d = distKey(CourseHelpers.getCourse(o.courseId).distance);
  const n = o.numUmas || N_UMAS;
  const obs = n === N_UMAS && o.posObs && o.posObs.length >= POS_OBS_MIN ? o.posObs : null;
  let best: number | null = null;
  let back: number | null = null;
  for (const b of branches) {
    const need = orderRange(b, n);
    if (!need) continue;
    const ph = phaseOf(b);
    if (obs) {
      // replays: fração das vezes em que a Uma do estilo estava nas posições que a skill pede
      const cols = ph === 0 ? [0, 1] : [ph + 1];
      let ok = 0, all = 0;
      for (const q of obs) for (const c of cols) { all++; if (q[c] >= need[0] && q[c] <= need[1]) ok++; }
      const w = Math.max(0.1, Math.round((ok / all) * 100) / 100);
      best = best == null ? w : Math.max(best, w);
      continue;
    }
    let [lo, hi] = n === 12 ? (ph === 0 ? LOH_EARLY : LOH_END)[o.style] : ph === 0 ? tab.early : tab.end[d][ph - 1];
    if (ph > 0) {
      if (back == null) back = Math.min(2, Math.floor((1 - fullSpurtOf(o)) / 0.25 + 1e-9));
      lo = Math.min(n, lo + back);
      hi = Math.min(n, hi + back);
    }
    // otimismo: 1 posição para o lado que a skill pede
    const step = (need[0] + need[1]) / 2 < (lo + hi) / 2 ? -1 : (need[0] + need[1]) / 2 > (lo + hi) / 2 ? 1 : 0;
    if (lo + step >= 1 && hi + step <= n) { lo += step; hi += step; }
    const ov = Math.max(0, Math.min(hi, need[1]) - Math.max(lo, need[0]) + 1);
    const w = Math.max(0.1, Math.round((ov / (hi - lo + 1)) * 100) / 100);
    best = best == null ? w : Math.max(best, w);
  }
  return best;
}

const RIVAL_WIT = 1200;
const rivalCache = new Map<string, number | null>();
export function rivalChance(o: SimInput, id: string): number | null {
  const def = SKILL_DATA[id];
  if (!def || !def.alternatives.some((a: any) => /temptation_opponent_count/.test(a.condition + '&' + a.precondition))) return null;
  const k = [id, o.numUmas, o.courseId, o.style, o.ground, o.weather, o.season, o.st.join(','), o.distApt, o.surfApt, o.styleApt].join('|');
  if (rivalCache.has(k)) return rivalCache.get(k)!;
  const q = { ...o, skills: [id], debuffs: [], fixedAt: undefined, onlyAlt: undefined, witChecks: false, samples: 300 };
  let c: number | null = null;
  try {
    const plain = (simulate(q).skills[id] || {}).rate || 0;
    setRivalEstimate(RIVAL_WIT);
    const est = (simulate(q).skills[id] || {}).rate || 0;
    c = plain > 0 ? Math.min(1, est / plain) : 0;
  } finally {
    setRivalEstimate(null);
  }
  rivalCache.set(k, c);
  return c;
}
