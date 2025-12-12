-- Create app role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'station_master', 'loco_pilot');

-- Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  telegram_chat_id TEXT,
  station TEXT,
  train_id TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create user_settings table
CREATE TABLE public.user_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  theme TEXT DEFAULT 'dark' CHECK (theme IN ('light', 'dark', 'system')),
  sms_alerts BOOLEAN DEFAULT true,
  in_app_alerts BOOLEAN DEFAULT true,
  email_alerts BOOLEAN DEFAULT false,
  coach_mute_by_default BOOLEAN DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create trains table
CREATE TABLE public.trains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  train_number TEXT NOT NULL UNIQUE,
  train_name TEXT NOT NULL,
  train_type TEXT DEFAULT 'express',
  capacity INTEGER DEFAULT 1000,
  status TEXT DEFAULT 'on_time' CHECK (status IN ('on_time', 'delayed', 'cancelled', 'departed', 'arrived')),
  current_station TEXT,
  next_station TEXT,
  departure_time TEXT,
  arrival_time TEXT,
  loco_pilot_id UUID REFERENCES auth.users(id),
  delay INTEGER DEFAULT 0,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create coaches table
CREATE TABLE public.coaches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_number TEXT NOT NULL,
  train_id UUID REFERENCES public.trains(id) ON DELETE CASCADE NOT NULL,
  water_level INTEGER DEFAULT 100 CHECK (water_level >= 0 AND water_level <= 100),
  low_threshold INTEGER DEFAULT 20,
  critical_threshold INTEGER DEFAULT 10,
  mute_alerts BOOLEAN DEFAULT false,
  last_updated TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create telemetry table
CREATE TABLE public.telemetry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id UUID REFERENCES public.coaches(id) ON DELETE CASCADE,
  train_id UUID REFERENCES public.trains(id) ON DELETE CASCADE,
  water_level INTEGER CHECK (water_level >= 0 AND water_level <= 100),
  distance_delta NUMERIC(10,2) DEFAULT 0,
  speed NUMERIC(10,2) DEFAULT 0,
  avg_speed NUMERIC(10,2) DEFAULT 0,
  time_on_track INTEGER DEFAULT 0,
  fuel_status TEXT DEFAULT 'normal',
  timestamp TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create alerts table
CREATE TABLE public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id UUID REFERENCES public.coaches(id) ON DELETE CASCADE,
  train_id UUID REFERENCES public.trains(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('LOW_ALERT', 'CRITICAL_ALERT', 'HIGH_PRIORITY')),
  water_level INTEGER,
  message TEXT,
  is_acknowledged BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create stations table
CREATE TABLE public.stations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  station_master_id UUID REFERENCES auth.users(id),
  total_platforms INTEGER DEFAULT 1,
  active_trains INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create notifications table
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL CHECK (type IN ('sms', 'telegram', 'both')),
  recipient TEXT NOT NULL,
  message TEXT NOT NULL,
  template_used TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed')),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  sent_at TIMESTAMPTZ
);

-- Create message_templates table
CREATE TABLE public.message_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  template TEXT NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Enable RLS on all tables
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trains ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coaches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_templates ENABLE ROW LEVEL SECURITY;

-- Security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Get current user role function
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles WHERE user_id = _user_id LIMIT 1
$$;

-- Trigger function for new user setup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, phone, telegram_chat_id)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    NEW.raw_user_meta_data->>'telegram_chat_id'
  );
  
  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    NEW.id,
    COALESCE((NEW.raw_user_meta_data->>'role')::app_role, 'loco_pilot')
  );
  
  INSERT INTO public.user_settings (user_id)
  VALUES (NEW.id);
  
  RETURN NEW;
END;
$$;

-- Create trigger for new users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for user_roles
CREATE POLICY "Users can view own role" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all roles" ON public.user_roles FOR SELECT USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for user_settings
CREATE POLICY "Users can view own settings" ON public.user_settings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own settings" ON public.user_settings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own settings" ON public.user_settings FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for trains (authenticated users can view, admins can manage)
CREATE POLICY "Authenticated users can view trains" ON public.trains FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins and station masters can manage trains" ON public.trains FOR ALL USING (
  public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'station_master')
);

-- RLS Policies for coaches
CREATE POLICY "Authenticated users can view coaches" ON public.coaches FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage coaches" ON public.coaches FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for telemetry (public insert for ESP32, authenticated view)
CREATE POLICY "Anyone can insert telemetry" ON public.telemetry FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated users can view telemetry" ON public.telemetry FOR SELECT TO authenticated USING (true);

-- RLS Policies for alerts
CREATE POLICY "Authenticated users can view alerts" ON public.alerts FOR SELECT TO authenticated USING (true);
CREATE POLICY "System can create alerts" ON public.alerts FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can acknowledge alerts" ON public.alerts FOR UPDATE TO authenticated USING (true);

-- RLS Policies for stations
CREATE POLICY "Authenticated users can view stations" ON public.stations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage stations" ON public.stations FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- RLS Policies for notifications
CREATE POLICY "Authenticated users can view notifications" ON public.notifications FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can create notifications" ON public.notifications FOR INSERT TO authenticated WITH CHECK (true);

-- RLS Policies for message_templates
CREATE POLICY "Authenticated users can view templates" ON public.message_templates FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage templates" ON public.message_templates FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- Enable realtime for key tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.trains;
ALTER PUBLICATION supabase_realtime ADD TABLE public.coaches;
ALTER PUBLICATION supabase_realtime ADD TABLE public.telemetry;
ALTER PUBLICATION supabase_realtime ADD TABLE public.alerts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Insert default message templates
INSERT INTO public.message_templates (name, template, description) VALUES
('low_water_alert', 'ALERT: Coach {{coachId}} on Train {{trainId}} has LOW water level ({{waterLevel}}%). Please arrange refill at next station.', 'Sent when water level drops below 20%'),
('critical_water_alert', 'CRITICAL: Coach {{coachId}} on Train {{trainId}} has CRITICAL water level ({{waterLevel}}%). IMMEDIATE action required!', 'Sent when water level drops below 10%'),
('train_status_update', 'Train {{trainId}} status update: Currently at {{speed}} km/h, Distance covered: {{distance}} km, Time on track: {{timeOnTrack}} mins.', 'Regular status update template'),
('fuel_alert', 'ALERT: Train {{trainId}} fuel status: {{fuelStatus}}. Current speed: {{speed}} km/h, Average speed: {{avgSpeed}} km/h.', 'Fuel status notification');

-- Insert sample stations
INSERT INTO public.stations (name, code, total_platforms) VALUES
('New Delhi', 'NDLS', 16),
('Mumbai Central', 'MMCT', 10),
('Chennai Central', 'MAS', 12),
('Howrah Junction', 'HWH', 23),
('Bangalore City', 'SBC', 10);