import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, CircularProgress, Alert,
  TextField, FormControl, InputLabel, Select, MenuItem
} from '@mui/material';
import KanbanBoard from '../components/KanbanBoard';
import TaskDetailModal from '../components/TaskDetailModal';
import { useTeamTasks } from '../hooks/useTasks';
import { useTeamMembers } from '../hooks/useTeams'; // useTeam hook'u yerine useTeams'den import ediyoruz
import { useDebounce } from '../hooks/useDebounce';

export default function TeamTasksBoard() {
  const [selectedTask, setSelectedTask] = useState(null);

  // --- FİLTRELEME STATE YÖNETİMİ ---
  const [filters, setFilters] = useState({
    searchTerm: '',
    priority: '',
    assigneeId: '',
  });

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearchTerm = useDebounce(searchInput, 500);

  useEffect(() => {
    setFilters((prevFilters) => ({ ...prevFilters, searchTerm: debouncedSearchTerm }));
  }, [debouncedSearchTerm]);

  // --- VERİ ÇEKME HOOK'LARI ---
  // "Atanan Kişi" filtresini doldurmak için takım üyelerini çekiyoruz.
  const { data: teamMembers = [], isLoading: isLoadingMembers } = useTeamMembers();
  
  // Filtrelere göre takım görevlerini çekiyoruz.
  const { data: initialTasks = [], isLoading: isLoadingTasks, error } = useTeamTasks(filters);

  // --- OPTIMISTIC UPDATE İÇİN YEREL STATE ---
  // UI'da gösterilecek görevleri tutan ve anında güncellenecek olan state.
  const [tasks, setTasks] = useState([]);

  // Sunucudan gelen veri (initialTasks) değiştiğinde, yerel state'i senkronize et.
  useEffect(() => {
    if (initialTasks) {
      setTasks(initialTasks);
    }
  }, [initialTasks]);

  // --- EVENT HANDLER'LAR ---
  const handleSearchChange = (event) => {
    setSearchInput(event.target.value);
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prevFilters) => ({ ...prevFilters, [name]: value }));
  };

  // Kanban panosundan gelen anlık güncellemeyi yerel state'e uygula.
  const handleTasksChange = (newTasks) => {
    setTasks(newTasks);
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
  };

  const handleCloseTaskModal = () => {
    setSelectedTask(null);
  };

  // --- RENDER DURUMLARI ---
  // Hem görevler hem de üyeler yüklenirken bekleme ekranı göster.
  if (isLoadingTasks || isLoadingMembers) {
    return (
      <Container maxWidth="xl" sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="xl" sx={{ mt: 2 }}>
        <Alert severity="error">
          Takım görevleri yüklenirken bir hata oluştu: {error.message}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      {/* FİLTRELEME ARAÇ ÇUBUĞU */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          label="Görev Ara"
          value={searchInput}
          onChange={handleSearchChange}
          sx={{ minWidth: 200 }}
        />
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Öncelik</InputLabel>
          <Select name="priority" value={filters.priority} onChange={handleFilterChange} label="Öncelik">
            <MenuItem value="">Tümü</MenuItem>
            <MenuItem value={0}>Düşük</MenuItem>
            <MenuItem value={1}>Orta</MenuItem>
            <MenuItem value={2}>Yüksek</MenuItem>
            <MenuItem value={3}>Acil</MenuItem>
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Atanan Kişi</InputLabel>
          <Select name="assigneeId" value={filters.assigneeId} onChange={handleFilterChange} label="Atanan Kişi">
            <MenuItem value="">Tümü</MenuItem>
            {/* API'den gelen gerçek takım üyeleri burada listeleniyor */}
            {teamMembers.map((member) => (
              <MenuItem key={member.id} value={member.id}>{member.fullName}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 3 }}>
        Takım Görevleri
      </Typography>

      {/* KANBAN PANOSU */}
      {tasks.length === 0 ? (
        <Box sx={{ textAlign: 'center', mt: 4, p: 3 }}>
          <Typography variant="h6" color="text.secondary">
            Filtrelerle eşleşen görev bulunamadı.
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Farklı filtreler deneyin veya yeni bir görev oluşturun.
          </Typography>
        </Box>
      ) : (
        <KanbanBoard
          tasks={tasks} // Yerel state'i kullanıyor
          onTaskClick={handleTaskClick}
          onTasksChange={handleTasksChange} // Optimistic update için fonksiyonu iletiyor
          isTeamLeaderView={true}
        />
      )}

      {/* GÖREV DETAY MODALI */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          open={Boolean(selectedTask)}
          onClose={handleCloseTaskModal}
        />
      )}
    </Container>
  );
}