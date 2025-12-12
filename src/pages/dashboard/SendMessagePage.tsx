import { useState } from 'react';
import { DashboardLayout } from '@/components/dashboard/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { 
  Send, 
  Loader2, 
  Phone, 
  MessageSquare, 
  CheckCircle2, 
  AlertTriangle,
  Settings,
  Zap,
  Bell,
  Info
} from 'lucide-react';

export default function SendMessagePage() {
  // Telegram State
  const [telegramChatId, setTelegramChatId] = useState('');
  const [telegramConnected, setTelegramConnected] = useState(false);
  const [savingTelegram, setSavingTelegram] = useState(false);
  const [testingTelegram, setTestingTelegram] = useState(false);

  // SMS State
  const [phoneNumber, setPhoneNumber] = useState('');
  const [smsConnected, setSmsConnected] = useState(false);
  const [savingSms, setSavingSms] = useState(false);
  const [testingSms, setTestingSms] = useState(false);

  // Auto Notification State
  const [autoNotifyTelegram, setAutoNotifyTelegram] = useState(true);
  const [autoNotifySms, setAutoNotifySms] = useState(true);

  // Manual Message State
  const [manualMessage, setManualMessage] = useState('');
  const [sendingManual, setSendingManual] = useState(false);
  const [selectedChannels, setSelectedChannels] = useState({ telegram: true, sms: true });

  // Alert Type State
  const [alertType, setAlertType] = useState<'info' | 'warning' | 'critical'>('info');

  const handleSaveTelegram = async () => {
    if (!telegramChatId) {
      toast.error('Please enter your Telegram Chat ID');
      return;
    }
    setSavingTelegram(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setTelegramConnected(true);
    setSavingTelegram(false);
    toast.success('Telegram Chat ID saved successfully!');
  };

  const handleSaveSms = async () => {
    if (!phoneNumber) {
      toast.error('Please enter your phone number');
      return;
    }
    setSavingSms(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setSmsConnected(true);
    setSavingSms(false);
    toast.success('Phone number saved successfully!');
  };

  const handleTestTelegram = async () => {
    if (!telegramConnected) {
      toast.error('Please save your Telegram Chat ID first');
      return;
    }
    setTestingTelegram(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setTestingTelegram(false);
    toast.success('Test notification sent to Telegram!');
  };

  const handleTestSms = async () => {
    if (!smsConnected) {
      toast.error('Please save your phone number first');
      return;
    }
    setTestingSms(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setTestingSms(false);
    toast.success('Test SMS sent successfully!');
  };

  const handleSendManual = async () => {
    if (!manualMessage.trim()) {
      toast.error('Please enter a message');
      return;
    }
    if (!selectedChannels.telegram && !selectedChannels.sms) {
      toast.error('Please select at least one channel');
      return;
    }
    setSendingManual(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setSendingManual(false);
    
    const channels = [];
    if (selectedChannels.telegram) channels.push('Telegram');
    if (selectedChannels.sms) channels.push('SMS');
    
    toast.success(`Message sent via ${channels.join(' & ')}!`);
    setManualMessage('');
  };

  const alertTypeColors = {
    info: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
    warning: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
    critical: 'bg-red-500/10 border-red-500/30 text-red-400',
  };

  return (
    <DashboardLayout
      title="Notification Center"
      description="Configure and send SMS & Telegram notifications"
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Telegram Setup */}
        <div className="p-6 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <MessageSquare className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Telegram Notifications</h3>
                <p className="text-sm text-muted-foreground">Configure Telegram bot alerts</p>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 ${
              telegramConnected 
                ? 'bg-green-500/10 text-green-400 border border-green-500/30' 
                : 'bg-muted text-muted-foreground border border-border'
            }`}>
              {telegramConnected ? (
                <>
                  <CheckCircle2 className="w-3 h-3" />
                  Connected
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3 h-3" />
                  Not Connected
                </>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="telegramChatId" className="text-sm font-medium">Telegram Chat ID</Label>
              <div className="flex gap-2">
                <Input
                  id="telegramChatId"
                  placeholder="Enter your Chat ID (e.g., 5565773430)"
                  value={telegramChatId}
                  onChange={(e) => setTelegramChatId(e.target.value)}
                  className="flex-1"
                />
                <Button 
                  variant="outline" 
                  onClick={handleSaveTelegram}
                  disabled={savingTelegram}
                >
                  {savingTelegram ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                To get your Chat ID, message @userinfobot on Telegram
              </p>
            </div>

            <Button 
              variant="gradient" 
              className="w-full"
              onClick={handleTestTelegram}
              disabled={testingTelegram || !telegramConnected}
            >
              {testingTelegram ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Send className="w-4 h-4 mr-2" />
              )}
              Send Test Notification
            </Button>

            <div className="p-4 rounded-lg bg-secondary/50 border border-border">
              <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Info className="w-4 h-4" />
                Setup Instructions:
              </h4>
              <ol className="text-xs text-muted-foreground space-y-1 list-decimal list-inside">
                <li>Open Telegram and search for @SwachhRailBot</li>
                <li>Start a conversation with the bot</li>
                <li>Message @userinfobot to get your Chat ID</li>
                <li>Enter your Chat ID above and save</li>
              </ol>
            </div>
          </div>
        </div>

        {/* SMS Setup */}
        <div className="p-6 rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-500/10">
                <Phone className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">SMS Notifications</h3>
                <p className="text-sm text-muted-foreground">Configure Fast2SMS alerts</p>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 ${
              smsConnected 
                ? 'bg-green-500/10 text-green-400 border border-green-500/30' 
                : 'bg-muted text-muted-foreground border border-border'
            }`}>
              {smsConnected ? (
                <>
                  <CheckCircle2 className="w-3 h-3" />
                  Connected
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3 h-3" />
                  Not Connected
                </>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phoneNumber" className="text-sm font-medium">Phone Number</Label>
              <div className="flex gap-2">
                <Input
                  id="phoneNumber"
                  placeholder="+91 9876543210"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="flex-1"
                />
                <Button 
                  variant="outline" 
                  onClick={handleSaveSms}
                  disabled={savingSms}
                >
                  {savingSms ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Indian mobile numbers only (Fast2SMS)
              </p>
            </div>

            <Button 
              variant="gradient" 
              className="w-full"
              onClick={handleTestSms}
              disabled={testingSms || !smsConnected}
            >
              {testingSms ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Send className="w-4 h-4 mr-2" />
              )}
              Send Test SMS
            </Button>

            <div className="p-4 rounded-lg bg-secondary/50 border border-border">
              <h4 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                <Info className="w-4 h-4" />
                SMS Features:
              </h4>
              <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                <li>Instant delivery to Indian mobile numbers</li>
                <li>Supports DLT registered templates</li>
                <li>Delivery reports available</li>
                <li>Bulk SMS support for alerts</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Auto Notification Settings */}
        <div className="p-6 rounded-xl border border-border bg-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-purple-500/10">
              <Zap className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Automatic Notifications</h3>
              <p className="text-sm text-muted-foreground">Auto-send alerts on system events</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 border border-border">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="text-sm font-medium text-foreground">Telegram Auto-Notify</p>
                  <p className="text-xs text-muted-foreground">Send alerts automatically</p>
                </div>
              </div>
              <Switch 
                checked={autoNotifyTelegram} 
                onCheckedChange={setAutoNotifyTelegram}
              />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 border border-border">
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-green-400" />
                <div>
                  <p className="text-sm font-medium text-foreground">SMS Auto-Notify</p>
                  <p className="text-xs text-muted-foreground">Send SMS automatically</p>
                </div>
              </div>
              <Switch 
                checked={autoNotifySms} 
                onCheckedChange={setAutoNotifySms}
              />
            </div>

            <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
              <p className="text-xs text-muted-foreground">
                <strong className="text-foreground">Auto notifications</strong> will be sent when: train delays exceed 15 mins, platform changes occur, emergency alerts are triggered, or schedule updates happen.
              </p>
            </div>
          </div>
        </div>

        {/* Manual Message Composer */}
        <div className="p-6 rounded-xl border border-border bg-card">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 rounded-lg bg-orange-500/10">
              <Bell className="w-5 h-5 text-orange-400" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Send Manual Alert</h3>
              <p className="text-sm text-muted-foreground">Compose and send custom messages</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Alert Type Selector */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Alert Type</Label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: 'info', label: 'Info', icon: '📢' },
                  { value: 'warning', label: 'Warning', icon: '⚠️' },
                  { value: 'critical', label: 'Critical', icon: '🚨' },
                ].map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setAlertType(type.value as typeof alertType)}
                    className={`p-3 rounded-lg border-2 transition-all text-sm font-medium ${
                      alertType === type.value
                        ? alertTypeColors[type.value as keyof typeof alertTypeColors]
                        : 'border-border bg-secondary/30 text-muted-foreground hover:border-primary/50'
                    }`}
                  >
                    <span className="mr-1">{type.icon}</span> {type.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Channel Selection */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Send Via</Label>
              <div className="flex gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedChannels.telegram}
                    onChange={(e) => setSelectedChannels(prev => ({ ...prev, telegram: e.target.checked }))}
                    className="rounded border-border"
                  />
                  <MessageSquare className="w-4 h-4 text-blue-400" />
                  <span className="text-sm">Telegram</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedChannels.sms}
                    onChange={(e) => setSelectedChannels(prev => ({ ...prev, sms: e.target.checked }))}
                    className="rounded border-border"
                  />
                  <Phone className="w-4 h-4 text-green-400" />
                  <span className="text-sm">SMS</span>
                </label>
              </div>
            </div>

            {/* Message Input */}
            <div className="space-y-2">
              <Label htmlFor="manualMessage" className="text-sm font-medium">Message</Label>
              <Textarea
                id="manualMessage"
                placeholder="Enter your alert message..."
                rows={4}
                value={manualMessage}
                onChange={(e) => setManualMessage(e.target.value)}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground text-right">{manualMessage.length} characters</p>
            </div>

            {/* Quick Templates */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Quick Templates</Label>
              <div className="flex flex-wrap gap-2">
                {[
                  '🚆 Train delayed by {X} mins',
                  '📍 Platform changed to {X}',
                  '🚨 EMERGENCY: {reason}',
                  '✅ Train departed on time',
                ].map((template) => (
                  <button
                    key={template}
                    type="button"
                    onClick={() => setManualMessage(template)}
                    className="px-3 py-1.5 text-xs rounded-lg bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80 transition-colors"
                  >
                    {template}
                  </button>
                ))}
              </div>
            </div>

            <Button 
              variant="gradient" 
              className="w-full"
              onClick={handleSendManual}
              disabled={sendingManual}
            >
              {sendingManual ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Send Alert
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Message Preview */}
      <div className="mt-6 p-6 rounded-xl border border-border bg-card">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Message Preview (Telegram Format)
        </h3>
        <div className="p-4 rounded-lg bg-[#1a2836] border border-border max-w-md">
          <div className="space-y-2 text-sm">
            <div className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
              alertType === 'critical' ? 'bg-red-500 text-white' :
              alertType === 'warning' ? 'bg-yellow-500 text-black' :
              'bg-blue-500 text-white'
            }`}>
              {alertType === 'critical' ? '🚨 CRITICAL' : alertType === 'warning' ? '⚠️ WARNING' : '📢 INFO'}
            </div>
            <p className="text-gray-200 whitespace-pre-wrap">
              {manualMessage || 'Your message will appear here...'}
            </p>
            <div className="text-xs text-gray-500 pt-2 border-t border-gray-700">
              📍 Location: Railway Station
              <br />
              🕐 {new Date().toLocaleString()}
            </div>
            <p className="text-xs text-gray-500 pt-2">
              Railway Alert System
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
