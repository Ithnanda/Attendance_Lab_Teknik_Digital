<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use Illuminate\Support\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class AttendanceController extends Controller
{
    private const OPEN_HOUR  = 7;
    private const CLOSE_HOUR = 20;

    // ----------------------------------------------------------------
    // Status hari ini
    // ----------------------------------------------------------------
    public function todayStatus(Request $request): JsonResponse
    {
        $today = Carbon::today()->toDateString();
        $attendance = Attendance::where('user_id', $request->user()->id)
            ->where('attendance_date', $today)
            ->first();

        return response()->json([
            'date'       => $today,
            'attendance' => $attendance ? $this->formatAttendance($attendance) : null,
        ]);
    }

    // ----------------------------------------------------------------
    // Absen Masuk
    // ----------------------------------------------------------------
    public function checkIn(Request $request): JsonResponse
    {
        $user = $request->user();
        $now  = Carbon::now();

        // Validasi jam kerja (07:00 – 17:00)
        if ($now->hour < self::OPEN_HOUR || $now->hour >= self::CLOSE_HOUR) {
            return response()->json([
                'message' => 'Absen masuk hanya dibuka dari jam 07:00 hingga 17:00.',
            ], 422);
        }

        $today = $now->toDateString();

        // Cek sudah absen masuk hari ini
        $existing = Attendance::where('user_id', $user->id)
            ->where('attendance_date', $today)
            ->first();

        if ($existing && $existing->check_in_time) {
            return response()->json([
                'message' => 'Anda sudah absen masuk hari ini.',
            ], 422);
        }

        // Validasi foto & geolokasi
        $request->validate([
            'photo'     => 'required|string',
            'latitude'  => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
        ]);

        $photoPath = $this->saveBase64Photo($request->photo, 'check_in', $user->id);

        $attendance = Attendance::updateOrCreate(
            ['user_id' => $user->id, 'attendance_date' => $today],
            [
                'check_in_time'      => $now,
                'check_in_photo'     => $photoPath,
                'check_in_latitude'  => $request->latitude,
                'check_in_longitude' => $request->longitude,
                'status'             => 'incomplete',
            ]
        );

        return response()->json([
            'message'    => 'Absen masuk berhasil.',
            'attendance' => $this->formatAttendance($attendance),
        ], 201);
    }
    
    // ----------------------------------------------------------------
    // Absen Keluar
    // ----------------------------------------------------------------
    public function checkOut(Request $request): JsonResponse
    {
        $user  = $request->user();
        $now   = Carbon::now();
        $today = $now->toDateString();

        $attendance = Attendance::where('user_id', $user->id)
            ->where('attendance_date', $today)
            ->first();

        if (!$attendance || !$attendance->check_in_time) {
            return response()->json([
                'message' => 'Anda belum melakukan absen masuk.',
            ], 422);
        }

        if ($attendance->check_out_time) {
            return response()->json([
                'message' => 'Anda Asudah melakukan absen keluar.',
            ], 422);
        }

        // Validasi foto & geolokasi
        $request->validate([
            'photo'     => 'required|string',
            'latitude'  => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
        ]);

        $photoPath = $this->saveBase64Photo($request->photo, 'check_out', $user->id);

        $checkInTime  = Carbon::parse($attendance->check_in_time);
        $durationMins = (int) $checkInTime->diffInMinutes($now);

        $attendance->update([
            'check_out_time'      => $now,
            'check_out_photo'     => $photoPath,
            'check_out_latitude'  => $request->latitude,
            'check_out_longitude' => $request->longitude,
            'duration_minutes'    => $durationMins,
            'status'              => 'present',
        ]);

        return response()->json([
            'message'    => 'Absen keluar berhasil.',
            'attendance' => $this->formatAttendance($attendance->fresh()),
        ]);
    }

    // ----------------------------------------------------------------
    // Riwayat Absen
    // ----------------------------------------------------------------
    public function history(Request $request): JsonResponse
    {
        $attendances = Attendance::where('user_id', $request->user()->id)
            ->orderByDesc('attendance_date')
            ->paginate(15);

        return response()->json([
            'data' => $attendances->map(fn($a) => $this->formatAttendance($a)),
            'meta' => [
                'current_page' => $attendances->currentPage(),
                'last_page'    => $attendances->lastPage(),
                'total'        => $attendances->total(),
            ],
        ]);
    }

    // ----------------------------------------------------------------
    // Private — Simpan Foto Base64
    // (Kompresi dilakukan di frontend: resize 640px, JPEG 70%)
    // ----------------------------------------------------------------
    private function saveBase64Photo(string $base64, string $type, int $userId): string
    {
        // Hapus header data URI jika ada (contoh: "data:image/jpeg;base64,")
        $imageData = preg_replace('/^data:image\/\w+;base64,/', '', $base64);
        $decoded   = base64_decode($imageData);

        $filename = "{$type}_{$userId}_" . now()->format('Ymd_His') . '.jpg';
        $path     = "attendance_photos/{$filename}";

        Storage::disk('public')->put($path, $decoded);

        return $path;
    }

    // ----------------------------------------------------------------
    // Private — Format Response Attendance
    // ----------------------------------------------------------------
    private function formatAttendance(Attendance $a): array
    {
        return [
            'id'                 => $a->id,
            'attendance_date'    => $a->attendance_date->toDateString(),
            'check_in_time'      => $a->check_in_time?->toDateTimeString(),
            'check_in_photo_url' => $a->check_in_photo
                ? Storage::disk('public')->url($a->check_in_photo)
                : null,
            'check_in_latitude'  => $a->check_in_latitude,
            'check_in_longitude' => $a->check_in_longitude,
            'check_out_time'     => $a->check_out_time?->toDateTimeString(),
            'check_out_photo_url' => $a->check_out_photo
                ? Storage::disk('public')->url($a->check_out_photo)
                : null,
            'check_out_latitude'  => $a->check_out_latitude,
            'check_out_longitude' => $a->check_out_longitude,
            'duration_minutes'    => $a->duration_minutes,
            'formatted_duration'  => $a->formatted_duration,
            'status'              => $a->status,
        ];
    }
}
