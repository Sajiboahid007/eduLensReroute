import type { Level, Topic, TopicInfo } from '../types';

export const TOPICS: Record<Topic, TopicInfo> = {
  web: {
    id: 'web',
    label: 'Web development',
    keywords: ['web', 'website', 'html', 'css', 'javascript', 'frontend', 'portfolio', 'react', 'app'],
  },
  robotics: {
    id: 'robotics',
    label: 'Robotics',
    keywords: ['robot', 'robotics', 'arduino', 'electronics', 'sensor', 'circuit', 'hardware', 'drone'],
  },
  data: {
    id: 'data',
    label: 'Data science',
    keywords: ['data', 'statistics', 'stats', 'python', 'chart', 'spreadsheet', 'excel', 'analysis', 'ai', 'machine learning'],
  },
  design: {
    id: 'design',
    label: 'UI design',
    keywords: ['design', 'figma', 'ui', 'ux', 'drawing', 'art', 'sketch', 'colour', 'color', 'typography'],
  },
  business: {
    id: 'business',
    label: 'Business',
    keywords: ['business', 'shop', 'store', 'money', 'marketing', 'sales', 'sell', 'finance', 'startup', 'entrepreneur', 'accounting', 'commerce'],
  },
  biology: {
    id: 'biology',
    label: 'Biology',
    keywords: ['biology', 'science', 'medical', 'medicine', 'doctor', 'health', 'clinic', 'nurse', 'chemistry', 'lab', 'nature', 'environment'],
  },
  music: {
    id: 'music',
    label: 'Music',
    keywords: ['music', 'band', 'guitar', 'piano', 'song', 'singing', 'sing', 'choir', 'drums', 'violin'],
  },
  writing: {
    id: 'writing',
    label: 'Writing',
    keywords: ['writing', 'write', 'essay', 'story', 'blog', 'magazine', 'journalism', 'poetry', 'poem', 'english', 'debate'],
  },
};

export const LEVEL_ORDER: Record<Level, number> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
};

export const HOUR_OPTIONS: readonly number[] = [2, 4, 6, 8, 10, 12];

/** Weekly hours a student can enter, from the picker or a typed note. */
export const MIN_WEEKLY_HOURS = 1;
export const MAX_WEEKLY_HOURS = 20;
