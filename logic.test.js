"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const { overlap, utcSlot } = require("./logic.js");
function run(date,zones,...hours) {
  const schedules = hours.map(([start,end])=>({start,end}));
  const r=overlap({date,zones,schedules});
  return {...r,labels:r.windows.map(utcSlot)};
}
const utc=["UTC","UTC"], ny=["America/New_York","UTC"];
test("normal winter overlap",()=>{const r=run("2026-12-17",["Africa/Lusaka","America/New_York"],["09:00","17:00"],["09:00","17:00"]);assert.deepEqual([r.total,r.labels],[60,["2026-12-17 14:00 to 2026-12-17 15:00 UTC"]]);});
test("overnight clips at both edges of UTC reference date",()=>{const r=run("2026-12-17",utc,["23:00","02:00"],["23:30","00:30"]);assert.deepEqual(r.labels,["2026-12-17 00:00 to 2026-12-17 00:30 UTC","2026-12-17 23:30 to 2026-12-18 00:00 UTC"]);});
test("spring-forward hour contributes no elapsed time",()=>{const r=run("2026-03-08",ny,["01:00","04:00"],["00:00","12:00"]);assert.equal(r.total,120);assert.equal(r.offsets[0].length,2);});
test("fall-back returns two identical local intervals at distinct UTC instants",()=>{const r=run("2026-11-01",ny,["01:15","01:45"],["04:00","09:00"]);assert.deepEqual(r.labels,["2026-11-01 05:15 to 2026-11-01 05:45 UTC","2026-11-01 06:15 to 2026-11-01 06:45 UTC"]);});
test("fractional offset and exclusive end",()=>{assert.equal(run("2026-12-17",["Asia/Kathmandu","UTC"],["09:00","10:00"],["03:00","04:00"]).total,45);assert.equal(run("2026-12-17",utc,["09:00","10:00"],["10:00","11:00"]).total,0);});
test("rejects impossible dates, unsupported zones and equal times",()=>{const a=["09:00","17:00"];assert.throws(()=>run("2026-02-30",utc,a,a),/real calendar/);assert.throws(()=>run("2026-12-17",["Not/AZone","UTC"],a,a),/Unsupported time zone/);assert.throws(()=>run("2026-12-17",utc,["09:00","09:00"],a),/must differ/);});
