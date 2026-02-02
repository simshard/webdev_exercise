<?php

namespace App\Http\Controllers;

use App\Models\Contact;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    public function index()
    {
        $contacts = Contact::paginate(15);
        return response()->json($contacts);
    }

    public function store(Request $request)
    {
             \Log::info('Store request received', $request->all());
        $validated = $request->validate([
            'firstname' => 'required|string|max:45',
            'lastname' => 'required|string|max:45',
            'email' => 'required|email|max:90|unique:contacts,email',
            'company_id' => 'required|integer|exists:companies,id',
        ]);
            \Log::info('Validation passed', $validated);

        $contact = Contact::create($validated);
        return response()->json($contact, 201);
    }

    public function show(Contact $contact)
    {
        return response()->json($contact);
    }

    public function update(Request $request, Contact $contact)
    {
        $validated = $request->validate([
            'firstname' => 'required|string|max:45',
            'lastname' => 'required|string|max:45',
            'email' => 'required|email|max:90|unique:contacts,email,' . $contact->id,
            'company_id' => 'required|integer|exists:companies,id',
        ]);

        $contact->update($validated);
        return response()->json($contact);
    }

    public function destroy(Contact $contact)
    {
        $contact->delete();
        return response()->json(['message' => 'Contact deleted successfully'], 200);
    }

    public function report()
    {
        $report = Contact::selectRaw('companies.postcode, COUNT(*) as count')
            ->join('companies', 'contacts.company_id', '=', 'companies.id')
            ->groupBy('companies.postcode')
            ->get();
        return response()->json($report);
    }
}
