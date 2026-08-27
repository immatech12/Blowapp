# Blow

Restaurant food ordering & management system. This phase delivers the
**project structure** and the **landing page** only, per the brief — the
customer, staff, delivery, and manager experiences come in later phases.

## Structure

```
Blow/
├── index.php                  Landing page entry point
├── components/
│   ├── landing/                10 section partials included by index.php
│   ├── auth/                   login.php, register.php (layout only for now)
│   ├── customer/                reserved — next phase
│   ├── staff/                   reserved — next phase
│   ├── delivery/                reserved — next phase
│   └── manager/                  reserved — next phase
├── assets/
│   ├── css/                    variables, base, header, hero, sections, footer, auth
│   ├── js/                     header.js, hero.js, scroll-reveal.js
│   ├── images/                 logo-mark.svg (placeholder — swap for your logo)
│   └── videos/                 drop herovideo1/2/3.mp4 here (see README inside)
├── backend/
│   ├── config/db.php            PDO connection to the `Blow` database
│   ├── includes/functions.php   JSON response / sanitize helpers
│   └── api/                     reserved for auth + data endpoints
└── database/blow.sql            Schema (users table for now)
```

## Running it

1. Import `database/blow.sql` into MySQL (creates the `Blow` database).
2. Update credentials in `backend/config/db.php` if they differ from the defaults.
3. From the `Blow/` folder: `php -S localhost:8000`
4. Open `http://localhost:8000`

## Assets you still need to add

- **Logo**: replace `assets/images/logo-mark.svg` with your real logo, or point
  `components/landing/header.php` at your file.
- **Hero videos**: drop `herovideo1.mp4`, `herovideo2.mp4`, `herovideo3.mp4` into
  `assets/videos/`. Until then, each slide shows a stand-in photo automatically.

## Brand

Colors, type, and spacing all live in `assets/css/variables.css` as CSS custom
properties — change a token there and it updates everywhere.



customer header edoit the style make it like style of this image i provide you but change the yellow to write and make it glass design the logo then search then icon  order, cart, account if click the acciunt icon show dropdown like how its now. and the icon should look modern