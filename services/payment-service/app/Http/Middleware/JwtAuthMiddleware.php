<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class JwtAuthMiddleware
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next, ...$roles)
    {
        $authHeader = $request->header('Authorization');

        if (!$authHeader || !str_starts_with($authHeader, 'Bearer ')) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized: Token taqdim etilmadi'
            ], 401);
        }

        $token = substr($authHeader, 7);
        $parts = explode('.', $token);

        if (count($parts) !== 3) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized: Token formati noto\'g\'ri'
            ], 401);
        }

        $header = $parts[0];
        $payloadRaw = $parts[1];
        $signature = $parts[2];

        // 1. Signaturani tasdiqlash (HMAC-SHA256)
        $secret = config('services.jwt.secret');
        if (!$secret) {
            return response()->json([
                'status' => 'error',
                'message' => 'Server Error: JWT Secret sozlanmagan'
            ], 500);
        }

        $expectedSignature = $this->base64UrlEncode(
            hash_hmac('sha256', "$header.$payloadRaw", $secret, true)
        );

        if (!hash_equals($expectedSignature, $signature)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized: Token signaturasi yaroqsiz'
            ], 401);
        }

        // 2. Payloadni o'qish
        $payload = json_decode($this->base64UrlDecode($payloadRaw), true);

        if (!$payload) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized: Token ma\'lumotlarini o\'qib bo\'lmadi'
            ], 401);
        }

        // 3. Amal qilish muddatini tekshirish (Expiration)
        if (isset($payload['exp']) && $payload['exp'] < time()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized: Token muddati tugagan'
            ], 401);
        }

        // 4. Rollarni tekshirish (agar middleware parametrida berilgan bo'lsa)
        $userRole = $payload['role'] ?? 'student';
        if (!empty($roles) && !in_array($userRole, $roles)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Forbidden: Ushbu amalni bajarish uchun huquqingiz yo\'q'
            ], 403);
        }

        // 5. Foydalanuvchi ma'lumotlarini request tarkibiga qo'shib yuboramiz
        $request->merge([
            'auth_user_id' => $payload['sub'],
            'auth_user_role' => $userRole,
            'auth_user_name' => $payload['name'] ?? null
        ]);

        return $next($request);
    }

    private function base64UrlEncode($data)
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private function base64UrlDecode($data)
    {
        return base64_decode(strtr($data, '-_', '+/'));
    }
}
