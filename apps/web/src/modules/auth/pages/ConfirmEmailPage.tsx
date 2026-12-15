import { useNavigate } from 'react-router';
import { ConfirmEmailForm } from '../ui/AuthForm';

export function ConfirmEmailPage() {
  const navigate = useNavigate();

  return <>

    <ConfirmEmailForm onSuccess={() => navigate('/acquaintance')} />;
  </>
}
