/* Handoff Overlap — MIT. All times are processed locally. */
(function () {
  "use strict";
  const MIN = 60000;
  function dayStart(date) {
    const match = /^(20\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.exec(date);
    if (!match) throw new Error("Choose a UTC date from 2000 through 2099.");
    const time = Date.UTC(+match[1], +match[2] - 1, +match[3]);
    if (new Date(time).toISOString().slice(0, 10) !== date) throw new Error("Choose a real calendar date.");
    return time;
  }
  function wallMinute(val) {
    if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(val)) throw new Error("Enter valid start and end times.");
    return +val.slice(0, 2) * 60 + +val.slice(3);
  }
  function isWorking(minute, start, end) {
    return start < end ? minute >= start && minute < end : minute >= start || minute < end;
  }
  function zoneClock(zone) {
    // Permit IANA names and UTC; reject offset-only strings accepted by some engines.
    if (!/^(?:UTC|[A-Za-z][A-Za-z0-9_.+-]*(?:\/[A-Za-z0-9_.+-]+)+)$/i.test(zone)) {
      throw new Error("Use an IANA time zone such as Africa/Lusaka or America/New_York.");
    }
    let format;
    try {
      format = new Intl.DateTimeFormat("en-GB", {
        timeZone: zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
        numberingSystem: "latn", timeZoneName: "longOffset"
      });
    } catch {
      throw new Error("Unsupported time zone: " + zone);
    }
    return (ms) => {
      const parts = {};
      for (const p of format.formatToParts(ms)) parts[p.type] = p.value;
      return { minute: +parts.hour * 60 + +parts.minute, offset: parts.timeZoneName };
    };
  }
  function overlap({ date, zones, schedules }) {
    const start = dayStart(date);
    const hours = schedules.map(({ start, end }) => {
      const a = wallMinute(start), b = wallMinute(end);
      if (a === b) throw new Error("Start and end must differ; equal times are ambiguous.");
      return [a, b];
    });
    const clocks = zones.map(zoneClock);
    const windows = [], offsetChanges = [new Set(), new Set()];
    const tracks = [[], [], []]; // A working, B working, both working.
    const open = [null, null, null];
    let total = 0;
    for (let t = 0; t <= 1440; t++) {
      const inDay = t < 1440;
      const local = inDay ? clocks.map(clock => clock(start + t * MIN)) : [];
      const active = local.map(({ minute, offset }, i) => {
        offsetChanges[i].add(offset);
        return isWorking(minute, ...hours[i]);
      });
      const states = inDay ? [...active, active[0] && active[1]] : [false, false, false];
      for (let i = 0; i < states.length; i++) {
        if (states[i] && open[i] === null) open[i] = t;
        if (!states[i] && open[i] !== null) {
          const from = open[i];
          tracks[i].push([from, t]);
          if (i === 2) {
            total += t - from;
            windows.push({ from: start + from * MIN, to: start + t * MIN, minutes: t - from });
          }
          open[i] = null;
        }
      }
    }
    return { windows, total, tracks, offsets: offsetChanges.map(set => [...set]) };
  }
  function utcSlot({ from, to }) {
    return new Date(from).toISOString().slice(0, 16).replace("T", " ") + " to " +
      new Date(to).toISOString().slice(0, 16).replace("T", " ") + " UTC";
  }
  const api = { overlap, utcSlot };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.Handoff = api;
})();
