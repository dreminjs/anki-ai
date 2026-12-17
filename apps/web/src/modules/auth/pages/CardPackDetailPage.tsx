import { Navigate, useNavigate, useParams } from 'react-router';
import { useAddCardsFromPackMutation } from '../../card-packs';
import { notify } from '../../notifications';
import { useGetMeQuery } from '../../user';
import { getAuthErrorMessage } from '../helpers';
import { CardPackDetailForm } from '../ui/CardPackDetail';

export function CardPackDetailPage() {
  const { packId } = useParams<{ packId: string }>();
  const navigate = useNavigate();
  const { data: user } = useGetMeQuery();
  const addFromPackMutation = useAddCardsFromPackMutation();

  if (!packId) {
    return <Navigate to="/starter-packs" replace />;
  }

  const handleDone = async (activeCardIds: string[]) => {
    if (!user?.userInfo) {
      navigate('/starter-packs');
      return;
    }

    if (activeCardIds.length === 0) {
      navigate(-1);
      return;
    }

    try {
      await addFromPackMutation.mutateAsync({
        cardPackId: packId,
        cardsIds: activeCardIds,
      });
      navigate(-1);
    } catch (error) {
      notify.error(
        getAuthErrorMessage(error, 'Не удалось добавить карточки из набора'),
      );
    }
  };

  return (
    <CardPackDetailForm
      packId={packId}
      isSubmitting={addFromPackMutation.isPending}
      onDone={(activeCardIds) => void handleDone(activeCardIds)}
    />
  );
}
