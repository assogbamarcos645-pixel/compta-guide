<?php

namespace App\Services;

use App\Contracts\MediaStorageInterface;
use App\Models\Media;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LaravelMediaStorage implements MediaStorageInterface
{
    /**
     * Extension physique strictement dérivée du MIME réel (jamais du nom client).
     */
    private const MIME_TO_EXTENSION = [
        'application/pdf' => 'pdf',
        'image/png' => 'png',
        'image/jpeg' => 'jpg',
        'image/webp' => 'webp',
    ];

    public function store(UploadedFile $file, string $directory, string $visibility = 'private'): array
    {
        $disk = (string) config('filesystems.media_disk', config('filesystems.default', 'local'));
        $mime = (string) ($file->getMimeType() ?: $file->getClientMimeType() ?: 'application/octet-stream');
        $ext = self::MIME_TO_EXTENSION[$mime] ?? strtolower($file->guessExtension() ?: 'bin');

        $filename = Str::uuid()->toString().'.'.$ext;
        $cleanDir = trim($directory, '/');

        $path = Storage::disk($disk)->putFileAs($cleanDir, $file, $filename, [
            'visibility' => $visibility,
        ]);

        return [
            'disk' => $disk,
            'path' => (string) $path,
            'original_name' => $this->sanitizeDisplayName($file->getClientOriginalName(), $ext),
            'mime_type' => $mime,
            'size_bytes' => (int) ($file->getSize() ?: 0),
        ];
    }

    public function delete(string $disk, string $path): void
    {
        if (Storage::disk($disk)->exists($path)) {
            Storage::disk($disk)->delete($path);
        }
    }

    public function download(Media $media): StreamedResponse
    {
        $headers = [
            'Content-Type' => $media->mime_type,
            'X-Content-Type-Options' => 'nosniff',
        ];

        if ($media->visibility === 'private') {
            $headers['Cache-Control'] = 'private, no-store, max-age=0';
            $headers['Pragma'] = 'no-cache';
        }

        return Storage::disk($media->disk)->download($media->path, $media->original_name, $headers);
    }

    private function sanitizeDisplayName(string $rawName, string $fallbackExt): string
    {
        $base = basename(str_replace('\\', '/', $rawName));
        $base = preg_replace('/[\x00-\x1F\x7F]+/', '', $base) ?? '';
        $base = preg_replace('/[^A-Za-z0-9._ -]/', '_', $base) ?? '';
        $base = trim($base, " .\t\n\r\0\x0B");

        if ($base === '') {
            return 'document.'.$fallbackExt;
        }

        return mb_substr($base, 0, 120);
    }
}
