<?php

use App\Http\Controllers\CourseController;
use Illuminate\Support\Facades\Route;

// Umumiy ochiq marshrutlar (Public/Internal endpoints)
Route::get('courses', [CourseController::class, 'index']);
Route::get('courses/{id}', [CourseController::class, 'show']);
Route::post('courses/{courseId}/enroll', [CourseController::class, 'enroll']);
Route::get('courses/my/enrollments', [CourseController::class, 'myEnrollments'])->middleware('jwt.auth');

// Faqat avtorizatsiyadan o'tgan Mentor va Adminlar uchun (Secured endpoints)
Route::group(['middleware' => 'jwt.auth:mentor,admin'], function () {
    Route::post('courses', [CourseController::class, 'store']);
    Route::post('courses/{courseId}/sections', [CourseController::class, 'storeSection']);
    Route::post('sections/{sectionId}/lessons', [CourseController::class, 'storeLesson']);
});
