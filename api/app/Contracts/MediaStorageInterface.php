<?php

namespace App\Contracts;

use App\Models\Media;
use Illuminate\Http\UploadedFile;
use Symfony\Component\HttpFoundation\StreamedResponse;

interface MediaStorageInterface
{
    /**
     * Stocke un fichier sur le fournisseur configuré et retourne ses métadonnées.
     *
     * @return array{disk: string, path: string, original_name: string, mime_type: string, size_bytes: int}
     */
    public function store(UploadedFile $file, string $directory, string $visibility = 'private'): array;

    /**
     * Supprime le fichier physique du fournisseur de stockage.
     */
    public function delete(string $disk, string $path): void;

    /**
     * Retourne une réponse de téléchargement sécurisée pour le média.
     */
    public function download(Media $media): StreamedResponse;
}
