<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SurveyDistribution extends Model
{
    protected $fillable = [
        'survey_id',
        'target_group_id',
        'channel',
        'token',
        'sent_at',
        'reminder_count',
        'last_reminder_at',
        'is_active',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
        'last_reminder_at' => 'datetime',
        'is_active' => 'boolean',
    ];

    public function survey(): BelongsTo
    {
        return $this->belongsTo(Survey::class, 'survey_id');
    }

    public function targetGroup(): BelongsTo
    {
        return $this->belongsTo(Group::class, 'target_group_id');
    }

    public function sessions(): HasMany
    {
        return $this->hasMany(ResponseSession::class, 'distribution_id');
    }
}
