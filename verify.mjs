#!/usr/bin/env node
// Checks one godot-check run against what it should have found.
//
//   node verify.mjs <case> <json report> <step outcome: success|failure>
//
// Exit 1 if anything is not as expected; each expectation is printed.
import { existsSync, readFileSync } from "node:fs";

const [name, jsonPath, outcome] = process.argv.slice(2);
let failures = 0;
function expect(ok, what) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${what}`);
  if (!ok) failures++;
}
const report = existsSync(jsonPath || "") ? JSON.parse(readFileSync(jsonPath, "utf8")) : null;
expect(report !== null, `a JSON report at ${jsonPath}`);
if (!report) process.exit(1);
const has = (check, severity, file, line) => report.findings.some((f) => f.check === check && f.severity === severity && f.file.endsWith(file) && (line === undefined || f.line === line));
const states = Object.fromEntries(Object.entries(report.checks).map(([id, c]) => [id, c.state]));
console.log(`  ${name}: result ${report.result}, counts ${JSON.stringify(report.counts)}, Godot ${report.godot}, edition ${report.edition}`);
console.log(`  ${name}: checks ${JSON.stringify(states)}`);

switch (name) {
  case "broken": {
    expect(outcome === "failure" && report.result === "failed", "the step fails (problems found)");
    expect(Object.values(states).every((s) => s === "ran"), "all 10 checks ran");
    expect(has("broken_references", "error", "main.tscn", 4), "broken_references: missing.png at main.tscn:4");
    expect(has("uid", "error", "dup_a.tscn") && has("uid", "error", "dup_b.tscn"), "uid: two scenes with one UID");
    expect(has("file_name_case", "error", "player.tscn", 3), "file_name_case: res://art/hero.png for Art/Hero.png at player.tscn:3");
    expect(has("scripts", "error", "bad.gd", 4), "scripts: parse error at bad.gd:4");
    expect(has("gdscript_warnings", "warning", "warn.gd"), "gdscript_warnings: warnings in warn.gd");
    expect(has("export_presets", "error", "export_presets.cfg"), "export_presets: password / missing file");
    expect(has("circular_dependencies", "error", "a.tscn") || has("circular_dependencies", "error", "b.tscn"), "circular_dependencies: scenes/a.tscn <-> scenes/b.tscn");
    expect(has("scene_complexity", "warning", "heavy.tscn"), "scene_complexity: heavy.tscn over max_nodes=20");
    expect(has("unused_resources", "info", "unused.png"), "unused_resources: unused.png");
    expect(has("tests", "error", "test/test_math.gd"), "tests: the GUT test that fails on purpose");
    expect(/^2 tests, 1 passed$/.test(report.checks.tests.note ?? ""), `tests: note "2 tests, 1 passed" (${report.checks.tests.note})`);
    break;
  }
  case "off": {
    expect(outcome === "success" && report.result === "passed", "the step passes");
    expect(Object.values(states).every((s) => s === "off"), "every check is off");
    expect(report.findings.length === 0, "no findings");
    break;
  }
  case "sound": {
    expect(outcome === "success" && report.result === "passed", "the step passes");
    expect(report.counts.error === 0 && report.counts.warning === 0, `no errors or warnings ${JSON.stringify(report.findings.filter((f) => f.severity !== "info").slice(0, 5))}`);
    expect(/^1 tests, 1 passed$/.test(report.checks.tests.note ?? ""), `tests: GUT ran (${report.checks.tests.note})`);
    break;
  }
  case "gdunit": {
    expect(outcome === "success" && report.result === "passed", "the step passes");
    expect((report.checks.tests.note ?? "").includes("gdUnit4"), `tests: points to gdUnit4-action (${report.checks.tests.note})`);
    break;
  }
  default:
    expect(false, `known case (${name})`);
}
process.exit(failures === 0 ? 0 : 1);
