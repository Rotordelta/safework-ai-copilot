# SafeWork AI - Microsoft Copilot Plugin Guide

If you've never used Copilot before, don't worry! This guide explains exactly how to connect this plugin to PepsiCo's Microsoft 365 environment, and how employees will actually use it.

## Phase 1: Deploying the API (Outside the Sandbox)
Because PepsiCo is locked down, you need to host this API on the public web.
1. Upload this entire `copilot-plugin` folder to a new GitHub repository on your personal machine.
2. Sign up for a free hosting service like **Render.com** or **Railway.app**.
3. Connect your GitHub repo to the hosting service and deploy it as a "Node.js Web Service".
4. Add your Environment Variables in the hosting dashboard:
   - `GEMINI_API_KEY`: Your Gemini API key.
   - `COPILOT_SECRET_KEY`: Create a strong password (e.g., `pepsi-safework-2026`).
5. Once deployed, copy the public URL of your new server (e.g., `https://safework-copilot.onrender.com`).

## Phase 2: Connecting it to Copilot (Inside the Sandbox)
Now, you walk into work, log onto your PepsiCo laptop, and connect the dots.
1. Open **Microsoft Copilot Studio** (or the Microsoft 365 Admin Center).
2. Go to **Extensions** or **Plugins** and click **Add New API Plugin**.
3. It will ask for an OpenAPI URL. Give it your server's URL plus `/openapi.yaml` (e.g., `https://safework-copilot.onrender.com/openapi.yaml`).
4. It will ask for Authentication. Choose **API Key (Bearer Token)** and type in the `COPILOT_SECRET_KEY` you created earlier.
5. Save and Publish the plugin to your organization.

## Phase 3: How to Actually Use It
Once it's published, PepsiCo employees can use it right inside **Microsoft Teams** or **Word**.

Here is what they do:
1. Open Microsoft Teams and go to the **Copilot** chat.
2. Make sure the "SafeWork AI" plugin is toggled **ON** in their Copilot plugin list.
3. They simply type a prompt like this into the chat box:
   > *"@Copilot, use SafeWork AI to generate a Safe Work Procedure for replacing the motor on the Cardboard Baler."*
4. Copilot will say "Talking to SafeWork AI...", securely fetch the structured data from your API, and instantly print out the PPE, Hazards, Steps, and Risk Assessment directly in the chat!
