<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bantuan_penerimas', function (Blueprint $table) {
            // Also ensure these distribution columns exist if they weren't added earlier
            if (!Schema::hasColumn('bantuan_penerimas', 'is_reported')) {
                $table->boolean('is_reported')->default(false)->after('penduduk_id');
            }
            if (!Schema::hasColumn('bantuan_penerimas', 'tarikh_diberi')) {
                $table->date('tarikh_diberi')->nullable()->after('is_reported');
            }
            if (!Schema::hasColumn('bantuan_penerimas', 'masa_diberi')) {
                $table->time('masa_diberi')->nullable()->after('tarikh_diberi');
            }
            if (!Schema::hasColumn('bantuan_penerimas', 'lokasi_alamat')) {
                $table->text('lokasi_alamat')->nullable()->after('masa_diberi');
            }
            if (!Schema::hasColumn('bantuan_penerimas', 'gambar')) {
                $table->json('gambar')->nullable()->after('lokasi_alamat');
            }
        });
    }

    public function down(): void
    {
        Schema::table('bantuan_penerimas', function (Blueprint $table) {
            $table->dropColumn([
                'is_reported',
                'tarikh_diberi',
                'masa_diberi',
                'lokasi_alamat',
                'gambar',
            ]);
        });
    }
};
