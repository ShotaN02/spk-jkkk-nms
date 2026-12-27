<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Bantuan extends Model
{
    use HasFactory;

    protected $fillable = [
        'nama',
        'tarikh',
        'penganjur',
        'jenis_bantuan',
        'description',
        'jumlah_penerima',
        'status',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'tarikh' => 'date:Y-m-d',
        'jumlah_penerima' => 'integer',
    ];

    public function penerimas()
    {
        return $this->hasMany(BantuanPenerima::class, 'bantuan_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function updater()
    {
        return $this->belongsTo(User::class, 'updated_by');
    }
}
