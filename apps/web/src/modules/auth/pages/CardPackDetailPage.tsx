import { Navigate, useNavigate, useParams } from 'react-router';
import { CardPackDetailForm } from '../ui/CardPackDetail';

export function CardPackDetailPage() {
  const { packId } = useParams<{ packId: string }>();
  const navigate = useNavigate();

  if (!packId) {
    return <Navigate to="/starter-packs" replace />;
  }

  return (
    <CardPackDetailForm
      packId={packId}
      onDone={() => navigate('/starter-packs')}
    />
  );
}
