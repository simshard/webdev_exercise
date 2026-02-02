<?php

use App\Models\Contact;
use App\Models\Company;
use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;

class ContactApiTest extends TestCase
{
    use RefreshDatabase;

    private Company $company;

    protected function setUp(): void
    {
        parent::setUp();
        $this->company = Company::factory()->create();
    }

    public function test_can_list_all_contacts()
    {
        Contact::factory(5)->create(['company_id' => $this->company->id]);

        $response = $this->getJson('/api/contacts');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'firstname', 'lastname', 'email', 'company_id']
                ],
                'total', 'per_page', 'current_page'
            ]);
    }

    public function test_can_create_a_contact()
    {
        $data = [
            'firstname' => 'John',
            'lastname' => 'Doe',
            'email' => 'john@example.com',
            'company_id' => $this->company->id,
        ];

        $response = $this->postJson('/api/contacts', $data);

        $response->assertStatus(201);
        $this->assertDatabaseHas('contacts', ['email' => 'john@example.com']);
    }

    public function test_validates_required_fields_on_create()
    {
        $response = $this->postJson('/api/contacts', []);

        $response->assertJsonStructure(['errors']);
        $response->assertJsonPath('errors.firstname.0', 'The firstname field is required.');
        $response->assertJsonPath('errors.lastname.0', 'The lastname field is required.');
        $response->assertJsonPath('errors.email.0', 'The email field is required.');
    }

    public function test_validates_email_format()
    {
        $data = [
            'firstname' => 'John',
            'lastname' => 'Doe',
            'email' => 'invalid-email',
            'company_id' => $this->company->id,
        ];

        $response = $this->postJson('/api/contacts', $data);

        $response->assertJsonPath('errors.email.0', 'The email field must be a valid email address.');
    }

    public function test_prevents_duplicate_emails()
    {
        Contact::factory()->create([
            'email' => 'test@example.com',
            'company_id' => $this->company->id
        ]);

        $data = [
            'firstname' => 'Jane',
            'lastname' => 'Doe',
            'email' => 'test@example.com',
            'company_id' => $this->company->id,
        ];

        $response = $this->postJson('/api/contacts', $data);

        $response->assertJsonPath('errors.email.0', 'The email has already been taken.');
        $this->assertEquals(1, Contact::where('email', 'test@example.com')->count());
    }

    public function test_validates_max_field_lengths()
    {
        $data = [
            'firstname' => str_repeat('a', 50),
            'lastname' => 'Doe',
            'email' => 'john@example.com',
            'company_id' => $this->company->id,
        ];

        $response = $this->postJson('/api/contacts', $data);

        $response->assertJsonPath('errors.firstname.0', 'The firstname field must not be greater than 45 characters.');
    }

    public function test_can_show_a_single_contact()
    {
        $contact = Contact::factory()->create(['company_id' => $this->company->id]);

        $response = $this->getJson("/api/contacts/{$contact->id}");

        $response->assertStatus(200)
            ->assertJsonPath('id', $contact->id)
            ->assertJsonPath('firstname', $contact->firstname)
            ->assertJsonPath('email', $contact->email);
    }

    public function test_returns_404_for_non_existent_contact()
    {
        $response = $this->getJson('/api/contacts/99999');

        $response->assertStatus(404);
    }

    public function test_can_update_a_contact()
    {
        $contact = Contact::factory()->create(['company_id' => $this->company->id]);

        $data = [
            'firstname' => 'Updated',
            'lastname' => 'Name',
            'email' => 'updated@example.com',
            'company_id' => $this->company->id,
        ];

        $response = $this->putJson("/api/contacts/{$contact->id}", $data);

        $response->assertStatus(200)
            ->assertJsonPath('firstname', 'Updated');

        $this->assertDatabaseHas('contacts', [
            'id' => $contact->id,
            'firstname' => 'Updated'
        ]);
    }

    public function test_can_update_contact_email_to_new_unique_email()
    {
        $contact = Contact::factory()->create(['company_id' => $this->company->id]);

        $data = [
            'firstname' => $contact->firstname,
            'lastname' => $contact->lastname,
            'email' => 'newemail@example.com',
            'company_id' => $this->company->id,
        ];

        $response = $this->putJson("/api/contacts/{$contact->id}", $data);

        $response->assertStatus(200);
        $this->assertDatabaseHas('contacts', ['email' => 'newemail@example.com']);
    }

    public function test_soft_deletes_a_contact()
    {
        $contact = Contact::factory()->create(['company_id' => $this->company->id]);

        $response = $this->deleteJson("/api/contacts/{$contact->id}");

        $response->assertStatus(200);
        $this->assertSoftDeleted('contacts', ['id' => $contact->id]);
    }

    public function test_can_get_contacts_report_by_area()
    {
        $company1 = Company::factory()->create(['postcode' => 'SW1A1AA']);
        $company2 = Company::factory()->create(['postcode' => 'M11AE']);

        Contact::factory(3)->create(['company_id' => $company1->id]);
        Contact::factory(2)->create(['company_id' => $company2->id]);

        $response = $this->getJson('/api/report/contacts-by-area');

        $response->assertStatus(200)
            ->assertJsonStructure([
                '*' => ['postcode', 'count']
            ]);
    }
}
