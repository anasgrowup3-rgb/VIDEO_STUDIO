import { z } from "zod";
import type { Timeline, TimelineClip } from "../timeline/model";
import { TimelineSchema } from "../timeline/model";
import { getStyle } from "../styles/library";
import { getHookRecipe } from "../styles/hooks";

export const ScenePlanInputSchema = z.object({
  script: z.string().trim().min(1, "Введите сценарий.").max(12_000, "Сценарий слишком длинный: максимум 12 000 символов."),
  targetDurationSeconds: z.number().int().min(5, "Минимальная длительность — 5 секунд.").max(600, "Максимальная длительность — 600 секунд."),
  styleId: z.string().min(1),
  hookId: z.string().optional(),
  fps: z.number().int().min(24).max(60).default(30)
}).strict();

export type ScenePlanInput = z.infer<typeof ScenePlanInputSchema>;
export type ScenePurpose = "hook" | "context" | "problem" | "cause" | "consequence" | "turning-point" | "action" | "resolution" | "detail";

export const PlannedSceneSchema = z.object({
  id: z.string().min(1),
  index: z.number().int().positive(),
  purpose: z.string().min(1),
  visualDirection: z.string(),
  cameraDirection: z.string().optional(),
  onScreenText: z.string().max(90),
  narration: z.string().max(2_000),
  durationFrames: z.number().int().positive(),
  durationSeconds: z.number().positive(),
  hook: z.string().optional()
}).strict();

export const ScenePlanSchema = z.object({
  version: z.literal(1),
  provider: z.literal("rules-based"),
  providerLabel: z.literal("Deterministic rules-based planner (not an LLM)"),
  sourceScript: z.string().min(1),
  targetDurationSeconds: z.number().positive(),
  fps: z.number().int().min(24).max(60),
  styleId: z.string().min(1),
  hookId: z.string().optional(),
  createdAt: z.string().datetime(),
  scenes: z.array(PlannedSceneSchema).min(1).max(8)
}).strict().superRefine((plan, ctx) => {
  const total = plan.scenes.reduce((sum, scene) => sum + scene.durationFrames, 0);
  const expected = Math.round(plan.targetDurationSeconds * plan.fps);
  if (Math.abs(total - expected) > Math.max(1, Math.round(plan.fps * 0.1))) {
    ctx.addIssue({ code: "custom", message: "Scene durations do not match the requested target duration." });
  }
  plan.scenes.forEach((scene, index) => {
    if (scene.index !== index + 1) ctx.addIssue({ code: "custom", message: "Scene indexes must be sequential." });
    if (scene.durationSeconds !== scene.durationFrames / plan.fps) ctx.addIssue({ code: "custom", message: "Scene duration seconds must match its frame count." });
  });
});

export type PlannedScene = z.infer<typeof PlannedSceneSchema>;
export type ScenePlan = z.infer<typeof ScenePlanSchema>;

export type PromptScriptDraft = { script: string; provider: "rules-based"; providerLabel: "Deterministic prompt expansion (not an LLM)" };

export function createScriptFromPrompt(rawPrompt: string): PromptScriptDraft {
  const prompt = z.string().trim().min(8, "Опиши ролик хотя бы одной понятной фразой.").max(2_000, "Запрос слишком длинный: максимум 2 000 символов.").parse(rawPrompt);
  const normalized = prompt.toLocaleLowerCase("ru");
  if (/(продуктив|productiv|приложен|app m)/iu.test(normalized)) {
    return { provider: "rules-based", providerLabel: "Deterministic prompt expansion (not an LLM)", script: [
      "Что делает приложение для продуктивности? Оно помогает собрать задачи, планы и полезные инструменты в одном месте.",
      "Кому оно нужно? Тем, кто учится, работает, ведёт проекты или хочет меньше забывать.",
      "Вместо десятка разрозненных заметок можно видеть приоритеты и следующий понятный шаг.",
      "Выбирайте приложение под свою задачу: планирование, привычки, заметки или командная работа.",
      "Больше полезных приложений ищите в нашем Telegram-канале APP M."
    ].join("\n\n") };
  }
  const topic = prompt.replace(/[.!?]+$/u, "").trim();
  return { provider: "rules-based", providerLabel: "Deterministic prompt expansion (not an LLM)", script: [
    "Разберёмся в теме: " + topic + ".",
    "Сначала определим главную идею и почему она важна зрителю.",
    "Затем рассмотрим ключевые детали на конкретных примерах.",
    "В конце соберём вывод и предложим следующий практический шаг."
  ].join("\n\n") };
}

export interface SceneDirectorProvider {
  readonly id: string;
  plan(input: ScenePlanInput): ScenePlan;
}

const PURPOSE_RULES: Array<{ purpose: ScenePurpose; terms: string[]; visual: string }> = [
  { purpose: "problem", terms: ["прокраст", "откладыва", "ленив", "трудно", "сложно", "не могу", "страшно", "боюсь", "устал", "проблем"], visual: "Покажите конкретное препятствие крупным планом; оставьте вокруг героя визуальное пространство и паузу." },
  { purpose: "cause", terms: ["потому", "причин", "страх", "ожидани", "идеальн", "сомнени", "привыч", "почему", "кажется"], visual: "Перейдите от общего плана к детали, которая объясняет внутреннюю причину происходящего." },
  { purpose: "turning-point", terms: ["но", "однако", "реш", "понял", "осозн", "можно", "вместо", "перестань"], visual: "Смените визуальный ритм и направление движения: кадр должен ощущаться как момент решения." },
  { purpose: "consequence", terms: ["время", "теря", "прош", "позже", "завтра", "никогда", "упуска", "цена", "результат"], visual: "Используйте визуальный образ времени или последствий; движение кадра должно подчёркивать потерю импульса." },
  { purpose: "action", terms: ["сделай", "начни", "шаг", "сегодня", "попроб", "открой", "напиши", "выбери", "действ"], visual: "Покажите одно физически понятное действие, снятое близко и без лишних деталей." },
  { purpose: "resolution", terms: ["жизн", "будущ", "смож", "важно", "смысл", "свобод", "измен", "получ"], visual: "Завершите историю открытым, более светлым кадром; оставьте финальному смыслу время прозвучать." }
];

const normalizeUnits = (script: string): string[] => {
  const paragraphs = script.replace(/\r/g, "").split(/\n+/).map((part) => part.trim()).filter(Boolean);
  const units = paragraphs.flatMap((paragraph) => paragraph.match(/[^.!?…]+[.!?…]*|[^.!?…]+$/gu) ?? []).map((part) => part.trim()).filter(Boolean);
  if (units.length >= 2) return units;
  const clauses = script.split(/[,;:—–]+/u).map((part) => part.trim()).filter((part) => part.length >= 12);
  return clauses.length >= 2 ? clauses : [script.trim()];
};

function classifyPurpose(text: string, index: number, total: number): { purpose: ScenePurpose; visual: string } {
  if (index === 0) return { purpose: "hook", visual: "Откройте ролик самым конкретным и интригующим образом из этой фразы; без заставки и логотипа." };
  const normalized = text.toLocaleLowerCase("ru");
  for (const rule of PURPOSE_RULES) {
    if (rule.terms.some((term) => normalized.includes(term))) return { purpose: rule.purpose, visual: rule.visual };
  }
  if (index === total - 1) return { purpose: "resolution", visual: "Завершите историю конкретным выводом из текста и дайте кадру спокойно завершиться." };
  if (index === 1) return { purpose: "context", visual: "Установите контекст через узнаваемую деталь из рассказа, затем расширьте кадр." };
  return { purpose: "detail", visual: "Подберите отдельную визуальную деталь, буквально связанную с этой частью сценария; не повторяйте предыдущую композицию." };
}

const STOP_WORDS = new Set(["это", "как", "что", "когда", "тебя", "тебе", "твой", "твоя", "твою", "просто", "потому", "если", "даже", "чтобы", "который", "которая", "которые", "себя", "свой", "своя", "один", "одного", "каждый", "каждый", "пока", "уже", "ещё", "или", "для", "при", "над", "под", "его", "ему", "она", "они", "оно", "быть", "есть"]);
function extractVisualKeywords(text: string): string[] {
  return [...new Set(text.toLocaleLowerCase("ru").match(/[а-яёa-z0-9-]{4,}/giu) ?? [])]
    .filter((word) => !STOP_WORDS.has(word))
    .slice(0, 3);
}

function conciseText(text: string): string {
  const cleaned = text.replace(/\s+/gu, " ").replace(/^[—–,:;\s]+|[.!?…\s]+$/gu, "").trim();
  if (cleaned.length <= 70) return cleaned;
  const words = cleaned.split(" ");
  let result = "";
  for (const word of words) {
    const next = result ? result + " " + word : word;
    if (next.length > 67) break;
    result = next;
  }
  return (result || cleaned.slice(0, 67)).replace(/[,:;\s]+$/u, "") + "…";
}

function groupUnits(units: string[], count: number): string[] {
  const groups: string[] = [];
  let cursor = 0;
  for (let index = 0; index < count; index++) {
    const remainingGroups = count - index;
    const remainingUnits = units.length - cursor;
    const take = Math.floor(remainingUnits / remainingGroups);
    groups.push(units.slice(cursor, cursor + take).join(" ").trim());
    cursor += take;
  }
  return groups;
}

function allocateFrames(groups: string[], targetFrames: number): number[] {
  const weights = groups.map((group) => Math.max(1, group.split(/\s+/u).length));
  const minimum = groups.length;
  if (targetFrames < minimum) throw new Error("Target duration is too short for the planned scene count.");
  const distributable = targetFrames - minimum;
  const weightTotal = weights.reduce((sum, weight) => sum + weight, 0);
  const raw = weights.map((weight) => distributable * weight / weightTotal);
  const frames = raw.map((value) => 1 + Math.floor(value));
  let remainder = targetFrames - frames.reduce((sum, value) => sum + value, 0);
  const order = raw.map((value, index) => ({ index, fraction: value - Math.floor(value) })).sort((a, b) => b.fraction - a.fraction);
  for (let i = 0; remainder > 0; i++, remainder--) frames[order[i % order.length]!.index]! += 1;
  return frames;
}

export class RulesBasedSceneDirector implements SceneDirectorProvider {
  readonly id = "rules-based";
  plan(raw: ScenePlanInput): ScenePlan {
    const input = ScenePlanInputSchema.parse(raw);
    const style = getStyle(input.styleId);
    if (!style) throw new Error(`Неизвестный стиль: ${input.styleId}`);
    const hook = input.hookId ? getHookRecipe(input.hookId) : undefined;
    if (input.hookId && !hook) throw new Error(`Неизвестный hook recipe: ${input.hookId}`);
    const units = normalizeUnits(input.script);
    const averageShotSeconds = (style.shotDurationRange[0] + style.shotDurationRange[1]) / 2;
    const preferredSceneCount = Math.round(input.targetDurationSeconds / averageShotSeconds);
    const sceneCount = Math.min(8, units.length, Math.max(Math.min(4, units.length), preferredSceneCount));
    const groups = groupUnits(units, sceneCount);
    const fps = input.fps;
    const targetFrames = Math.round(input.targetDurationSeconds * fps);
    const frameCounts = allocateFrames(groups, targetFrames);
    const scenes = groups.map((narration, index) => {
      const classification = classifyPurpose(narration, index, groups.length);
      const sceneHook = index === 0 && hook ? hook.visualDirection : undefined;
      const visualKeywords = extractVisualKeywords(narration);
      const explainerStyle = style.production?.sceneRenderer === "three-d-explainer";
      const cameraDirection = explainerStyle ? ["Общий план студии с героем за рабочим столом.", "Средний план героя и монитора.", "Крупный план предмета или действия на столе.", "Боковой ракурс с плавным приближением."][index % 4] : undefined;
      const visualDirection = [explainerStyle ? "Сохранить одного и того же voxel-персонажа, интерьер студии и палитру между сценами." : undefined, classification.visual, cameraDirection, sceneHook, visualKeywords.length ? `Опорные образы этой реплики: ${visualKeywords.join(", ")}.` : undefined].filter(Boolean).join(" ");
      const durationFrames = frameCounts[index]!;
      return {
        id: `scene-${index + 1}`,
        index: index + 1,
        purpose: classification.purpose,
        visualDirection,
        ...(cameraDirection ? { cameraDirection } : {}),
        onScreenText: conciseText(narration),
        narration,
        durationFrames,
        durationSeconds: durationFrames / fps,
        ...(index === 0 && hook ? { hook: hook.name } : {})
      };
    });
    return ScenePlanSchema.parse({
      version: 1,
      provider: "rules-based",
      providerLabel: "Deterministic rules-based planner (not an LLM)",
      sourceScript: input.script,
      targetDurationSeconds: input.targetDurationSeconds,
      fps,
      styleId: input.styleId,
      ...(hook ? { hookId: hook.id } : {}),
      createdAt: new Date().toISOString(),
      scenes
    });
  }
}

const rulesBasedDirector = new RulesBasedSceneDirector();

export function createScenePlan(input: ScenePlanInput): ScenePlan {
  return rulesBasedDirector.plan(input);
}

export function updatePlannedScene(plan: ScenePlan, sceneId: string, patch: Partial<Pick<PlannedScene, "onScreenText" | "narration" | "durationSeconds" | "visualDirection">>): ScenePlan {
  const parsed = ScenePlanSchema.parse(plan);
  const index = parsed.scenes.findIndex((scene) => scene.id === sceneId);
  if (index < 0) throw new Error(`Scene not found: ${sceneId}`);
  const scenes = parsed.scenes.map((scene, sceneIndex) => sceneIndex === index ? { ...scene, ...patch } : { ...scene });
  if (patch.durationSeconds !== undefined) {
    const requestedFrames = Math.max(1, Math.round(patch.durationSeconds * parsed.fps));
    let delta = requestedFrames - scenes[index]!.durationFrames;
    const others = scenes.map((scene, sceneIndex) => ({ scene, sceneIndex }))
      .filter((entry) => entry.sceneIndex !== index)
      .sort((a, b) => b.scene.durationFrames - a.scene.durationFrames);
    if (delta > 0) {
      for (const entry of others) {
        const take = Math.min(delta, Math.max(0, entry.scene.durationFrames - 1));
        entry.scene.durationFrames -= take;
        delta -= take;
        if (delta === 0) break;
      }
    } else if (delta < 0) {
      if (others.length === 0) throw new Error("Нельзя изменить длительность единственной сцены без изменения длительности ролика.");
      const increase = -delta;
      const perScene = Math.floor(increase / others.length);
      let remainder = increase - perScene * others.length;
      for (const entry of others) {
        entry.scene.durationFrames += perScene + (remainder > 0 ? 1 : 0);
        if (remainder > 0) remainder--;
      }
      delta = 0;
    }
    if (delta !== 0) throw new Error("Изменение длительности слишком велико: в других сценах недостаточно времени.");
    scenes[index]!.durationFrames = requestedFrames;
  }
  const normalized = scenes.map((scene) => ({ ...scene, durationSeconds: scene.durationFrames / parsed.fps }));
  return ScenePlanSchema.parse({ ...parsed, scenes: normalized });
}

export function scenePlanToTimeline(planInput: ScenePlan, timelineInput: Timeline, asset: { id: string; kind: string; durationSeconds?: number; fps?: number }): Timeline {
  const plan = ScenePlanSchema.parse(planInput);
  const timeline = TimelineSchema.parse(timelineInput);
  if (asset.kind !== "video") throw new Error("Для применения Scene Plan нужен загруженный видеофайл.");
  if (plan.scenes.some((scene) => !scene.onScreenText.trim() || !scene.narration.trim() || !scene.visualDirection.trim())) throw new Error("Каждая сцена должна содержать экранный текст, дикторский текст и визуальное направление.");
  if (!/^[^/\\]+$/.test(asset.id) || asset.id === "." || asset.id === "..") throw new Error("Недопустимый assetId исходного видео.");
  if (timeline.fps !== plan.fps) throw new Error(`FPS проекта (${timeline.fps}) не совпадает с FPS Scene Plan (${plan.fps}). Повторно создайте план после импорта исходного видео.`);
  const requiredSeconds = plan.scenes.reduce((sum, scene) => sum + scene.durationSeconds, 0);
  if (typeof asset.durationSeconds !== "number" || asset.durationSeconds + 0.05 < requiredSeconds) {
    throw new Error(`Исходное видео короче Scene Plan: нужно ${requiredSeconds.toFixed(2)} с, доступно ${(asset.durationSeconds ?? 0).toFixed(2)} с. Загрузите более длинное видео.`);
  }
  const videoTrack = timeline.tracks.find((track) => track.kind === "video");
  if (!videoTrack) throw new Error("В проекте отсутствует видеодорожка.");
  let cursor = 0;
  const clips: TimelineClip[] = plan.scenes.map((scene) => {
    const clip: TimelineClip = {
      id: `scene-${scene.index}-${scene.id}`,
      assetId: asset.id,
      kind: "video",
      startFrame: cursor,
      durationFrames: scene.durationFrames,
      sourceStartFrame: cursor,
      volume: 1,
      playbackRate: 1,
      opacity: 1
    };
    cursor += scene.durationFrames;
    return clip;
  });
  const next = {
    ...timeline,
    tracks: timeline.tracks.map((track) => track.id === videoTrack.id
      ? { ...track, clips }
      : track)
  };
  return TimelineSchema.parse(next);
}
