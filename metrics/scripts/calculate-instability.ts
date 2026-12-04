import fs from "fs";

const graph = JSON.parse(
  fs.readFileSync("metrics/dependency-graph.json", "utf8"),
);

const modules = new Map();

// Initialize every module
for (const m of graph.modules) {
  modules.set(m.source, {
    dependencies: new Set(),
    dependents: new Set(),
  });
}

// Build dependency relationships
for (const m of graph.modules) {
  const source = m.source;

  for (const dependency of m.dependencies) {
    const target = dependency.resolved;

    if (!target) {
      continue;
    }

    if (!modules.has(target)) {
      continue;
    }

    modules.get(source).dependencies.add(target);
    modules.get(target).dependents.add(source);
  }
}

// Calculate instability
const results = [];

for (const [file, data] of modules) {
  const ce = data.dependencies.size;
  const ca = data.dependents.size;

  const instability = ce + ca === 0 ? 0 : ce / (ce + ca);

  results.push({
    file,
    ca,
    ce,
    instability,
  });
}

// Sort by instability
results.sort((a, b) => b.instability - a.instability);

// Aggregate statistics
const instabilityValues = results.map((result) => result.instability);

const average =
  instabilityValues.reduce((sum, value) => sum + value, 0) /
  instabilityValues.length;

const sortedValues = [...instabilityValues].sort((a, b) => a - b);

const middle = Math.floor(sortedValues.length / 2);

const median =
  sortedValues.length % 2 === 0
    ? (sortedValues[middle - 1] + sortedValues[middle]) / 2
    : sortedValues[middle];

const greaterThan08 = results.filter(
  (result) => result.instability > 0.8,
).length;

const lessThan02 = results.filter((result) => result.instability < 0.2).length;

// Output
console.log("\n=== Instability Metrics ===\n");

console.log(`Files analyzed: ${results.length}`);
console.log(`Average I:       ${average.toFixed(3)}`);
console.log(`Median I:        ${median.toFixed(3)}`);
console.log(`# files I > 0.8: ${greaterThan08}`);
console.log(`# files I < 0.2: ${lessThan02}`);

console.log("\n=== Per-File Instability ===\n");

console.table(
  results.map((result) => ({
    File: result.file,
    Ca: result.ca,
    Ce: result.ce,
    I: result.instability.toFixed(3),
  })),
);
