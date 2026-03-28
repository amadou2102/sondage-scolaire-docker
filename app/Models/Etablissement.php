<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Etablissement extends Model
{
    protected $fillable = [
        'nom',
        'code',
        'type',
        'address',
        'ville',
        'pays',
        'logo_path',
        'primary_color',
        'secondary_color',
        'website',
        'telephone',
        'is_active',
        'settings',
    ];

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'establishment_id');
    }

    public function groups(): HasMany
    {
        return $this->hasMany(Group::class, 'establishment_id');
    }

    public function surveys(): HasMany
    {
        return $this->hasMany(Survey::class, 'establishment_id');
    }
}
