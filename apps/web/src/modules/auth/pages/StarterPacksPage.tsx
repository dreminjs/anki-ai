import { useNavigate } from 'react-router';
import { useCompleteOnboarding } from '../hooks';
import { StarterPacksForm } from '../ui/StarterPacks';

export function StarterPacksPage() {
  const navigate = useNavigate();
  const { completeOnboarding, isSubmitting } = useCompleteOnboarding();

  return (
    <StarterPacksForm
      isSubmitting={isSubmitting}
      onOpenPack={(packId) => navigate(`/card-packs/${packId}`)}
      onSuccess={() => void completeOnboarding()}
    />
  );
}
