<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('aktivitis', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->string('poster')->nullable(); // File path to A4 photo
            $table->date('tarikh');
            $table->time('masa');
            $table->string('lokasi');
            $table->decimal('yuran', 8, 2)->default(0.00); // 0.00 = Percuma
            $table->enum('status', ['Upcoming', 'Ongoing', 'Postponed', 'Cancelled'])->default('Upcoming');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('aktivitis');
    }
};
