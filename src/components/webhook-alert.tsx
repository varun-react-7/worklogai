import { useNavigate } from "react-router-dom";
import { Button } from "./ui/button";

interface WebhookAlertProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WebhookAlert({ isOpen, onClose }: WebhookAlertProps) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in-0">
      <div className="bg-card w-full max-w-md p-6 rounded-lg shadow-lg border animate-in zoom-in-95 duration-200">
        <h2 className="text-xl font-semibold mb-2">Slack Channels Missing</h2>
        <p className="text-muted-foreground mb-4 text-sm">
          To generate and send EOD reports, you need to configure at least one Slack Channel first.
        </p>

        <div className="bg-muted/50 p-4 rounded-md mb-6 text-sm space-y-2 border">
          <p className="font-medium">How to set it up:</p>
          <ol className="list-decimal pl-4 space-y-1 text-muted-foreground">
            <li>Go to <strong>Settings</strong> page.</li>
            <li>Scroll down to the <strong>Slack Channels</strong> section.</li>
            <li>Add a Channel Name and Webhook URL, then click Add.</li>
          </ol>
        </div>
        
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => navigate('/settings')}>
            Go to Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
