import React, { useState } from 'react';
import { Paper, Stack, Typography, Avatar, Button, Divider, Chip, Box, IconButton, Tooltip, Collapse } from '@mui/material';
import { formatDistanceToNow } from 'date-fns';
import { tr } from 'date-fns/locale';
import { MessageSquare } from 'lucide-react';
import CommentTree from './CommentTree';
import CommentForm from './CommentForm';

export default function ActivityCard({
  activity,
  currentUserId,
  enableCommentButton = false,
  onCommentSubmit,
  onReplySubmit,
  canReply,
}) {
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleComment = async (content) => {
    await onCommentSubmit?.(activity.id, content);
    setIsCommentOpen(false);
  };

  const normalizedImageUrls = (() => {
    const urls = [];
    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'https://localhost:7008';
    
    // Helper function to create full URL
    const createFullUrl = (url) => {
      if (!url) return null;
      // If already a full URL, return as is
      if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
      }
      // If relative path, prepend base URL
      return `${API_BASE_URL}${url.startsWith('/') ? url : '/' + url}`;
    };
    
    // Common shapes from backend
    if (typeof activity.imageUrl === 'string' && activity.imageUrl) {
      const fullUrl = createFullUrl(activity.imageUrl);
      if (fullUrl) urls.push(fullUrl);
    }
    if (typeof activity.imageURL === 'string' && activity.imageURL) {
      const fullUrl = createFullUrl(activity.imageURL);
      if (fullUrl) urls.push(fullUrl);
    }
    if (typeof activity.image === 'string' && activity.image) {
      const fullUrl = createFullUrl(activity.image);
      if (fullUrl) urls.push(fullUrl);
    }
    if (typeof activity.attachmentUrl === 'string' && activity.attachmentUrl) {
      const fullUrl = createFullUrl(activity.attachmentUrl);
      if (fullUrl) urls.push(fullUrl);
    }
    if (Array.isArray(activity.imageUrls)) {
      activity.imageUrls.filter(Boolean).forEach(url => {
        const fullUrl = createFullUrl(url);
        if (fullUrl) urls.push(fullUrl);
      });
    }
    if (Array.isArray(activity.attachments)) {
      for (const a of activity.attachments) {
        if (typeof a === 'string') {
          const fullUrl = createFullUrl(a);
          if (fullUrl) urls.push(fullUrl);
        } else if (a?.url) {
          const fullUrl = createFullUrl(a.url);
          if (fullUrl) urls.push(fullUrl);
        }
      }
    }
    // Deduplicate while preserving order
    return Array.from(new Set(urls));
  })();

  return (
    <Paper elevation={1} sx={{ p: 2, borderRadius: 2, transition: 'box-shadow 200ms', '&:hover': { boxShadow: 4 } }}>
      <Stack direction="row" spacing={2}>
        <Avatar src={activity.userAvatarUrl || undefined} alt={activity.userName} sx={{ width: 48, height: 48, border: 1, borderColor: 'divider' }} />
        <Stack spacing={0.75} sx={{ flex: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{activity.userName}</Typography>
              <Typography variant="caption" color="text.secondary">{activity.userTitle || ''}</Typography>
            </Stack>
            <Stack alignItems="flex-end">
              <Typography variant="caption" color="text.secondary">{formatDistanceToNow(new Date(activity.activityDate), { addSuffix: true, locale: tr })}</Typography>
              <Stack direction="row" spacing={0.5} alignItems="center">
                <Tooltip title="Yorum sayısı"><Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><MessageSquare size={14} /><Typography variant="caption" color="text.secondary">{(activity.comments || []).length}</Typography></Box></Tooltip>
              </Stack>
            </Stack>
          </Stack>

          <Box>
            <Collapse in={expanded} collapsedSize={72}>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', color: 'text.primary' }}>{activity.description}</Typography>
            </Collapse>
            {activity.description && activity.description.length > 220 && (
              <Button size="small" onClick={() => setExpanded((s) => !s)} sx={{ mt: 1 }}>
                {expanded ? 'Küçült' : 'Devamını Gör'}
              </Button>
            )}
          </Box>

          {normalizedImageUrls.length > 0 && (
            <Box sx={{ mt: 1, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 8 }}>
              {normalizedImageUrls.map((src) => (
                <Box key={src} component="img" src={src} alt="activity" sx={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 1, border: 1, borderColor: 'divider', cursor: 'pointer' }} onClick={() => window.open(src, '_blank')} />
              ))}
            </Box>
          )}

          {(activity.taskTitle || activity.taskId) && (
            <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
              <Chip size="small" label={`Görev: ${activity.taskTitle || activity.taskId}`} />
            </Stack>
          )}
        </Stack>
      </Stack>

      <Divider sx={{ my: 1.5 }} />

      <Stack spacing={1}>
        {(activity.comments || []).map((c) => (
          <CommentTree
            key={c.id}
            comment={c}
            currentUserId={currentUserId}
            onReplySubmit={onReplySubmit}
            canReply={canReply}
          />
        ))}
      </Stack>

      {enableCommentButton && (
        <>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
            <Button size="small" variant="outlined" onClick={() => setIsCommentOpen((v) => !v)}>Yorum Yap</Button>
          </Box>
          {isCommentOpen && (
            <Box sx={{ mt: 1 }}>
              <CommentForm onSubmit={handleComment} placeholder="Yorumunuzu yazın..." />
            </Box>
          )}
        </>
      )}
    </Paper>
  );
}


