import { useNavigate } from 'react-router';
import { StarterPacksForm } from '../ui/StarterPacks';

export function StarterPacksPage() {
  const navigate = useNavigate();

  return (
    <StarterPacksForm
      onOpenPack={(packId) => navigate(`/card-packs/${packId}`)}
    />
  );
}
