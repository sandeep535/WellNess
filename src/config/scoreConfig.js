export const SCORE_CONFIG = [
  {
    min: 0,
    max: 33,
    label: 'High Risk',
    color: '#E53935',
    description: 'Urgent attention required — consult a healthcare professional',
  },
  {
    min: 34,
    max: 66,
    label: 'Medium Risk',
    color: '#FB8C00',
    description: 'Cautionary — consider lifestyle adjustments',
  },
  {
    min: 67,
    max: 100,
    label: 'Low Risk',
    color: '#43A047',
    description: 'Optimal wellness — maintain current lifestyle',
  },
];

export const getScoreBand = score => {
  return (
    SCORE_CONFIG.find(band => score >= band.min && score <= band.max) ||
    SCORE_CONFIG[0]
  );
};

export const TASK_CONFIG = {
  'Low Risk': [
    { id: 't1', title: 'Maintain balanced nutrition daily',          priority: 'low' },
    { id: 't2', title: 'Continue regular physical activity',         priority: 'low' },
    { id: 't3', title: 'Stay hydrated — drink 8 glasses of water',   priority: 'low' },
    { id: 't4', title: 'Practice mindfulness or meditation 10 mins', priority: 'low' },
    { id: 't5', title: 'Sleep 7–8 hours tonight',                    priority: 'low' },
  ],
  'Medium Risk': [
    { id: 't6',  title: 'Reduce salt and processed food intake',     priority: 'medium' },
    { id: 't7',  title: 'Add 30 mins of cardio to your routine',     priority: 'medium' },
    { id: 't8',  title: 'Practice stress management techniques',      priority: 'medium' },
    { id: 't9',  title: 'Monitor BP daily and log readings',          priority: 'medium' },
    { id: 't10', title: 'Limit caffeine and alcohol consumption',     priority: 'medium' },
  ],
  'High Risk': [
    { id: 't11', title: 'Consult a healthcare professional today',    priority: 'high' },
    { id: 't12', title: 'Avoid strenuous physical activity',          priority: 'high' },
    { id: 't13', title: 'Monitor vitals every 4 hours',               priority: 'high' },
    { id: 't14', title: 'Follow prescribed medication schedule',       priority: 'high' },
    { id: 't15', title: 'Drink water and rest immediately',           priority: 'high' },
  ],
};
