export class Event {
  constructor(id, title, participants, date) {
    this.id = id;
    this.title = title;
    this.participants = [...participants];
    this.date = date;
  }

  get participantCount() {
    return this.participants.length;
  }

  addParticipant(name) {
    if (!this.participants.includes(name)) {
      this.participants.push(name);
    }
  }

  removeParticipant(name) {
    this.participants = this.participants.filter((item) => item !== name);
  }
}

function toDateKey(date) {
  if (date instanceof Date) {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${month}-${day}`;
  }
  return date;
}

export function groupEventsByDate(events) {
  return Object.groupBy(events, (item) => toDateKey(item.date));
}

export function getUniqueParticipants(events) {
  return [...new Set(events.flatMap((item) => item.participants))];
}

export function groupEventsByParticipantCount(events) {
  return Object.groupBy(events, (item) => item.participantCount);
}

export function findEventsByParticipant(events, name) {
  return events.filter((item) => item.participants.includes(name));
}

export function findEventsByMonth(events, month) {
  return events.filter(
    (item) => Number(toDateKey(item.date).split('-')[1]) === month,
  );
}
