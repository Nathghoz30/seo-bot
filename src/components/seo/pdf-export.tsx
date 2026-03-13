"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Loader2, Building2 } from "lucide-react";
import { AnalysisResult } from "@/types/seo";

interface PDFExportProps {
  result: AnalysisResult;
}

export function PDFExport({ result }: PDFExportProps) {
  const [companyName, setCompanyName] = useState("");
  const [companyUrl, setCompanyUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const generatePDF = async () => {
    setLoading(true);

    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF();
      const brandName = companyName || "SEOBot";
      const pageWidth = doc.internal.pageSize.getWidth();

      // === PAGE 1: Cover ===
      doc.setFillColor(26, 26, 46);
      doc.rect(0, 0, pageWidth, 297, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(32);
      doc.text(brandName, pageWidth / 2, 60, { align: "center" });

      doc.setFontSize(14);
      doc.setTextColor(180, 180, 200);
      doc.text("Rapport d'Audit SEO", pageWidth / 2, 80, { align: "center" });

      doc.setFontSize(16);
      doc.setTextColor(255, 255, 255);
      doc.text(result.crawl.url, pageWidth / 2, 110, { align: "center" });

      // Score circle (simplified)
      const scoreColor =
        result.score.overall >= 80
          ? [34, 197, 94]
          : result.score.overall >= 60
            ? [234, 179, 8]
            : [239, 68, 68];

      doc.setDrawColor(scoreColor[0], scoreColor[1], scoreColor[2]);
      doc.setLineWidth(3);
      doc.circle(pageWidth / 2, 160, 30);
      doc.setFontSize(28);
      doc.setTextColor(scoreColor[0], scoreColor[1], scoreColor[2]);
      doc.text(String(result.score.overall), pageWidth / 2, 165, {
        align: "center",
      });
      doc.setFontSize(10);
      doc.setTextColor(180, 180, 200);
      doc.text("/100", pageWidth / 2, 175, { align: "center" });

      doc.setFontSize(10);
      doc.setTextColor(120, 120, 140);
      doc.text(
        `Généré le ${new Date().toLocaleDateString("fr-FR")}`,
        pageWidth / 2,
        220,
        { align: "center" }
      );

      if (companyUrl) {
        doc.text(companyUrl, pageWidth / 2, 230, { align: "center" });
      }

      // === PAGE 2: Scores détaillés ===
      doc.addPage();
      doc.setTextColor(30, 30, 30);
      doc.setFontSize(20);
      doc.text("Scores détaillés", 14, 25);

      doc.setDrawColor(230, 230, 230);
      doc.line(14, 30, pageWidth - 14, 30);

      autoTable(doc, {
        startY: 40,
        head: [["Catégorie", "Score", "Note"]],
        body: [
          [
            "Score Global",
            `${result.score.overall}/100`,
            getGrade(result.score.overall),
          ],
          [
            "Technique",
            `${result.score.categories.technical}/100`,
            getGrade(result.score.categories.technical),
          ],
          [
            "Contenu",
            `${result.score.categories.content}/100`,
            getGrade(result.score.categories.content),
          ],
          [
            "On-Page",
            `${result.score.categories.onPage}/100`,
            getGrade(result.score.categories.onPage),
          ],
          [
            "Performance",
            `${result.score.categories.performance}/100`,
            getGrade(result.score.categories.performance),
          ],
        ],
        theme: "grid",
        headStyles: { fillColor: [26, 26, 46] },
        styles: { fontSize: 11 },
      });

      // === PAGE 3: Problèmes ===
      doc.addPage();
      doc.setFontSize(20);
      doc.text("Problèmes détectés", 14, 25);
      doc.line(14, 30, pageWidth - 14, 30);

      const issueRows = result.score.issues.map((issue) => [
        issue.category === "critical"
          ? "CRITIQUE"
          : issue.category === "warning"
            ? "ATTENTION"
            : "INFO",
        issue.title,
        issue.fix.slice(0, 100) + (issue.fix.length > 100 ? "..." : ""),
      ]);

      autoTable(doc, {
        startY: 40,
        head: [["Sévérité", "Problème", "Solution"]],
        body: issueRows,
        theme: "grid",
        headStyles: { fillColor: [26, 26, 46] },
        styles: { fontSize: 9, cellPadding: 4 },
        columnStyles: {
          0: { cellWidth: 25 },
          1: { cellWidth: 55 },
          2: { cellWidth: "auto" },
        },
      });

      // === PAGE 4: Mots-clés ===
      doc.addPage();
      doc.setFontSize(20);
      doc.text("Mots-clés recommandés", 14, 25);
      doc.line(14, 30, pageWidth - 14, 30);

      const keywordRows = result.keywords.map((kw) => [
        kw.keyword,
        `${kw.relevance}%`,
        kw.difficulty === "easy"
          ? "Facile"
          : kw.difficulty === "medium"
            ? "Moyen"
            : "Difficile",
        kw.type === "long-tail" ? "Longue traîne" : "Courte traîne",
      ]);

      autoTable(doc, {
        startY: 40,
        head: [["Mot-clé", "Pertinence", "Difficulté", "Type"]],
        body: keywordRows,
        theme: "grid",
        headStyles: { fillColor: [26, 26, 46] },
        styles: { fontSize: 9 },
      });

      // === PAGE 5: Plan d'action ===
      doc.addPage();
      doc.setFontSize(20);
      doc.text("Plan d'action SEO", 14, 25);
      doc.line(14, 30, pageWidth - 14, 30);

      const planRows = [
        ...result.plan.urgent.map((a) => ["URGENT", a.title, a.description.slice(0, 80)]),
        ...result.plan.shortTerm.map((a) => ["1-30 JOURS", a.title, a.description.slice(0, 80)]),
        ...result.plan.longTerm.map((a) => ["30-90 JOURS", a.title, a.description.slice(0, 80)]),
      ];

      autoTable(doc, {
        startY: 40,
        head: [["Période", "Action", "Description"]],
        body: planRows,
        theme: "grid",
        headStyles: { fillColor: [26, 26, 46] },
        styles: { fontSize: 9, cellPadding: 4 },
        columnStyles: {
          0: { cellWidth: 28 },
          1: { cellWidth: 50 },
        },
      });

      // Footer on all pages
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
          `${brandName} - Rapport SEO - Page ${i}/${totalPages}`,
          pageWidth / 2,
          290,
          { align: "center" }
        );
      }

      // Save
      const fileName = `rapport-seo-${new URL(result.crawl.url).hostname}-${new Date().toISOString().slice(0, 10)}.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error("PDF generation error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Exportez un rapport PDF professionnel avec votre propre branding.
        Idéal pour les freelances et agences qui veulent envoyer des rapports
        à leurs clients.
      </p>

      <Card>
        <CardContent className="pt-4 space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Building2 className="h-4 w-4" />
            Personnalisation (optionnel)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground">
                Nom de votre entreprise/agence
              </label>
              <Input
                placeholder="Mon Agence SEO"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground">
                URL de votre site (optionnel)
              </label>
              <Input
                placeholder="https://mon-agence.com"
                value={companyUrl}
                onChange={(e) => setCompanyUrl(e.target.value)}
              />
            </div>
          </div>

          <Button onClick={generatePDF} disabled={loading} className="w-full">
            {loading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Télécharger le rapport PDF
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            Le PDF contient : scores, problèmes, mots-clés et plan d&apos;action complet
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function getGrade(score: number): string {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B";
  if (score >= 60) return "C";
  if (score >= 50) return "D";
  return "F";
}
