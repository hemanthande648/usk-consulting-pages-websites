# USK Services Website - Startup Guide

## 🚀 Quick Start

### Prerequisites
- Node.js (version 16 or higher)
- npm (comes with Node.js)
- Git (optional, for version control)

### Installation & Setup

1. **Clone or Download the Project**
   ```bash
   # If using Git
   git clone <repository-url>
   cd uskservices
   
   # Or simply navigate to the project folder
   cd uskservices
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   ```bash
   # Copy the environment example file
   cp env.example .env
   
   # Edit .env file with your settings
   # At minimum, update the email configuration:
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ```

4. **Start the Server**
   ```bash
   # Development mode (with auto-restart)
   npm run dev
   
   # Production mode
   npm start
   ```

5. **Access the Website**
   - Main Website: http://localhost:3000
   - Admin Dashboard: http://localhost:3000/admin.html

## 📧 Email Configuration

### Gmail Setup
1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account Settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
3. Update your `.env` file:
   ```
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-16-character-app-password
   ```

### Alternative Email Services
You can modify the email configuration in `server.js` to use other services like:
- Outlook/Hotmail
- Yahoo Mail
- Custom SMTP server

## 🗄️ Database

The website uses SQLite database which is automatically created when you first start the server.

- **Database File**: `usk_services.db`
- **Tables Created**:
  - `client_requirements` - Client form submissions
  - `student_applications` - Student application forms
  - `contact_messages` - Contact form messages
  - `newsletter_subscriptions` - Newsletter subscriptions

## 📁 File Uploads

- **Upload Directory**: `uploads/` (created automatically)
- **Supported Formats**: PDF, DOC, DOCX, JPG, PNG, GIF
- **File Size Limit**: 5MB per file
- **Security**: Files are validated for type and size

## 🖼️ AI Images

### Adding AI Images
1. Generate AI images using the prompts in `images/README.md`
2. Place images in the `images/` directory with the exact filenames specified
3. The website will automatically load and display the images

### Required Images
- **Hero Section**: `hero-ai.jpg`, `hero-vlsi.jpg`, `hero-robotics.jpg`, `hero-iot.jpg`
- **Services**: `service-consultancy.jpg`, `service-training.jpg`, `service-staffing.jpg`, `service-innovation.jpg`
- **Technology Domains**: `tech-ai-ml.jpg`, `tech-vlsi.jpg`, `tech-robotics.jpg`, `tech-iot.jpg`, `tech-embedded.jpg`

### Alternative Image Sources
If AI-generated images are not available:
- Unsplash.com (free stock photos)
- Pexels.com (free stock photos)
- Shutterstock.com (paid stock photos)

## 🔧 Configuration Options

### Server Configuration
```env
PORT=3000                    # Server port
NODE_ENV=development         # Environment mode
```

### Security Settings
```env
JWT_SECRET=your-secret-key   # For future authentication
SESSION_SECRET=your-session-secret
```

### Rate Limiting
```env
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100  # Max requests per window
```

## 📊 Admin Dashboard

### Access
- URL: http://localhost:3000/admin.html
- Features:
  - View all form submissions
  - Analytics dashboard
  - Export data (future feature)
  - Manage submissions

### Security Note
The admin dashboard is currently open access. For production, implement authentication:
1. Add login system
2. Implement JWT tokens
3. Add role-based access control

## 🚀 Deployment

### Local Development
```bash
npm run dev
```

### Production Deployment
1. **Environment Setup**
   ```bash
   NODE_ENV=production
   PORT=3000
   ```

2. **Process Manager (PM2)**
   ```bash
   npm install -g pm2
   pm2 start server.js --name "usk-services"
   pm2 startup
   pm2 save
   ```

3. **Reverse Proxy (Nginx)**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

### Cloud Deployment Options
- **Heroku**: Easy deployment with Git integration
- **Vercel**: Great for static sites with serverless functions
- **AWS**: EC2, Lambda, or Elastic Beanstalk
- **Google Cloud**: App Engine or Compute Engine
- **DigitalOcean**: Droplets or App Platform

## 🔍 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Find process using port 3000
   netstat -ano | findstr :3000
   
   # Kill the process
   taskkill /PID <process-id> /F
   ```

2. **Email Not Sending**
   - Check Gmail app password
   - Verify 2FA is enabled
   - Check firewall/antivirus settings

3. **Database Errors**
   - Ensure write permissions in project directory
   - Check if SQLite is properly installed

4. **File Upload Issues**
   - Verify uploads directory exists
   - Check file size and type restrictions
   - Ensure proper permissions

### Logs
- **Server Logs**: Check console output
- **Error Logs**: Look for error messages in terminal
- **Database Logs**: Check `usk_services.db` file

## 📞 Support

For technical support or questions:
- Email: contact@uskservices.com
- Phone: +91-9246641023

## 🔄 Updates

To update the website:
1. Backup your database: `cp usk_services.db backup.db`
2. Pull latest changes: `git pull origin main`
3. Install new dependencies: `npm install`
4. Restart server: `npm start`

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.
