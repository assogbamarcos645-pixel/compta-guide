<?php

namespace App\Services;

class HtmlSanitizer
{
    /**
     * Balises HTML pédagogiques autorisées pour le contenu des chapitres.
     */
    private const ALLOWED_TAGS = '<p><br><h3><h4><h5><ul><ol><li><strong><b><em><i><code><pre><table><thead><tbody><tfoot><tr><th><td><div><span><blockquote><hr>';

    /**
     * Nettoie le HTML avant stockage pour éliminer les balises/attributs dangereux (XSS).
     */
    public function clean(string $html): string
    {
        if (trim($html) === '') {
            return '';
        }

        // Supprime d'abord le contenu des balises <script> et <style>
        $clean = preg_replace('#<(script|style)\b[^>]*>.*?</\1>#is', '', $html) ?? $html;
        $clean = strip_tags($clean, self::ALLOWED_TAGS);

        // Supprime les gestionnaires d'événements inline (onclick, onerror, etc.) et javascript:
        $clean = preg_replace('/\s+on[a-z]+\s*=\s*(?:"[^"]*"|\'[^\']*\'|[^\s>]+)/i', '', $clean) ?? $clean;
        $clean = preg_replace('/javascript\s*:/i', '', $clean) ?? $clean;

        return trim($clean);
    }
}
