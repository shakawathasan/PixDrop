# PixDrop 🎉

A modern event sharing application that allows users to create events, share photos, and collaborate with friends and family in real-time.

## Features

- **Event Creation**: Create events with custom room codes
- **Photo Sharing**: Upload and share photos instantly
- **Real-time Collaboration**: See updates as they happen
- **QR Code Sharing**: Generate QR codes for easy event access
- **Firebase Backend**: Cloud-based storage for 24/7 availability
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Firebase Firestore & Cloud Storage
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- Firebase account
- Git

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/pixdrop.git
cd pixdrop
```

2. Install dependencies:
```bash
npm install
```

3. Set up Firebase:
   - Create a Firebase project at https://console.firebase.google.com/
   - Enable Firestore Database
   - Copy your Firebase config to `js/firebase-config.js`

4. Start the development server:
```bash
npm run dev
```

## Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Firestore Database
4. Set up security rules (see `FIREBASE_CHECKLIST.md`)
5. Copy your config to the app

## Deployment

The app is configured for deployment on Vercel:

```bash
npm run build
npm run preview
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

If you find this project helpful, please give it a ⭐ on GitHub!