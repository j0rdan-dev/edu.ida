import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const EPSILON = 1e-7;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const cross = (a, b) => a[0] * b[1] - a[1] * b[0];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const length = v => Math.hypot(...v);
const distance = (a, b) => length(sub(a, b));
const pointKey = p => `${p[0]},${p[1]}`;
function point(value) {
  if (!Array.isArray(value) || value.length !== 2 || !value.every(Number.isFinite)) throw new TypeError('Points must be finite [x,y] coordinates.');
  return value.map(n => { const rounded = Math.round(n * 1e9) / 1e9; return Object.is(rounded, -0) ? 0 : rounded; });
}
function normalizeSegments(segments) {
  return Array.from(segments, segment => {
    if (!Array.isArray(segment) || segment.length !== 2) throw new TypeError('Segments must contain two points.');
    return [point(segment[0]), point(segment[1])];
  });
}
const onLine = (a, b, p) => Math.abs(cross(sub(b, a), sub(p, a))) <= EPSILON * Math.max(1, distance(a, b));
const noncollinear = (a, b, c) => Math.abs(cross(sub(b, a), sub(c, a))) > EPSILON * Math.max(1, distance(a, b), distance(a, c));

// Merge all collinear drawn intervals; a side may span several adjacent segments.
function coveredBySegments(a, b, segments) {
  const direction = sub(b, a), squaredLength = dot(direction, direction);
  if (squaredLength <= EPSILON ** 2) return false;
  const intervals = [], tolerance = EPSILON / Math.sqrt(squaredLength);
  for (const [start, end] of segments) {
    if (distance(start, end) <= EPSILON || !onLine(a, b, start) || !onLine(a, b, end)) continue;
    let first = dot(sub(start, a), direction) / squaredLength;
    let last = dot(sub(end, a), direction) / squaredLength;
    if (first > last) [first, last] = [last, first];
    first = Math.max(0, first); last = Math.min(1, last);
    if (last >= first - tolerance) intervals.push([first, last]);
  }
  intervals.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  let until = 0;
  for (const [start, end] of intervals) {
    if (start > until + tolerance) return false;
    until = Math.max(until, end);
    if (until >= 1 - tolerance) return true;
  }
  return false;
}
export function segmentCovered(a, b, segments) { return coveredBySegments(point(a), point(b), normalizeSegments(segments)); }
function intersection([a, b], [c, d]) {
  const r = sub(b, a), s = sub(d, c), denominator = cross(r, s);
  if (length(r) <= EPSILON || length(s) <= EPSILON || Math.abs(denominator) <= EPSILON * Math.max(1, length(r), length(s))) return null;
  const diff = sub(c, a), t = cross(diff, s) / denominator, u = cross(diff, r) / denominator;
  if (t < -EPSILON / length(r) || t > 1 + EPSILON / length(r) || u < -EPSILON / length(s) || u > 1 + EPSILON / length(s)) return null;
  const clamped = Math.min(1, Math.max(0, t));
  return point([a[0] + clamped * r[0], a[1] + clamped * r[1]]);
}

/** Enumerate complete triangle/rectangle/square boundaries in every orientation. */
export function analyzeSegments(rawSegments, additionalPoints = []) {
  const segments = normalizeSegments(rawSegments), points = [], known = new Map();
  function add(candidate) {
    const p = point(candidate), key = pointKey(p);
    if (known.has(key)) return;
    const existing = points.find(other => distance(other, p) <= EPSILON * 2);
    if (existing) { known.set(key, existing); return; }
    points.push(p); known.set(key, p);
  }
  for (const [a, b] of segments) { add(a); add(b); }
  for (const p of additionalPoints) add(p);
  for (let i = 0; i < segments.length; i++) for (let j = i + 1; j < segments.length; j++) {
    const p = intersection(segments[i], segments[j]); if (p) add(p);
  }
  points.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const n = points.length, covered = Array.from({ length: n }, () => new Uint8Array(n));
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) covered[i][j] = covered[j][i] = Number(coveredBySegments(points[i], points[j], segments));
  const triangles = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (!covered[i][j]) continue;
    for (let k = j + 1; k < n; k++) if (covered[i][k] && covered[j][k] && noncollinear(points[i], points[j], points[k])) triangles.push([points[i], points[j], points[k]]);
  }
  const index = new Map(points.map((p, i) => [pointKey(p), i]));
  function find(candidate) {
    const p = point(candidate), exact = index.get(pointKey(p));
    return exact !== undefined ? exact : points.findIndex(other => distance(other, p) <= EPSILON * 4);
  }
  const rectangles = [], squares = [], rectangleKeys = new Set();
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (!covered[i][j]) continue;
    const first = sub(points[j], points[i]), firstLength = length(first);
    for (let k = j + 1; k < n; k++) {
      if (!covered[i][k]) continue;
      const second = sub(points[k], points[i]), secondLength = length(second);
      if (Math.abs(dot(first, second)) > EPSILON * Math.max(1, firstLength * secondLength)) continue;
      const opposite = find([points[j][0] + points[k][0] - points[i][0], points[j][1] + points[k][1] - points[i][1]]);
      if (opposite < 0 || opposite === i || opposite === j || opposite === k || !covered[j][opposite] || !covered[k][opposite]) continue;
      const key = [i, j, k, opposite].sort((a, b) => a - b).join(',');
      if (rectangleKeys.has(key)) continue;
      rectangleKeys.add(key);
      const corners = [points[i], points[j], points[opposite], points[k]];
      rectangles.push(corners);
      if (Math.abs(firstLength - secondLength) <= EPSILON * Math.max(1, firstLength, secondLength)) squares.push(corners);
    }
  }
  return { points, triangles, rectangles, squares, segments };
}
export function shoelaceArea(rawPolygon) {
  const polygon = Array.from(rawPolygon, point);
  return Math.abs(polygon.reduce((total, p, i) => total + cross(p, polygon[(i + 1) % polygon.length]), 0)) / 2;
}
export function polygonPerimeter(rawPolygon) {
  const polygon = Array.from(rawPolygon, point);
  return polygon.length < 2 ? 0 : polygon.reduce((total, p, i) => total + distance(p, polygon[(i + 1) % polygon.length]), 0);
}
export function unitCellStats(rawCells) {
  const byKey = new Map();
  for (const raw of rawCells) {
    const cell = point(raw);
    if (!cell.every(Number.isInteger)) throw new TypeError('Cell coordinates must be integers.');
    byKey.set(pointKey(cell), cell);
  }
  const cells = [...byKey.values()].sort((a, b) => a[0] - b[0] || a[1] - b[1]), boundarySegments = [];
  for (const [x, y] of cells) {
    const edges = [
      [[x, y - 1], [[x, y], [x + 1, y]]],
      [[x + 1, y], [[x + 1, y], [x + 1, y + 1]]],
      [[x, y + 1], [[x + 1, y + 1], [x, y + 1]]],
      [[x - 1, y], [[x, y + 1], [x, y]]],
    ];
    for (const [neighbor, edge] of edges) if (!byKey.has(pointKey(neighbor))) boundarySegments.push(edge);
  }
  return { cells, area: cells.length, perimeter: boundarySegments.length, boundarySegments };
}

// A clipped-corner square with both orthogonal and diagonal subdivisions.
// This benchmark catches missing tilted figures and unlabelled intersections.
export function clippedOctagonSegments(dense = true) {
  const segments = [
    [[1,0],[3,0]], [[0,1],[4,1]], [[0,2],[4,2]], [[0,3],[4,3]], [[1,4],[3,4]],
    [[0,1],[0,3]], [[1,0],[1,4]], [[2,0],[2,4]], [[3,0],[3,4]], [[4,1],[4,3]],
    [[0,1],[1,0]], [[0,3],[3,0]], [[1,4],[4,1]], [[3,4],[4,3]],
    [[0,3],[1,4]], [[0,1],[3,4]], [[1,0],[4,3]], [[3,0],[4,1]],
  ];
  return dense ? segments : segments.filter((_, i) => i !== 2 && i !== 7);
}
export function runGeometrySmokeChecks() {
  const square = analyzeSegments([[[0,0],[2,0]],[[2,0],[2,2]],[[2,2],[0,2]],[[0,2],[0,0]],[[0,0],[2,2]],[[0,2],[2,0]]]);
  assert.equal(square.points.length, 5); assert.equal(square.triangles.length, 8);
  assert.equal(square.rectangles.length, 1); assert.equal(square.squares.length, 1);
  const gridSegments = [];
  for (let k = 0; k <= 2; k++) gridSegments.push([[0,k],[2,k]], [[k,0],[k,2]]);
  const grid = analyzeSegments(gridSegments);
  assert.equal(grid.points.length, 9); assert.equal(grid.rectangles.length, 9); assert.equal(grid.squares.length, 5);
  const rotated = analyzeSegments([[[0,0],[4,2]],[[4,2],[3,4]],[[3,4],[-1,2]],[[-1,2],[0,0]]]);
  assert.equal(rotated.rectangles.length, 1); assert.equal(rotated.squares.length, 0); assert.equal(shoelaceArea(rotated.rectangles[0]), 10);
  assert.equal(segmentCovered([0,0],[3,0],[[[0,0],[1,0]],[[1,0],[2,0]],[[1.5,0],[3,0]]]), true);
  assert.equal(segmentCovered([0,0],[3,0],[[[0,0],[1,0]],[[1.1,0],[3,0]]]), false);
  const shape = unitCellStats([[0,0],[1,0],[0,1],[0,0]]);
  assert.equal(shape.area, 3); assert.equal(shape.perimeter, 8);
  assert.equal(polygonPerimeter([[0,0],[3,0],[3,4]]), 12);
  const medians = analyzeSegments([[[0,0],[6,0]],[[6,0],[0,6]],[[0,6],[0,0]],[[0,0],[3,3]],[[6,0],[0,3]],[[0,6],[3,0]]]);
  assert.equal(medians.triangles.length, 16);
  const dense = analyzeSegments(clippedOctagonSegments());
  assert.equal(dense.points.length, 21); assert.equal(dense.triangles.length, 76);
  assert.equal(dense.rectangles.length, 62); assert.equal(dense.squares.length, 22);
  const sparse = analyzeSegments(clippedOctagonSegments(false));
  assert.equal(sparse.points.length, 16); assert.equal(sparse.triangles.length, 52);
  assert.equal(sparse.rectangles.length - sparse.squares.length, 16);
  const ring = unitCellStats(Array.from({length:9}, (_, i) => [i % 3, Math.floor(i / 3)]).filter(([x, y]) => x !== 1 || y !== 1));
  assert.equal(ring.area, 8); assert.equal(ring.perimeter, 16);
  assert.equal(analyzeSegments(ring.boundarySegments).squares.length, 2);
  return true;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runGeometrySmokeChecks(); console.log('Geometry smoke checks passed.');
}
