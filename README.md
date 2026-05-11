# NetDevOps Firewall Portal

GitOps-style firewall change management portal with automated validation, lab testing, and approval workflows.

## 🚀 Features

- **Automated Validation**: Schema checks, conflict detection, and policy guardrails
- **Lab Testing**: Isolated pfSense lab environment for pre-production verification
- **Approval Gate**: Manual review by network architects before production deployment
- **CI/CD Pipeline**: Automated pipeline advancing changes through validation → testing → approval → deployment
- **Audit Trail**: Complete timeline of every change request with timestamps and actors
- **Rollback Support**: Automatic and manual rollback capabilities with notification
- **Real-time Updates**: Live pipeline status updates every 6 seconds

## 📦 Tech Stack

- **React 18** - UI framework
- **Vite 5** - Build tool & dev server  
- **CSS Custom Properties** - Design tokens & theming
- **Hash-based Routing** - Client-side navigation

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app will open automatically at [http://localhost:5173](http://localhost:5173)

## 📁 Project Structure

```
├── src/
│   ├── assets/
│   │   └── styles.css           # Global styles & design tokens
│   ├── components/
│   │   ├── Icon.jsx             # SVG icon system (28+ icons)
│   │   ├── StatusBadge.jsx      # Status indicators
│   │   ├── Stepper.jsx          # Lifecycle progress visualization
│   │   ├── PipelineStageCard.jsx # Pipeline stage display
│   │   ├── RequestTable.jsx     # Data table for requests
│   │   ├── EvidenceLogCard.jsx  # Test evidence cards
│   │   ├── DiffView.jsx         # pf.conf diff viewer
│   │   ├── Toast.jsx            # Toast notification system
│   │   ├── Sidebar.jsx          # App navigation
│   │   └── Topbar.jsx           # Page header & breadcrumbs
│   ├── pages/
│   │   ├── Dashboard.jsx        # Operations overview
│   │   ├── SubmitChange.jsx     # New change request form
│   │   ├── Requests.jsx         # List of all requests
│   │   ├── RequestDetail.jsx    # Detailed request view
│   │   ├── Pipeline.jsx         # CI/CD pipeline view
│   │   ├── Approval.jsx         # Manual approval gate
│   │   ├── Rollback.jsx         # Rollback history
│   │   └── Audit.jsx            # Audit log & history
│   ├── utils/
│   │   ├── mockData.js          # Mock API & data fixtures
│   │   └── router.jsx           # Hash-based routing
│   ├── App.jsx                  # Main app component
│   └── main.jsx                 # App entry point
├── index.html                   # HTML entry point
├── vite.config.js               # Vite configuration
└── package.json                 # Dependencies & scripts
```

## 🎯 Usage

### Navigation

- **Dashboard** - Operations overview with KPIs and recent activity
- **Submit Change** - Multi-step form to create new firewall rule requests
- **Change Requests** - Filterable list of all requests
- **Pipeline** - View CI/CD pipeline stages for active runs
- **Approval Gate** - Manual review interface for approved-for-production requests
- **Rollbacks** - History of rolled-back changes
- **Audit / History** - Complete audit log with export capability

### Workflow

1. **Submit** a change request with source, destination, port, and justification
2. **Validation** automatically checks schema, conflicts, and policy compliance
3. **Lab Testing** deploys to isolated pfSense lab and runs connectivity tests
4. **Approval Gate** - manual review by network architects
5. **Production Deployment** - automated promotion after approval
6. **Monitoring** - auto-rollback on failure detection

### Live Simulation

The app includes a live simulation that auto-advances pipeline states every 6 seconds:
- `validating` → `testing` → `awaiting` (Approval Gate)

This demonstrates the automated workflow without requiring a real backend.

## 🔧 Configuration

### Path Aliases

Configured in `vite.config.js`:
- `@` → `./src`
- `@components` → `./src/components`
- `@pages` → `./src/pages`
- `@utils` → `./src/utils`
- `@assets` → `./src/assets`

### Environment Variables

Create `.env` files for different environments:

```bash
# .env.development
VITE_API_URL=http://localhost:3000/api

# .env.production
VITE_API_URL=https://api.netdevops.example.com
```

## 📊 Mock Data

The app currently uses mock data from `src/utils/mockData.js`. To integrate with a real backend:

1. Replace `api.*` calls with `fetch()` to your REST API
2. Update WebSocket connection for real-time pipeline updates
3. Implement authentication (currently hard-coded as "Aisha Mensah")

Mock data includes:
- 8 sample firewall change requests
- 4 CI runners
- 6 requesters from different teams
- 3 reviewers (network architects)
- Policy ruleset v0.7.3

## 🎨 Design System

### Color Palette

Status tints (all with matching background, border, and foreground):
- **Submitted** - Neutral slate (`--sub-*`)
- **Validating** - Teal (`--val-*`)
- **Testing/CI** - Indigo (`--ci-*`)
- **Lab/Failed** - Rose (`--lab-*`)
- **Approval** - Amber (`--apr-*`)
- **Production** - Emerald (`--prod-*`)

Core colors:
- **Accent** - Deep teal (`--accent`)
- **Neutrals** - Cool slate scale (`--ink`, `--line`, `--bg`, `--surface`)

### Typography

- **Sans-serif** - Inter (UI text)
- **Monospace** - JetBrains Mono (code, IDs, logs)

## 🧪 Development

### Code Style

- **Component Pattern**: Functional components with hooks
- **File Organization**: One component per file
- **Naming**: PascalCase for components, camelCase for utilities
- **Imports**: Use @ path aliases

### Adding a New Page

1. Create `src/pages/YourPage.jsx`
2. Import necessary components and utils
3. Export default component
4. Add route in `src/App.jsx`
5. Add navigation link in `src/components/Sidebar.jsx`

## 🚧 Future Enhancements

- [ ] Backend API integration (Node/Express)
- [ ] Real Git integration (GitHub/GitLab API)
- [ ] WebSocket for live updates
- [ ] Authentication & RBAC
- [ ] TypeScript migration
- [ ] Unit & integration tests
- [ ] Docker deployment
- [ ] Actual pfSense SSH/API integration

## 📝 License

MIT

## 👥 Contributors

Built as a demonstration of GitOps-style infrastructure automation workflows.

---

**Current Version**: 0.7.3 (change-mgmt policy)
