import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Send, Loader2, Phone, MessageSquare, Users } from 'lucide-react';

type MessageType = 'sms' | 'telegram' | 'both';

interface SendMessageFormProps {
  onSend?: (data: { type: MessageType; recipient: string; message: string }) => Promise<void>;
}

export function SendMessageForm({ onSend }: SendMessageFormProps) {
  const [type, setType] = useState<MessageType>('both');
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!recipient || !message) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsSending(true);

    try {
      if (onSend) {
        await onSend({ type, recipient, message });
      } else {
        // Simulate sending
        await new Promise(resolve => setTimeout(resolve, 1500));
      }

      toast.success(
        type === 'both'
          ? 'Message sent via SMS and Telegram!'
          : `Message sent via ${type.toUpperCase()}!`
      );

      setRecipient('');
      setMessage('');
    } catch (error) {
      toast.error('Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Message Type */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-foreground">Send Via</Label>
        <div className="grid grid-cols-3 gap-3">
          {[
            { value: 'sms', label: 'SMS Only', icon: Phone },
            { value: 'telegram', label: 'Telegram', icon: MessageSquare },
            { value: 'both', label: 'Both', icon: Users },
          ].map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setType(option.value as MessageType)}
              className={`
                p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-2
                ${type === option.value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-card text-muted-foreground hover:border-primary/50'
                }
              `}
            >
              <option.icon className="w-6 h-6" />
              <span className="text-sm font-medium">{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recipient */}
      <div className="space-y-2">
        <Label htmlFor="recipient" className="text-sm font-medium text-foreground">
          {type === 'telegram' ? 'Telegram Chat ID' : type === 'sms' ? 'Phone Number' : 'Phone / Chat ID'}
        </Label>
        <Input
          id="recipient"
          placeholder={
            type === 'telegram'
              ? 'Enter Telegram Chat ID'
              : type === 'sms'
              ? '+91 9876543210'
              : 'Phone number or Chat ID'
          }
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          {type === 'both' && 'For both: enter phone number, Telegram will use registered Chat ID'}
        </p>
      </div>

      {/* Message */}
      <div className="space-y-2">
        <Label htmlFor="message" className="text-sm font-medium text-foreground">Message</Label>
        <Textarea
          id="message"
          placeholder="Enter your message..."
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="resize-none"
        />
        <p className="text-xs text-muted-foreground text-right">{message.length} characters</p>
      </div>

      {/* Quick Templates */}
      <div className="space-y-2">
        <Label className="text-sm font-medium text-foreground">Quick Templates</Label>
        <div className="flex flex-wrap gap-2">
          {[
            'Train delayed by {X} minutes',
            'Platform change: Now at Platform {X}',
            'Train cancelled due to {reason}',
            'Train departed on schedule',
          ].map((template) => (
            <button
              key={template}
              type="button"
              onClick={() => setMessage(template)}
              className="px-3 py-1.5 text-xs rounded-lg bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
            >
              {template}
            </button>
          ))}
        </div>
      </div>

      {/* Submit */}
      <Button
        type="submit"
        variant="gradient"
        size="lg"
        className="w-full"
        disabled={isSending}
      >
        {isSending ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="w-5 h-5" />
            Send Message
          </>
        )}
      </Button>
    </form>
  );
}
