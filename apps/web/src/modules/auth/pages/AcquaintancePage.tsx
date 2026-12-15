import { useNavigate } from 'react-router';
import { AcquaintanceForm } from '../ui/Acquaintance';

export function AcquaintancePage() {
  const navigate = useNavigate();

  return (
    <AcquaintanceForm
      onSuccess={() => navigate('/setup-level-and-pace')}
    />
  );
}
