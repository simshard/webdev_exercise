# MGF - Contact Management Application

A full-stack web application for managing contact details, built with **Angular 17** and **Laravel 12**.

## Features

✅ Display all contacts with pagination
✅ Search and filter contacts
✅ Add new contacts with validation
✅ Edit existing contacts
✅ Soft-delete contacts
✅ Report showing number of contacts by area/postcode
✅ Comprehensive unit and feature tests (15 tests, 65 assertions)

## Tech Stack

**Frontend:**
- Angular 17
- TypeScript
- Tailwind CSS
- RxJS

**Backend:**
- Laravel 12
- MySQL/SQLite
- PHPUnit/Pest

## Architecture

```
webdev_exercise/
├── frontend/                 # Angular application
│   ├── src/app/
│   │   ├── components/      # Reusable components
│   │   ├── services/        # API services
│   │   └── pages/           # Page components
│   └── package.json
├── backend/                 # Laravel application
│   ├── app/
│   │   ├── Models/          # Eloquent models
│   │   ├── Http/
│   │   │   └── Controllers/ # API controllers
│   │   └── Exceptions/      # Custom exception handlers
│   ├── database/
│   │   ├── migrations/      # Database migrations
│   │   └── factories/       # Model factories for testing
│   ├── routes/
│   │   └── api.php          # API routes
│   ├── tests/
│   │   ├── Feature/         # Feature tests (database)
│   │   └── Unit/            # Unit tests (no database)
│   └── composer.json
├── proxy.js                 # CORS proxy server
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- PHP 8.4+
- MySQL 8.0+ (or SQLite for testing)
- Composer

### Backend Setup (Laravel)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install PHP dependencies:
   ```bash
   composer install
   ```

3. Create environment file:
   ```bash
   cp .env.example .env
   ```

4. Generate application key:
   ```bash
   php artisan key:generate
   ```

5. Configure database in `.env`:
   ```
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=webdev_exercise
   DB_USERNAME=root
   DB_PASSWORD=
   ```

6. Run migrations to create tables:
   ```bash
   php artisan migrate
   ```

7.  Seed the database with sample data:
   ```bash
   php artisan db:seed
   ```

8. Start the Laravel development server:
   ```bash
   php artisan serve
   ```
   The backend will run on `http://localhost:8000`

### Frontend Setup (Angular)

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Start the Angular development server:
   ```bash
   ng serve
   ```
   The frontend will run on `http://localhost:4200`

### Proxy Server (CORS)

1. Open a new terminal in the project root:
   ```bash
   node proxy.js
   ```
   The proxy server will run on `http://localhost:3000`

The Angular frontend connects through the proxy on port 3000, which forwards requests to the Laravel backend on port 8000.

## Running Tests

### Run all tests:
```bash
cd backend
php artisan test
```

### Run only feature tests:
```bash
php artisan test tests/Feature
```

### Run only unit tests:
```bash
php artisan test tests/Unit
```

### Run specific test file:
```bash
php artisan test tests/Feature/ContactApiTest.php
```

### View test coverage:
```bash
php artisan test --coverage
```
 Xdebug or PCOV required

## API Endpoints

All endpoints are prefixed with `/api/`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/contacts` | List all contacts (paginated) |
| POST | `/contacts` | Create a new contact |
| GET | `/contacts/{id}` | Get a specific contact |
| PUT | `/contacts/{id}` | Update a contact |
| DELETE | `/contacts/{id}` | Soft-delete a contact |
| GET | `/companies` | List all companies |
| GET | `/report/contacts-by-area` | Get contacts grouped by area/postcode |

## Design Decisions

### Why a Proxy Server?

The Angular frontend and Laravel backend run on different ports (4200 and 8000 respectively). Modern browsers enforce the **Same-Origin Policy**, which blocks requests between different origins for security reasons.

**Solution:** A proxy server on port 3000 forwards requests from the frontend to the backend and adds CORS (Cross-Origin Resource Sharing) headers to the responses. This allows the frontend to communicate with the backend during development.

```
Frontend (localhost:4200)
    ↓ (HTTP request)
Proxy Server (localhost:3000)
    ↓ (forwards request)
Backend (localhost:8000)
    ↓ (response with CORS headers)
Proxy Server
    ↓ (sends response)
Frontend (receives response)
```

In production, the frontend would typically be served from the same origin as the backend, eliminating the need for a proxy.

### Why Modified Validation Responses?

Laravel's default validation exception returns a **422 (Unprocessable Entity)** status code with errors in the response body. However, due to middleware handling and CORS proxy behavior during development, the proxy was converting this to a **200 (OK)** response.

**Solution:** Instead of fighting the middleware, I adapted the frontend to handle validation errors that arrive with a 200 status code:

```typescript
// Frontend detects errors in the response body
next: (response: any) => {
  if (response.errors) {
    // Display validation errors
    this.fieldErrors = response.errors;
    return;
  }
  // Otherwise, contact was created successfully
}
```

This approach:
- ✅ Works with the current middleware setup
- ✅ Still prevents duplicate emails from being created (backend validation)
- ✅ Provides clear error messages to users
- ✅ Separates frontend validation (UX) from backend validation (data integrity)

The backend always validates and prevents duplicate emails at the database level with a unique constraint on the `email` column.

## Database Schema

### Contacts Table
```sql
CREATE TABLE contacts (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  firstname VARCHAR(45) NOT NULL,
  lastname VARCHAR(45) NOT NULL,
  email VARCHAR(90) NOT NULL UNIQUE,
  company_id BIGINT NOT NULL,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  deleted_at TIMESTAMP NULL (soft delete),
  FOREIGN KEY (company_id) REFERENCES companies(id)
);
```

### Companies Table
```sql
CREATE TABLE companies (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255) NOT NULL,
  postcode VARCHAR(10),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

## Project Structure Explanation

### Frontend Components
- **contact-list**: Displays paginated contacts with search/filter
- **contact-form**: Form for creating/editing contacts
- **contact-detail**: Shows individual contact details
- **navbar**: Navigation header
- **confirm-modal**: Reusable confirmation dialog

### Backend Controllers
- **ContactController**: Handles all contact CRUD operations
- **CompanyController**: Handles company listing

### Services
- **ContactService**: Manages contact API calls
- **CompanyService**: Manages company API calls

## Testing Strategy

**Feature Tests** (12 tests):
- Test API endpoints with real database
- Verify CRUD operations work correctly
- Validate form input rules
- Test unique email constraint
- Test soft delete functionality
- Test report generation

**Unit Tests** (3 tests):
- Test model relationships
- Verify model configuration
- Test trait usage

All tests use an in-memory SQLite database for speed and isolation.










..............................................................................................................

............................................................................................................



## Troubleshooting

### Backend won't start
```bash
# Check if port 8000 is in use
lsof -i :8000
# Kill the process if needed
kill -9 <PID>
```

### Frontend won't start
```bash
# Check if port 4200 is in use
lsof -i :4200
# Clear Angular cache
rm -rf node_modules/.angular
```

### Proxy connection refused
```bash
# Ensure backend is running on port 8000
# Then restart proxy server
node proxy.js
```

### Database migration fails
```bash
# Check MySQL is running
# Verify .env database credentials
# Drop and recreate database if needed
php artisan migrate:fresh
```

### Tests fail with "database connection error"
```bash
# Clear test cache
php artisan cache:clear
# Run tests again
php artisan test
```
