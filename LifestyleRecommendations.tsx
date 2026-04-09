import { Dumbbell, Apple, Leaf, Footprints, Moon, Droplets, UtensilsCrossed, Heart, CheckCircle2 } from 'lucide-react';
import { getLifestyleRecommendations } from '@/lib/lifestyleRecommendations';
import type { RiskLevel } from '@/types/patient';

interface Props {
  riskLevel: RiskLevel;
  symptoms: string[];
  recommendations: string[];
}

export default function LifestyleRecommendations({ riskLevel, symptoms, recommendations }: Props) {
  const sections = getLifestyleRecommendations(riskLevel, symptoms);
  const activitySection = sections.find(s => s.icon === 'activity');
  const dietSection = sections.find(s => s.icon === 'apple');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Two-column layout: Recommendations + Lifestyle */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT: Recommendations */}
        <div className="bg-wellness-check rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-xl bg-card flex items-center justify-center shadow-sm">
              <CheckCircle2 className="text-wellness-check-accent" size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Recommendations</h2>
              <p className="text-[11px] text-muted-foreground">Key actions based on your assessment</p>
            </div>
          </div>
          <div className="space-y-2.5">
            {recommendations.map((rec, i) => (
              <div
                key={i}
                className="flex items-start gap-3 bg-card/70 backdrop-blur-sm rounded-xl px-4 py-3 border border-border/50 shadow-sm"
              >
                <div className="w-6 h-6 rounded-lg bg-wellness-check-accent/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle2 size={13} className="text-wellness-check-accent" />
                </div>
                <p className="text-sm text-foreground leading-relaxed">{rec}</p>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Lifestyle Header + Summary */}
        <div className="space-y-6">
          {/* Section Branding */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent flex items-center justify-center shadow-sm">
              <Heart className="text-primary" size={18} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-foreground">Lifestyle & Diet Guidance</h2>
              <p className="text-[11px] text-muted-foreground">Personalized based on your symptoms and risk level</p>
            </div>
          </div>

          {/* Physical Activity Card */}
          {activitySection && (
            <div className="bg-wellness-activity rounded-2xl border border-border p-6 shadow-sm">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-card flex items-center justify-center shadow-sm">
                  <Dumbbell className="text-wellness-activity-accent" size={15} />
                </div>
                <h3 className="text-sm font-semibold text-foreground">{activitySection.title}</h3>
              </div>
              <ul className="space-y-2">
                {activitySection.items.map((item, i) => {
                  const Icon = getActivityIcon(item);
                  return (
                    <li key={i} className="flex items-start gap-2.5 bg-card/50 backdrop-blur-sm rounded-lg px-3 py-2.5 border border-border/30">
                      <Icon size={14} className="text-wellness-activity-accent mt-0.5 flex-shrink-0" />
                      <span className="text-[13px] text-foreground leading-relaxed">{item}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Diet & Nutrition — full width */}
      {dietSection && (
        <div className="bg-wellness-diet rounded-2xl border border-border p-6 shadow-sm">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-xl bg-card flex items-center justify-center shadow-sm">
              <Apple className="text-wellness-diet-accent" size={17} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-foreground">{dietSection.title}</h3>
              <p className="text-[11px] text-muted-foreground">Balanced nutrition for immunity and wellness</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {dietSection.items.map((item, i) => {
              const Icon = getDietIcon(item);
              return (
                <div key={i} className="flex items-start gap-2.5 bg-card/50 backdrop-blur-sm rounded-lg px-3.5 py-2.5 border border-border/30">
                  <Icon size={14} className="text-wellness-diet-accent mt-0.5 flex-shrink-0" />
                  <span className="text-[13px] text-foreground leading-relaxed">{item}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="rounded-xl bg-wellness-warn border border-border px-5 py-3.5 flex items-start gap-3">
        <span className="text-wellness-warn-accent text-base mt-0.5">⚠️</span>
        <p className="text-xs text-muted-foreground leading-relaxed">
          These recommendations are for <strong className="text-foreground font-medium">general wellness and awareness only</strong> and do not replace professional medical advice. Please consult your healthcare provider before making significant changes to your lifestyle or diet.
        </p>
      </div>
    </div>
  );
}

function getActivityIcon(text: string) {
  const t = text.toLowerCase();
  if (t.includes('walk') || t.includes('sitting')) return Footprints;
  if (t.includes('sleep') || t.includes('rest')) return Moon;
  if (t.includes('hydrat') || t.includes('water')) return Droplets;
  return Leaf;
}

function getDietIcon(text: string) {
  const t = text.toLowerCase();
  if (t.includes('hydrat') || t.includes('water') || t.includes('drink')) return Droplets;
  if (t.includes('protein') || t.includes('meat') || t.includes('egg')) return UtensilsCrossed;
  if (t.includes('fruit') || t.includes('vegetable') || t.includes('berry')) return Apple;
  return Leaf;
}
