<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Penduduk extends Model
{
    use HasFactory;

    protected $fillable = [
        'nama',
        'no_ic',
        'no_tel',
        'email',
        'status',
        'alamat',
        'created_by',
        'updated_by',
    ];

    public function bantuanPenerimas()
    {
        return $this->hasMany(BantuanPenerima::class, 'penduduk_id');
    }
}
