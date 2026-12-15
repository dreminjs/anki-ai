import { useNavigate } from 'react-router';
import { SetupLevelAndPaceForm } from '../ui/SetupLevelAndPace';

export function SetupLevelAndPacePage() {
  const navigate = useNavigate();

  return <SetupLevelAndPaceForm onSuccess={() => navigate('/interests')} />;
}
