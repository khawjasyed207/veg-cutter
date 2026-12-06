export type VegetableId =
  | 'tomato'
  | 'potato'
  | 'onion'
  | 'carrot'
  | 'mushroom'
  | 'cauliflower'
  | 'ginger';

export type PrepUnit = 'pieces' | 'grams' | 'kilograms' | 'packets';

export interface PrepTask {
  id: string;
  vegetableId: VegetableId;
  name: string;
  activeVerb: string;
  note?: string;
}

export interface VegetableCategory {
  id: VegetableId;
  name: string;
  subtitle: string;
  tasks: PrepTask[];
}

export type TimerStatus = 'idle' | 'running' | 'paused';

export interface TaskTimerState {
  status: TimerStatus;
  startedAtMs: number | null;
  accumulatedMs: number;
  lockedQuantity: string | null;
  lockedUnit: PrepUnit | null;
  lockedTargetSeconds: number | null;
}

export type ResultStatus = 'under' | 'over' | 'on-target' | 'no-target';

export interface PrepAttempt {
  id: string;
  createdAt: number;
  vegetableId: VegetableId;
  vegetableName: string;
  taskId: string;
  taskName: string;
  quantity: number;
  unit: PrepUnit;
  targetSeconds: number | null;
  actualSeconds: number;
  diffSeconds: number | null;
  status: ResultStatus;
  resultText: string;
}

export interface SavedTarget {
  targetSeconds: number;
  updatedAt: number;
}

export interface TaskSelectionPref {
  quantity: string;
  unit: PrepUnit;
}
