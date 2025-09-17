import { useQuery } from '@tanstack/react-query';
import { teamService } from '../api/services'; // teamService'i import ettiğinizden emin olun
import { useTeam } from '../context/TeamContext'; // Aktif takım ID'sini almak için

export const useTeamMembers = () => {
  const { activeTeamId } = useTeam(); // Aktif takım ID'sini context'ten al

  return useQuery({
    // Query anahtarı, aktif takım ID'sine bağlı. ID değişince veri yeniden çekilir.
    queryKey: ['teamMembers', activeTeamId],
    
    // API isteğini yapan fonksiyon
    queryFn: () => teamService.getTeamMembers(activeTeamId),
    
    // Sadece aktif bir takım ID'si varsa bu sorguyu çalıştır
    enabled: !!activeTeamId,

    // Bu verinin sık sık değişmeyeceğini varsayarak, bir süre taze kalmasını sağlayabiliriz.
    staleTime: 5 * 60 * 1000, // 5 dakika
  });
};