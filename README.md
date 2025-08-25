# AI Data Analyzer

A modern React TypeScript application that allows users to analyze CSV data using OpenAI's GPT-4 API. Users can upload CSV files via public URLs and interact with an AI assistant to get insights, ask questions, and generate visualizations.

## Features

- 🔗 **CSV URL Input**: Load CSV data from any publicly accessible URL
- 🤖 **Enhanced AI Analysis**: Advanced data analysis with GPT-4 Turbo and comprehensive statistical insights
- 📊 **Dynamic Visualizations**: Generate charts (bar, line, pie, area) and tables
- 📈 **Statistical Analysis**: Automatic statistical summaries including mean, median, min/max, and data type detection
- 🔍 **Data Insights**: Pattern recognition, trend analysis, and outlier detection
- 💬 **Chat Interface**: Natural conversation with the AI assistant
- 🔒 **Privacy-First**: API keys stored locally, never sent to external servers
- 📱 **Responsive Design**: Clean, modern UI built with Tailwind CSS
- ⚡ **Fast Development**: Built with Vite for optimal performance

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **CSV Parsing**: Papa Parse
- **AI Integration**: OpenAI SDK
- **Build Tool**: Vite
- **State Management**: React Context + useReducer

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- OpenAI API key

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd ai-data-analyzer
```

2. Install dependencies:

```bash
pnpm install
```

3. Set up environment variables:

```bash
cp .env.example .env
```

Edit the `.env` file and add your OpenAI API key:

```bash
VITE_AI_API_KEY=your_actual_openai_api_key_here
```

4. Start the development server:

```bash
pnpm dev
```

5. Open your browser and navigate to `http://localhost:5173`

### Usage

1. **Load CSV Data**: Enter a publicly accessible CSV URL and click "Load CSV"
2. **Set API Key**: Click "Set OpenAI API Key" and enter your OpenAI API key
3. **Ask Questions**: Start chatting with the AI about your data
4. **Request Visualizations**: Ask for charts or tables to visualize your data

### Example CSV URLs for Testing

- Sample dataset: `https://raw.githubusercontent.com/holtzy/data_to_viz/master/Example_dataset/2_TwoNum.csv` or `https://gist.githubusercontent.com/netj/8836201/raw/6f9306ad21398ea43cba4f7d537619d0e07d5ae3/iris.csv`

## Project Structure

```
src/
├── components/           # React components
│   ├── CSVInput/        # CSV URL input and loading
│   ├── ChatInterface/   # Chat input and API key management
│   ├── MessageList/     # Chat message display
│   └── DataVisualization/ # Charts and tables
├── context/             # React Context for state management
├── services/            # API services (OpenAI, CSV parsing)
├── types/               # TypeScript type definitions
└── utils/               # Utility functions
```

## Key Components

### CSVInput

- Handles CSV URL input and validation
- Fetches and parses CSV data using Papa Parse
- Displays loading states and success/error messages

### ChatInterface

- Manages user input and message sending
- Handles OpenAI API key storage and management
- Provides loading states during AI processing

### MessageList

- Displays chat conversation history
- Shows AI assistant messages with timestamps
- Renders visualizations inline with messages

### DataVisualization

- Supports multiple chart types (bar, line, pie, area)
- Renders data tables with pagination
- Uses Recharts for responsive chart rendering

## AI Integration

The application uses OpenAI's GPT-4 Turbo model with enhanced analytical capabilities:

### Enhanced Data Analysis Features

- **Comprehensive Statistical Analysis**: Automatically generates statistical summaries including mean, median, min/max values, and data type detection for each column
- **Advanced Pattern Recognition**: Identifies trends, correlations, and anomalies in the data
- **Intelligent Data Insights**: Provides detailed interpretations of statistical findings and data patterns
- **Multi-column Analysis**: Performs comparative analysis between different data columns
- **Data Quality Assessment**: Detects missing values, outliers, and data inconsistencies

### AI Capabilities

- **Natural Language Queries**: Ask questions about your data in plain English
- **Statistical Calculations**: Performs accurate mathematical operations on your dataset
- **Visualization Recommendations**: Suggests appropriate chart types based on data characteristics
- **Data Interpretation**: Explains what the numbers mean in business or analytical context
- **Trend Analysis**: Identifies patterns over time or across categories

### System Prompt Features

The AI assistant is equipped with a specialized system prompt that:

- Understands CSV data structure and provides detailed statistical summaries
- Generates comprehensive analysis with 10 sample rows and full dataset statistics
- Can create visualization requests for charts (bar, line, pie, area) and tables
- Provides accurate calculations and data-driven insights
- Responds intelligently to complex analytical questions about the dataset

## Security & Privacy

- API keys are stored in browser localStorage only
- No data is sent to external servers except OpenAI
- CSV data is processed entirely in the browser
- All communication with OpenAI uses HTTPS

## Available Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm preview` - Preview production build
- `pnpm test` - Run tests

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please open a GitHub issue or contact the development team.
