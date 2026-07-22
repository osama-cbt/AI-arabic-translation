# AI Document Translator - Project Requirements & Developer Guide

## 1. Frontend Technologies & Libraries

The frontend is built using **React** and **Next.js**, focused on creating a highly aesthetic, animated, and user-friendly document translation interface.

| Library | Purpose / Usage |
|---------|-----------------|
| **Next.js (v16)** | The core framework providing server-side rendering, routing (`src/app`), and the overall React environment. |
| **Tailwind CSS** | Used for all styling. It allows utility-first CSS classes to rapidly build beautiful, responsive UI components. |
| **Framer Motion** | Powers the complex animations, such as the moving parallax background, smooth modal transitions, and button hover effects. |
| **Lucide React** | Provides the crisp, modern SVG icons used throughout the app (e.g., Upload, Document, Check marks). |
| **React Dropzone** | Handles the drag-and-drop file upload area, managing the state of dragged files seamlessly. |
| **Howler.js** | Used for managing the aesthetic sound effects (hover, click, and success sounds) to make the UI feel responsive and tactile. |
| **jsPDF & html2canvas-pro** | Used for rendering the translated document into an image, and then packaging it into a downloadable PDF directly on the client side. |
| **Shadcn UI & Base UI** | Provide the underlying accessible structure for complex UI components. |

---

## 2. Backend Architecture

Because we are using **Next.js**, the backend is integrated directly into the project using **Next.js API Routes**. As a frontend developer, you can think of these as server-side functions that run in Node.js instead of the browser.

### Current APIs
The backend code lives in the `src/app/api/` folder.
* **`/api/translate`**: When you upload a document, the frontend sends it here. This API reads the file (using `pdf-parse` for PDFs or `mammoth` for Word docs), extracts the text, and then uses AI (`@google/genai` or `openai` libraries) to translate the text. It then returns the translated text back to the frontend.

---

## 3. Backend Guide for Frontend Developers

Next.js makes backend development easy for frontend developers because it uses the exact same language (TypeScript/JavaScript). 

**How it connects:**
1. The frontend uses `fetch('/api/translate', { method: 'POST', body: ... })` to call the backend.
2. The backend receives the request in a file located at `src/app/api/translate/route.ts`.
3. The backend does heavy lifting (like calling Google AI or OpenAI, reading files, or talking to a database) securely so API keys aren't exposed to the browser.
4. The backend responds with `NextResponse.json({ data: ... })`, which the frontend receives.

---

## 4. How to Create a Login API

To create a Login API, you need to create a new route folder and file for the endpoint. Here is a step-by-step guide:

### Step 1: Create the API File
Create this exact file path in your project:
`src/app/api/auth/login/route.ts`

### Step 2: Write the Backend Logic
In Next.js App Router, you handle a POST request (which is what a login form sends) by exporting a `POST` function. Paste this template into `route.ts`:

```typescript
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    // 1. Read the JSON sent from the frontend
    const body = await request.json();
    const { email, password } = body;

    // 2. Validate the user (In a real app, you'd check a database here)
    if (email === "test@example.com" && password === "password123") {
      
      // 3. Success! Return a token or set a cookie
      return NextResponse.json(
        { message: "Login successful", token: "fake-jwt-token-123" },
        { status: 200 }
      );
    }

    // 4. Invalid credentials
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );

  } catch (error) {
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
```

### Step 3: Call it from the Frontend
Now, anywhere in your frontend code (like a Login form component), you can call this new API:

```javascript
const handleLogin = async (email, password) => {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  
  const data = await response.json();
  if (response.ok) {
    console.log("Logged in successfully!", data.token);
  } else {
    console.error("Login failed:", data.error);
  }
};
```
