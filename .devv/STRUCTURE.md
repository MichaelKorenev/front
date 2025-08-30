# This file is only for editing file nodes, do not break the structure
## Project Description
AI-powered zoo monitoring system with automatic processing and role-based access. Regular users record and upload audio observations which are automatically processed using a configurable mode (standard/deep). Administrators manage processing settings, view all reports, and can edit transcription results and extracted entities. Only analysis reports are persisted, not audio files.

## Key Features
- **Role-based access control**: User and Admin roles with different permissions
- **User features**: Audio recording and file upload with automatic processing
- **Admin features**: Global processing mode configuration, report viewing/editing, transcript and entity management
- **Automatic processing workflow**: Upload → Instant processing → Report generation → Admin review/editing
- **Two processing modes**: Standard (fast) and Deep (detailed analysis) - set globally by admin
- **Entity extraction**: Automatic detection of animals, behaviors, vitals, feeding data
- **Report-only storage**: Only analysis reports persist, audio files processed temporarily
- **Admin settings page**: Configure processing mode for all future uploads
- **Modern admin interface**: Report management and editing with back navigation

## Data Storage
**Local Only:** 
- Processing reports: Persistent Zustand store with transcript and entity data
- User roles: Persistent role switching (user/admin)
- Processing settings: Persistent global mode configuration (standard/deep)
- Processing results: Mock backend simulation with immediate processing
- File uploads: Immediate processing, no temporary storage

## SDK & External Services
**Devv SDK:** None currently used (system designed for future backend integration)
**External APIs:** None (WebSocket connections currently mock endpoints)
**Environment Variables:** None required for current implementation

/src
├── assets/          # Static resources directory, storing static files like images and fonts
│
├── components/      # Components directory
│   ├── ui/         # Pre-installed shadcn/ui components, avoid modifying or rewriting unless necessary
│   ├── AudioRecorder.tsx # Voice recording with WAV file save to audio store
│   ├── FileUpload.tsx    # Drag & drop audio file upload with store integration
│   ├── RoleSwitcher.tsx  # User role switching component (user/admin)
│   ├── AnimalCard.tsx    # Animal profile display with vitals and recent observations
│   ├── AlertsPanel.tsx   # Alert management and notification display
│   └── ObservationHistory.tsx # Filterable observation timeline
│
├── hooks/          # Custom Hooks directory
│   ├── use-mobile.ts # Pre-installed mobile detection Hook from shadcn
│   └── use-toast.ts  # Toast notification system hook for displaying toast messages
│
├── lib/            # Utility library directory
│   └── utils.ts    # Utility functions, including the cn function for merging Tailwind class names
│
├── pages/          # Page components directory, based on React Router structure
│   ├── HomePage.tsx # Landing page with feature showcase and navigation to dashboard
│   ├── DashboardPage.tsx # Role-based dashboard (user: recording/upload, admin: overview only)
│   ├── AdminPage.tsx # Admin panel for report viewing/editing with back navigation
│   ├── AdminSettingsPage.tsx # Admin settings for processing mode configuration
│   └── NotFoundPage.tsx # 404 error page component, displays when users access non-existent routes
│
├── store/          # Zustand state management
│   ├── audio-store.ts      # Recording upload & report management with processing modes
│   ├── user-store.ts       # User role management (user/admin) with persistence
│   └── observation-store.ts # Animal data, observations, alerts, filtering logic
│
├── App.tsx         # Root component with routing: / (home), /dashboard, /admin
├── main.tsx        # Entry file, rendering the root component and mounting to the DOM
└── index.css       # Professional zoo monitoring design system with nature-inspired colors