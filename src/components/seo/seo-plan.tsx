"use client";

import { useState } from "react";
import { SEOPlan, PlanAction } from "@/types/seo";
import { CheckCircle2, Circle, Clock, Zap, TrendingUp } from "lucide-react";

interface SEOPlanViewProps {
  plan: SEOPlan;
}

export function SEOPlanView({ plan }: SEOPlanViewProps) {
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());

  const toggleItem = (id: string) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const renderSection = (
    title: string,
    icon: React.ReactNode,
    items: PlanAction[],
    color: string
  ) => {
    if (items.length === 0) return null;
    const completedCount = items.filter((a) => checkedItems.has(a.id)).length;

    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {icon}
            <h3 className="font-semibold text-lg">{title}</h3>
          </div>
          <span className="text-sm text-muted-foreground">
            {completedCount}/{items.length} complété
          </span>
        </div>

        <div className="space-y-2">
          {items.map((action) => {
            const isChecked = checkedItems.has(action.id);
            return (
              <div
                key={action.id}
                className={`flex items-start gap-3 rounded-lg border p-4 cursor-pointer transition-all hover:bg-accent/50 ${
                  isChecked ? "opacity-60 bg-muted/50" : ""
                }`}
                onClick={() => toggleItem(action.id)}
              >
                <button className="mt-0.5 shrink-0">
                  {isChecked ? (
                    <CheckCircle2 className={`h-5 w-5 ${color}`} />
                  ) : (
                    <Circle className="h-5 w-5 text-muted-foreground" />
                  )}
                </button>
                <div className="space-y-1 min-w-0">
                  <h4
                    className={`font-medium text-sm ${
                      isChecked ? "line-through" : ""
                    }`}
                  >
                    {action.title}
                  </h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-line">
                    {action.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {renderSection(
        "Urgent - À corriger immédiatement",
        <Zap className="h-5 w-5 text-red-500" />,
        plan.urgent,
        "text-red-500"
      )}
      {renderSection(
        "Court terme - 1 à 30 jours",
        <Clock className="h-5 w-5 text-yellow-500" />,
        plan.shortTerm,
        "text-yellow-500"
      )}
      {renderSection(
        "Long terme - 30 à 90 jours",
        <TrendingUp className="h-5 w-5 text-blue-500" />,
        plan.longTerm,
        "text-blue-500"
      )}
    </div>
  );
}
