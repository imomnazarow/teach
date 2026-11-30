<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Course extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'price',
        'category',
        'difficulty',
        'duration',
        'mentor_id',
        'mentor_name',
        'image_path',
        'badge'
    ];

    public function sections()
    {
        return $this->hasMany(Section::class)->orderBy('order');
    }
}
