# 3D City Simulation Frontend

A React + TypeScript frontend application with 3D city visualization, real-time dashboards, and simulation controls built with Vite, Tailwind CSS, and react-three-fiber.

## Features

- **3D City Visualization**: Interactive 3D city scene with buildings, vehicles, roads, and environmental overlays
- **Real-time Dashboard**: Live metrics, charts, and analytics using Recharts
- **Simulation Controls**: Traffic density, solar input, time scale, and visual overlay toggles
- **WebSocket Integration**: Real-time data updates with reconnection handling
- **FFmpeg WASM**: Timelapse recording capability (placeholder implementation)
- **Testing**: Jest + React Testing Library for unit tests, Cypress for E2E tests
- **State Management**: Zustand for simulation state management
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **react-three-fiber** and **@react-three/drei** for 3D visualization
- **Three.js** for 3D graphics
- **Zustand** for state management
- **React Router** for routing
- **Recharts** for data visualization
- **Socket.IO Client** for WebSocket communication
- **Axios** for REST API calls
- **FFmpeg WASM** for video processing (placeholder)
- **Jest** + **React Testing Library** for unit testing
- **Cypress** for E2E testing

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd weather-monorepo/frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e

# Open E2E test runner
npm run test:e2e:open

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Type check
npm run type-check
```

## Project Structure

```
frontend/
├── src/
│   ├── components/           # React components
│   │   ├── 3d/              # Three.js/3D components
│   │   ├── controls/        # Simulation controls
│   │   ├── dashboard/       # Dashboard components
│   │   ├── charts/          # Chart components
│   │   └── ui/              # UI components
│   ├── hooks/               # Custom React hooks
│   ├── services/            # API and WebSocket services
│   ├── stores/              # Zustand state management
│   ├── types/               # TypeScript type definitions
│   ├── utils/               # Utility functions
│   ├── App.tsx              # Main app component
│   ├── main.tsx             # App entry point
│   └── index.css            # Global styles
├── tests/                   # Test files
│   ├── e2e/                 # Cypress E2E tests
│   └── unit/                # Jest unit tests
├── public/                  # Static assets
├── cypress.config.ts        # Cypress configuration
├── jest.config.js           # Jest configuration
├── tailwind.config.js       # Tailwind CSS configuration
├── tsconfig.json            # TypeScript configuration
├── vite.config.ts           # Vite configuration
└── package.json
```

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
# API Configuration
VITE_API_URL=http://localhost:8080
VITE_WS_URL=http://localhost:8080

# Development
VITE_NODE_ENV=development
VITE_DEBUG=true

# WebSocket Configuration
VITE_WS_RECONNECT_ATTEMPTS=5
VITE_WS_RECONNECT_DELAY=1000

# Simulation Settings
VITE_DEFAULT_TRAFFIC_DENSITY=50
VITE_DEFAULT_SOLAR_INPUT=75
VITE_SIMULATION_TIME_SCALE=1
```

## Application Architecture

### State Management

The application uses Zustand for state management with the following structure:

- **SimulationStore**: Manages simulation state, controls, metrics, and chart data
- **Actions**: Methods to update simulation parameters and state
- **Selectors**: Optimized selectors for component subscriptions

### 3D Scene Structure

The 3D city scene consists of:

- **CityScene**: Main container component
- **Buildings**: Procedurally generated buildings with solar panels
- **Vehicles**: Moving vehicles with different types (cars, buses, trucks, bikes)
- **Ground & Roads**: City infrastructure with animated traffic flow
- **Overlays**: Pollution heatmap and solar input visualization

### WebSocket Integration

- **Automatic reconnection** with exponential backoff
- **Event-based messaging** for different data types
- **Connection status** monitoring
- **Mock fallback** data when WebSocket is unavailable

### Testing Strategy

- **Unit Tests**: Component logic, services, and utilities
- **Integration Tests**: Component interactions and data flow
- **E2E Tests**: Full user workflows and critical paths
- **Performance Tests**: 3D rendering and data handling

## Features in Detail

### Dashboard

- **Metrics Cards**: Key performance indicators with trend indicators
- **Real-time Charts**: Live updating charts for various metrics
- **EV Charging Stations**: Interactive view of charging infrastructure
- **Weather Information**: Current weather conditions

### Simulation Controls

- **Traffic Density**: Adjust vehicle density (0-100%)
- **Solar Input**: Control solar energy generation (0-100%)
- **Time Scale**: Speed up or slow down simulation (0.1x-5x)
- **Visual Overlays**: Toggle pollution heatmap, traffic flow, and solar overlay

### 3D Visualization

- **Interactive Camera**: Orbit controls for scene exploration
- **Dynamic Lighting**: Realistic lighting and shadows
- **Procedural Generation**: Buildings and roads generated from GeoJSON
- **Real-time Animation**: Vehicles, pollution particles, and solar effects

### Timelapse Recording

- **FFmpeg WASM Integration**: Client-side video encoding (placeholder)
- **Canvas Capture**: Record 3D scene as video
- **Export Options**: Download recorded timelapses

## API Integration

The application integrates with REST APIs and WebSocket connections:

- **Historical Data**: Weather, energy, and pollution history
- **Real-time Metrics**: Live simulation data
- **Simulation Control**: Update configuration parameters

## Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance Considerations

- **3D Optimization**: Efficient rendering with React Three Fiber
- **Data Management**: Limited chart history to prevent memory issues
- **WebSocket Optimization**: Batched updates and reconnection strategies
- **Lazy Loading**: Components loaded on demand

## Development Guidelines

### Code Style

- Use TypeScript for all new code
- Follow existing component patterns
- Use Tailwind CSS for styling
- Implement proper error boundaries

### Testing

- Write tests for new features
- Maintain >70% code coverage
- Use meaningful test descriptions
- Mock external dependencies

### Performance

- Optimize 3D scene performance
- Use React.memo for expensive components
- Implement proper cleanup in useEffect
- Monitor bundle size

## Troubleshooting

### Common Issues

1. **3D Scene Not Loading**: Check WebGL support and console errors
2. **WebSocket Connection Failed**: Verify API server is running
3. **Build Errors**: Clear node_modules and reinstall dependencies
4. **Test Failures**: Check test environment setup

### Performance Issues

1. **Low FPS**: Reduce vehicle count or disable visual effects
2. **Memory Leaks**: Check for proper cleanup in useEffect
3. **Slow Loading**: Enable Vite optimizations

## Contributing

1. Create feature branches from `main`
2. Follow existing code patterns and conventions
3. Write tests for new functionality
4. Update documentation as needed
5. Submit pull requests for review

## License

This project is part of the weather-monorepo. See the main repository for licensing information.