# ChaloChale Travel App

ChaloChale is a responsive travel website for discovering destinations and browsing curated trips. It includes destination filters, package search and sorting, saved trip favorites, and trip enquiry forms.

## Features

- Responsive homepage with destination search and featured packages
- Destination cards with category filters and live search
- Package search, category filters, sorting, and saved favorites
- Booking and contact enquiry forms
- Login and sign-up interface
- Shared responsive styling and accessible focus/reduced-motion support

## Pages

| Page | Description |
| --- | --- |
| `index.html` | Home, featured destinations, and packages |
| `destinations.html` | Destination cards, search, and category filters |
| `packages.html` | Package search, filters, sorting, and favorites |
| `booking.html` | Trip planning enquiry form |
| `about.html` | About ChaloChale |
| `contact.html` | Contact details and message form |
| `login.html` | Login interface |
| `signup.html` | Account creation interface |

## Run locally

This is a static site; no package installation is required. From the project folder, start a local web server:

```powershell
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

You can also open `index.html` directly, but a local server is recommended for consistent browser behavior.

## Project structure

```text
.
├── about.html
├── booking.html
├── contact.html
├── destinations.html
├── index.html
├── login.html
├── packages.html
├── signup.html
├── css/
│   └── style.css
├── images/
│   ├── beache.jpg
│   ├── city.jfif
│   └── mountain.jpg
└── js/
    └── script.js
```

## Notes

- Bootstrap and Font Awesome are loaded from CDNs, so those assets require an internet connection.
- Some destination and package photos are loaded from Unsplash. Local images are used as fallbacks where available.
- Login, sign-up, booking, and contact forms are front-end demonstrations. They do not authenticate users or send/store enquiries until connected to a backend service.
- Saved package favorites are stored in the browser's local storage on the current device.
