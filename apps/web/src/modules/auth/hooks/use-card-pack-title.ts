import { useTranslation } from 'react-i18next';
import type { CardPackItem } from '../../card-packs';

export function useCardPackTitle(pack: Pick<CardPackItem, 'name' | 'key'> | undefined) {
  const { i18n } = useTranslation('auth');

  if (!pack) return '';

  const locale = i18n.language.slice(0, 2);
  return pack.name[locale] ?? pack.name.ru ?? pack.name.en ?? pack.key;
}
