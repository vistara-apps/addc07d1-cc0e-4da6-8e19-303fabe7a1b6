# Chronosync AI

Your intelligent meeting scheduler that prevents conflicts and prepares you for every conversation.

## 🚀 Features

### Core Features
- **Intelligent Availability Setting**: Automatically blocks focus time, travel time, and buffers around meetings based on user-defined personal rules
- **Conflict Resolution Engine**: Proactively identifies potential double-bookings and suggests solutions
- **Personalized Booking Links**: Generates unique, customizable booking links that reflect real-time availability
- **Automated Meeting Briefings**: Gathers relevant context (attendee profiles, past interactions, shared documents) and delivers it before each meeting

### Base Mini App Features
- **In-Frame Actions**: Quick scheduling and availability checks without leaving Farcaster
- **Frame Integration**: Seamless integration with Farcaster frames for social scheduling
- **Notification Moments**: Smart alerts for conflicts and meeting preparations

## 🛠️ Tech Stack

- **Framework**: Next.js 14 with App Router
- **Styling**: Tailwind CSS with custom design system
- **Language**: TypeScript
- **Base Integration**: Base MiniKit for Farcaster integration
- **Deployment**: Vercel-ready

## 📁 Project Structure

```
├── app/
│   ├── api/                    # API routes
│   │   ├── calendar/          # Calendar management
│   │   ├── booking-links/     # Booking link management
│   │   ├── briefings/         # Meeting briefings
│   │   └── frame/             # Farcaster frame actions
│   ├── book/                  # Booking pages
│   │   └── [userId]/[meetingType]/
│   ├── components/            # React components
│   │   ├── CalendarView.tsx   # Main calendar interface
│   │   ├── RulesConfigurator.tsx
│   │   ├── BookingLinksManager.tsx
│   │   ├── MeetingBriefings.tsx
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── ui/                # UI components
│   ├── globals.css            # Global styles & design tokens
│   ├── layout.tsx             # Root layout
│   └── page.tsx               # Main dashboard
├── lib/
│   └── minikit.ts             # Base MiniKit utilities
└── tailwind.config.ts         # Tailwind configuration
```

## 🎨 Design System

### Colors
- **Background**: `hsla(235, 11%, 8%, 1)`
- **Accent**: `hsla(10, 99%, 57%, 1)`
- **Primary**: `hsla(238, 93%, 60%, 1)`
- **Surface**: `hsla(235, 11%, 15%, 1)`
- **Text Primary**: `hsla(0, 0%, 95%, 1)`
- **Text Secondary**: `hsla(0, 0%, 70%, 1)`

### Typography
- **Body**: `font-sans text-base/relaxed font-normal`
- **Caption**: `font-sans text-sm/relaxed font-normal`
- **Display**: `font-heading text-4xl/relaxed font-bold`

### Spacing & Layout
- **Grid**: 12-column fluid grid with 16px gutter
- **Container**: `max-w-xl px-4 mx-auto`
- **Spacing Scale**: 8px, 12px, 20px

## 🔧 API Endpoints

### Calendar API (`/api/calendar`)
- `GET /api/calendar?userId={userId}` - Get user's calendar events
- `POST /api/calendar` - Create new calendar event
- `PUT /api/calendar` - Update existing event
- `DELETE /api/calendar?eventId={eventId}` - Delete event

### Booking Links API (`/api/booking-links`)
- `GET /api/booking-links?userId={userId}` - Get user's booking links
- `POST /api/booking-links` - Create new booking link
- `PUT /api/booking-links` - Update booking link
- `DELETE /api/booking-links?linkId={linkId}` - Delete booking link

### Briefings API (`/api/briefings`)
- `GET /api/briefings?userId={userId}&eventId={eventId}` - Get meeting briefings
- `POST /api/briefings` - Generate new briefing
- `PUT /api/briefings` - Update briefing
- `DELETE /api/briefings?briefingId={briefingId}` - Delete briefing

### Frame API (`/api/frame`)
- `POST /api/frame` - Handle frame actions (view day, create booking link)
- `GET /api/frame` - Get frame metadata

## 🚀 Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chronosync-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## 📦 Build & Deploy

### Build for production
```bash
npm run build
```

### Start production server
```bash
npm start
```

### Deploy to Vercel
```bash
npm i -g vercel
vercel
```

## 🔐 Environment Variables

Create a `.env.local` file with:

```env
# Add your environment variables here
# For production deployment, configure these in your hosting platform
```

## 📊 Business Model

**Subscription Tiers:**
- **Free**: Limited features (5 auto-scheduled events/month)
- **Pro**: $10/mo - Unlimited auto-scheduling, advanced conflict resolution, personalized booking links
- **Premium**: $25/mo - All Pro features + automated meeting briefings

## 🎯 User Flows

1. **Onboarding**: Calendar integration via OAuth
2. **Rule Setting**: Configure personal availability rules
3. **Booking Link Creation**: Generate shareable scheduling links
4. **In-Frame Actions**: Quick scheduling from Farcaster
5. **Meeting Preparation**: Automated briefing generation

## 🔄 Development Roadmap

- [x] Basic calendar integration
- [x] API endpoints implementation
- [x] UI/UX design system
- [x] Base Mini App integration
- [x] Frame actions
- [ ] Google Calendar API integration
- [ ] Microsoft Graph API integration
- [ ] Advanced conflict resolution AI
- [ ] Meeting briefing AI generation
- [ ] Mobile responsive design
- [ ] Push notifications

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For support, email support@chronosync.ai or join our Discord community.

---

Built with ❤️ for busy professionals who value their time.

