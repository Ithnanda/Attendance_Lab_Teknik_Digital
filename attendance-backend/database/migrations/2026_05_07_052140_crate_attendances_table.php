<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendances', function (Blueprint $table){
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->date('attendance_date');
            $table->timestamp('check_in_time')->nullable();
            $table->string('check_in_photo')->nullable();
            $table->timestamp('check_out_time')->nullable();
            $table->string('check_out_photo')->nullable();
            $table->integer('duration_minutes')->nullable()->comment('Duration dalam menit');
            $table->enum('status', ['present', 'incomplate'])->default('incomplate');
            $table->timestamps();

            $table->unique(['user_id', 'attendance_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendance');
    }
};
