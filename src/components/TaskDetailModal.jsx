import React, { useMemo } from 'react';
import { 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Button, 
  Stack, 
  Typography, 
  Box, 
  Chip, 
  Divider,
  Paper,
  Avatar
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { addHours } from 'date-fns';
import apiClient from '../api/client';
import ActivityCard from './ActivityCard';
import { useAuth } from '../context/AuthContext';
import { TaskPriority } from '../api/services';

export default function TaskDetailModal({ task, open, onClose }) {
  const { user } = useAuth();
  const taskId = task?.id;

  const { data: activitiesData, isLoading: isLoadingActivities } = useQuery({
    queryKey: ['myTaskActivities', taskId],
    queryFn: async () => {
      const res = await apiClient.get(`/api/activities/my-task-activities/${taskId}`);
      return Array.isArray(res.data) ? res.data : [];
    },
    enabled: open && !!taskId,
  });

  // Fetch full task details from API (use provided `task` as initial data)
  const { data: taskDetails, isLoading: isLoadingTask } = useQuery({
    queryKey: ['task', taskId],
    queryFn: async () => {
      const res = await apiClient.get(`/api/Tasks/${taskId}`);
      return res.data;
    },
    enabled: open && !!taskId,
    initialData: task,
  });

  const sortedActivities = useMemo(() => {
    const list = Array.isArray(activitiesData) ? activitiesData : [];
    return [...list].sort((a, b) => new Date(b.activityDate) - new Date(a.activityDate));
  }, [activitiesData]);

  const handleClose = () => onClose?.();

  const priorityColors = {
    [TaskPriority.Low]: '#4caf50',
    [TaskPriority.Medium]: '#ff9800',
    [TaskPriority.High]: '#f44336',
    [TaskPriority.Critical]: '#d32f2f',
  };

  const priorityLabels = {
    [TaskPriority.Low]: 'Düşük',
    [TaskPriority.Medium]: 'Orta',
    [TaskPriority.High]: 'Yüksek',
    [TaskPriority.Critical]: 'Kritik',
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Bilinmiyor';
    const adjustedDate = addHours(new Date(dateString), 3); // Add 3 hours to the date
    return adjustedDate.toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (!task) return null;

  const displayTask = taskDetails || task;

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="md">
      <DialogTitle>{displayTask.title}</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ mt: 1 }}>
          {/* Task Information */}
          <Paper sx={{ p: 2 }} variant="outlined">
            <Typography variant="h6" gutterBottom>Görev Bilgileri</Typography>
            <Stack spacing={2}>
              <Typography variant="body1">{displayTask.description || 'Açıklama bulunmuyor'}</Typography>
              
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  label={priorityLabels[displayTask.priority]}
                  sx={{
                    backgroundColor: priorityColors[displayTask.priority],
                    color: 'white',
                    fontWeight: 'bold',
                  }}
                />
                {displayTask.dueDate && (
                  <Chip 
                    label={`Bitiş: ${formatDate(displayTask.dueDate)}`} 
                    variant="outlined"
                    color={addHours(new Date(displayTask.dueDate), 3) < new Date() ? 'error' : 'default'}
                  />
                )}
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" color="text.secondary">Atanan:</Typography>
                <Avatar 
                  src={displayTask.assignedUserAvatarUrl} 
                  sx={{ width: 24, height: 24 }}
                >
                  {displayTask.assignedUserName?.charAt(0) || '?'}
                </Avatar>
                <Typography variant="body2">{displayTask.assignedToUserName || 'Atanmamış'}</Typography>
              </Box>

              <Box>
                <Typography variant="body2" color="text.secondary">
                  Takım: {displayTask.teamName || 'Takım Yok'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Oluşturulma: {displayTask.createdAt ? formatDate(displayTask.createdAt) : 'Bilinmiyor'}
                </Typography>
              </Box>
            </Stack>
          </Paper>

          <Divider />
          <Typography variant="subtitle2">Aktiviteler</Typography>
          {isLoadingActivities && <Typography>Yükleniyor...</Typography>}
          {!isLoadingActivities && sortedActivities.length === 0 && (
            <Typography variant="body2" color="text.secondary">Henüz aktivite yok</Typography>
          )}
          <Stack spacing={2}>
            {sortedActivities.map((a) => (
              <ActivityCard
                key={a.id}
                activity={a}
                currentUserId={user?.id}
                enableCommentButton={false}
              />
            ))}
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Kapat</Button>
      </DialogActions>
    </Dialog>
  );
}