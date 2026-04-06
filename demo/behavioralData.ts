import { BehavioralContext } from '../src/types/context';

export const GUEST_BEHAVIORAL_CONTEXT: BehavioralContext = {
  current_zone: 'pool',
  top_zones_by_dwell: [
    { zone: 'pool', dwell_minutes: 180 },
    { zone: 'spa', dwell_minutes: 45 },
  ],
  recent_activity: 'Swimming and sunbathing',
  inferred_preferences: ['water activities', 'relaxation', 'tropical experiences'],
  segment: 'leisure_relaxation',
};
