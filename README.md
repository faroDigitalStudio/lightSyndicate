# Light Syndicate

**In a crowd of thousands, one light show is just for you.**

Light Syndicate brings gloving and LED flow performances to festivals and events. Visitors can meet the crew, watch featured shows, send someone a personal video or plan an in-person booking.

## Features

- Search the artist directory by name, handle or flow art and combine movement, energy and musicality filters
- Browse quick views, open individual profiles and share a link to a specific performance
- Feature up to four performances per artist with on-demand MP4 playback and optional social backups
- Estimate staffing and individual shows by attendance, performance format, simultaneous areas and hours per day
- Personalize a Send Light request with an artist, song, dedication and preferred length
- Pause the animated light trails or use the device’s reduced-motion preference

## Built with

- Static HTML, CSS and vanilla JavaScript
- Canvas 2D for the animated light shows and inline SVG for the performance artwork
- Native HTML video, optional Instagram embeds and TikTok links
- Formspark for two independent submission routes
- Optional Google Analytics 4 measurement

## Project files

| Path | Purpose |
| --- | --- |
| `index.html` | Homepage, crew calculator, event bookings and general inquiries |
| `artists.html` | Search, style filters and quick views |
| `artist.html` | Shared artist profile and performance player |
| `send-light.html` | Personal video requests and the live dedication card |
| `assets/js/crew.js` | Artist records, style options, staffing assumptions and service settings |
| `assets/js/syndicate.js` | Rendering, playback, animation, form handling and measurement |
| `assets/css/syndicate.css` | Layout, typography, color, interaction states and responsive styles |
| `assets/img/` | Brand artwork and artist portraits |
| `assets/videos/artists/` | Web-ready MP4s organized by artist ID |

## Updating an artist

Edit the artist’s record in `assets/js/crew.js`. Keep the `id` stable so profile links keep working. The directory, profile and Send Light selector use the same record.

- Use `style` for the flow art and `traits` for up to three style descriptors.
- Set `localShows` to the number of MP4s and list the song names in `titles` in matching order.
- Place `01.mp4` through `04.mp4` in `assets/videos/artists/<id>/`. The player also accepts `videos/artists/<id>/` at the project root. Keep one copy of each clip and store camera originals outside the repository.
- Set `sendLight: false` to opt out of video requests or `approved: false` to hide a profile from the directory.

The player requests a video only when a show opens. A shared show link opens that selection directly. For example, `artist.html?id=sleightwave&show=4` opens *Silent Flirt*.

## Review and release

Serve the project root with a static web server. No build step is required. Use relative paths so the same files work under a project path or at a domain root.

- Confirm artist details, playback and the public release with the crew.
- Check both Formspark routes from the intended host. Event bookings and general inquiries share one form. Send Light uses a separate form.
- Review the calculator’s crew ranges and minutes per show against the event layout. Estimates do not guarantee availability or pricing.
- To enable analytics, set `ga4` in `crew.js`. Accepted submissions emit `generate_lead` with a `lead_source` of `event_booking`, `general_inquiry` or `send_light`.

## Links

- [Faro Digital Studio](https://farodigitalstudio.com)
- [Light Syndicate repository](https://github.com/faroDigitalStudio/lightSyndicate)

