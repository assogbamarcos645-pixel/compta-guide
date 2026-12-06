<?php

namespace App\Http\Requests\Api\V1;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UploadFicheMediaRequest extends FormRequest
{
    public const MAX_SIZE_KB = 10240; // 10 Mo

    public function authorize(): bool
    {
        return (bool) $this->user()?->hasPermission('media.manage');
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $maxKb = (int) env('MEDIA_MAX_UPLOAD_KB', self::MAX_SIZE_KB);

        return [
            'file' => [
                'required',
                'file',
                'mimes:pdf,png,jpg,jpeg,webp',
                'max:'.$maxKb,
            ],
            'visibility' => ['nullable', 'string', Rule::in(['public', 'private'])],
        ];
    }
}
