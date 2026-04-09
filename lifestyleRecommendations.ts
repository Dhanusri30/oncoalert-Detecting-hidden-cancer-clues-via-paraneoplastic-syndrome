import type { RiskLevel } from '@/types/patient';

export interface LifestyleSection {
  title: string;
  icon: 'activity' | 'apple';
  items: string[];
}

export function getLifestyleRecommendations(
  riskLevel: RiskLevel,
  symptoms: string[]
): LifestyleSection[] {
  const symptomsLower = symptoms.map(s => s.toLowerCase());
  const hasFatigue = symptomsLower.some(s => s.includes('fatigue'));
  const hasWeightLoss = symptomsLower.some(s => s.includes('weight loss'));
  const hasPain = symptomsLower.some(s => s.includes('pain'));
  const hasAppetiteLoss = symptomsLower.some(s => s.includes('appetite'));
  const hasNightSweats = symptomsLower.some(s => s.includes('night sweat'));
  const hasFever = symptomsLower.some(s => s.includes('fever'));

  // --- Physical Activity & Habits ---
  const activityItems: string[] = [];

  if (hasFatigue) {
    activityItems.push('Start with gentle 10–15 minute walks and gradually increase to 20–30 minutes daily.');
    activityItems.push('Prioritize rest and aim for 8–9 hours of quality sleep each night.');
  } else {
    activityItems.push('Engage in daily walking for 20–30 minutes to maintain cardiovascular health.');
  }

  if (hasPain) {
    activityItems.push('Try light stretching or gentle yoga to ease tension and improve flexibility.');
    activityItems.push('Avoid high-impact activities; consult a physiotherapist if pain persists.');
  } else {
    activityItems.push('Incorporate light stretching or yoga into your morning routine.');
  }

  activityItems.push('Avoid prolonged sitting — take a short walk or stretch every hour.');
  activityItems.push('Practice stress management techniques such as deep breathing or meditation for 5–10 minutes daily.');

  if (riskLevel === 'high') {
    activityItems.push('Avoid smoking and limit alcohol intake to support your immune system.');
    activityItems.push('Consider keeping a daily wellness journal to track energy levels and mood.');
  } else if (riskLevel === 'moderate') {
    activityItems.push('Reduce or eliminate smoking and limit alcohol to support overall wellness.');
  }

  if (hasNightSweats || hasFever) {
    activityItems.push('Stay in a cool, well-ventilated environment and wear breathable clothing.');
    activityItems.push('Keep hydrated — drink water frequently throughout the day.');
  }

  activityItems.push('Aim for 7–8 hours of uninterrupted sleep in a dark, quiet room.');

  // --- Diet & Nutrition ---
  const dietItems: string[] = [];

  dietItems.push('Eat a colorful variety of fruits and vegetables rich in antioxidants (berries, leafy greens, carrots).');
  dietItems.push('Include whole grains and fiber-rich foods like oats, brown rice, and whole wheat bread.');
  dietItems.push('Stay well-hydrated — aim for 8 glasses of water daily.');

  if (hasWeightLoss || hasAppetiteLoss) {
    dietItems.push('Focus on calorie-dense, nutritious foods: nuts, avocados, cheese, and smoothies.');
    dietItems.push('Eat smaller, frequent meals (5–6 per day) instead of 3 large ones to maintain calorie intake.');
    dietItems.push('Add protein-rich foods like eggs, lentils, yogurt, and lean meats to each meal.');
  } else {
    dietItems.push('Include protein-rich foods at each meal: pulses, nuts, dairy, eggs, or lean meats.');
  }

  if (hasFatigue) {
    dietItems.push('Choose iron-rich foods like spinach, beans, and fortified cereals to combat fatigue.');
    dietItems.push('Include vitamin C sources (citrus fruits, bell peppers) to aid iron absorption.');
  }

  dietItems.push('Reduce highly processed foods, excess sugar, and deep-fried items.');

  if (riskLevel === 'high') {
    dietItems.push('Prioritize anti-inflammatory foods: turmeric, green tea, fatty fish (salmon, sardines), and walnuts.');
    dietItems.push('Consider limiting red and processed meats; opt for plant-based protein alternatives.');
  } else if (riskLevel === 'moderate') {
    dietItems.push('Include anti-inflammatory foods like green tea, turmeric, and omega-3 rich fish.');
  }

  dietItems.push('Limit sugary drinks and opt for herbal teas, lemon water, or coconut water.');

  return [
    { title: 'Physical Activity & Habits', icon: 'activity', items: activityItems },
    { title: 'Diet & Nutrition', icon: 'apple', items: dietItems },
  ];
}
