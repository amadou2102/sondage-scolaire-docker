<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Question extends Model
{
    protected $fillable = [
        'section_id',
        'label',
        'description',
        'type',
        'is_required',
        'order',
        'settings',
        'conditions',
    ];

    protected $casts = [
        'is_required' => 'boolean',
        'settings' => 'array',
        'conditions' => 'array',
    ];

    public function section(): BelongsTo
    {
        return $this->belongsTo(SurveySection::class, 'section_id');
    }

    public function options(): HasMany
    {
        return $this->hasMany(QuestionOption::class, 'question_id');
    }

    public function responses(): HasMany
    {
        // Une question possède plusieurs lignes dans la table 'responses'
        return $this->hasMany(Response::class, 'question_id');
    }
}
