<?php

namespace App\Http\Controllers;

use App\Models\Company;

class CompanyController extends Controller
{
// public function index()
//     {
//         return response()->json(Company::all());
//     }

    public function index()
    {
        $companies = Company::all();
        return response()
            ->json($companies)
            ->header('Content-Type', 'application/json')
            ->header('Access-Control-Allow-Origin', '*')
            ->header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
            ->header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
}
