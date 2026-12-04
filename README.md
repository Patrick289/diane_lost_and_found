# FoundIt — Lost and Found

A Laravel + React/Inertia application for reporting lost or found items and arranging verified reunions.

## Run locally

From the `Diane` directory:

```sh
composer install
cp .env.example .env # Only for a fresh checkout without an existing .env
php artisan key:generate # Only for a fresh installation
php artisan migrate
php artisan storage:link
npm install
npm run build
php artisan serve
```

Configure the database in `.env` before migrating. Open the address printed by `php artisan serve`. For frontend development, run `npm run dev` in another terminal.

## Using FoundIt

- Anyone can browse, search, and filter the community board by lost/found, category, or status.
- Register or sign in to publish a report with a photo, location, date, and description.
- Use **My reports** to edit your reports, review responses, close a report, or mark an item as reunited.
- Respond to a report with identifying details and contact information. These details are visible only to you and the report owner.
- Use **My responses** to track submitted responses and their review status.
- Report owners can decline responses or approve a verified response. Approval marks the item as reunited and resolves other pending responses.

Photos accept JPG, PNG, and WebP up to 5 MB. Reports cannot use future dates. Accounts cannot respond to their own reports or submit duplicate responses. Closed and reunited reports remain visible but cannot accept new responses.

## Verification

```sh
php artisan test --compact
npm run types:check
npm run build
```

The application uses the existing registration, login, account settings, and team infrastructure. No demo accounts or sample reports are inserted into your database.
