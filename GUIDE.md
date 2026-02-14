# WorkLogAI - Implementation Guide

## 1. Project Setup
- The project is a React (Vite) + TypeScript + Tailwind CSS application.
- State management: React Context for Auth, Local State for forms. (React Query is installed and can be used for sophisticated data fetching).
- UI Components: Shadcn/ui inspired (Button, Input, Textarea).

## 2. Supabase Setup
1. Create a new Supabase project.
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`. This will:
   - Create `users` and `eod_reports` tables.
   - Set up Row Level Security (RLS) policies.
   - Set up a Trigger to automatically create a user profile when someone signs up.
3. Go to **Project Settings -> API** and copy:
   - Project URL
   - `anon` public key
4. Update `.env` file with these values.

## 3. Environment Variables
Create a `.env` file in the root directory (copy from `.env.example` if available, or use the one created):

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_AI_API_KEY=your_groq_or_openrouter_api_key
VITE_AI_PROVIDER=groq
```

## 4. Running the Application
1. Install dependencies: `npm install`
2. Start the development server: `npm run dev`
3. Open `http://localhost:5173`

## 5. Usage Flow
1. **Sign Up/Login**: Users can sign up with email/password.
2. **Dashboard**:
   - Enter tasks completed today.
   - Enter plan for tomorrow.
   - Click **Generate Report via AI**.
   - Review the generated report.
   - Click **Send to Slack**.
     - *Note*: You must set your Slack Webhook URL in **Settings** first.
3. **History**: View past reports.
4. **Admin**: (If role is 'admin' or 'manager') View all team reports.

## 6. AI Integration
- The app uses `src/services/ai.ts` to call Groq or OpenRouter API.
- Ensure you have a valid API Key.
- The prompt logic converts raw text into a professional bulleted list.

## 7. Slack Integration
- Users provide their own Incoming Webhook URL in Settings.
- The app sends a POST request to this URL.
- *Best Practice*: Move the Slack POST logic to a Supabase Edge Function to avoid CORS issues and secure the webhook if it was a system-wide one.
  - Currently, `src/services/slack.ts` attempts to call a Supabase Function `send-to-slack`.
  - You need to deploy this function or uncomment the direct fetch (which might fail due to CORS).

### Deploying Edge Function (Optional but Recommended)
1. `supabase functions new send-to-slack`
2. Add code to fetch the webhook URL.
3. `supabase functions deploy send-to-slack`

## 8. Administration
To manage user roles and set up your initial admin user:
1.  Go to your Supabase project's **SQL Editor**.
2.  Open `supabase/admin_setup.sql`.
3.  Copy the contents.
4.  **Important**: In the script, replace `'your_email@example.com'` with the email address of the user you want to be an Admin.
5.  Run the script. This will:
    -   Set the default value for the `role` column to `'employee'`.
    -   Update any existing users with no role to `'employee'`.
    -   Promote the specified user to `'admin'`.

## 9. Role Normalization (Optional)
If you want to transition from text-based roles ('employee', 'admin') to a normalized database structure with a `roles` table:
1.  Go to **SQL Editor** in Supabase.
2.  Open `supabase/normalize_roles.sql`.
3.  Run the script. This will:
    -   Create a `roles` table.
    -   Insert default roles.
    -   Add `role_id` to the `users` table and populate it.
    -   Update Row Level Security (RLS) policies to work with the new schema.
4.  **Important**: The frontend application (`useProfile.ts` and `Settings.tsx`) has already been updated to handle this schema change gracefully, so no downtime is expected.
