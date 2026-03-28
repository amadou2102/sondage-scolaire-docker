<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ResponseSession extends Model
{
    protected $fillable = [
        'survey_id',
        'user_id',
        'distribution_id',
        'ip_address',
        'user_agent',
        'status',
        'completion_percentage',
        'time_spent_seconds',
        'completed_at',
    ];

    protected $casts = [
        'completed_at' => 'datetime',
    ];

    public function survey(): BelongsTo
    {
        return $this->belongsTo(Survey::class, 'survey_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function distribution(): BelongsTo
    {
        return $this->belongsTo(SurveyDistribution::class, 'distribution_id');
    }

    public function responses(): HasMany
    {
        return $this->hasMany(Response::class, 'session_id');
    }
}
