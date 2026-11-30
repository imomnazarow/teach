<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    public function checkout(Request $request)
    {
        $request->validate([
            'course_id' => 'required|integer',
            'payment_method' => 'required|string|in:payme,click'
        ]);

        $courseId = $request->course_id;
        $paymentMethod = $request->payment_method;
        $userId = $request->auth_user_id;

        // Course details'ni Nginx Gateway orqali course-service'dan olamiz
        try {
            $response = Http::get("http://gateway/api/v1/courses/{$courseId}");
            if ($response->failed()) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Kurs ma\'lumotlarini yuklab bo\'lmadi'
                ], 400);
            }
            
            $data = $response->json();
            if ($data['status'] !== 'success' || !isset($data['course'])) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Kurs topilmadi'
                ], 404);
            }

            $course = $data['course'];
            $price = $course['price'];
            $title = $course['title'];

        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Course-Service bilan bog\'lanishda xatolik: ' . $e->getMessage()
            ], 500);
        }

        // Tranzaksiya yaratish
        $transactionId = 'TX_' . strtoupper(uniqid());
        $payment = Payment::create([
            'user_id' => $userId,
            'course_id' => $courseId,
            'amount' => $price,
            'payment_method' => $paymentMethod,
            'transaction_id' => $transactionId,
            'status' => 'pending'
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'To\'lov tranzaksiyasi yaratildi',
            'payment' => $payment,
            'checkout_url' => "http://localhost:8000/media/payment_mock.html?tx_id={$transactionId}&amount={$price}&course=" . urlencode($title) . "&method={$paymentMethod}"
        ]);
    }

    public function history(Request $request)
    {
        $userId = $request->auth_user_id;
        $payments = Payment::where('user_id', $userId)->orderBy('created_at', 'desc')->get();

        return response()->json([
            'status' => 'success',
            'payments' => $payments
        ]);
    }

    // Payme Webhook callback simulyatsiyasi
    public function webhookPayme(Request $request)
    {
        $request->validate([
            'transaction_id' => 'required|string',
            'status' => 'required|string|in:completed,failed'
        ]);

        $payment = Payment::where('transaction_id', $request->transaction_id)->first();

        if (!$payment) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tranzaksiya topilmadi'
            ], 404);
        }

        if ($payment->status !== 'pending') {
            return response()->json([
                'status' => 'success',
                'message' => 'Tranzaksiya allaqachon qayta ishlangan',
                'payment' => $payment
            ]);
        }

        $payment->status = $request->status;
        $payment->save();

        if ($payment->status === 'completed') {
            // Course-Service ga enrollment (a'zolik) yaratish so'rovini yuborish
            try {
                $enrollResponse = Http::post("http://gateway/api/v1/courses/{$payment->course_id}/enroll", [
                    'user_id' => $payment->user_id
                ]);

                if ($enrollResponse->failed()) {
                    Log::error("Course-Service enrollment failed for user {$payment->user_id} and course {$payment->course_id}");
                }
            } catch (\Exception $e) {
                Log::error("Course-Service communication exception: " . $e->getMessage());
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Payme to\'lovi tasdiqlandi',
            'payment' => $payment
        ]);
    }

    // Click Webhook callback simulyatsiyasi
    public function webhookClick(Request $request)
    {
        $request->validate([
            'transaction_id' => 'required|string',
            'status' => 'required|string|in:completed,failed'
        ]);

        $payment = Payment::where('transaction_id', $request->transaction_id)->first();

        if (!$payment) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tranzaksiya topilmadi'
            ], 404);
        }

        if ($payment->status !== 'pending') {
            return response()->json([
                'status' => 'success',
                'message' => 'Tranzaksiya allaqachon qayta ishlangan',
                'payment' => $payment
            ]);
        }

        $payment->status = $request->status;
        $payment->save();

        if ($payment->status === 'completed') {
            // Course-Service ga enrollment (a'zolik) yaratish so'rovini yuborish
            try {
                $enrollResponse = Http::post("http://gateway/api/v1/courses/{$payment->course_id}/enroll", [
                    'user_id' => $payment->user_id
                ]);

                if ($enrollResponse->failed()) {
                    Log::error("Course-Service enrollment failed for user {$payment->user_id} and course {$payment->course_id}");
                }
            } catch (\Exception $e) {
                Log::error("Course-Service communication exception: " . $e->getMessage());
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Click to\'lovi tasdiqlandi',
            'payment' => $payment
        ]);
    }
}
