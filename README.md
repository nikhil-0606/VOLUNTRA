# VOLUNTRA — Small Acts. Big Impact.

**Live Site:** https://nikhil-0606.github.io/VOLUNTRA/

A modern volunteering platform connecting volunteers with verified NGOs, charities, and community initiatives.

## Features

- **Landing & Info Pages**: Hero with quick search, cause categories, featured drives, 4-step workflow, animated showcase metrics, About Us, and validated Contact form.
- **Opportunity Discovery**: Live search, 7 cause categories (`Education`, `Environment`, `Healthcare`, `Animal Welfare`, `Community Development`, `Food Distribution`, `Disaster Relief`), location filtering, and sorting.
- **Person's (Volunteer) Dashboard**: Track applications, cancel pending/accepted applications, view upcoming shifts, log completed hours, unlock impact badges, view hours by cause, and edit profile details.
- **Organization Dashboard**: Register organizations, create/edit/delete opportunities, monitor spot fill rates, filter applicants, accept/reject volunteers, and verify shift completions.
- **Supabase-Ready Data Layer**: Runs out of the box with `localStorage` persistence and sample data, or connects to Supabase when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured (see `supabase/schema.sql`).

## Getting Started

```powershell
# Install dependencies
npm.cmd install

# Start local development server
npm.cmd run dev

# Run tests
npm.cmd test

# Build for production
npm.cmd run build
```

On Windows, you can also double-click `start-voluntra.bat` in the project folder to launch the local server and open the app in your browser.
