<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    protected $fillable = [
        'user_id',
        'attendance_date',
        'check_in_time',
        'check_in_photo',
        'check_in_latitude',
        'check_in_longitude',
        'check_out_time',
        'check_out_photo',
        'check_out_latitude',
        'check_out_longitude',
        'duration_minutes',
        'status',
    ];

    protected $casts = [
        'attendance_date' => 'date',
        'check_in_time'   => 'datetime',
        'check_out_time'  => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Accessor: format durasi menjadi "X jam Y menit"
     */
    public function getFormattedDurationAttribute(): ?string
    {
        if (is_null($this->duration_minutes)) return null;

        $hours   = intdiv($this->duration_minutes, 60);
        $minutes = $this->duration_minutes % 60;

        return "{$hours} jam {$minutes} menit";
    }
}
