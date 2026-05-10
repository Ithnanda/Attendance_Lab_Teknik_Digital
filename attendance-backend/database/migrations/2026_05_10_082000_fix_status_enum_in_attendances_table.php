<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Fix typo pada ENUM status: 'incomplate' → 'incomplete'
     * dan 'present' tetap.
     */
    public function up(): void
    {
        // MySQL: ubah definisi kolom ENUM langsung
        DB::statement("ALTER TABLE attendances MODIFY COLUMN status ENUM('present', 'incomplete') NOT NULL DEFAULT 'incomplete'");

        // Perbaiki data lama yang masih memakai typo 'incomplate'
        DB::statement("UPDATE attendances SET status = 'incomplete' WHERE status = 'incomplate'");
    }

    public function down(): void
    {
        // Kembalikan ke typo lama jika rollback
        DB::statement("ALTER TABLE attendances MODIFY COLUMN status ENUM('present', 'incomplate') NOT NULL DEFAULT 'incomplate'");
        DB::statement("UPDATE attendances SET status = 'incomplate' WHERE status = 'incomplete'");
    }
};
