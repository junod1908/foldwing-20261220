export function gatePoints(clearance) {
  return Math.round(180 + Math.max(0, clearance) * 0.7);
}

export function landingBonus(quality) {
  return Math.round(Math.max(0, quality) * 8);
}

export function sortieRank(score, damage, fuel) {
  const totalDamage = Object.values(damage).reduce((sum, value) => sum + value, 0);
  if (score > 800 && totalDamage < 20 && fuel > 10) return 'GOLD';
  return score > 450 ? 'SILVER' : 'BRONZE';
}
