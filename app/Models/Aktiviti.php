<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Aktiviti extends Model
{
    use HasFactory;

    protected $fillable = [
        'nama',
        'poster',
        'tarikh',
        'masa',
        'lokasi',
        'yuran',
        'status',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'tarikh' => 'date:Y-m-d',
        'yuran' => 'decimal:2',
    ];

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function editor()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
