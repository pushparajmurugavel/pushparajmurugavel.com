# Catalog and role setup

1. In the Supabase dashboard, open **SQL Editor** and run `schema.sql`.
2. The requested account `pushparajm2002@gmail.com` has been created and confirmed in Supabase Auth. Running `schema.sql` also backfills its profile and grants it the initial `admin` role.
3. For any later admin accounts, grant administrator access by email in SQL Editor:

```sql
update public.profiles
set role = 'admin'
where email = 'your-email@example.com';
```

The registration form never accepts a role. Every new account is assigned `user` by the database trigger. Promote or revoke administrators from the Supabase SQL Editor only.

The admin catalog is at `/admin`. Add a book cover by entering an image URL. The storefront uses the seeded legacy books until the schema is installed; after installation, edits in the admin catalog drive the books page, homepage cards, and server-side checkout prices.
