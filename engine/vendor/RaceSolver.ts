import { assert } from './assert';

import { Strategy, HorseParameters, StrategyHelpers } from './HorseTypes';
import { CourseData, CourseHelpers, Phase } from './CourseData';
import { Region } from './Region';
import { PRNG, Rule30CARng } from './Random';
import type { HpPolicy } from './HpPolicy';

// Vendored from alpha123/uma-skill-tools (GPL-3.0-or-later). Sections marked
// "GLOBAL BUNDLE" reproduce behaviour of the deployed umalator-global worker that
// is not in the public source yet: per-skill RNG streams, duration / modifier
// scaling (incl. unique level), tag-gated activation counters, spot struggle
// (位置取り争い, "itidoriarasoi") and the raw-power based Fully Charged hook.

namespace Speed {
	export const StrategyPhaseCoefficient = Object.freeze([
		[], // strategies start numbered at 1
		[1.0, 0.98, 0.962],
		[0.978, 0.991, 0.975],
		[0.938, 0.998, 0.994],
		[0.931, 1.0, 1.0],
		[1.063, 0.962, 0.95]
	].map(a => Object.freeze(a)));
	export const DistanceProficiencyModifier = Object.freeze([1.05, 1.0, 0.9, 0.8, 0.6, 0.4, 0.2, 0.1]);
}

export function baseSpeed(course: CourseData) {
	return 20.0 - (course.distance - 2000) / 1000.0;
}

export function baseTargetSpeed(horse: HorseParameters, course: CourseData, phase: Phase) {
	return baseSpeed(course) * Speed.StrategyPhaseCoefficient[horse.strategy][phase] +
		+(phase == 2) * Math.sqrt(500.0 * horse.speed) *
		Speed.DistanceProficiencyModifier[horse.distanceAptitude] *
		0.002;
}

export function lastSpurtSpeed(horse: HorseParameters, course: CourseData) {
	// The Guts term is live on Global since the 2025-11-11 balance patch.
	return (baseTargetSpeed(horse, course, 2) + 0.01 * baseSpeed(course)) * 1.05 +
		Math.sqrt(500.0 * horse.speed) * Speed.DistanceProficiencyModifier[horse.distanceAptitude] * 0.002 +
		Math.pow(450.0 * horse.guts, 0.597) * 0.0001;
}

namespace Acceleration {
	export const StrategyPhaseCoefficient = Object.freeze([
		[],
		[1.0, 1.0, 0.996],
		[0.985, 1.0, 0.996],
		[0.975, 1.0, 1.0],
		[0.945, 1.0, 0.997],
		[1.17, 0.94, 0.956]
	].map(a => Object.freeze(a)));
	export const GroundTypeProficiencyModifier = Object.freeze([1.05, 1.0, 0.9, 0.8, 0.7, 0.5, 0.3, 0.1]);
	export const DistanceProficiencyModifier = Object.freeze([1.0, 1.0, 1.0, 1.0, 1.0, 0.6, 0.5, 0.4]);
}

const BaseAccel = 0.0006;
const UphillBaseAccel = 0.0004;

function baseAccel(baseAccel: number, horse: HorseParameters, phase: Phase) {
	return baseAccel * Math.sqrt(500.0 * horse.power) *
	  Acceleration.StrategyPhaseCoefficient[horse.strategy][phase] *
	  Acceleration.GroundTypeProficiencyModifier[horse.surfaceAptitude] *
	  Acceleration.DistanceProficiencyModifier[horse.distanceAptitude];
}

const PhaseDeceleration = [-1.2, -0.8, -1.0];

namespace PositionKeep {
	export const BaseMinimumThreshold = Object.freeze([0, 0, 3.0, 6.5, 7.5]);
	export const BaseMaximumThreshold = Object.freeze([0, 0, 5.0, 7.0, 8.0]);

	export function courseFactor(distance: number) {
		return 0.0008 * (distance - 1000) + 1.0;
	}

	export function minThreshold(strategy: Strategy, distance: number) {
		// senkou minimum threshold is a constant 3.0 independent of the course factor for some reason
		return BaseMinimumThreshold[strategy] * (strategy == Strategy.Senkou ? 1.0 : courseFactor(distance));
	}

	export function maxThreshold(strategy: Strategy, distance: number) {
		return BaseMaximumThreshold[strategy] * courseFactor(distance);
	}
}

// these are commonly initialized with a negative number and then checked >= 0 to see if a duration is up
// (the reason for doing that instead of initializing with 0 and then checking against the duration is if
// the code that checks for the duration expiring is separate from the code that initializes the timer and
// has to deal with different durations)
export class Timer {
	constructor(public t: number) {}
}

// kahan-babuška-neumaier sum since we are specifically interested in the property that for any sequence
// a₀…aₙ adding aᵢ in any order interleaved with -aᵢ in any other order always results in acc+err == 0.0
// strictly speaking, i'm not sure this guarantees that, but in practice it does very well
export class CompensatedAccumulator {
	constructor(public acc: number, public err: number = 0.0) {}

	add(n: number) {
		const t = this.acc + n;
		if (Math.abs(this.acc) >= Math.abs(n)) {
			this.err += (this.acc - t) + n;
		} else {
			this.err += (n - t) + this.acc;
		}
		this.acc = t;
	}
}

export interface RaceState {
	readonly accumulatetime: Readonly<Timer>
	readonly activateCount: readonly number[]
	readonly activateCountHeal: number
	readonly activateCountLastFrame: number
	readonly activateCountHealLastFrame: number
	readonly activateCountTagGroup6: number
	readonly activateCountLaterHalf: number
	readonly currentSpeed: number
	readonly isLastSpurt: boolean
	readonly lastSpurtSpeed: number
	readonly lastSpurtTransition: number
	readonly isDownhillMode: boolean
	readonly isPaceDown: boolean
	readonly isKakari: boolean
	readonly isItidoriarasoi: boolean
	readonly temptationCount: number
	readonly phase: Phase
	readonly pos: number
	readonly hp: Readonly<HpPolicy>
	readonly randomLot: number
	readonly startDelay: number
	readonly gateRoll: number
	readonly usedSkills: ReadonlySet<string>
	rivalsRushed?(ahead: boolean, order: number, wit: number): number
	readonly horse: Readonly<HorseParameters>
	readonly course: CourseData
}

export type DynamicCondition = (state: RaceState) => boolean;

export enum Perspective {
	Self = 1,
	Other = 2,
	Any = 3
}

export enum SkillType {
	Noop = 0,
	SpeedUp = 1,
	StaminaUp = 2,
	PowerUp = 3,
	GutsUp = 4,
	WisdomUp = 5,
	Recovery = 9,
	MultiplyStartDelay = 10,
	ExtendKakari = 13,
	SetStartDelay = 14,
	CurrentSpeed = 21,
	CurrentSpeedWithNaturalDeceleration = 22,
	TargetSpeed = 27,
	LaneMoveSpeed = 28,
	ChangeTargetLane = 35,
	ModifyKakariChance = 29,
	Accel = 31,
	ActivateRandomGold = 37,
	ExtendEvolvedDuration = 42
}

export enum SkillRarity { White = 1, Gold, Unique, Evolution = 6 }

export enum SkillTarget {
	Self = 1,
	All = 2,
	InFov = 4,
	AheadOfPosition = 7,
	AheadOfSelf = 9,
	BehindSelf = 10,
	AllAllies = 11,
	EnemyStrategy = 18,
	KakariAhead = 19,
	KakariBehind = 20,
	KakariStrategy = 21,
	UmaId = 22,
	UsedRecovery = 23
}

export function isTarget(self: Perspective, targetType: SkillTarget | number) {
	return targetType == SkillTarget.All || self == Perspective.Any || ((self == Perspective.Self) == (targetType == SkillTarget.Self));
}

/** Special scaling mode: the value comes from a function of the race state (engine-internal hooks). */
export const FUNC_SCALING = 9999;

export interface SkillEffect {
	type: SkillType
	target: SkillTarget | number
	baseDuration: number
	/** Game duration-scaling mode, or FUNC_SCALING. */
	durationScaling: number
	modifier: number
	/** Game modifier-scaling mode, or FUNC_SCALING. */
	modifierScaling: number
	durationScalingFunc?: (state: RaceSolver, base: number, rng: PRNG) => number
	modifierScalingFunc?: (state: RaceSolver, base: number, rng: PRNG) => number
}

export interface PendingSkill {
	skillId: string
	perspective: Perspective
	rarity: SkillRarity
	wisdomCheck?: boolean | number
	trigger: Region
	extraCondition: DynamicCondition
	effects: SkillEffect[]
	/** Game tag ids. Only tagged (real) skills count towards activation counters. */
	tags: number[]
	/** CMCOMPS: alternative of a skill of which only one may activate per race. */
	exclusive?: boolean
	/** CMCOMPS: which alternative of the skill this is (for the activation stats). */
	alternative?: number
	/** CMCOMPS: base cooldown (s) of a skill that can activate again, and its later trigger points. */
	cooldown?: number
	spares?: Region[]
	/** CMCOMPS: race time (s) before which the skill is still cooling down. */
	readyAt?: number
}

interface ActiveSkill {
	skillId: string
	perspective: Perspective
	durationTimer: Timer
	modifier: number
}

function noop(x: unknown) {}

/** GLOBAL BUNDLE: djb2-style hash used to derive a per-skill RNG stream from the solver seed. */
function skillIdHash(skillId: string) {
	return skillId.split('').reduce((acc, ch) => (acc * 33) ^ ch.charCodeAt(0), 5381);
}

// CMCOMPS: races where a second activation is allowed: over 1800m only. Mile is left out by
// choice: race replays show no second activation there (Tokyo/Hanshin 1600)
const CMCOMPS_TWICE_OK = (distance: number) => distance > 1800;

export class RaceSolver {
	accumulatetime: Timer
	pos: number
	minSpeed: number
	currentSpeed: number
	targetSpeed: number
	accel: number
	baseTargetSpeed: number[]
	lastSpurtSpeed: number
	lastSpurtTransition: number
	sectionModifier: number[]
	baseAccel: number[]
	horse: { -readonly[P in keyof HorseParameters]: HorseParameters[P] }
	course: CourseData
	hp: HpPolicy
	rng: PRNG
	/** GLOBAL BUNDLE: one RNG per skill so a skill's own rolls never disturb another skill's. */
	skillRngs: Map<string, PRNG>
	paceEffectRng: PRNG
	hillRng!: PRNG[]
	timers: Timer[]
	startDash: boolean
	startDelay: number
	gateRoll: number
	randomLot: number
	isLastSpurt!: boolean
	phase: Phase
	nextPhaseTransition: number
	activeTargetSpeedSkills: ActiveSkill[]
	activeCurrentSpeedSkills: (ActiveSkill & {naturalDeceleration: boolean})[]
	activeAccelSkills: ActiveSkill[]
	// CMCOMPS: lane movement (only this runner; no other runners on the track)
	activeLaneSkills: ActiveSkill[]
	fixedLane: (ActiveSkill & {target: number}) | null
	lane: number
	laneSpeed: number
	laneMoved: boolean
	laneReturn: boolean
	assumeLaneMove: boolean
	// CMCOMPS: dueling (compete fight) on the final straight, as if a rival stays alongside
	dueling: boolean
	duelState: 0 | 1 | 2 | 3  // 0 not yet, 1 counting the 2s, 2 dueling, 3 done
	duelTimer: Timer
	isDueling: boolean
	pendingSkills: PendingSkill[]
	/** CMCOMPS: skills (id + perspective) whose exclusive alternative already activated. */
	exclusiveDone: Set<string>
	pendingRemoval: Set<string>
	usedSkills: Set<string>
	nHills!: number
	hillIdx!: number
	slopePer!: number
	hillStart!: number[]
	hillEnd!: number[]
	isDownhillMode!: boolean
	downhillTimer!: Timer
	activateCount: number[]
	activateCountThisFrame: number
	activateCountLastFrame: number
	activateCountHeal: number
	activateCountHealThisFrame: number
	activateCountHealLastFrame: number
	activateCountTagGroup6: number
	activateCountLaterHalf: number
	onSkillActivate: (s: RaceSolver, skillId: string, perspective: Perspective, alternative?: number) => void
	onSkillDeactivate: (s: RaceSolver, skillId: string, perspective: Perspective) => void
	sectionLength: number
	kakariStart: number
	kakariDuration: number
	kakariTimer: Timer
	isKakari: boolean
	temptationCount: number
	/** GLOBAL BUNDLE: true while the spot-struggle speed boost is active. */
	isItidoriarasoi: boolean
	pacer: RaceSolver | null
	isPaceDown: boolean
	posKeepMinThreshold: number
	posKeepMaxThreshold: number
	posKeepCooldown: Timer
	posKeepEnd: number
	posKeepSpeedCoef: number
	posKeepEffectStart!: number
	posKeepEffectExitDistance!: number
	updatePositionKeep: () => void

	modifiers: {
		targetSpeed: CompensatedAccumulator
		currentSpeed: CompensatedAccumulator
		accel: CompensatedAccumulator
		oneFrameAccel: number
		specialSkillDurationScaling: number
		kakariChance: number
	}

	constructor(params: {
		horse: HorseParameters,
		course: CourseData,
		rng: PRNG,
		skills: PendingSkill[],
		hp: HpPolicy,
		pacer?: RaceSolver | null,
		onSkillActivate?: ((s: RaceSolver, skillId: string, perspective: Perspective, alternative?: number) => void) | null,
		onSkillDeactivate?: ((s: RaceSolver, skillId: string, perspective: Perspective) => void) | null,
		assumeLaneMove?: boolean
		dueling?: boolean
	}) {
		// clone since green skills may modify the stat values
		this.horse = Object.assign({}, params.horse);
		this.course = params.course;
		this.hp = params.hp;
		this.pacer = params.pacer || null;
		this.rng = params.rng;
		this.pendingSkills = params.skills.slice();  // copy since we remove from it
		this.exclusiveDone = new Set();
		this.pendingRemoval = new Set();
		this.usedSkills = new Set();
		// GLOBAL BUNDLE: per-skill RNG streams derived from one seed pair
		const skillSeed = this.rng.pair();
		this.skillRngs = new Map(params.skills.map(s => {
			const h = skillIdHash(s.skillId);
			return [s.skillId, new Rule30CARng(skillSeed[0] ^ h, skillSeed[1] ^ h)] as [string, PRNG];
		}));
		this.paceEffectRng = new Rule30CARng(this.rng.int32());
		this.timers = [];
		this.accumulatetime = this.getNewTimer();
		// bit of a hack because implementing post_number is surprisingly annoying, since we don't have RaceParameters.numUmas available here
		// and can't draw random numbers in the conditions. instead what we do is draw a random number here that decides the gate, and then
		// in the post_number dynamic condition we mod that by the number of umas to figure out our starting position, and then figure out
		// which gate block that is in. however, n%k is not in general uniformly distributed for a random n, and we can't/don't want to instantiate
		// a new rng instance in the dynamic condition for rejection sampling. fortunately n%k IS uniformly distributed when n_max ≡ k - 1 (mod k)
		// the smallest n_max where that is true for every k in [1,18] is lcm(1, 2, … 18) - 1 (n_max ≡ k-1 (mod k) means k divides n_max+1. the
		// smallest n_max where this is true for every k = 1, 2, … 18 is lcm(1, 2, … 18) - 1), which is 12252239. since PRNG#uniform excludes its
		// upper bound, just generate up to lcm(1, 2, … 18) = 12252240
		this.gateRoll = this.rng.uniform(12252240);
		this.randomLot = this.rng.uniform(100);
		this.phase = 0;
		this.nextPhaseTransition = CourseHelpers.phaseStart(this.course.distance, 1);
		this.activeTargetSpeedSkills = [];
		this.activeCurrentSpeedSkills = [];
		this.activeAccelSkills = [];
		this.activeLaneSkills = [];
		this.fixedLane = null;
		this.lane = 0;
		this.laneSpeed = 0;
		this.laneMoved = false;
		this.laneReturn = false;
		this.assumeLaneMove = !!params.assumeLaneMove;
		this.dueling = !!params.dueling;
		this.duelState = 0;
		this.isDueling = false;
		this.duelTimer = this.getNewTimer();
		this.activateCount = [0,0,0];
		this.activateCountLastFrame = 0;
		this.activateCountThisFrame = 0;
		this.activateCountHeal = 0;
		this.activateCountHealLastFrame = 0;
		this.activateCountHealThisFrame = 0;
		this.activateCountTagGroup6 = 0;
		this.activateCountLaterHalf = 0;
		this.onSkillActivate = params.onSkillActivate || noop;
		this.onSkillDeactivate = params.onSkillDeactivate || noop;
		this.sectionLength = this.course.distance / 24.0;
		this.isItidoriarasoi = false;
		this.isPaceDown = false;
		this.posKeepMinThreshold = PositionKeep.minThreshold(this.horse.strategy, this.course.distance);
		this.posKeepMaxThreshold = PositionKeep.maxThreshold(this.horse.strategy, this.course.distance);
		this.posKeepCooldown = this.getNewTimer();
		// NB. in the actual game, position keep continues for 10 sections. however we're really only interested in pace down at
		// the beginning, which is somewhat predictable. arbitrarily cap at 5.
		this.posKeepEnd = this.sectionLength * 5.0;
		this.posKeepSpeedCoef = 1.0;
		if (StrategyHelpers.strategyMatches(this.horse.strategy, Strategy.Nige) || this.pacer == null) {
			this.updatePositionKeep = noop as any;
		} else {
			this.updatePositionKeep = this.updatePositionKeepNonNige;
		}

		this.modifiers = {
			targetSpeed: new CompensatedAccumulator(0.0),
			currentSpeed: new CompensatedAccumulator(0.0),
			accel: new CompensatedAccumulator(0.0),
			oneFrameAccel: 0.0,
			specialSkillDurationScaling: 1.0,
			kakariChance: 0.0
		};

		// must come before the first round of skill activations so concen etc can modify it
		this.startDelay = 0.1 * this.rng.random();
		if (this.pacer) {
			this.pacer.startDelay = 0.0;
			// NB. we skip updating the pacer in step() below if accumulatetime < dt so this effectively just synchronizes start times.
			// not entirely sure this is the correct thing to do, but i consider it somewhat logical to minimize rng-start-delay introduced
			// differences that we're not particularly interested in.
		}

		this.pos = 0.0;
		this.accel = 0.0;
		this.currentSpeed = 3.0;
		this.targetSpeed = 0.85 * baseSpeed(this.course);
		this.processSkillActivations();  // activate gate skills (must come before setting minimum speed because green skills can modify guts)
		this.minSpeed = 0.85 * baseSpeed(this.course) + Math.sqrt(200.0 * this.horse.guts) * 0.001;
		this.startDash = true;
		this.modifiers.accel.add(24.0);  // start dash accel

		// comes after skill activations because if we start on a hill int greens affect our downhill mode check
		this.initHills();

		// similarly this must also come after the first round of skill activations
		this.baseTargetSpeed = ([0,1,2] as Phase[]).map(phase => baseTargetSpeed(this.horse, this.course, phase));
		this.lastSpurtSpeed = lastSpurtSpeed(this.horse, this.course);
		this.lastSpurtTransition = -1;

		// roll for section first and then do the check second to avoid rolling the rng a data-dependent number of times
		// i.e., if we did the obvious thing and did if (kakariCheck(rng)) { kakariStart = f(rng); } then the rng advances
		// a different number of times depending on wisdom, whereas in this order it always advances twice
		this.kakariStart = (2 + this.rng.uniform(7)) * this.sectionLength;
		if (this.rng.random() > Math.pow(0.65 / Math.log10(0.1 * this.horse.wisdom + 1), 2) + this.modifiers.kakariChance) {
			this.kakariStart = this.course.distance + 9999;
		}
		// the way this works in the game is that it rolls for kakari to end every 3 seconds (max 12s), and then after exiting re-applies kakari
		// for the duration of any kakari debuffs
		// however, the kakari exit roll is not dependent on any runtime race information nor any horse/course/etc data. thus there's no difference
		// between rolling k times here and instantiating a hypothetical kakariRng and rolling that k times at runtime. a corollary of this is that
		// it doesn't matter whether we apply kakari debuffs after exiting or just extend the timer.
		this.kakariDuration = 3.0 * ([0.0, this.rng.random(), this.rng.random(), this.rng.random(), 1.0] as number[]).findIndex(x => x > 0.45);
		this.kakariTimer = this.getNewTimer();
		this.isKakari = false;
		this.temptationCount = 0;

		this.sectionModifier = Array.from({length: 24}, () => {
			const max = this.horse.wisdom / 5500.0 * Math.log10(this.horse.wisdom * 0.1);
			const factor = (max - 0.65 + this.rng.random() * 0.65) / 100.0;
			return baseSpeed(this.course) * factor;
		});
		this.sectionModifier.push(0.0);  // last tick after the race is done, or in a comparison in case one uma runs off the end of the track

		this.hp.init(this.horse);

		this.baseAccel = ([0,1,2,0,1,2] as Phase[]).map((phase,i) => baseAccel(i > 2 ? UphillBaseAccel : BaseAccel, this.horse, phase));
	}

	initHills() {
		// note that slopes are not always sorted by start location in course_data.json
		// sometimes (?) they are sorted by hill type and then by start
		// require this here because the code relies on encountering them sequentially
		assert(CourseHelpers.isSortedByStart(this.course.slopes), 'slopes must be sorted by start location');

		this.nHills = this.course.slopes.length;
		this.hillStart = this.course.slopes.map(s => s.start).reverse();
		this.hillEnd = this.course.slopes.map(s => s.start + s.length).reverse();
		this.hillIdx = -1;

		// keep separate rng instances for each hill so that they don't affect each others' downhill procs
		// e.g. consider the case of having a single hillRng instance and a downhill speed skill procs. you'll spend less time on that hill and
		// therefore roll the hill rng fewer times, which will then affect the next hill, and this could cause the bashin gain for the downhill
		// speed skill to look larger or smaller than it actually is.
		this.hillRng = this.course.slopes.map(_ => new Rule30CARng(this.rng.int32(), this.rng.int32()));
		this.downhillTimer = this.getNewTimer();

		if (this.hillStart.length > 0 && this.hillStart[this.hillStart.length - 1] == 0) {
			this.hillIdx = 0;
			this.slopePer = this.course.slopes[0].slope;
			this.downhillTimer.t = 0;
			this.downhillCheck(this.hillRng[0].random());
			this.hillStart.pop();
		} else {
			this.slopePer = 0;
		}
	}

	getNewTimer(t: number = 0) {
		const tm = new Timer(t);
		this.timers.push(tm);
		return tm;
	}

	getMaxSpeed() {
		if (this.startDash) {
			// target speed can be below 0.85 * BaseSpeed for non-runners if there is a hill at the start of the course
			// in this case you actually don't exit start dash until your target speed is high enough to be over 0.85 * BaseSpeed
			return Math.min(this.targetSpeed, 0.85 * baseSpeed(this.course));
		} else  if (this.currentSpeed + this.modifiers.oneFrameAccel > this.targetSpeed) {
			return 9999.0;  // allow decelerating if targetSpeed drops
		} else {
			return this.targetSpeed;
		}
		// technically, there's a hard cap of 30m/s, but there's no way to actually hit that without implementing the Pace Up Ex position keep mode
	}

	step(dt: number) {
		// velocity verlet integration
		// do this half-step update of velocity (halfv) because during the start dash acceleration depends on velocity
		// (ie, velocity is given by the following system of differential equations)
		//
		// x′(t + Δt) = x′(t) + Δt * x′′(t + Δt)
		//               ⎧ baseAccel(horse) + accelSkillModifier + 24.0	if x′(t) < 0.85 * baseSpeed(course)
		// x′′(t + Δt) = ⎨
		//               ⎩ baseAccel(horse) + accelSkillModifier		if x′(t) ≥ 0.85 * baseSpeed(course)
		//
		// i dont actually know anything about numerical analysis but i saw this on the internet

		if (this.accumulatetime.t < this.startDelay) {
			const partialFrame = this.startDelay - this.accumulatetime.t;
			if (partialFrame < dt) {
				this.timers.forEach(tm => tm.t += partialFrame);
				dt -= partialFrame;
			} else {
				// still must progress timers
				this.timers.forEach(tm => tm.t += dt);
				return;
			}
		}

		if (this.pos < this.posKeepEnd && this.pacer != null) {
			this.pacer.step(dt);
		}

		const halfv = Math.min(this.currentSpeed + 0.5 * dt * this.accel, this.getMaxSpeed());
		let displacement = halfv + this.modifiers.currentSpeed.acc + this.modifiers.currentSpeed.err;
		// CMCOMPS: away from the rail a corner is longer (each corner taken as a quarter turn:
		// radius = length / (π/2); 1 course width = 11.25m), so less of the course is covered
		if (this.lane > 0) {
			const c = this.course.corners.find((k) => this.pos >= k.start && this.pos < k.start + k.length);
			if (c) {
				const r = c.length / (Math.PI / 2);
				displacement *= r / (r + this.lane * 11.25);
			}
		}
		this.pos += displacement * dt;
		this.hp.tick(this, dt);
		// CMCOMPS: plain loop (this runs every frame)
		for (let i = 0; i < this.timers.length; ++i) this.timers[i].t += dt;
		this.updateHills();
		this.updatePhase();
		this.processSkillActivations();
		this.updateKakari();
		this.updatePositionKeep();
		this.updateLastSpurtState();
		this.updateDueling();
		this.updateLane(dt);
		this.updateTargetSpeed();
		this.applyForces();
		this.currentSpeed = Math.min(halfv + 0.5 * dt * this.accel + this.modifiers.oneFrameAccel, this.getMaxSpeed());
		if (!this.startDash && this.currentSpeed < this.minSpeed) {
			this.currentSpeed = this.minSpeed;
		} else if (this.startDash && this.currentSpeed >= 0.85 * baseSpeed(this.course)) {
			this.startDash = false;
			this.modifiers.accel.add(-24.0);
		}
		this.modifiers.oneFrameAccel = 0.0;
	}

	/**
	 * CMCOMPS: estimate for "a rival is rushed behind / ahead": 8 rivals with the given Wit, each with
	 * the game's rush roll (chance from Wit, start in sections 2-9, length from the 3s exit rolls,
	 * covered at the course's base speed), placed ahead or behind by this Uma's assumed order.
	 * Rolled once per race, only when a skill asks.
	 */
	rivalRush: [number, number][] | null = null
	rivalsRushed(ahead: boolean, order: number, wit: number): number {
		if (this.rivalRush == null) {
			const rng = new Rule30CARng(this.rng.int32());
			const chance = Math.pow(0.65 / Math.log10(0.1 * wit + 1), 2);
			const v = 20.0 - (this.course.distance - 2000) / 1000.0;
			this.rivalRush = [];
			for (let i = 0; i < 8; ++i) {
				const start = (2 + rng.uniform(7)) * this.sectionLength;
				const rushed = rng.random() <= chance;
				const secs = 3.0 * ([0.0, rng.random(), rng.random(), rng.random(), 1.0] as number[]).findIndex(x => x > 0.45);
				this.rivalRush.push(rushed ? [start, start + secs * v] : [-1, -1]);
			}
		}
		// rivals 0..order-2 are ahead, the rest behind
		const nAhead = Math.max(0, Math.min(8, Math.round(order) - 1));
		let n = 0;
		this.rivalRush.forEach(([a, b], i) => {
			if ((i < nAhead) == ahead && this.pos >= a && this.pos < b) ++n;
		});
		return n;
	}

	/**
	 * CMCOMPS: dueling | compete fight (KuromiAK's race mechanics reference): on the final straight,
	 * after 2 seconds alongside a rival, with at least 15% HP; once per race; ends when HP falls
	 * below 5%. The simulator has no rivals, so when it is on the duel starts as early as it can.
	 */
	updateDueling() {
		if (!this.dueling || this.duelState == 3) return;
		if (this.duelState == 2) {
			if (this.hp.hpRatioRemaining() < 0.05) {
				this.duelState = 3;
				this.isDueling = false;
				this.onSkillDeactivate(this, 'dueling', Perspective.Self);
			}
			return;
		}
		const last = this.course.straights[this.course.straights.length - 1];
		if (!last || this.pos < last.start || this.hp.hpRatioRemaining() < 0.15) {
			this.duelState = 0;
			return;
		}
		if (this.duelState == 0) {
			this.duelState = 1;
			this.duelTimer.t = 0;
		} else if (this.duelTimer.t >= 2) {
			this.duelState = 2;
			this.isDueling = true;
			this.onSkillActivate(this, 'dueling', Perspective.Self);
		}
	}

	updateKakari() {
		if (this.temptationCount == 0 && this.pos >= this.kakariStart) {
			this.isKakari = true;
			this.temptationCount = 1;
			this.kakariTimer.t = -this.kakariDuration;
			this.onSkillActivate(this, 'kakari', Perspective.Self);
		} else if (this.isKakari && this.kakariTimer.t >= 0) {
			this.isKakari = false;
			this.onSkillDeactivate(this, 'kakari', Perspective.Self);
		}
	}

	updatePositionKeepNonNige() {
		if (this.pos >= this.posKeepEnd) {
			this.isPaceDown = false;
			this.posKeepSpeedCoef = 1.0;
			this.updatePositionKeep = noop as any;
		} else if (this.isPaceDown) {
			if (
			   this.pacer!.pos - this.pos > this.posKeepEffectExitDistance
			|| this.pos - this.posKeepEffectStart > this.sectionLength
			|| this.activeTargetSpeedSkills.length > 0
			|| this.activeCurrentSpeedSkills.length > 0
			|| this.isKakari
			) {
				this.isPaceDown = false;
				this.posKeepCooldown.t = -3.0;
				this.posKeepSpeedCoef = 1.0;
			}
		} else if (
			   this.pacer!.pos - this.pos < this.posKeepMinThreshold
			&& this.activeTargetSpeedSkills.length == 0
			&& this.activeCurrentSpeedSkills.length == 0
			&& !this.isKakari
			&& this.posKeepCooldown.t >= 0
		) {
			this.isPaceDown = true;
			this.posKeepEffectStart = this.pos;
			const min = this.posKeepMinThreshold;
			const max = this.phase == 1 ? min + 0.5 * (this.posKeepMaxThreshold - min) : this.posKeepMaxThreshold;
			this.posKeepEffectExitDistance = min + this.paceEffectRng.random() * (max - min);
			this.posKeepSpeedCoef = this.phase == 1 ? 0.945 : 0.915;
		}
	}

	updateLastSpurtState() {
		if (this.isLastSpurt || this.phase < 2) return;
		if (this.lastSpurtTransition == -1) {
			const v = this.hp.getLastSpurtPair(this, this.lastSpurtSpeed, this.baseTargetSpeed[2]);
			this.lastSpurtTransition = v[0];
			this.lastSpurtSpeed = v[1];
		}
		if (this.pos >= this.lastSpurtTransition) {
			this.isLastSpurt = true;
		}
	}

	/**
	 * CMCOMPS: lane of this runner (in course widths from the inner rail). Without other runners
	 * it only moves when a skill sets the target lane (Dodging Danger: to the outside); when that
	 * ends it moves back to the inside. Formulas from umamusu.wiki (Game:Mechanics).
	 */
	updateLane(dt: number) {
		const max = ((this.course as any).laneMax || 12000) / 10000;
		const target = this.fixedLane ? Math.min(max, this.fixedLane.target) : this.laneReturn ? 0 : this.lane;
		const gap = target - this.lane;
		if (Math.abs(gap) < 1e-6) {
			this.laneSpeed = 0;
			this.laneMoved = false;
			if (!this.fixedLane) this.laneReturn = false;
			return;
		}
		const top = 0.02 * (0.3 + 0.001 * this.horse.power);
		this.laneSpeed = Math.min(top, this.laneSpeed + 0.02 * 1.5 * dt);
		let mod = 0;
		for (const s of this.activeLaneSkills) mod += s.modifier;
		const v = Math.max(0, Math.min(0.6, this.laneSpeed + mod)) * (gap > 0 ? 1 : 1 + this.lane);
		const step = Math.min(Math.abs(gap), v * dt);
		this.lane += gap > 0 ? step : -step;
		this.laneMoved = step > 0;
	}

	updateTargetSpeed() {
		if (this.hp.remainingHp() <= 0) {
			this.targetSpeed = this.minSpeed;
		} else if (this.isLastSpurt) {
			this.targetSpeed = this.lastSpurtSpeed;
		} else {
			this.targetSpeed = this.baseTargetSpeed[this.phase] * this.posKeepSpeedCoef;
			this.targetSpeed += this.sectionModifier[Math.floor(this.pos / this.sectionLength)];
		}
		this.targetSpeed += this.modifiers.targetSpeed.acc + this.modifiers.targetSpeed.err;
		// CMCOMPS: MoveLaneModifier = (0.0002 * Power)^0.5 while a lane move speed skill is active
		// and the runner moved sideways in the previous frame (or always, if assumed)
		if (this.activeLaneSkills.length > 0 && (this.laneMoved || this.assumeLaneMove)) {
			this.targetSpeed += Math.sqrt(0.0002 * this.horse.power);
		}

		// CMCOMPS: dueling: TargetSpeed += (200 * Guts)^0.708 * 0.0001
		if (this.isDueling) this.targetSpeed += Math.pow(200 * this.horse.guts, 0.708) * 0.0001;

		if (this.isDownhillMode) {
			// GLOBAL BUNDLE: slopePer is negative on a downhill, so this adds 0.3 + |grade| / 10 m/s
			this.targetSpeed += 0.3 + -this.slopePer / 100000.0;
		} else if (this.hillIdx != -1 && this.slopePer > 0) {
			// recalculating this every frame is actually measurably faster than calculating the penalty for each slope ahead of time, somehow
			this.targetSpeed -= this.slopePer / 10000.0 * 200.0 / this.horse.power;
			this.targetSpeed = Math.max(this.targetSpeed, this.minSpeed);
		}
	}

	applyForces() {
		if (this.hp.remainingHp() <= 0) {
			this.accel = -1.2;
			return;
		}
		if (this.currentSpeed > this.targetSpeed) {
			this.accel = this.isPaceDown ? -0.5 : PhaseDeceleration[this.phase];
			return;
		}
		this.accel = this.baseAccel[+(this.slopePer > 0) * 3 + this.phase];
		this.accel += this.modifiers.accel.acc + this.modifiers.accel.err;
		// CMCOMPS: dueling: Accel += (160 * Guts)^0.59 * 0.0001
		if (this.isDueling) this.accel += Math.pow(160 * this.horse.guts, 0.59) * 0.0001;
	}

	downhillCheck(roll: number) {
		if (this.slopePer < 0 && roll < this.horse.wisdom * 0.0004) {
			this.onSkillActivate(this, 'downhill', Perspective.Self);
			this.isDownhillMode = true;
		}
	}

	updateHills() {
		if (this.hillIdx == -1 && this.hillStart.length > 0 && this.pos >= this.hillStart[this.hillStart.length - 1]) {
			this.hillIdx = this.nHills - this.hillStart.length;
			this.slopePer = this.course.slopes[this.hillIdx].slope;
			this.downhillTimer.t = 0;
			this.downhillCheck(this.hillRng[this.hillIdx].random());
			this.hillStart.pop();
		} else if (this.hillIdx != -1 && this.hillEnd.length > 0 && this.pos > this.hillEnd[this.hillEnd.length - 1]) {
			this.hillIdx = -1;
			this.slopePer = 0;
			this.hillEnd.pop();
			if (this.isDownhillMode) this.onSkillDeactivate(this, 'downhill', Perspective.Self);
			this.isDownhillMode = false;
		}
		if (this.downhillTimer.t >= 1.0 && this.hillIdx != -1) {
			const roll = this.hillRng[this.hillIdx].random();
			if (this.isDownhillMode && roll > 0.8) {
				this.onSkillDeactivate(this, 'downhill', Perspective.Self);
				this.isDownhillMode = false;
			} else if (!this.isDownhillMode) {
				this.downhillCheck(roll);
			}
			this.downhillTimer.t = 0.0;
		}
	}

	updatePhase() {
		// NB. there is actually a phase 3 which starts at 5/6 distance, but for purposes of
		// strategy phase modifiers, activate_count_end_after, etc it is the same as phase 2
		// and it's easier to treat them together, so cap phase at 2.
		if (this.pos >= this.nextPhaseTransition && this.phase < 2) {
			++this.phase;
			this.nextPhaseTransition = CourseHelpers.phaseStart(this.course.distance, this.phase + 1 as Phase);
		}
	}

	processSkillActivations() {
		for (let i = this.activeTargetSpeedSkills.length; --i >= 0;) {
			const s = this.activeTargetSpeedSkills[i];
			// GLOBAL BUNDLE: the spot-struggle boost also ends when the runner leaves section 8 (distance / 3)
			if (s.durationTimer.t >= 0 || (s.skillId == 'itidoriarasoi' && this.pos >= 8 * this.sectionLength)) {
				this.activeTargetSpeedSkills.splice(i,1);
				this.modifiers.targetSpeed.add(-s.modifier);
				if (s.skillId == 'itidoriarasoi') this.isItidoriarasoi = false;
				this.onSkillDeactivate(this, s.skillId, s.perspective);
			}
		}
		for (let i = this.activeCurrentSpeedSkills.length; --i >= 0;) {
			const s = this.activeCurrentSpeedSkills[i];
			if (s.durationTimer.t >= 0) {
				this.activeCurrentSpeedSkills.splice(i,1);
				this.modifiers.currentSpeed.add(-s.modifier);
				if (s.naturalDeceleration) {
					this.modifiers.oneFrameAccel += s.modifier;
				}
				this.onSkillDeactivate(this, s.skillId, s.perspective);
			}
		}
		for (let i = this.activeAccelSkills.length; --i >= 0;) {
			const s = this.activeAccelSkills[i];
			if (s.durationTimer.t >= 0) {
				this.activeAccelSkills.splice(i,1);
				this.modifiers.accel.add(-s.modifier);
				this.onSkillDeactivate(this, s.skillId, s.perspective);
			}
		}
		for (let i = this.activeLaneSkills.length; --i >= 0;) {
			const s = this.activeLaneSkills[i];
			if (s.durationTimer.t >= 0) {
				this.activeLaneSkills.splice(i,1);
				this.onSkillDeactivate(this, s.skillId, s.perspective);
			}
		}
		if (this.fixedLane && this.fixedLane.durationTimer.t >= 0) {
			const s = this.fixedLane;
			this.fixedLane = null;
			this.laneReturn = true;
			this.onSkillDeactivate(this, s.skillId, s.perspective);
		}
		this.activateCountThisFrame = 0;
		this.activateCountHealThisFrame = 0;
		for (let i = this.pendingSkills.length; --i >= 0;) {
			const s = this.pendingSkills[i];
			// CMCOMPS: the id+perspective key is built once per pending skill, not every frame
			const k = (s as any)._k || ((s as any)._k = s.skillId + s.perspective);
			const dropped = (this.pendingRemoval.size > 0 && this.pendingRemoval.has(k)) || (s.exclusive && this.exclusiveDone.size > 0 && this.exclusiveDone.has(k));
			if (!dropped && this.pos >= s.trigger.end && s.spares && s.spares.length > 0) {
				// CMCOMPS: trigger passed (still cooling down, or conditions not met): on to the next one
				s.trigger = s.spares.shift()!;
				continue;
			}
			if (this.pos >= s.trigger.end || dropped) {  // NB. `Region`s are half-open [start,end) intervals. If pos == end we are out of the trigger.
				// skill failed to activate
				// FIXME removing from pendingSkills here means that 564 will never pick a skill that already passed its chance to activate
				// (and failed) before 564 procced, which is wrong
				this.pendingSkills.splice(i,1);
				this.pendingRemoval.delete(k);
			} else if (this.pos >= s.trigger.start && (s.readyAt == null || this.accumulatetime.t >= s.readyAt) && s.extraCondition(this)) {
				this.activateSkill(s);
				this.pendingSkills.splice(i,1);
				// CMCOMPS: a skill with a short cooldown waits on its later trigger points. In race replays
				// the next activation never comes sooner than effect + cooldown, so the cooldown starts
				// when the effect ends; both scale with the course (x distance / 1000)
				if (s.cooldown != null && s.spares && s.spares.length > 0 && CMCOMPS_TWICE_OK(this.course.distance)) {
					const next = s.spares.filter(r => r.start > this.pos);
					const dur = Math.max(0, ...s.effects.map(ef => this.getScaledDuration(s.skillId, ef)));
					if (next.length > 0) this.pendingSkills.push(Object.assign({}, s, {
						trigger: next[0], spares: next.slice(1), readyAt: this.accumulatetime.t + (dur + s.cooldown) * this.course.distance / 1000
					}));
				}
				// CMCOMPS: the other alternatives of this skill drop out of this race
				if (s.exclusive) this.exclusiveDone.add(k);
			}
		}
		this.activateCountLastFrame = this.activateCountThisFrame;
		this.activateCountHealLastFrame = this.activateCountHealThisFrame;
	}

	activateSkill(s: PendingSkill) {
		let applied = false;
		// sort so that the ExtendEvolvedDuration effect always activates after other effects, since it shouldn't extend the duration of other
		// effects on the same skill
		s.effects.sort((a,b) => +(a.type == 42) - +(b.type == 42)).forEach(ef => {
			// GLOBAL BUNDLE: effects aimed at other runners are skipped from this runner's perspective (random gold always applies)
			if (!isTarget(s.perspective, ef.target) && ef.type != SkillType.ActivateRandomGold) return;
			const scaledDuration = this.getScaledDuration(s.skillId, ef) * (this.course.distance / 1000) *
				(s.rarity == SkillRarity.Evolution ? this.modifiers.specialSkillDurationScaling : 1);  // TODO should probably be awakened skills
				                                                                                       // and not just pinks
			const modifier = this.getScaledModifier(s.skillId, ef);
			switch (ef.type) {
			case SkillType.Noop:
				break;
			case SkillType.SpeedUp:
				this.horse.speed = Math.max(this.horse.speed + modifier, 1);
				break;
			case SkillType.StaminaUp:
				this.horse.stamina = Math.max(this.horse.stamina + modifier, 1);
				this.horse.rawStamina = Math.max(this.horse.rawStamina + modifier, 1);
				break;
			case SkillType.PowerUp:
				this.horse.power = Math.max(this.horse.power + modifier, 1);
				this.horse.rawPower = Math.max(this.horse.rawPower + modifier, 1);
				break;
			case SkillType.GutsUp:
				this.horse.guts = Math.max(this.horse.guts + modifier, 1);
				break;
			case SkillType.WisdomUp:
				this.horse.wisdom = Math.max(this.horse.wisdom + modifier, 1);
				break;
			case SkillType.MultiplyStartDelay:
				this.startDelay *= modifier;
				break;
			case SkillType.ExtendKakari:
				if (this.isKakari) this.kakariTimer.t -= modifier;
				break;
			case SkillType.SetStartDelay:
				this.startDelay = modifier;
				break;
			case SkillType.TargetSpeed:
				this.modifiers.targetSpeed.add(modifier);
				this.activeTargetSpeedSkills.push({skillId: s.skillId, perspective: s.perspective, durationTimer: this.getNewTimer(-scaledDuration), modifier});
				break;
			case SkillType.LaneMoveSpeed:
				this.activeLaneSkills.push({skillId: s.skillId, perspective: s.perspective, durationTimer: this.getNewTimer(-scaledDuration), modifier});
				break;
			case SkillType.ChangeTargetLane:
				// "move to the outermost lane" (Dodging Danger)
				this.fixedLane = {skillId: s.skillId, perspective: s.perspective, durationTimer: this.getNewTimer(-scaledDuration), modifier, target: 99};
				break;
			case SkillType.ModifyKakariChance:
				this.modifiers.kakariChance += modifier / 100.0;
				break;
			case SkillType.Accel:
				this.modifiers.accel.add(modifier);
				this.activeAccelSkills.push({skillId: s.skillId, perspective: s.perspective, durationTimer: this.getNewTimer(-scaledDuration), modifier});
				break;
			case SkillType.CurrentSpeed:
			case SkillType.CurrentSpeedWithNaturalDeceleration:
				this.modifiers.currentSpeed.add(modifier);
				this.activeCurrentSpeedSkills.push({
					skillId: s.skillId, perspective: s.perspective, durationTimer: this.getNewTimer(-scaledDuration), modifier,
					naturalDeceleration: ef.type == SkillType.CurrentSpeedWithNaturalDeceleration
				});
				break;
			case SkillType.Recovery:
				if (s.perspective == Perspective.Self && modifier > 0) {
					++this.activateCountHeal;
					++this.activateCountHealThisFrame;
				}
				this.hp.recover(modifier);
				if (this.phase >= 2 && !this.isLastSpurt) {
					this.lastSpurtTransition = -1;  // reset
					this.updateLastSpurtState();
				}
				break;
			case SkillType.ActivateRandomGold:
				this.doActivateRandomGold(s.skillId, modifier, s.perspective);
				break;
			case SkillType.ExtendEvolvedDuration:
				this.modifiers.specialSkillDurationScaling = modifier;
				break;
			}
			applied = true;
		});
		// GLOBAL BUNDLE: only tagged (real) skills feed the activation counters and the used-skill set;
		// engine hooks such as asitame / itidoriarasoi carry no tags.
		if (s.perspective == Perspective.Self && s.tags.length > 0) {
			++this.activateCount[this.phase];
			++this.activateCountThisFrame;
			if (s.tags.some(t => t >= 600 && t < 700)) ++this.activateCountTagGroup6;
			if (this.pos >= 0.5 * this.course.distance) ++this.activateCountLaterHalf;
			this.usedSkills.add(s.skillId);
		}
		if (s.skillId == 'itidoriarasoi') this.isItidoriarasoi = true;
		if (applied) this.onSkillActivate(this, s.skillId, s.perspective, s.alternative);
	}

	/** GLOBAL BUNDLE: game duration-scaling modes. */
	getScaledDuration(skillId: string, ef: SkillEffect): number {
		const base = ef.baseDuration;
		switch (ef.durationScaling) {
		case 1:
			return base;
		case 2:
			return base * (0.8 + this.skillRngs.get(skillId)!.uniform(51) / 62.5);
		case 3: {
			const hp = this.hp.remainingHp();
			let n: number;
			if (hp < 2000) n = 1;
			else if (hp < 2400) n = 1.5;
			else if (hp < 2600) n = 2;
			else if (hp < 2800) n = 2.2;
			else if (hp < 3000) n = 2.5;
			else if (hp < 3200) n = 3;
			else if (hp < 3500) n = 3.5;
			else n = 4;
			return base * n;
		}
		case 4:
			return base + this.skillRngs.get(skillId)!.uniform(4);
		case 5:
			return base * Math.ceil((1 + this.skillRngs.get(skillId)!.uniform(8)) / 2);
		case 7: {
			const hp = this.hp.remainingHp();
			let n: number;
			if (hp < 1500) n = 1;
			else if (hp < 1800) n = 1.5;
			else if (hp < 2000) n = 2;
			else if (hp < 2100) n = 2.5;
			else n = 3;
			return base * n;
		}
		// CMCOMPS: GameTora: each uphill section completed before activation adds 0.5s, up to 4 times
		case 8: {
			const done = this.course.slopes.filter(h => h.slope > 0 && h.start + h.length <= this.pos).length;
			return base + 0.5 * Math.min(4, done);
		}
		case FUNC_SCALING:
			return ef.durationScalingFunc!(this, base, this.skillRngs.get(skillId)!);
		default:
			assert(false, 'unknown duration scaling ' + ef.durationScaling);
			return base;
		}
	}

	/** GLOBAL BUNDLE: game modifier-scaling modes. */
	getScaledModifier(skillId: string, ef: SkillEffect): number {
		const base = ef.modifier;
		switch (ef.modifierScaling) {
		case 1:
			return base;
		case 2:
		case 3:
		case 4:
		case 5:
		case 6:
		case 7:
			return base * 1.2;
		case 8:
		case 9: {
			const roll = this.skillRngs.get(skillId)!.uniform(10);
			const n = roll < 6 ? 0 : roll < 9 ? 0.02 : 0.04;
			return base * n;
		}
		case 10:
			return base * 1.2;
		case 11:
			return base;
		case 12:
			return base * 1.2;
		case 13:
			return base;
		case 14: {
			const count = this.activateCountTagGroup6;
			const n = count < 3 ? 0 : count < 5 ? 1 : count < 6 ? 2 : 3;
			return base * n;
		}
		case 19:
			return base + 0.1 * this.skillRngs.get(skillId)!.uniform(2);
		case 20:
		case 21:
		case 22:
		case 23:
		case 24:
			return base;
		case 25:
			return base * [1, 1.4, 1.8][this.skillRngs.get(skillId)!.uniform(3)];
		case 26:
		case 28:
		case 32:
		// CMCOMPS: same kind (training-scenario tier, 1.0 to 1.2 on GameTora: 27 Cooking Points,
		// 31 Development Points, 37 team rank S), taken at the top tier like the ones above
		case 27:
		case 31:
		case 37:
			return base * 1.2;
		// CMCOMPS: 30 (Circulating Love): 1x to 3x by Love received from fans (GameTora), which the
		// simulator does not track: taken at the top tier like the scenario ones
		case 30:
			return base * 3;
		case 34:
			return base;
		// CMCOMPS: GameTora's effect notes, added to the effect's base value (base here is already the
		// value / 10000 with the unique level, so the bonus goes in as a ratio of the base).
		// 35 (Ashen Trail, base 0.35): +0.1 in Mile races, +0.2 on the Arima Kinen course (Nakayama
		// 2500) with 146,738+ fans (fans are not tracked: taken as met)
		case 35:
			if (this.course.distanceType == 2) return base * (0.45 / 0.35);
			if (this.course.raceTrackId == 10005 && this.course.distance == 2500) return base * (0.55 / 0.35);
			return base;
		// 36 (Peerless Heroine, base 0.45): +0.2 in Medium races
		case 36:
			return this.course.distanceType == 3 ? base * (0.65 / 0.45) : base;
		case FUNC_SCALING:
			return ef.modifierScalingFunc!(this, base, this.skillRngs.get(skillId)!);
		default:
			assert(false, 'unknown modifier scaling ' + ef.modifierScaling);
			return base;
		}
	}

	doActivateRandomGold(skillId: string, ngolds: number, perspective: Perspective) {
		const goldIndices = this.pendingSkills.reduce((acc, skill, i) => {
			if (skill.perspective == perspective && (skill.rarity == SkillRarity.Gold || skill.rarity == SkillRarity.Evolution) && skill.effects.every(ef => ef.type > SkillType.WisdomUp)) acc.push(i);
			return acc;
		}, [] as number[]);
		goldIndices.sort((a,b) => this.pendingSkills[a].skillId.localeCompare(this.pendingSkills[b].skillId));
		for (let i = goldIndices.length; --i >= 0;) {
			const j = this.skillRngs.get(skillId)!.uniform(i + 1);
			[goldIndices[i], goldIndices[j]] = [goldIndices[j], goldIndices[i]];
		}
		for (let i = 0; i < Math.min(ngolds, goldIndices.length); ++i) {
			const s = this.pendingSkills[goldIndices[i]];
			this.activateSkill(s);
			// important: we can't actually remove this from pendingSkills directly, since this function runs inside the loop in
			// processSkillActivations. modifying the pendingSkills array here would mess up that loop. this function used to modify
			// the trigger on the skill itself to ensure it was before this.pos and force it to be cleaned up, but mutating the skill
			// is error-prone and undesirable since it means the same PendingSkill instance can't be used with multiple RaceSolvers.
			// instead, flag the skill later to be removed in processSkillActivations (either later in the loop that called us, or
			// the next time processSkillActivations is called).
			this.pendingRemoval.add(s.skillId + s.perspective);
		}
	}

	// deactivate any skills that haven't finished their durations yet (intended to be called at the end of a simulation, when a skill
	// might have activated towards the end of the race and the race finished before the skill's duration)
	cleanup() {
		const callDeactivateHook = (s: {skillId: string, perspective: Perspective}) => { this.onSkillDeactivate(this, s.skillId, s.perspective); }
		this.activeTargetSpeedSkills.forEach(callDeactivateHook);
		this.activeCurrentSpeedSkills.forEach(callDeactivateHook);
		this.activeAccelSkills.forEach(callDeactivateHook);
		this.activeLaneSkills.forEach(callDeactivateHook);
		if (this.fixedLane) callDeactivateHook(this.fixedLane);
		if (this.isDownhillMode) this.onSkillDeactivate(this, 'downhill', Perspective.Self);
	}
}
