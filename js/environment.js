import { rand } from "./utils.js";

export function updateEnvironment(env, t) {
  const season = (Math.sin(t * 0.15) + 1) / 2;
  const windAngle = t * 0.6 + Math.sin(t * 0.2);
  const windStrength = 0.15 + Math.sin(t * 0.35) * 0.08 + rand(-0.03, 0.03);
  env.season = season;
  env.windAngle = windAngle;
  env.windStrength = windStrength;
  env.windX = Math.cos(windAngle) * windStrength;
  env.windY = Math.sin(windAngle) * windStrength;
}
