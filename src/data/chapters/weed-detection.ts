import type { Chapter } from './types';

export const weedDetection: Chapter = {
  id:          'weed-detection',
  number:      ' ',
  name:        'Weed',
  composition: 'video-center',
  bg:          'navy',
  label:       'Vision · Work · 2023–24',
  title:       'Weed Detection',
  role:        '',
  tech:        'YOLOv8 · Jetson Nano · Escarda Technologies · Berlin',
  body:        '92% detection accuracy on a field robot. 40% reduction in herbicide use. Deployed in Brandenburg, Germany.',
  metric:      '%',
  stats: [
    { value: '92%', label: 'accuracy' },
    { value: '40%', label: 'less chemicals' },
  ],
  demo:        true,
};
