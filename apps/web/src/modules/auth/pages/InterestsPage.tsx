import { useNavigate } from 'react-router';
import { InterestsForm } from '../ui/Interests';

export function InterestsPage() {
  const navigate = useNavigate();

  return <InterestsForm onSuccess={() => navigate('/starter-packs')} />;
}
