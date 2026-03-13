"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Copy, Check, Code, Image } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface WidgetEmbedProps {
  siteUrl: string;
  appOrigin: string;
}

export function WidgetEmbed({ siteUrl, appOrigin }: WidgetEmbedProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const encodedUrl = encodeURIComponent(siteUrl);

  const jsWidgetCode = `<!-- SEOBot Widget -->
<div id="seobot-widget"></div>
<script src="${appOrigin}/api/widget?url=${encodedUrl}&format=js"></script>`;

  const svgBadgeCode = `<!-- SEOBot Badge -->
<a href="${appOrigin}/results?url=${encodedUrl}" target="_blank" rel="noopener">
  <img src="${appOrigin}/api/widget?url=${encodedUrl}&format=svg" alt="SEO Score" />
</a>`;

  const htmlBadgeCode = `<!-- SEOBot Inline Badge -->
<a href="${appOrigin}/results?url=${encodedUrl}" target="_blank" rel="noopener"
   style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:6px;background:#1a1a2e;color:#fff;text-decoration:none;font-family:Arial,sans-serif;font-size:12px;">
  <span>SEO Score</span>
  <span style="background:#22c55e;padding:2px 8px;border-radius:4px;font-weight:bold;" id="seobot-score">--</span>
</a>
<script>
fetch('${appOrigin}/api/widget?url=${encodedUrl}')
  .then(r=>r.json())
  .then(d=>{
    var el=document.getElementById('seobot-score');
    if(el){
      el.textContent=d.score;
      el.style.background=d.score>=80?'#22c55e':d.score>=60?'#eab308':'#ef4444';
    }
  });
</script>`;

  const copyCode = async (code: string, id: string) => {
    await navigator.clipboard.writeText(code);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const CopyButton = ({ code, id }: { code: string; id: string }) => (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => copyCode(code, id)}
      className="h-8"
    >
      {copied === id ? (
        <>
          <Check className="h-3 w-3 mr-1 text-green-500" />
          Copié !
        </>
      ) : (
        <>
          <Copy className="h-3 w-3 mr-1" />
          Copier
        </>
      )}
    </Button>
  );

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Intégrez un widget SEO sur votre site pour afficher votre score en
        temps réel. Chaque visiteur verra votre score et pourra découvrir SEOBot.
      </p>

      <Tabs defaultValue="js">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="js">
            <Code className="h-4 w-4 mr-1 hidden sm:block" />
            Widget JS
          </TabsTrigger>
          <TabsTrigger value="svg">
            <Image className="h-4 w-4 mr-1 hidden sm:block" />
            Badge SVG
          </TabsTrigger>
          <TabsTrigger value="html">
            <Code className="h-4 w-4 mr-1 hidden sm:block" />
            Badge HTML
          </TabsTrigger>
        </TabsList>

        <TabsContent value="js">
          <Card>
            <CardContent className="pt-4 space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-semibold text-sm">
                  Widget JavaScript interactif
                </h4>
                <CopyButton code={jsWidgetCode} id="js" />
              </div>
              <p className="text-xs text-muted-foreground">
                Affiche le score détaillé avec sous-scores. Cliquable pour
                voir le rapport complet.
              </p>
              <pre className="text-xs bg-muted rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                {jsWidgetCode}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="svg">
          <Card>
            <CardContent className="pt-4 space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-semibold text-sm">Badge SVG (image)</h4>
                <CopyButton code={svgBadgeCode} id="svg" />
              </div>
              <p className="text-xs text-muted-foreground">
                Badge compact comme ceux de GitHub. Idéal pour les footers ou
                sidebars. Lien vers le rapport complet.
              </p>
              <pre className="text-xs bg-muted rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                {svgBadgeCode}
              </pre>
              {/* Preview */}
              <div className="mt-4 p-4 bg-muted/50 rounded-lg text-center">
                <p className="text-xs text-muted-foreground mb-2">Aperçu :</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${appOrigin}/api/widget?url=${encodedUrl}&format=svg`}
                  alt="SEO Score Badge"
                  className="inline-block"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="html">
          <Card>
            <CardContent className="pt-4 space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="font-semibold text-sm">
                  Badge HTML avec score dynamique
                </h4>
                <CopyButton code={htmlBadgeCode} id="html" />
              </div>
              <p className="text-xs text-muted-foreground">
                Badge HTML autonome qui charge le score dynamiquement. Pas
                besoin d&apos;image externe.
              </p>
              <pre className="text-xs bg-muted rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                {htmlBadgeCode}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
