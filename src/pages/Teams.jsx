import React, { useEffect, useMemo, useState } from 'react';
import { Container, Paper, Typography, TextField, Button, Stack, Grid, Chip, Divider, IconButton, Avatar, AvatarGroup, Skeleton, InputAdornment } from '@mui/material';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import { addHours } from 'date-fns';
import { toast } from 'react-toastify';
import apiClient from '../api/client';
import { useTeam } from '../context/TeamContext';

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [createName, setCreateName] = useState('');
  const [inviteEmailByTeamId, setInviteEmailByTeamId] = useState({});
  const { activeTeamId, setActiveTeamId } = useTeam();

  const sortedTeams = useMemo(() => {
    return [...teams].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [teams]);

  const [query, setQuery] = useState('');

  const filteredTeams = useMemo(() => {
    if (!query.trim()) return sortedTeams;
    const q = query.toLowerCase();
    return sortedTeams.filter(t => (t.name || '').toLowerCase().includes(q) || (t.memberEmails || []).some(e => e.toLowerCase().includes(q)));
  }, [sortedTeams, query]);

  const loadTeams = async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.get('/api/Teams');
      setTeams(res.data || []);
    } catch (err) {
      toast.error('Takımlar yüklenemedi');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
  }, []);

  const handleCreateTeam = async () => {
    if (!createName.trim()) {
      toast.info('Lütfen takım adı girin');
      return;
    }
    try {
      await apiClient.post('/api/Teams', { name: createName.trim() });
      toast.success('Takım oluşturuldu');
      setCreateName('');
      await loadTeams();
    } catch (err) {
      const msg = err?.response?.data?.message || 'Takım oluşturulamadı';
      toast.error(msg);
    }
  };

  const handleInvite = async (teamId) => {
    const email = (inviteEmailByTeamId[teamId] || '').trim();
    if (!email) {
      toast.info('Lütfen e-posta girin');
      return;
    }
    try {
      await apiClient.post(`/api/Teams/${teamId}/invite`, { email });
      toast.success('Davet gönderildi');
      setInviteEmailByTeamId((prev) => ({ ...prev, [teamId]: '' }));
      await loadTeams();
    } catch (err) {
      const msg = err?.response?.data?.message || 'Davet gönderilemedi';
      toast.error(msg);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Bilinmiyor';
    const adjustedDate = addHours(new Date(dateString), 3); // Add 3 hours to the date
    return adjustedDate.toLocaleString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Container maxWidth="lg">
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Typography variant="h5">Takımlarım</Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <TextField
            size="small"
            placeholder="Takım adı veya üye ara"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>) }}
            sx={{ width: { xs: 160, sm: 240 } }}
            aria-label="Takımlarda ara"
          />
          <IconButton onClick={loadTeams} disabled={isLoading} aria-label="refresh">
            <RefreshIcon />
          </IconButton>
        </Stack>
      </Stack>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Typography variant="subtitle1" gutterBottom>Yeni Takım Oluştur</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
          <TextField
            label="Takım Adı"
            value={createName}
            onChange={(e) => setCreateName(e.target.value)}
            fullWidth
          />
          <Button variant="contained" onClick={handleCreateTeam} disabled={isLoading}>Oluştur</Button>
        </Stack>
      </Paper>

      <Grid container spacing={2}>
        {isLoading && teams.length === 0 ? (
          // Loading skeletons
          [1,2,3].map(i => (
            <Grid item xs={12} md={6} key={`skeleton-${i}`}>
              <Paper sx={{ p: 2 }}>
                <Skeleton variant="text" width="40%" />
                <Skeleton variant="text" width="25%" />
                <Skeleton variant="rectangular" height={60} sx={{ mt: 1 }} />
              </Paper>
            </Grid>
          ))
        ) : filteredTeams.length === 0 ? (
          <Grid item xs={12}>
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="h6">Henüz takımınız yok</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Yeni bir takım oluşturmak için formu kullanabilirsiniz.</Typography>
            </Paper>
          </Grid>
        ) : (
          filteredTeams.map((team) => (
            <Grid item xs={12} md={6} key={team.id}>
              <Paper sx={{ p: 2 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Stack>
                    <Typography variant="h6">{team.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Oluşturulma: {formatDate(team.createdAt)}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Button
                      size="small"
                      variant={activeTeamId === team.id ? 'contained' : 'outlined'}
                      onClick={() => {
                        setActiveTeamId(team.id);
                        toast.success('Aktif takım güncellendi');
                      }}
                    >
                      {activeTeamId === team.id ? 'Aktif' : 'Aktif Yap'}
                    </Button>
                  </Stack>
                </Stack>

                <Divider sx={{ my: 1.5 }} />
                <Typography variant="subtitle2" sx={{ mb: 1 }}>Üyeler</Typography>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                  {(team.memberEmails || []).length === 0 && (
                    <Typography variant="body2" color="text.secondary">Henüz üye yok</Typography>
                  )}
                  {(team.memberEmails || []).map((email) => (
                    <Chip key={email} size="small" label={email} />
                  ))}
                </Stack>

                <Divider sx={{ my: 1.5 }} />
                <Typography variant="subtitle2" gutterBottom>Üye Davet Et</Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                  <TextField
                    placeholder="user@example.com"
                    type="email"
                    value={inviteEmailByTeamId[team.id] || ''}
                    onChange={(e) => setInviteEmailByTeamId((prev) => ({ ...prev, [team.id]: e.target.value }))}
                    fullWidth
                    aria-label={`Davet e-postası - ${team.name}`}
                  />
                  <Button
                    variant="outlined"
                    startIcon={<PersonAddAlt1Icon />}
                    onClick={() => handleInvite(team.id)}
                    disabled={isLoading}
                  >
                    Davet Gönder
                  </Button>
                </Stack>
              </Paper>
            </Grid>
          ))
        )}
      </Grid>
    </Container>
  );
}