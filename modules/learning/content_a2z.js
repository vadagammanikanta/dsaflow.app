// Single source of truth for the DSA curriculum (split by phase for maintainability).
import { phase0Curriculum } from './curriculum/phase-0.js';
import { phase1Curriculum } from './curriculum/phase-1.js';
import { phase2Curriculum } from './curriculum/phase-2.js';
import { phase3Curriculum } from './curriculum/phase-3.js';
import { phase4Curriculum } from './curriculum/phase-4.js';
import { phase5Curriculum } from './curriculum/phase-5.js';
import { phase6Curriculum } from './curriculum/phase-6.js';
export { roadmapPhases, githubAlgorithmMappings } from './curriculum/roadmap.js';

export const curriculum = [
  ...phase0Curriculum,
  ...phase1Curriculum,
  ...phase2Curriculum,
  ...phase3Curriculum,
  ...phase4Curriculum,
  ...phase5Curriculum,
  ...phase6Curriculum,
];
