<?php

namespace App\Services;

class HtmlSanitizer
{
    /**
     * Balises HTML pédagogiques autorisées pour le contenu des chapitres et exercices.
     */
    private const ALLOWED_TAGS = '<p><br><h3><h4><h5><ul><ol><li><strong><b><em><i><code><pre><table><thead><tbody><tfoot><tr><th><td><div><span><blockquote><hr>';

    /**
     * Nettoie le HTML avant stockage pour éliminer les balises, attributs et schémas dangereux (XSS).
     */
    public function clean(string $html): string
    {
        if (trim($html) === '') {
            return '';
        }

        // Supprime d'abord le contenu des balises actives ou embarquées dangereuses
        $clean = preg_replace('#<(script|style|iframe|object|embed|svg|math)\b[^>]*>.*?</\1>#is', '', $html) ?? $html;
        $clean = strip_tags($clean, self::ALLOWED_TAGS);

        // Supprime les gestionnaires d'événements inline (on*) et attributs à risque (style, srcdoc, formaction, xlink:href)
        $clean = preg_replace('/\s+(?:on[a-z]+|style|srcdoc|formaction|xlink:href)\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s>]+)/i', '', $clean) ?? $clean;

        // Neutralise javascript:, vbscript: et data:text/html même avec espaces ou entités numériques
        $clean = preg_replace_callback('/(href|src)\s*=\s*(["\'])(.*?)\2/is', static function (array $m): string {
            $decoded = html_entity_decode($m[3], ENT_QUOTES | ENT_HTML5, 'UTF-8');
            $normalized = preg_replace('/[\x00-\x20]+/', '', $decoded) ?? $decoded;
            if (preg_match('/^(?:javascript|vbscript|data:text\/html)/i', $normalized)) {
                return '';
            }

            return $m[0];
        }, $clean) ?? $clean;

        $clean = preg_replace('/(?:javascript|vbscript)\s*:/i', '', $clean) ?? $clean;

        return trim($clean);
    }
}
