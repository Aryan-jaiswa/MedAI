# 🏥 MediMindAI

**AI-Powered Medical Report Analysis & Healthcare Assistant**

MediMindAI is a sophisticated healthcare platform that leverages artificial intelligence to provide instant medical report analysis, simplified explanations, and intelligent health insights. Built with modern web technologies, it offers a seamless experience for patients and healthcare professionals.

## ✨ Features

### 🔍 **Intelligent Report Analysis**
- **PDF Upload & Processing**: Upload medical reports in PDF format for instant AI analysis
- **Simplified Summaries**: Get easy-to-understand explanations of complex medical terminology
- **Multi-language Support**: Available in English and Hindi for broader accessibility
- **Real-time Processing**: Fast analysis with status tracking (Processing → Completed)

### 🤖 **AI-Powered Chat Assistant**
- **Medical Q&A**: Ask questions about your health and get AI-powered responses
- **Context-Aware**: Understands medical context and provides relevant information
- **Voice Input**: Use voice commands for hands-free interaction
- **Fallback Responses**: Intelligent responses for common medical queries

### 🎯 **Smart Dashboard**
- **Health Statistics**: Overview of your medical data and reports
- **Recent Reports**: Quick access to your latest completed analyses
- **Progress Tracking**: Monitor your health journey over time
- **Clean Interface**: Modern, dark-themed UI for comfortable viewing

### 🔗 **Telegram Integration**
- **Bot Integration**: Connect with Telegram bot for detailed medical reviews
- **External Consultation**: Get additional insights through messaging platform
- **Seamless Access**: One-click integration from the web interface

### 📞 **Emergency Features**
- **Quick Access**: Emergency contact numbers readily available
- **Doctor Connect**: Direct line to healthcare professionals
- **Emergency Protocols**: Fast access to critical medical assistance

## 🛠️ Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **TailwindCSS** for modern, responsive styling
- **Radix UI** for accessible component primitives
- **TanStack Query** for efficient data fetching
- **Lucide React** for beautiful icons
- **Wouter** for lightweight routing

### Backend
- **Express.js** with TypeScript
- **Drizzle ORM** for type-safe database operations
- **Neon Database** (PostgreSQL) for data storage
- **Google Gemini AI** for intelligent analysis
- **Perplexity API** for enhanced AI responses

### AI & Analysis
- **Google Gemini** for medical report analysis
- **Perplexity AI** for conversational responses
- **Voice Recognition** for accessibility features
- **PDF Processing** for document analysis

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- PostgreSQL database (Neon recommended)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd MediMindAI
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install
   
   # Install client dependencies
   cd client
   npm install
   cd ..
   ```

3. **Environment Setup**
   ```bash
   # Copy environment template
   cp .env.example .env
   
   # Add your API keys and database URL
   GEMINI_API_KEY=your_gemini_api_key
   PERPLEXITY_API_KEY=your_perplexity_api_key
   DATABASE_URL=your_neon_database_url
   ```

4. **Database Setup**
   ```bash
   # Push database schema
   npm run db:push
   ```

5. **Start Development Servers**
   ```bash
   # Terminal 1: Start backend server
   npm run dev
   
   # Terminal 2: Start frontend client
   cd client
   npm run dev
   ```

6. **Access the Application**
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000`

## 📁 Project Structure

```
MediMindAI/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── layout/     # Header, sidebar, navigation
│   │   │   └── ui/         # Base UI components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── lib/            # Utilities and configurations
│   │   ├── pages/          # Application pages/routes
│   │   └── main.tsx        # Application entry point
│   └── public/             # Static assets
├── server/                 # Express.js backend
│   ├── services/           # AI and external service integrations
│   ├── routes.ts           # API route definitions
│   ├── db.ts              # Database configuration
│   └── index.ts           # Server entry point
├── shared/                 # Shared TypeScript schemas
├── migrations/             # Database migrations
└── README.md              # Project documentation
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL=postgresql://user:password@host:port/database

# AI Services
GEMINI_API_KEY=your_gemini_api_key_here
PERPLEXITY_API_KEY=your_perplexity_api_key_here

# Application
NODE_ENV=development
PORT=5000
```

### API Keys Setup

1. **Google Gemini API**
   - Visit [Google AI Studio](https://makersuite.google.com/)
   - Create a new API key
   - Add to `.env` as `GEMINI_API_KEY`

2. **Perplexity API**
   - Sign up at [Perplexity AI](https://perplexity.ai/)
   - Generate API key from dashboard
   - Add to `.env` as `PERPLEXITY_API_KEY`

3. **Neon Database**
   - Create account at [Neon](https://neon.tech/)
   - Create new PostgreSQL database
   - Copy connection string to `DATABASE_URL`

## 📚 API Documentation

### Core Endpoints

- `GET /api/stats` - Dashboard statistics
- `GET /api/reports` - User medical reports
- `POST /api/upload` - Upload medical reports
- `POST /api/chat` - AI chat interactions
- `GET /api/health` - Health check endpoint

### Report Status Flow

```
Upload → Processing → Completed/Failed
```

## 🎨 UI/UX Features

### Design System
- **Dark Theme**: Eye-friendly dark interface with blue/grey accents
- **Responsive**: Mobile-first design for all devices
- **Accessibility**: WCAG compliant with proper ARIA labels
- **Animations**: Smooth transitions and hover effects

### User Experience
- **Progressive Loading**: Skeleton screens during data fetch
- **Error Handling**: Graceful error states with recovery options
- **Voice Control**: Hands-free interaction capabilities
- **Multi-language**: Seamless language switching

## 🔒 Security & Privacy

- **Data Encryption**: All medical data encrypted at rest and in transit
- **API Security**: Rate limiting and authentication on all endpoints
- **Privacy First**: No sensitive data stored in client-side code
- **HIPAA Considerations**: Built with healthcare compliance in mind

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage

# E2E tests
npm run test:e2e
```

## 📦 Deployment

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

### Docker Deployment

```bash
# Build Docker image
docker build -t medimindai .

# Run container
docker run -p 5000:5000 medimindai
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Aditya Kasuhik**
- GitHub: [@adityakasuhik](https://github.com/adityakasuhik)
- Email: aditya.kasuhik@example.com

## 🙏 Acknowledgments

- Google Gemini AI for intelligent medical analysis
- Perplexity AI for conversational capabilities
- Radix UI for accessible component primitives
- TailwindCSS for beautiful, responsive design
- The open-source community for amazing tools and libraries

## 📞 Support

For support, email support@medimindai.com or join our [Telegram Bot](TELEGRAM_BOT_LINK_PLACEHOLDER) for detailed medical reviews.

---

**Built with ❤️ for better healthcare accessibility**#   M e d A I  
 