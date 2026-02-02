<?php

namespace App\Http\Controllers;

use App\Models\Contact;
use Illuminate\Http\Request;

class ContactController extends Controller
{
    public function index(Request $request)
{
    $query = Contact::query();

    // Apply search filter
    if ($request->has('search') && $request->search) {
        $search = $request->search;
        $query->where('firstname', 'like', "%{$search}%")
              ->orWhere('lastname', 'like', "%{$search}%")
              ->orWhere('email', 'like', "%{$search}%");
    }

    // Apply company filter
    if ($request->has('company_id') && $request->company_id) {
        $query->where('company_id', $request->company_id);
    }

    // Apply sorting
    $sort = $request->get('sort', 'firstname');
    $direction = $request->get('direction', 'asc');
    $query->orderBy($sort, $direction);

    // Paginate results
    $contacts = $query->paginate(15);
    return response()->json($contacts);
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

    public function store(Request $request)
{
    $validated = $request->validate([
        'firstname' => 'required|string|max:45',
        'lastname' => 'required|string|max:45',
        'email' => 'required|email|max:90|unique:contacts,email',
        'company_id' => 'required|integer|exists:companies,id',
    ]);

    $contact = Contact::create($validated);
    return response()->json($contact, 201);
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
