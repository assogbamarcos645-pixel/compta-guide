<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UploadMediaRequest extends FormRequest
{
    public const MAX_PDF_KB = 10240;   // 10 Mo
    public const MAX_IMAGE_KB = 5120;  // 5 Mo

    private const DANGEROUS_EXTENSIONS = [
        'php', 'phtml', 'phar', 'exe', 'bat', 'cmd', 'sh', 'js', 'mjs', 'html', 'htm', 'svg', 'dll', 'msi',
    ];

    public function authorize(): bool
    {
        return (bool) $this->user()?->hasPermission('media.manage');
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $maxKb = (int) env('MEDIA_MAX_UPLOAD_KB', self::MAX_PDF_KB);

        return [
            'file' => [
                'required',
                'file',
                'mimes:pdf,png,jpg,jpeg,webp',
                'mimetypes:application/pdf,image/png,image/jpeg,image/webp',
                'max:'.$maxKb,
            ],
            'visibility' => ['nullable', 'string', Rule::in(['public', 'private'])],
            'resource_type' => ['nullable', 'string', Rule::in(['course', 'chapter', 'fiche', 'exercise']), 'required_with:resource_id'],
            'resource_id' => ['nullable', 'uuid', 'required_with:resource_type'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $file = $this->file('file');
                if (! $file) {
                    return;
                }

                // Bloquer les doubles extensions suspectes (ex: shell.php.jpg)
                $rawName = strtolower($file->getClientOriginalName());
                $parts = explode('.', $rawName);
                foreach (array_slice($parts, 1) as $segment) {
                    if (in_array($segment, self::DANGEROUS_EXTENSIONS, true)) {
                        $validator->errors()->add('file', 'Type ou nom de fichier non autorisé pour des raisons de sécurité.');

                        return;
                    }
                }

                // Limite de taille spécifique aux images (5 Mo)
                $mime = (string) ($file->getMimeType() ?: $file->getClientMimeType());
                $maxImageBytes = ((int) env('MEDIA_MAX_IMAGE_KB', self::MAX_IMAGE_KB)) * 1024;
                if (str_starts_with($mime, 'image/') && ($file->getSize() ?: 0) > $maxImageBytes) {
                    $validator->errors()->add('file', 'La taille maximale autorisée pour une image est de 5 Mo.');
                }
            },
        ];
    }
}
