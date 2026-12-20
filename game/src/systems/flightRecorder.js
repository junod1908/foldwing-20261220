import { recorderEvent } from '../data/recorderEvents.js';

export function createRecorder() {
  const events = [];
  const max = 24;

  function add(time, message, type = 'system', details = {}) {
    const event = recorderEvent(type, time, message, details);
    events.unshift(event);
    if (events.length > max) events.length = max;
    return event;
  }

  function lines(limit = max) {
    return events.slice(0, limit).map((event) => `${event.time.toFixed(1)}  ${event.message}`);
  }

  function byType(type) {
    return events.filter((event) => event.type === type);
  }

  function latest(type = null) {
    return type ? events.find((event) => event.type === type) : events[0];
  }

  function clear() {
    events.length = 0;
  }

  function summary() {
    return events.reduce((counts, event) => {
      counts[event.type] = (counts[event.type] || 0) + 1;
      return counts;
    }, {});
  }

  return {
    events,
    max,
    add,
    lines,
    byType,
    latest,
    clear,
    summary,
  };
}
