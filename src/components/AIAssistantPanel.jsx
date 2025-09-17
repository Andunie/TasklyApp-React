import React, { useState, useEffect, useRef } from 'react';
import { useTeam } from '../context/TeamContext';
import { useAIAssistant } from '../hooks/useAIAssistant';
import {
  Box,
  Paper,
  TextField,
  IconButton,
  CircularProgress,
  Typography,
  Avatar,
  IconButton as MuiIconButton
} from '@mui/material';
import { Send, Sparkles, X } from 'lucide-react';

const TypingIndicator = () => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
    <Box sx={{ width: 8, height: 8, bgcolor: 'text.secondary', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0s' }} />
    <Box sx={{ width: 8, height: 8, bgcolor: 'text.secondary', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.2s' }} />
    <Box sx={{ width: 8, height: 8, bgcolor: 'text.secondary', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.4s' }} />
    <style>{`@keyframes bounce { 0%,80%,100% { transform: scale(0); } 40% { transform: scale(1.0); } }`}</style>
  </Box>
);

export default function AIAssistantPanel({ open, onClose }) {
  const { activeTeamId } = useTeam();
  const { mutate: askQuestion, isPending, data, reset } = useAIAssistant();
  const [question, setQuestion] = useState('');
  const [conversation, setConversation] = useState([]);
  const contentRef = useRef(null);

  useEffect(() => {
    if (open) {
      setConversation([{ sender: 'ai', text: `Merhaba! Ben TasklyAI. Ne hakkında bilgi almak istersiniz?` }]);
      setQuestion('');
      reset();
    }
  }, [open, reset]);

  useEffect(() => {
    if (data?.answer) setConversation(prev => [...prev, { sender: 'ai', text: data.answer }]);
  }, [data]);

  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = contentRef.current.scrollHeight;
  }, [conversation, isPending]);

  const handleSend = () => {
    const q = question.trim();
    if (!q || isPending) return;
    setConversation(prev => [...prev, { sender: 'user', text: q }]);
    askQuestion({ question: q, teamId: activeTeamId });
    setQuestion('');
  };

  return (
    open ? (
      <Paper elevation={12} sx={{ position: 'fixed', bottom: 24, right: 24, width: { xs: '92%', sm: 420 }, height: { xs: 360, sm: 520 }, display: 'flex', flexDirection: 'column', zIndex: theme => theme.zIndex.snackbar }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1.25, borderBottom: 1, borderColor: 'divider' }}>
          <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}><Sparkles /></Avatar>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>TasklyAI Asistan</Typography>
          <Box sx={{ flexGrow: 1 }} />
          <MuiIconButton onClick={onClose} size="small" aria-label="Kapat">
            <X />
          </MuiIconButton>
        </Box>
        <Box ref={contentRef} sx={{ p: 2, overflowY: 'auto', flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
          {conversation.map((msg, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 1, alignSelf: msg.sender === 'ai' ? 'flex-start' : 'flex-end' }}>
              {msg.sender === 'ai' && <Avatar sx={{ bgcolor: 'primary.main', width: 28, height: 28 }}><Sparkles /></Avatar>}
              <Box sx={{ bgcolor: msg.sender === 'ai' ? 'action.hover' : 'primary.main', color: msg.sender === 'ai' ? 'text.primary' : 'primary.contrastText', p: 1, borderRadius: 1.5, maxWidth: '80%' }}>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>{msg.text}</Typography>
              </Box>
            </Box>
          ))}
          {isPending && (
            <Box sx={{ display: 'flex', gap: 1.5, alignSelf: 'flex-start' }}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 28, height: 28 }}><Sparkles /></Avatar>
              <Box sx={{ bgcolor: 'action.hover', p: 1, borderRadius: 1.5 }}><TypingIndicator /></Box>
            </Box>
          )}
        </Box>
        <Box sx={{ p: 1.25, borderTop: 1, borderColor: 'divider' }}>
          <TextField
            fullWidth
            multiline
            maxRows={3}
            placeholder="Bir soru sorun..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            InputProps={{ endAdornment: (
              <IconButton onClick={handleSend} disabled={isPending || !question.trim()} color="primary">
                {isPending ? <CircularProgress size={20} /> : <Send />}
              </IconButton>
            ) }}
          />
        </Box>
      </Paper>
    ) : null
  );
}
