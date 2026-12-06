import { EditInterviewSchema, type EditBrief, type EditInterview } from "./domain.js";
import { recommendStyle } from "./styles/library.js";

const DIMENSIONS: Record<EditInterview["aspectRatio"], [number, number]> = {
  "9:16": [1080, 1920], "16:9": [1920, 1080], "1:1": [1080, 1080], "4:5": [1080, 1350]
};

export const INTERVIEW_QUESTIONS = [
  { key: "projectTitle", question: "Как называется проект?", required: true },
  { key: "platform", question: "Где будет опубликовано видео?", required: true },
  { key: "goal", question: "Какую задачу должно решить видео?", required: true },
  { key: "audience", question: "Для кого это видео?", required: true },
  { key: "targetDurationSeconds", question: "Какова желаемая длительность в секундах?", required: true },
  { key: "aspectRatio", question: "Какой формат кадра нужен?", required: true },
  { key: "tone", question: "Какое настроение и визуальный характер нужны?", required: true },
  { key: "pacing", question: "Какой темп монтажа предпочитаете?", required: true },
  { key: "captions", question: "Нужны ли субтитры?", required: true },
  { key: "music", question: "Какой источник музыки использовать?", required: true },
  { key: "language", question: "На каком языке речь и субтитры?", required: true },
  { key: "mustKeep", question: "Какие моменты обязательно сохранить?", required: false },
  { key: "mustAvoid", question: "Что нельзя показывать или использовать?", required: false },
  { key: "references", question: "Есть ли референсы или ссылки на стиль?", required: false }
] as const;

export function createEditBrief(raw: unknown): EditBrief {
  const answers = EditInterviewSchema.parse(raw);
  const style = recommendStyle({ tone: answers.tone, pacing: answers.pacing, goal: answers.goal });
  const [outputWidth, outputHeight] = DIMENSIONS[answers.aspectRatio];
  return { ...answers, styleId: style.id, outputWidth, outputHeight, fps: 30 };
}