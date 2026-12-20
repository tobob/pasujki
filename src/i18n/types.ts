import type { GroupId, PlaceId } from '../game/item-attributes';
import type { ColorId, ItemId, ShapeId, TextureId } from '../game/types';

export const LANGS = ['pl', 'en', 'de', 'fr', 'it', 'es', 'pt', 'nl', 'sv', 'tr', 'ja', 'zh', 'uk', 'cs', 'sk', 'ro', 'hu'] as const;
export type Lang = (typeof LANGS)[number];

/** UI strings (parents' area, parental gate, buttons). Same keys in every language. */
export type UiStrings = {
  play: string;
  map: string;
  parents: string;
  /** Heading of the grown-ups' language picker (the languages themselves are shown in their own names). */
  languageTitle: string;
  start: string;
  back: string;
  exit: string;
  next: string;
  bravo: string;
  gateTitle: string;
  gateHold: string;
  gateHoldButton: string;
  gateQuestion: (a: string, b: string) => string;
  music: string;
  sounds: string;
  hints: string;
  hintsDetail: string;
  unlockAll: string;
  unlockAllDetail: string;
  reset: string;
  resetTitle: string;
  resetBody: string;
  cancel: string;
  resetConfirm: string;
  aboutTitle: string;
  about: string;
  worldsTitle: string;
  worlds: string;
  soundTitle: string;
  soundNote: string;
  safetyTitle: string;
  safety: string;
  version: string;
  /** Grown-ups' area bottom buttons and the one-time "Do you like Pasujki?" card. `store` = 'App Store' | 'Google Play'. */
  rateApp: (store: string) => string;
  rateShort: (store: string) => string;
  feedbackButton: string;
  linksNote: string;
  moreTitle: string;
  moreYoutube: string;
  moreSite: string;
  moreNote: string;
  /** Grown-ups' "On our website" (support, privacy, terms on pastelki.club) and the notice before any web page opens. */
  siteTitle: string;
  siteSupport: string;
  sitePrivacy: string;
  siteTerms: string;
  leaveTitle: string;
  leaveIos: (url: string) => string;
  leaveAndroid: (url: string) => string;
  open: string;
  /** Grown-ups' "Check for updates" (Bob 2026-12-18): the same notice in store wording, then this app's store page. */
  siteUpdate: string;
  storeTitle: string;
  storeIos: (url: string) => string;
  storeAndroid: (url: string) => string;
  likeTitle: string;
  likeYes: string;
  likeNo: string;
  notNow: string;
  noTitle: string;
  noBody: string;
  tellUs: string;
};

export type Section = { heading?: string; body: string };
export type Policy = { title: string; sections: Section[] };

/**
 * Builds the optional hint line for languages that have no pre-generated hint on the Round
 * (everything except pl/en). Mirrors hintFor()/freeHint() in src/game/levels.ts. Item-dependent
 * lines are functions so each language can handle its own articles / cases.
 */
export type HintPack = {
  // rule-based (graded) rounds
  isColor: (c: ColorId) => string; //            "What is red?"
  looksLike: (s: ShapeId) => string; //           "What looks like a circle?"
  texture: Record<TextureId, string>;
  shadow: [string, string, string];
  weather: Record<'sun' | 'raindrop' | 'cloud' | 'snowflake', string>;
  same: (i: ItemId) => string; //                 "Where is the same cat?"
  food: (i: ItemId) => string; //                 "Who likes the cheese?"
  home: (i: ItemId) => string; //                 "Where does the bee live?"
  baby: Record<'chick' | 'kitten' | 'puppy' | 'lamb' | 'calf' | 'duckling', string>; // "Where is the chick's mummy?"
  pair: (i: ItemId) => string; //                 "What goes with the sock?"
  bigger: (i: ItemId) => string; //               "What is bigger than the cat?"
  smaller: (i: ItemId) => string; //              "What is smaller than the horse?"
  kind: Record<GroupId, string>; //               "Who else is an animal?"
  place: Record<PlaceId, string>; //              "What else is in the kitchen?"
  // free ("make-believe") rounds
  likesColor: (c: ColorId) => string; //          "Who likes red?"
  suitsColor: (c: ColorId) => string; //          "Who suits red?"
  freeTexture: Partial<Record<TextureId, string>>;
  getsShape: (s: ShapeId) => string; //           "Who gets a circle?"
  eat: (i: ItemId) => string; //                  "What would the dinosaur eat?"
  live: [string, string, string];
  wear: [string, string, string];
  play: [string, string, string];
  suits: string; //                               "Who does this suit?"
  wants: (i: ItemId) => string; //                "Who wants the apple?"
  give: string; //                                "Who will you give it to?"
};

export type Locale = {
  /** Name of the language in itself (site language switcher). */
  name: string;
  strings: UiStrings;
  /** Number words 0–9 for the parental gate question. */
  numbers: [string, string, string, string, string, string, string, string, string, string];
  /** World titles by world id and level titles by level id. pl/en omit them: levels.ts holds the source text. */
  worlds?: Record<number, string>;
  levels?: Record<string, string>;
  /**
   * pl: null (hint_pl is pre-generated on every Round). en: shown as hint_en, but its pack is also
   * used to tell which line variant a round uses (and check-i18n verifies it reproduces hint_en).
   */
  hints: HintPack | null;
  privacy: Policy;
};

/** The "How to play" guide (the ? on the start screen): general tips, then one card per world, in WORLDS order. */
export type Guide = {
  title: string;
  intro: string;
  /** Short general tips (how to play, a mistake, playing together). */
  basics: { title: string; body: string }[];
  worldsTitle: string;
  /** One entry per world (same order and length as WORLDS): what the child does, and how a grown-up can help. */
  worlds: { what: string; tip: string }[];
  /** Label above the grown-up's tip on a world card. */
  tipLabel: string;
};
