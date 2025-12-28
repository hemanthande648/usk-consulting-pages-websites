const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const nodemailer = require('nodemailer');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const compression = require('compression');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdnjs.cloudflare.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:", "blob:"],
      connectSrc: ["'self'"]
    }
  }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Middleware
app.use(compression());
app.use(morgan('combined'));
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname, './')));

// File upload configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image and document files are allowed!'));
    }
  }
});

// Database setup
const db = new sqlite3.Database('./usk_services.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    initializeDatabase();
  }
});

function initializeDatabase() {
  // Create tables
  db.serialize(() => {
    // Client requirements table
    db.run(`CREATE TABLE IF NOT EXISTS client_requirements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company_name TEXT NOT NULL,
      contact_person TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      service_type TEXT NOT NULL,
      technology_domain TEXT NOT NULL,
      project_description TEXT NOT NULL,
      budget_range TEXT NOT NULL,
      timeline TEXT NOT NULL,
      team_size TEXT NOT NULL,
      additional_requirements TEXT,
      resume_file TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Student applications table
    db.run(`CREATE TABLE IF NOT EXISTS student_applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      education_level TEXT NOT NULL,
      institution TEXT NOT NULL,
      graduation_year TEXT NOT NULL,
      program_interest TEXT NOT NULL,
      experience_level TEXT NOT NULL,
      skills TEXT NOT NULL,
      career_goals TEXT NOT NULL,
      resume_file TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Contact messages table
    db.run(`CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Newsletter subscriptions table
    db.run(`CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
  });
}

// Email configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'contact@uskservices.com',
    pass: process.env.EMAIL_PASS || 'your-app-password'
  }
});

// Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/about', (req, res) => {
  res.sendFile(path.join(__dirname, 'about.html'));
});

app.get('/services', (req, res) => {
  res.sendFile(path.join(__dirname, 'services.html'));
});

app.get('/clients', (req, res) => {
  res.sendFile(path.join(__dirname, 'clients.html'));
});

app.get('/students', (req, res) => {
  res.sendFile(path.join(__dirname, 'students.html'));
});

app.get('/contact', (req, res) => {
  res.sendFile(path.join(__dirname, 'contact.html'));
});

// API Routes
app.post('/api/client-requirement', upload.single('resume'), async (req, res) => {
  try {
    const {
      company_name,
      contact_person,
      email,
      phone,
      service_type,
      technology_domain,
      project_description,
      budget_range,
      timeline,
      team_size,
      additional_requirements
    } = req.body;

    const resume_file = req.file ? req.file.filename : null;

    const sql = `INSERT INTO client_requirements 
      (company_name, contact_person, email, phone, service_type, technology_domain, 
       project_description, budget_range, timeline, team_size, additional_requirements, resume_file)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.run(sql, [
      company_name, contact_person, email, phone, service_type, technology_domain,
      project_description, budget_range, timeline, team_size, additional_requirements, resume_file
    ], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Failed to save requirement' });
      }

      // Send email notification
      const mailOptions = {
        from: process.env.EMAIL_USER || 'contact@uskservices.com',
        to: 'contact@uskservices.com',
        subject: `New Client Requirement: ${company_name}`,
        html: `
          <h2>New Client Requirement Submitted</h2>
          <p><strong>Company:</strong> ${company_name}</p>
          <p><strong>Contact Person:</strong> ${contact_person}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Phone:</strong> ${phone}</p>
          <p><strong>Service Type:</strong> ${service_type}</p>
          <p><strong>Technology Domain:</strong> ${technology_domain}</p>
          <p><strong>Project Description:</strong> ${project_description}</p>
          <p><strong>Budget Range:</strong> ${budget_range}</p>
          <p><strong>Timeline:</strong> ${timeline}</p>
          <p><strong>Team Size:</strong> ${team_size}</p>
          <p><strong>Additional Requirements:</strong> ${additional_requirements || 'None'}</p>
          ${resume_file ? `<p><strong>Resume:</strong> ${resume_file}</p>` : ''}
        `
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error('Email error:', error);
        } else {
          console.log('Email sent:', info.response);
        }
      });

      res.json({ success: true, message: 'Requirement submitted successfully!' });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

app.post('/api/student-application', upload.single('resume'), async (req, res) => {
  try {
    const {
      full_name,
      email,
      phone,
      education_level,
      institution,
      graduation_year,
      program_interest,
      experience_level,
      skills,
      career_goals
    } = req.body;

    const resume_file = req.file ? req.file.filename : null;

    const sql = `INSERT INTO student_applications 
      (full_name, email, phone, education_level, institution, graduation_year, 
       program_interest, experience_level, skills, career_goals, resume_file)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    db.run(sql, [
      full_name, email, phone, education_level, institution, graduation_year,
      program_interest, experience_level, skills, career_goals, resume_file
    ], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Failed to save application' });
      }

      // Send email notification
      const mailOptions = {
        from: process.env.EMAIL_USER || 'contact@uskservices.com',
        to: 'contact@uskservices.com',
        subject: `New Student Application: ${full_name}`,
        html: `
          <h2>New Student Application Submitted</h2>
          <p><strong>Name:</strong> ${full_name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Phone:</strong> ${phone}</p>
          <p><strong>Education Level:</strong> ${education_level}</p>
          <p><strong>Institution:</strong> ${institution}</p>
          <p><strong>Graduation Year:</strong> ${graduation_year}</p>
          <p><strong>Program Interest:</strong> ${program_interest}</p>
          <p><strong>Experience Level:</strong> ${experience_level}</p>
          <p><strong>Skills:</strong> ${skills}</p>
          <p><strong>Career Goals:</strong> ${career_goals}</p>
          ${resume_file ? `<p><strong>Resume:</strong> ${resume_file}</p>` : ''}
        `
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error('Email error:', error);
        } else {
          console.log('Email sent:', info.response);
        }
      });

      res.json({ success: true, message: 'Application submitted successfully!' });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    const sql = `INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)`;

    db.run(sql, [name, email, subject, message], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Failed to save message' });
      }

      // Send email notification
      const mailOptions = {
        from: process.env.EMAIL_USER || 'contact@uskservices.com',
        to: 'contact@uskservices.com',
        subject: `New Contact Message: ${subject}`,
        html: `
          <h2>New Contact Message</h2>
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
        `
      };

      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.error('Email error:', error);
        } else {
          console.log('Email sent:', info.response);
        }
      });

      res.json({ success: true, message: 'Message sent successfully!' });
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

app.post('/api/newsletter', async (req, res) => {
  try {
    const { email } = req.body;

    const sql = `INSERT OR IGNORE INTO newsletter_subscriptions (email) VALUES (?)`;

    db.run(sql, [email], function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ success: false, message: 'Failed to subscribe' });
      }

      if (this.changes > 0) {
        res.json({ success: true, message: 'Successfully subscribed to newsletter!' });
      } else {
        res.json({ success: true, message: 'Email already subscribed!' });
      }
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

// Admin routes for viewing submissions
app.get('/api/admin/client-requirements', (req, res) => {
  db.all('SELECT * FROM client_requirements ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.get('/api/admin/student-applications', (req, res) => {
  db.all('SELECT * FROM student_applications ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.get('/api/admin/contact-messages', (req, res) => {
  db.all('SELECT * FROM contact_messages ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error.stack);
  res.status(500).json({ success: false, message: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to view the website`);
});
