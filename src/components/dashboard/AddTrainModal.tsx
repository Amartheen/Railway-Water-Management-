import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Loader2, TrainFront } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';

const trainSchema = z.object({
  trainNumber: z.string().min(1, 'Train number is required').max(20),
  trainName: z.string().min(1, 'Train name is required').max(100),
  trainType: z.string().min(1, 'Train type is required'),
  capacity: z.number().min(1, 'Capacity must be at least 1').max(5000),
  currentStation: z.string().optional(),
  nextStation: z.string().optional(),
});

interface AddTrainModalProps {
  onTrainAdded?: () => void;
}

export function AddTrainModal({ onTrainAdded }: AddTrainModalProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    trainNumber: '',
    trainName: '',
    trainType: 'express',
    capacity: 1000,
    currentStation: '',
    nextStation: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // Validate
    const result = trainSchema.safeParse({
      ...formData,
      capacity: Number(formData.capacity),
    });

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase.from('trains').insert({
        train_number: formData.trainNumber,
        train_name: formData.trainName,
        train_type: formData.trainType,
        capacity: formData.capacity,
        current_station: formData.currentStation || null,
        next_station: formData.nextStation || null,
        created_by: user?.id,
      });

      if (error) {
        if (error.code === '23505') {
          toast.error('A train with this number already exists');
        } else {
          toast.error(error.message);
        }
        return;
      }

      toast.success('Train added successfully!');
      setOpen(false);
      setFormData({
        trainNumber: '',
        trainName: '',
        trainType: 'express',
        capacity: 1000,
        currentStation: '',
        nextStation: '',
      });
      // Invalidate trains cache so UI updates immediately
      queryClient.invalidateQueries({ queryKey: ['trains'] });
      onTrainAdded?.();
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      toast.error(msg || 'Failed to add train');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="gradient">
          <Plus className="w-4 h-4" />
          Add Train
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrainFront className="w-5 h-5 text-primary" />
            Add New Train
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="trainNumber">Train Number *</Label>
              <Input
                id="trainNumber"
                placeholder="e.g., 12301"
                value={formData.trainNumber}
                onChange={(e) => setFormData({ ...formData, trainNumber: e.target.value })}
              />
              {errors.trainNumber && (
                <p className="text-xs text-destructive">{errors.trainNumber}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="trainType">Type *</Label>
              <Select
                value={formData.trainType}
                onValueChange={(value) => setFormData({ ...formData, trainType: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="express">Express</SelectItem>
                  <SelectItem value="superfast">Superfast</SelectItem>
                  <SelectItem value="rajdhani">Rajdhani</SelectItem>
                  <SelectItem value="shatabdi">Shatabdi</SelectItem>
                  <SelectItem value="local">Local</SelectItem>
                  <SelectItem value="freight">Freight</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="trainName">Train Name *</Label>
            <Input
              id="trainName"
              placeholder="e.g., Rajdhani Express"
              value={formData.trainName}
              onChange={(e) => setFormData({ ...formData, trainName: e.target.value })}
            />
            {errors.trainName && (
              <p className="text-xs text-destructive">{errors.trainName}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="capacity">Capacity (passengers)</Label>
            <Input
              id="capacity"
              type="number"
              placeholder="1000"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
            />
            {errors.capacity && (
              <p className="text-xs text-destructive">{errors.capacity}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currentStation">Current Station</Label>
              <Input
                id="currentStation"
                placeholder="e.g., New Delhi"
                value={formData.currentStation}
                onChange={(e) => setFormData({ ...formData, currentStation: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nextStation">Next Station</Label>
              <Input
                id="nextStation"
                placeholder="e.g., Mumbai Central"
                value={formData.nextStation}
                onChange={(e) => setFormData({ ...formData, nextStation: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gradient" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Add Train
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
