<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\CompanyController;

Route::apiResource('contacts', ContactController::class);
Route::get('companies', [CompanyController::class, 'index']);
Route::get('report/contacts-by-area', [ContactController::class, 'report']);
