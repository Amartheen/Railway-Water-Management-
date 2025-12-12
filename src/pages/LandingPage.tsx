import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Train, Shield, Building2, TrainFront, ArrowRight, Bell, MessageSquare, Zap } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen gradient-dark">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-glow" />
          <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        </div>

        {/* Navigation */}
        <nav className="relative z-10 container mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl gradient-primary">
              <Train className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl text-foreground">Railway MS</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link to="/signup">
              <Button variant="gradient">Get Started</Button>
            </Link>
          </div>
        </nav>

        {/* Hero Content */}
        <div className="relative z-10 container mx-auto px-4 py-20 md:py-32 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6 animate-slide-up">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm text-primary">Real-time Railway Management</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Modern Railway
            <span className="text-gradient block">Management System</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            Streamline railway operations with automated SMS & Telegram notifications.
            Built for Admins, Station Masters, and Loco Pilots.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <Link to="/signup">
              <Button variant="gradient" size="xl">
                Start Free
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="glass" size="xl">
                Sign In to Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-20 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Three Powerful Roles
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Dedicated dashboards for every stakeholder in railway operations
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Admin Card */}
            <div className="p-8 rounded-2xl border border-border bg-card hover:shadow-elevated hover:border-primary/30 transition-all duration-300 group">
              <div className="p-4 rounded-xl bg-primary/10 text-primary w-fit mb-6 group-hover:glow-primary transition-all duration-300">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Administrator</h3>
              <p className="text-muted-foreground mb-6">
                Full system control. Manage trains, stations, users, and monitor all notifications.
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Complete dashboard overview
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  User management
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  Broadcast notifications
                </li>
              </ul>
            </div>

            {/* Station Master Card */}
            <div className="p-8 rounded-2xl border border-border bg-card hover:shadow-elevated hover:border-accent/30 transition-all duration-300 group">
              <div className="p-4 rounded-xl bg-accent/10 text-accent w-fit mb-6 transition-all duration-300">
                <Building2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Station Master</h3>
              <p className="text-muted-foreground mb-6">
                Manage station operations, track train arrivals and departures, send alerts.
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                  Station-specific dashboard
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                  Real-time train tracking
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                  Platform management
                </li>
              </ul>
            </div>

            {/* Loco Pilot Card */}
            <div className="p-8 rounded-2xl border border-border bg-card hover:shadow-elevated hover:border-warning/30 transition-all duration-300 group">
              <div className="p-4 rounded-xl bg-warning/10 text-warning w-fit mb-6 transition-all duration-300">
                <TrainFront className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Loco Pilot</h3>
              <p className="text-muted-foreground mb-6">
                Monitor assigned train, send status updates, receive important messages.
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-warning" />
                  Train-specific view
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-warning" />
                  Quick status updates
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-warning" />
                  Direct messaging
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Notification Features */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
                Instant Notifications via
                <span className="text-gradient"> SMS & Telegram</span>
              </h2>
              <p className="text-muted-foreground mb-8">
                Keep everyone informed with automated notifications. Integrate Fast2SMS for Indian mobile numbers 
                and Telegram for instant messaging to registered chat IDs.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 rounded-xl bg-card border border-border">
                  <div className="p-2 rounded-lg bg-primary/20 text-primary">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Fast2SMS Integration</h4>
                    <p className="text-sm text-muted-foreground">
                      Send SMS alerts to any Indian mobile number instantly
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-xl bg-card border border-border">
                  <div className="p-2 rounded-lg bg-accent/20 text-accent">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Telegram Bot</h4>
                    <p className="text-sm text-muted-foreground">
                      Automated messages to registered Telegram Chat IDs
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="p-6 rounded-2xl gradient-card border border-border">
                <div className="text-sm text-muted-foreground mb-4">Sample Notification</div>
                <div className="p-4 rounded-xl bg-background/50 border border-border mb-4">
                  <p className="text-sm text-foreground">
                    🚂 <strong>Train Update</strong><br/>
                    Train 12301 Rajdhani Express has departed from New Delhi.<br/>
                    Next stop: Kanpur Central<br/>
                    Expected arrival: 22:30
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="px-2 py-1 rounded bg-success/20 text-success">SMS Sent ✓</span>
                  <span className="px-2 py-1 rounded bg-accent/20 text-accent">Telegram Sent ✓</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 border-t border-border">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-8">
            Join the modern railway management revolution. Sign up now and streamline your operations.
          </p>
          <Link to="/signup">
            <Button variant="gradient" size="xl">
              Create Your Account
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="container mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Train className="w-5 h-5 text-primary" />
            <span className="text-sm text-muted-foreground">Railway Management System</span>
          </div>
          <p className="text-xs text-muted-foreground">
            © 2024 Railway MS. Built for efficient operations.
          </p>
        </div>
      </footer>
    </div>
  );
}
