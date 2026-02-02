<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Company;
use App\Models\Contact;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

        $json = File::get(database_path('../contacts.json'));
        $data = json_decode($json, true);

        foreach ($data as $item) {
            $company = Company::firstOrCreate(
                ['id' => $item['company']['id']],
                ['name' => $item['company']['name'], 'postcode' => $item['company']['postcode']]
            );

            Contact::create([
                'id' => $item['id'],
                'firstname' => $item['firstname'],
                'lastname' => $item['lastname'],
                'email' => $item['email'],
                'company_id' => $company->id,
            ]);
        }
    }
}
