import type { ExamDataset } from '../types/pyq';
import { GATE_CS_DATASET } from './gateCsSeed';
import { JEE_MAIN_DATASET } from './jeeMainSeed';

export const SEED_EXAMS: ExamDataset[] = [JEE_MAIN_DATASET, GATE_CS_DATASET];

export function cloneSeedExams(): ExamDataset[] {
  return JSON.parse(JSON.stringify(SEED_EXAMS)) as ExamDataset[];
}
