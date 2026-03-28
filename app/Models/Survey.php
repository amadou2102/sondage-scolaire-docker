<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Survey extends Model
{
    protected $fillable = [
        'etablissement_id',
        'created_by',
        'title',
        'description',
        'welcome_message',
        'end_message',
        'status',
        'template_type',
        'is_anonymous',
        'one_response_per_user',
        'show_results_to_respondent',
        'allow_response_edit',
        'max_responses',
        'estimated_duration_minutes',
        'opens_at',
        'closes_at',
        'cover_image_path',
        'settings',
    ];

    protected $casts = [
        'opens_at' => 'datetime',
        'closes_at' => 'datetime',
        'is_anonymous' => 'boolean',
        'one_response_per_user' => 'boolean',
        'show_results_to_respondent' => 'boolean',
        'allow_response_edit' => 'boolean',
        'settings' => 'array',
        
    ];

    public function etablissement(): BelongsTo
    {
        return $this->belongsTo(Etablissement::class, 'etablissement_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function sections(): HasMany
    {
        return $this->hasMany(SurveySection::class, 'survey_id');
    }
    public function responseSessions(): HasMany
    {
        return $this->hasMany(ResponseSession::class, 'survey_id');
    }

    public function distributions()
    {
        return $this->hasMany(SurveyDistribution::class);
    }
  //  public function responseSessions()
  //  {
  //      return $this->hasMany(ResponseSession::class);
  //  }
}
