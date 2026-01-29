# Construction Project Management

<div align="center">

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

**Advanced construction management with project planning, resource allocation, and progress tracking**

[Documentation](#) · [Quick Start](#) · [Features](#) · [Contributing](#)

</div>

---

## 🎯 Overview

A comprehensive construction project management platform designed for construction companies, contractors, and project managers. Features include project planning, resource allocation, progress tracking, budget management, document management, safety compliance, and collaboration tools. Built to manage construction projects from small renovations to large commercial developments.

### Key Features

- 📋 **Project Planning**: Gantt charts and scheduling
- 👷 **Resource Management**: Labor and equipment allocation
- 📊 **Progress Tracking**: Real-time project updates
- 💰 **Budget Management**: Cost tracking and forecasting
- 📄 **Document Management**: Blueprints and contracts
- 🔒 **Safety Compliance**: Safety protocols and reporting
- 📱 **Mobile Apps**: iOS and Android for field workers
- 🤝 **Collaboration**: Team communication tools
- 📈 **Analytics Dashboard**: Project performance insights
- 🔔 **Notifications**: Automated alerts and reminders

---

## ✨ Features

### Project Planning

**Planning Features**
- Project creation
- Work breakdown structure
- Gantt charts
- Critical path method
- Milestone tracking
- Task dependencies
- Schedule optimization
- Baseline comparison

**Project Types**
- Residential construction
- Commercial construction
- Industrial projects
- Infrastructure projects
- Renovation projects
- Custom projects

**Scheduling Tools**
- Task scheduling
- Resource leveling
- Schedule compression
- What-if analysis
- Schedule updates
- Delay analysis

### Resource Management

**Resource Features**
- Labor management
- Equipment tracking
- Material management
- Subcontractor management
- Resource allocation
- Resource forecasting
- Utilization tracking

**Labor Management**
- Crew scheduling
- Time tracking
- Attendance
- Skill tracking
- Certification tracking
- Payroll integration

**Equipment Management**
- Equipment inventory
- Equipment scheduling
- Maintenance tracking
- Rental management
- Equipment costs
- Utilization reports

### Progress Tracking

**Tracking Features**
- Daily reports
- Progress photos
- Percentage complete
- Earned value analysis
- Variance analysis
- Trend analysis
- Forecasting

**Field Updates**
- Mobile updates
- Photo documentation
- GPS location
- Weather conditions
- Site conditions
- Quality checks

### Budget Management

**Budget Features**
- Cost estimation
- Budget creation
- Cost tracking
- Change orders
- Invoice management
- Payment tracking
- Cost forecasting

**Cost Control**
- Budget vs actual
- Cost variance
- Earned value
- Cost performance index
- Estimate at completion
- Cost trends

**Financial Reports**
- Cost reports
- Budget reports
- Cash flow
- Profit analysis
- Job costing
- Financial forecasts

### Document Management

**Document Features**
- Document storage
- Version control
- Document sharing
- Access control
- Document search
- Document templates
- E-signatures

**Document Types**
- Blueprints
- Drawings
- Specifications
- Contracts
- Permits
- Submittals
- RFIs
- Change orders

### Safety Management

**Safety Features**
- Safety protocols
- Safety inspections
- Incident reporting
- Safety training
- PPE tracking
- Safety meetings
- Compliance tracking

**Safety Tools**
- Safety checklists
- Hazard identification
- Risk assessment
- Corrective actions
- Safety analytics
- Safety reports

### Quality Management

**Quality Features**
- Quality plans
- Inspections
- Punch lists
- Defect tracking
- Quality reports
- Compliance checks
- Testing records

### Change Management

**Change Features**
- Change requests
- Change orders
- Impact analysis
- Approval workflow
- Cost impact
- Schedule impact
- Change log

### Procurement

**Procurement Features**
- Purchase orders
- Vendor management
- Material tracking
- Delivery tracking
- Invoice matching
- Payment processing

### Subcontractor Management

**Subcontractor Features**
- Subcontractor database
- Bid management
- Contract management
- Work orders
- Progress tracking
- Payment tracking
- Performance evaluation

### Communication

**Communication Features**
- Team messaging
- Email integration
- Announcements
- Meeting notes
- Action items
- File sharing
- Mobile notifications

### Time & Attendance

**Time Tracking**
- Clock in/out
- Timesheet management
- Overtime tracking
- Break tracking
- GPS verification
- Approval workflow

### Equipment & Tools

**Equipment Features**
- Equipment inventory
- Tool tracking
- Maintenance schedules
- Inspection records
- Rental management
- Equipment costs

### Reporting & Analytics

**Project Metrics**
- Schedule performance
- Cost performance
- Quality metrics
- Safety metrics
- Productivity
- Resource utilization

**Reports**
- Project status reports
- Progress reports
- Cost reports
- Safety reports
- Quality reports
- Custom reports

**Dashboards**
- Executive dashboard
- Project manager dashboard
- Field supervisor dashboard
- Financial dashboard

### Mobile Field App

**Mobile Features**
- Daily reports
- Time tracking
- Photo capture
- Progress updates
- Safety reports
- Punch lists
- Offline mode

### Integration

**Third-Party Integration**
- Accounting software
- Payroll systems
- CAD software
- BIM software
- ERP systems
- CRM systems

---

## 🛠️ Tech Stack

### Backend

- **Node.js 20** - Runtime
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **MongoDB** - Document storage
- **Redis** - Caching
- **Bull** - Job queue

### Frontend

- **React 18** - UI library
- **TypeScript** - Type safety
- **Redux Toolkit** - State management
- **Material-UI** - Components
- **DHTMLX Gantt** - Gantt charts
- **Leaflet** - Maps

### Infrastructure

- **Docker** - Containerization
- **Kubernetes** - Orchestration
- **AWS** - Cloud hosting
- **S3** - Document storage

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 20.0.0
- PostgreSQL >= 14
- MongoDB >= 6.0.0
- Redis >= 7.0.0

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/Muhammad00Ahmed/CONSTRUCTION-PROJECT-MANAGEMENT.git
cd CONSTRUCTION-PROJECT-MANAGEMENT
```

2. **Install dependencies**
```bash
cd backend && npm install
cd ../frontend && npm install
```

3. **Environment Configuration**

Backend `.env`:
```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/construction
MONGODB_URI=mongodb://localhost:27017/construction
REDIS_URL=redis://localhost:6379
JWT_SECRET=your_jwt_secret

# AWS S3
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_BUCKET_NAME=your-bucket

# Email
SENDGRID_API_KEY=your_sendgrid_key
```

4. **Start services**
```bash
docker-compose up -d
```

5. **Access the platform**
- Dashboard: http://localhost:3000
- Projects: http://localhost:3000/projects
- Field App: http://localhost:3000/field
- API: http://localhost:5000

---

## 📊 Performance

- Manages 1,000+ projects
- Tracks 10,000+ tasks
- Supports 5,000+ users
- < 100ms API response
- 99.9% uptime SLA
- Real-time updates
- Scalable architecture

---

## 🤝 Contributing

Contributions welcome! See [CONTRIBUTING.md](CONTRIBUTING.md)

---

## 📝 License

MIT License - see [LICENSE](LICENSE)

---

## 👨‍💻 Author

**Muhammad Ahmed**
- GitHub: [@Muhammad00Ahmed](https://github.com/Muhammad00Ahmed)
- Email: mahmedrangila@gmail.com

---

<div align="center">

**⭐ Star this repository if you find it helpful!**

Made with ❤️ by Muhammad Ahmed

</div>