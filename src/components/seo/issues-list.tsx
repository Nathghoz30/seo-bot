"use client";

import { SEOIssue } from "@/types/seo";
import { AlertTriangle, AlertCircle, Info } from "lucide-react";

interface IssuesListProps {
  issues: SEOIssue[];
}

export function IssuesList({ issues }: IssuesListProps) {
  const getIcon = (category: SEOIssue["category"]) => {
    switch (category) {
      case "critical":
        return <AlertCircle className="h-5 w-5 text-red-500 shrink-0" />;
      case "warning":
        return <AlertTriangle className="h-5 w-5 text-yellow-500 shrink-0" />;
      case "info":
        return <Info className="h-5 w-5 text-blue-500 shrink-0" />;
    }
  };

  const getBgColor = (category: SEOIssue["category"]) => {
    switch (category) {
      case "critical":
        return "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30";
      case "warning":
        return "border-yellow-200 bg-yellow-50 dark:border-yellow-900 dark:bg-yellow-950/30";
      case "info":
        return "border-blue-200 bg-blue-50 dark:border-blue-900 dark:bg-blue-950/30";
    }
  };

  const criticalCount = issues.filter((i) => i.category === "critical").length;
  const warningCount = issues.filter((i) => i.category === "warning").length;
  const infoCount = issues.filter((i) => i.category === "info").length;

  return (
    <div className="space-y-4">
      <div className="flex gap-4 text-sm">
        {criticalCount > 0 && (
          <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
            <AlertCircle className="h-4 w-4" />
            {criticalCount} critique{criticalCount > 1 ? "s" : ""}
          </span>
        )}
        {warningCount > 0 && (
          <span className="flex items-center gap-1 text-yellow-600 dark:text-yellow-400">
            <AlertTriangle className="h-4 w-4" />
            {warningCount} avertissement{warningCount > 1 ? "s" : ""}
          </span>
        )}
        {infoCount > 0 && (
          <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
            <Info className="h-4 w-4" />
            {infoCount} info{infoCount > 1 ? "s" : ""}
          </span>
        )}
      </div>

      <div className="space-y-3">
        {issues.map((issue) => (
          <div
            key={issue.id}
            className={`rounded-lg border p-4 ${getBgColor(issue.category)}`}
          >
            <div className="flex items-start gap-3">
              {getIcon(issue.category)}
              <div className="space-y-1 min-w-0">
                <h4 className="font-semibold text-sm">{issue.title}</h4>
                <p className="text-sm text-muted-foreground">
                  {issue.description}
                </p>
                <div className="mt-2 rounded-md bg-background/80 p-3 text-sm">
                  <span className="font-medium text-green-700 dark:text-green-400">
                    Solution :{" "}
                  </span>
                  {issue.fix}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
