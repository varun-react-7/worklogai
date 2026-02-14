// Direct POST attempt using fetch with 'no-cors' mode
export async function sendToSlack(webhookUrl: string, message: string) {
  try {
    // Slack supports 'payload' parameter for form-encoded data
    await fetch(webhookUrl, {
      method: 'POST',
      mode: 'no-cors', // Important: bypass CORS check
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded' 
      },
      body: `payload=${encodeURIComponent(JSON.stringify({ text: message }))}`
    });

    return { success: true };
  } catch (err: any) {
    console.error("Slack send failed (client-side):", err);
    throw new Error("Failed to send to Slack. Network error or invalid URL.");
  }
}
