(() => {
  "use strict";
  const el = id => document.getElementById(id);
  const form = el("planner"), date = el("date"), error = el("error");
  const output = el("output"), slots = el("slots"), status = el("copy-status");
  const element = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  date.value = new Date().toISOString().slice(0, 10);
  const duration = n => [Math.floor(n / 60) && Math.floor(n / 60) + "h", n % 60 && n % 60 + "m"].filter(Boolean).join(" ");
  function render() {
    status.textContent = "";
    const zones = ["A", "B"].map(key => el("zone" + key).value.trim());
    const schedules = ["A", "B"].map(key => ({ start: el("start" + key).value, end: el("end" + key).value }));
    try {
      const result = window.Handoff.overlap({ date: date.value, zones, schedules });
      error.hidden = true;
      el("headline").textContent = result.total ? duration(result.total) + " shared time" : "No shared time";
      el("offsets").textContent = zones.map((z,i) => z + ": " + result.offsets[i].join(" → ")).join(" • ");
      const lines = result.windows.map(window.Handoff.utcSlot);
      slots.replaceChildren(...lines.map((line,i) => element("li", line + " (" + duration(result.windows[i].minutes) + ")")));
      el("tracks").replaceChildren(...result.tracks.map((ranges,i) => {
        const row = element("div", ""), rail = element("div", "");
        row.className = "trackRow"; rail.className = "track";
        row.append(element("span", ["Team A","Team B","Shared"][i]), rail);
        for (const [from,to] of ranges) {
          const segment = element("i", "");
          segment.style.left = from / 14.4 + "%"; segment.style.width = (to - from) / 14.4 + "%";
          rail.append(segment);
        }
        return row;
      }));
      slots.hidden = !lines.length; output.value = lines.join("\n");
      el("copy-area").hidden = !lines.length; el("result").hidden = false;
    } catch (err) {
      error.textContent = err.message; error.hidden = false; el("result").hidden = true;
    }
  }
  form.addEventListener("submit", event => { event.preventDefault(); render(); });
  form.addEventListener("input", () => { el("result").hidden = true; error.hidden = true; });
  el("example").addEventListener("click", () => {
    for (const [id, value] of Object.entries({
      date:"2026-11-01", zoneA:"America/New_York", startA:"01:15", endA:"01:45",
      zoneB:"UTC", startB:"04:00", endB:"09:00"
    })) el(id).value = value;
    render();
  });
  el("copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(output.value); status.textContent = "Copied."; }
    catch { output.focus(); output.select(); status.textContent = "Text selected. Use your device’s Copy command."; }
  });
  render();
})();
