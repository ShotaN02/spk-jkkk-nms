<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BantuanPenerima extends Model
{
    protected $table = 'bantuan_penerimas';

    protected $fillable = [
        'bantuan_id',
        'penduduk_id',
        'is_reported',
        'tarikh_diberi',
        'masa_diberi',
        'lokasi_alamat',
        'gambar',
    ];

    protected $casts = [
        'is_reported' => 'boolean',
        'gambar' => 'array',
    ];

    public function bantuan(): BelongsTo
    {
        return $this->belongsTo(Bantuan::class, 'bantuan_id');
    }

    public function penduduk(): BelongsTo
    {
        return $this->belongsTo(Penduduk::class, 'penduduk_id');
    }
}
