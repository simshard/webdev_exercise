<?php

namespace Tests\Unit;

use App\Models\Contact;
use App\Models\Company;
use PHPUnit\Framework\TestCase;

class ContactTest extends TestCase
{
    public function test_contact_has_company_relationship()
    {
        $contact = new Contact();
        $this->assertTrue(method_exists($contact, 'company'));
    }

    public function test_contact_is_fillable()
    {
        $contact = new Contact();
        $fillable = ['firstname', 'lastname', 'email', 'company_id'];

        foreach ($fillable as $field) {
            $this->assertContains($field, $contact->getFillable());
        }
    }

    public function test_contact_uses_soft_deletes()
    {
        $contact = new Contact();
        $this->assertTrue(in_array('Illuminate\Database\Eloquent\SoftDeletes', class_uses($contact)));
    }
}
