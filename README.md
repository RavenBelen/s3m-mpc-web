# Sandigan ng Maligayang Mamamayan ng Makina MPC Website

A React website for Sandigan ng Maligayang Mamamayan ng Makina Multi-Purpose Cooperative (S3M MPC), built with Vite and React Router.

## Run locally with XAMPP

1. Open XAMPP Control Panel and start **MySQL**. Start **Apache** too if you use it to open phpMyAdmin.
2. Open `http://localhost/phpmyadmin` in your browser.
3. Create a database named `s3m_mpc` (choose `utf8mb4_unicode_ci` if asked).
4. Select `s3m_mpc` → **Import** → choose `database/schema.sql` → **Import**.
5. Copy `.env.example` to `.env.local`. The sample values are for a basic local XAMPP setup. If your MySQL root account has a password, put it in `MYSQL_PASSWORD`.
6. In the project folder, run `npm install` once, then run `npm run dev`.
7. Open the local URL shown in the terminal (usually `http://127.0.0.1:5173`). Submit a contact form and check the `tickets` table in phpMyAdmin.

With email settings left blank, ticket messages are stored locally in MySQL and are not emailed. This setup listens only on your computer. Keep XAMPP and the website local; don’t expose the MySQL service to the internet.

## Useful commands

- `npm run dev` — start the local development server
- `npm run lint` — check the source with Oxlint
- `npm run build` — create the production site in `dist`
- `npm run preview` — preview the production build locally

## Pages

- `/` — Home
- `/about` — About Us
- `/membership` — Membership
- `/services` — Services
- `/programs` — Programs & Livelihood
- `/news` — News & Events
- `/contact` — Contact Us

Shared page components are in `src/components`, route content is in `src/pages`, and the navigation menu data is in `src/data/navigation.js`.

The employee photo carousel looks for `employee-group-01.jpg`, `employee-group-02.jpg`, and `employee-group-03.jpg` in `public/people`. Add photos with those names to fill its slides. To add more slides or use other filenames, update the `photos` list in `src/components/PeopleCarousel.jsx`. The organizational chart is a separate portrait photo area. Replace sample copy, contact details, membership requirements, and service descriptions with approved information before publishing.

## Contact tickets (local MySQL + optional email)

The contact form posts to `api/tickets.js`, shared by a small local Express server and the Vercel function. It saves valid messages to MySQL and creates an `S3M-YYYY-000001` ticket number. Email through Resend is optional during local development. PHP and PHPMailer are not used for the form API.

For later Vercel deployment, the `api/tickets.js` function can use hosted MySQL and Resend credentials from Vercel Environment Variables. The XAMPP database at `127.0.0.1` is only reachable from this computer and will not work from a public Vercel deployment.
