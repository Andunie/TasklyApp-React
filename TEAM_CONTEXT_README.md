# TeamContext Kullanım Kılavuzu

## Genel Bakış

TeamContext, Taskly projesinde kullanıcının seçili takımdaki rolünü ve takım bilgilerini yöneten bir React Context'tir. Bu context sayesinde, kullanıcı arayüzü dinamik olarak kullanıcının takım lideri olup olmadığına göre değişir.

## Özellikler

- **Dinamik Takım Seçimi**: Kullanıcı farklı takımlar arasında geçiş yapabilir
- **Otomatik Veri Güncelleme**: Takım değiştiğinde API'den otomatik olarak yeni veriler çekilir
- **Rol Tabanlı Erişim**: Takım liderlerine özel menü linkleri ve özellikler
- **React Query Entegrasyonu**: Verimli veri yönetimi ve cache'leme
- **LocalStorage Desteği**: Seçilen takım bilgisi tarayıcıda saklanır

## Kullanım

### 1. useTeam Hook'u

```jsx
import { useTeam } from '../context/TeamContext';

function MyComponent() {
  const { 
    activeTeamId,        // Seçili takımın ID'si
    setActiveTeamId,      // Takım seçimini değiştiren fonksiyon
    activeTeam,           // Seçili takımın tüm bilgileri
    isLoadingTeam,        // Takım verisi yükleniyor mu?
    isCurrentUserTeamLead // Kullanıcı takım lideri mi?
  } = useTeam();

  // Kullanım örnekleri...
}
```

### 2. Takım Seçimi

```jsx
const { setActiveTeamId } = useTeam();

// Takım seç
setActiveTeamId(5);

// Takım seçimini kaldır
setActiveTeamId(null);
```

### 3. Rol Kontrolü

```jsx
const { isCurrentUserTeamLead } = useTeam();

// Koşullu render
{isCurrentUserTeamLead && (
  <Button>Takım Yönetimi</Button>
)}

// Koşullu stil
<Button 
  variant={isCurrentUserTeamLead ? "contained" : "outlined"}
>
  Takım Ayarları
</Button>
```

### 4. Takım Bilgilerini Görüntüleme

```jsx
const { activeTeam, isLoadingTeam } = useTeam();

if (isLoadingTeam) {
  return <CircularProgress />;
}

if (activeTeam) {
  return (
    <div>
      <h2>{activeTeam.name}</h2>
      <p>Lider ID: {activeTeam.teamLeadId}</p>
      <p>Üye Sayısı: {activeTeam.members?.length || 0}</p>
    </div>
  );
}
```

## API Endpoint

TeamContext, aşağıdaki API endpoint'ini kullanır:

```
GET /api/teams/{teamId}
```

**Response Örneği:**
```json
{
  "id": 1,
  "name": "Geliştirme Takımı",
  "teamLeadId": 123,
  "members": [
    {
      "id": 123,
      "name": "Ahmet Yılmaz",
      "email": "ahmet@example.com"
    }
  ],
  "createdAt": "2024-01-01T00:00:00Z"
}
```

## Context Değerleri

| Değer | Tip | Açıklama |
|-------|-----|----------|
| `activeTeamId` | `number \| null` | Seçili takımın ID'si |
| `setActiveTeamId` | `function` | Takım seçimini değiştiren fonksiyon |
| `activeTeam` | `object \| null` | Seçili takımın tüm bilgileri |
| `isLoadingTeam` | `boolean` | Takım verisi yükleniyor mu? |
| `isCurrentUserTeamLead` | `boolean` | Kullanıcı takım lideri mi? |

## Örnek Kullanım Senaryoları

### 1. Sidebar Menüsü

```jsx
const { isCurrentUserTeamLead } = useTeam();

return (
  <List>
    {/* Herkese görünen linkler */}
    <ListItemButton to="/app/my-tasks">
      <ListItemText primary="Görevlerim" />
    </ListItemButton>
    
    {/* Sadece liderlere görünen linkler */}
    {isCurrentUserTeamLead && (
      <ListItemButton to="/app/team-tasks">
        <ListItemText primary="Takım Görevleri" />
      </ListItemButton>
    )}
  </List>
);
```

### 2. Sayfa İçeriği

```jsx
const { isCurrentUserTeamLead, activeTeam } = useTeam();

return (
  <div>
    <h1>{activeTeam?.name || 'Takım Seçilmemiş'}</h1>
    
    {isCurrentUserTeamLead ? (
      <TeamManagementPanel />
    ) : (
      <TeamMemberView />
    )}
  </div>
);
```

### 3. Form Validasyonu

```jsx
const { isCurrentUserTeamLead } = useTeam();

const canEditTeam = isCurrentUserTeamLead;

return (
  <form>
    <TextField 
      label="Takım Adı" 
      disabled={!canEditTeam}
    />
    
    {canEditTeam && (
      <Button type="submit">Güncelle</Button>
    )}
  </form>
);
```

## Hata Yönetimi

TeamContext, API hatalarını otomatik olarak yakalar ve kullanıcıya bildirir:

- **401**: Oturum süresi dolmuş, login sayfasına yönlendirilir
- **403**: Yetki hatası, toast mesajı gösterilir
- **404**: Takım bulunamadı, null değer döner
- **500**: Sunucu hatası, toast mesajı gösterilir

## Performans Optimizasyonları

- **React Query Cache**: Takım verileri 15 dakika boyunca cache'lenir
- **useMemo**: `isCurrentUserTeamLead` değeri sadece gerekli değişkenler değiştiğinde yeniden hesaplanır
- **Lazy Loading**: Sadece takım seçildiğinde API çağrısı yapılır

## Test Etme

TeamContext'i test etmek için `/app/team-context-test` sayfasını kullanabilirsiniz. Bu sayfa:

- Tüm context değerlerini gösterir
- Takım seçimini test etmenizi sağlar
- Rol kontrolünü doğrular
- API response'larını debug eder

## Sorun Giderme

### Takım Verisi Yüklenmiyor

1. API endpoint'inin doğru olduğundan emin olun
2. Network sekmesinde hata olup olmadığını kontrol edin
3. `activeTeamId` değerinin null olmadığından emin olun

### Rol Kontrolü Çalışmıyor

1. `currentUser.id` ile `activeTeam.teamLeadId` değerlerini karşılaştırın
2. API response'unda `teamLeadId` alanının doğru geldiğinden emin olun
3. AuthContext'ten gelen user bilgisinin doğru olduğunu kontrol edin

### Takım Değişikliği Güncellenmiyor

1. `setActiveTeamId` fonksiyonunun doğru çağrıldığından emin olun
2. React Query'nin `queryKey`'inin doğru olduğunu kontrol edin
3. Component'in re-render olduğundan emin olun
