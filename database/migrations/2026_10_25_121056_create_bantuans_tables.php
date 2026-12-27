<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bantuans', function (Blueprint $table) {$table->id();
            $table->string('nama');$table->date('tarikh');
            $table->string('penganjur')->default('Kerajaan');$table->enum('jenis_bantuan', ['Tunai', 'Bahan Mentah', 'Pembaikan', 'MISC']);
            $table->text('description')->nullable();$table->unsignedInteger('jumlah_penerima')->nullable(); // null = Tiada Had
            $table->enum('status', ['Ongoing', 'Postponed', 'Complete', 'Cancelled'])->default('Ongoing');$table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();$table->timestamps();
        });

        Schema::create('bantuan_penerimas', function (Blueprint $table) {$table->id();
            $table->foreignId('bantuan_id')->constrained('bantuans')->cascadeOnDelete();$table->foreignId('penduduk_id')->constrained('penduduks')->cascadeOnDelete();

            // Laporan Distribution fields
            $table->date('tarikh_diberi')->nullable();
            $table->time('masa_diberi')->nullable();$table->text('lokasi_alamat')->nullable();
            $table->json('gambar')->nullable(); // Stores array of 1 to 3 photo paths$table->boolean('is_reported')->default(false);

            $table->timestamps();$table->unique(['bantuan_id', 'penduduk_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bantuan_penerimas');
        Schema::dropIfExists('bantuans');
    }
};
