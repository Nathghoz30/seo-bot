"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CrawlResult } from "@/types/seo";
import { Monitor, Smartphone } from "lucide-react";

interface SerpSimulatorProps {
  crawl: CrawlResult;
}

export function SerpSimulator({ crawl }: SerpSimulatorProps) {
  const [title, setTitle] = useState(crawl.title || "");
  const [description, setDescription] = useState(crawl.metaDescription || "");
  const [displayUrl, setDisplayUrl] = useState(crawl.url || "");
  const [view, setView] = useState<"desktop" | "mobile">("desktop");

  const titleLength = title.length;
  const descLength = description.length;

  const titleStatus =
    titleLength === 0
      ? "missing"
      : titleLength < 30
        ? "short"
        : titleLength <= 60
          ? "good"
          : "long";

  const descStatus =
    descLength === 0
      ? "missing"
      : descLength < 120
        ? "short"
        : descLength <= 160
          ? "good"
          : "long";

  const statusColor = (s: string) => {
    switch (s) {
      case "good":
        return "bg-green-500";
      case "short":
        return "bg-yellow-500";
      case "long":
        return "bg-red-500";
      default:
        return "bg-gray-400";
    }
  };

  const statusLabel = (s: string) => {
    switch (s) {
      case "good":
        return "Optimal";
      case "short":
        return "Trop court";
      case "long":
        return "Trop long";
      default:
        return "Manquant";
    }
  };

  // Tronquer comme Google le ferait
  const truncatedTitle =
    title.length > 60 ? title.slice(0, 57) + "..." : title || "Titre de la page";
  const truncatedDesc =
    description.length > 160
      ? description.slice(0, 157) + "..."
      : description || "Aucune meta description définie. Google affichera un extrait du contenu de la page à la place.";

  // Formatter l'URL comme Google
  const formatUrl = (url: string) => {
    try {
      const u = new URL(url.startsWith("http") ? url : `https://${url}`);
      return `${u.hostname}${u.pathname === "/" ? "" : u.pathname}`;
    } catch {
      return url;
    }
  };

  const breadcrumbUrl = formatUrl(displayUrl);

  return (
    <div className="space-y-6">
      {/* Éditeur */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="serp-title">Meta Title</Label>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${statusColor(titleStatus)}`}
                />
                <span className="text-xs text-muted-foreground">
                  {titleLength}/60 — {statusLabel(titleStatus)}
                </span>
              </div>
            </div>
            <Input
              id="serp-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titre de votre page"
              maxLength={100}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="serp-desc">Meta Description</Label>
              <div className="flex items-center gap-2">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${statusColor(descStatus)}`}
                />
                <span className="text-xs text-muted-foreground">
                  {descLength}/160 — {statusLabel(descStatus)}
                </span>
              </div>
            </div>
            <Textarea
              id="serp-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description de votre page"
              rows={3}
              maxLength={300}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="serp-url">URL affichée</Label>
            <Input
              id="serp-url"
              value={displayUrl}
              onChange={(e) => setDisplayUrl(e.target.value)}
              placeholder="https://example.com/page"
            />
          </div>
        </div>

        {/* Conseils */}
        <Card className="bg-muted/30">
          <CardContent className="pt-6 space-y-3">
            <h4 className="font-semibold text-sm">Conseils d&apos;optimisation</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${titleLength >= 30 && titleLength <= 60 ? "bg-green-500" : "bg-yellow-500"}`} />
                <span>
                  <strong>Title :</strong> 30-60 caractères. Inclure le mot-clé
                  principal au début.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${descLength >= 120 && descLength <= 160 ? "bg-green-500" : "bg-yellow-500"}`} />
                <span>
                  <strong>Description :</strong> 120-160 caractères. Inclure un
                  appel à l&apos;action et les mots-clés.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-2 w-2 rounded-full shrink-0 bg-blue-500" />
                <span>
                  <strong>URL :</strong> Courte, descriptive, avec des mots-clés
                  séparés par des tirets.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-2 w-2 rounded-full shrink-0 bg-blue-500" />
                <span>
                  <strong>Astuce :</strong> Google peut réécrire votre title/description
                  s&apos;il les juge non pertinents.
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Toggle Desktop/Mobile */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setView("desktop")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition ${
            view === "desktop"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          <Monitor className="h-4 w-4" />
          Desktop
        </button>
        <button
          onClick={() => setView("mobile")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition ${
            view === "mobile"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          <Smartphone className="h-4 w-4" />
          Mobile
        </button>
      </div>

      {/* Preview Google */}
      <div
        className={`bg-white dark:bg-zinc-950 border rounded-lg p-6 ${view === "mobile" ? "max-w-sm" : "max-w-2xl"}`}
      >
        <p className="text-xs text-muted-foreground mb-4 uppercase tracking-wider">
          Aperçu Google {view === "mobile" ? "Mobile" : "Desktop"}
        </p>

        {/* Résultat Google */}
        <div className="space-y-1">
          {/* URL + favicon */}
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold text-muted-foreground">
              {breadcrumbUrl.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm text-[#202124] dark:text-zinc-300">
                {breadcrumbUrl.split("/")[0]}
              </p>
              <p className="text-xs text-[#4d5156] dark:text-zinc-500">
                {breadcrumbUrl}
              </p>
            </div>
          </div>

          {/* Title */}
          <h3
            className={`text-[#1a0dab] dark:text-blue-400 hover:underline cursor-pointer leading-snug ${
              view === "mobile" ? "text-lg" : "text-xl"
            }`}
          >
            {truncatedTitle}
          </h3>

          {/* Description */}
          <p
            className={`text-[#4d5156] dark:text-zinc-400 leading-relaxed ${
              view === "mobile" ? "text-xs" : "text-sm"
            }`}
          >
            {truncatedDesc}
          </p>
        </div>
      </div>

      {/* Barres de progression visuelles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span>Pixel Width Title (~{Math.round(titleLength * 7.5)}px)</span>
            <span>Max: ~580px</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                titleLength * 7.5 > 580 ? "bg-red-500" : titleLength * 7.5 > 400 ? "bg-green-500" : "bg-yellow-500"
              }`}
              style={{ width: `${Math.min(100, (titleLength * 7.5 / 580) * 100)}%` }}
            />
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span>Pixel Width Desc (~{Math.round(descLength * 5.5)}px)</span>
            <span>Max: ~920px</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                descLength * 5.5 > 920 ? "bg-red-500" : descLength * 5.5 > 650 ? "bg-green-500" : "bg-yellow-500"
              }`}
              style={{ width: `${Math.min(100, (descLength * 5.5 / 920) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Badges récap */}
      <div className="flex flex-wrap gap-2">
        <Badge variant={titleStatus === "good" ? "default" : "destructive"}>
          Title: {titleLength} car.
        </Badge>
        <Badge variant={descStatus === "good" ? "default" : "destructive"}>
          Description: {descLength} car.
        </Badge>
        <Badge variant="outline">URL: {breadcrumbUrl.length} car.</Badge>
      </div>
    </div>
  );
}
