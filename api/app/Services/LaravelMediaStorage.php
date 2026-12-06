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
    public function store(UploadedFile $file, string $directory, string $visibility = 'private'): array
    {
        $disk = (string) config('filesystems.media_disk', config('filesystems.default', 'local'));
        $ext = strtolower($file->getClientOriginalExtension() ?: $file->guessExtension() ?: 'bin');
        $filename = Str::uuid()->toString().'.'.$ext;
        $cleanDir = trim($directory, '/');

        $path = Storage::disk($disk)->putFileAs($cleanDir, $file, $filename, [
            'visibility' => $visibility,
        ]);

        return [
            'disk' => $disk,
            'path' => (string) $path,
            'original_name' => $file->getClientOriginalName(),
            'mime_type' => (string) ($file->getClientMimeType() ?: $file->getMimeType() ?: 'application/octet-stream'),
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
        return Storage::disk($media->disk)->download($media->path, $media->original_name, [
            'Content-Type' => $media->mime_type,
        ]);
    }
}
