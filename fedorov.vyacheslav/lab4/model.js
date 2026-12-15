export class Event {
  constructor(id, title, participants, date) {
    this.id = id;
    this.title = title;
    if (Array.isArray(participants)) {
      this.participants = [...participants];
      this.date = date;
    } else {
      this.participants = [];
      this.date = participants;
    }
  }

  addParticipant(name) {
    if (!this.participants.includes(name)) {
      this.participants.push(name);
    }
    return this;
  }

  removeParticipant(name) {
    const index = this.participants.indexOf(name);
    if (index !== -1) {
      this.participants.splice(index, 1);
    }
    return this;
  }

  get participantCount() {
    return this.participants.length;
  }
}

export function groupEventsByDate(events) {
  const groups = {};
  for (const event of events) {
    if (!groups[event.date]) {
      groups[event.date] = [];
    }
    groups[event.date].push(event);
  }
  return groups;
}

export function uniqueParticipants(events) {
  const names = new Set();
  for (const event of events) {
    for (const name of event.participants) {
      names.add(name);
    }
  }
  return [...names];
}

export function groupByParticipantCount(events) {
  const groups = {};
  for (const event of events) {
    const count = event.participantCount;
    if (!groups[count]) {
      groups[count] = [];
    }
    groups[count].push(event);
  }
  return groups;
}

export function eventsWithParticipant(events, name) {
  return events.filter((event) => event.participants.includes(name));
}

export function eventsInMonth(events, month) {
  return events.filter((event) => {
    const date = new Date(event.date);
    return date.getMonth() + 1 === Number(month);
  });
}
