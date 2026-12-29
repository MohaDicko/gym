# Product Context: Gyme SAAS (Mali & Sahel)

## Product Truth
- **Name:** Gyme SAAS
- **Unique Mechanism:** Multi-tenant gym & fitness club operating system built for Mali and the Sahel (UEMOA), uniting Mobile Money / cash membership billing in FCFA (XOF), QR code access control, class scheduling, and multi-club management.
- **Audience & Scene:** Gym owners, club managers, reception staff, and fitness members in Bamako (ACI 2000, Badalabougou, Hippodrome), Sikasso, Ségou, and across the Sahel — operating on desktop at reception and mobile over 3G/4G.
- **Stack:** ASP.NET Core 9 + EF Core PostgreSQL (`apps/api-dotnet`), Next.js 16.5.1 + React 19.3.1 + Tailwind CSS 4.3.3 + Leaflet (`apps/web`), deployed on OVH VPS via Docker Compose.
- **Currency & Payments:** Franc CFA (`XOF` / FCFA), Orange Money, Wave, Moov Money, Sama Money, Cash at reception, plus optional card checkout.
