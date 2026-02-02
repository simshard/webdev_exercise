<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Company extends Model
{
    use HasFactory;
    protected $fillable = [
        'name',
        'postcode',
    ];

    public $timestamps = false;

    public function contacts()
    {
        return $this->hasMany(Contact::class);
    }
}
