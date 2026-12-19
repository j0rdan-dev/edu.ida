import assert from 'node:assert/strict';
import { buildGrade4 } from './grade4.mjs';
import { buildGrade5 } from './grade5.mjs';
import { buildVisualGrade4 } from './visual-grade4.mjs';
import { buildVisualGrade5 } from './visual-grade5.mjs';

// Preserve 100 existing questions in each grade, across twenty original families.
// The remaining half is replaced by problems that require geometric diagrams.
const retainedFamilies = {
  4: [
    '01-bottling', '02-shortage-surplus', '03-equal-balances', '04-heads-and-legs',
    '05-mother-daughter-ages', '06-grandfather-future-ages', '07-consecutive-odd-numbers',
    '08-page-numbering', '09-rounding-maximum', '10-reversed-two-digit-number',
    '11-inverse-parentheses', '12-two-act-performance', '13-declining-production',
    '14-sequential-fraction-spending', '15-fractions-of-whole-route',
    '17-temperature-intervals', '24-three-bus-transfer', '25-apples-and-empty-crate',
    '26-benches-and-seating', '37-weekly-course-calendar',
  ],
  5: [
    'digit-extremes', 'equal-money-remainders', 'competition-score',
    'three-number-products', 'seven-consecutive-integers', 'production-percentage',
    'common-remainders', 'chickens-and-rabbits', 'fishing-fractions',
    'sum-and-fourfold-relation', 'fixed-end-digits', 'backwards-candies',
    'delete-digits-in-order', 'quarterly-plant-growth', 'six-digit-palindrome',
    'five-classroom-counts', 'book-page-numbering', 'fruit-balance',
    'two-taps-in-stages', 'father-child-ages',
  ],
};

export function buildCompetitionPool(grade) {
  assert.ok(grade === 4 || grade === 5);
  const original = grade === 4 ? buildGrade4() : buildGrade5();
  const retained = original.filter(q => retainedFamilies[grade].includes(q.family));
  const visual = grade === 4 ? buildVisualGrade4() : buildVisualGrade5();
  assert.equal(retained.length, 100, 'Exactly half of the previous questions are retained');
  assert.ok(retained.every(q => !q.visual), 'Retained half contains text problems');
  assert.equal(visual.length, 100, 'Exactly 100 new visual geometry problems');
  assert.ok(visual.every(q => q.visual && q.imageAlt), 'Every replacement needs its diagram');
  assert.equal(new Set(visual.map(q => q.visual)).size, 100, 'Every replacement has a distinct diagram');
  assert.ok(new Set(visual.map(q => q.family)).size >= 15, 'Visual problems cover at least fifteen families');
  const oldPrompts = new Set(original.map(q => q.prompt));
  assert.ok(visual.every(q => !oldPrompts.has(q.prompt)), 'Replacement questions are new');
  return [...retained, ...visual];
}
