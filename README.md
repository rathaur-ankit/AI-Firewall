# 🛡️ AI Firewall

An intelligent full-stack API gateway and chat interface designed to protect Large Language Model (LLM) applications from prompt injection attacks. It intercepts, scans, and filters user inputs using local machine learning models before routing safe requests to the Google Gemini API.

## 🚀 Live Demo

* **Frontend Web App:** [AI Firewall (Vercel)](https://ai-firewall-frontend-dfhh5flrn-ankit-1cb9.vercel.app/login)
* **Backend API URL:** [AI Firewall API (Render)](https://ai-firewall-mm0x.onrender.com/)

## ✨ Key Features

* **Real-Time Threat Detection:** Utilizes local ONNX machine learning models (`@xenova/transformers` with `protectai/deberta-v3-base-prompt-injection-v2`) to detect malicious prompt injections entirely on the server—no third-party security API required.
* **ChatGPT-Style UI:** A clean, minimalist, and responsive chat interface built for distraction-free interactions with generative AI.
* **Role-Based Access Control (RBAC):** Secure authentication flow supporting standard users and privileged administrators.
* **Admin Audit Dashboard:** A restricted portal where administrators can monitor traffic, view blocked prompts, and analyze threat logs in real-time.
* **Cloud Database & Caching:** Robust data management using MongoDB Atlas for permanent log storage and Redis Cloud for secure, fast data handling.
* **Gemini 2.5 Integration:** Seamlessly connects to Google's highly efficient `gemini-2.5-flash` model for rapid responses.

## 🛠️ Tech Stack

**Frontend**
* Framework: React (via Vite)
* Routing: React Router v6
* Styling: Tailwind CSS & shadcn/ui
* Icons: Lucide React

**Backend**
* Runtime: Node.js & Express.js
* AI Engine: Google Generative AI API (`gemini-2.5-flash`)
* Security Scanner: Transformers.js 
* Databases: MongoDB Atlas & Redis Labs

## ⚙️ Architecture Workflow

1. **User Input:** A user submits a prompt via the React frontend.
2. **Security Interception:** The Node.js backend receives the prompt and passes it to the local `deberta-v3` model.
3. **Evaluation:**
   * If **Flagged (Malicious):** The request is blocked, an alert is returned to the user, and the attempt is logged in MongoDB for the admin.
   * If **Safe:** The prompt is forwarded to the Google Gemini API.
4. **Response:** The LLM generates a response, which the backend sends back to the user's chat window.

## 💻 Local Setup & Installation

### Prerequisites
* Node.js (v18+)
* MongoDB URI
* Redis Cloud URI
* Google Gemini API Key

### Backend Setup
```bash
# Clone the repository
git clone https://github.com/rathaur-ankit/AI-Firewall.git
cd AI-Firewall/Backend

# Install dependencies
npm install

# Create a .env file and add your credentials
# PORT=5000
# MONGO_URI=your_mongodb_uri
# REDIS_HOST=your_redis_host
# REDIS_PORT=your_redis_port
# REDIS_PASS=your_redis_password
# GEMINI_API=your_gemini_api_key
# JWT_SECRET=your_jwt_key

# Start the server
npm run dev
```
*Note: On the first run, the server will download the ~233MB quantized AI model to a local `.cache` folder for the injection scanner.*

### Frontend Setup
```bash
cd ../Frontend

# Install dependencies
npm install

# Create a .env file with the backend URL
# VITE_API_URL=http://localhost:5000/api

# Start the development server
npm run dev
```

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.
