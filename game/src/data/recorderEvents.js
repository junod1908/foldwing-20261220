export const RECORDER_EVENT_TYPES = {
  gateApproach: { label: 'GATE APPROACH', color: '#e7c66f', priority: 2 },
  gatePass: { label: 'GATE CLEAR', color: '#82bca4', priority: 3 },
  gateStrike: { label: 'IMPACT', color: '#e6765c', priority: 5 },
  climb: { label: 'CLIMB', color: '#82bca4', priority: 3 },
  stall: { label: 'STALL', color: '#e6765c', priority: 5 },
  damage: { label: 'DAMAGE', color: '#e7c66f', priority: 4 },
  system: { label: 'SYSTEM', color: '#a6c5b6', priority: 2 },
  landing: { label: 'LANDING', color: '#e7c66f', priority: 4 },
  win: { label: 'SORTIE WON', color: '#82bca4', priority: 5 },
  failure: { label: 'SORTIE LOST', color: '#e6765c', priority: 6 },
};

export function recorderEvent(type, time, message, details = {}) {
  const definition = RECORDER_EVENT_TYPES[type] || RECORDER_EVENT_TYPES.system;
  return {
    type: RECORDER_EVENT_TYPES[type] ? type : 'system',
    label: definition.label,
    color: definition.color,
    priority: definition.priority,
    time,
    message,
    details,
  };
}
