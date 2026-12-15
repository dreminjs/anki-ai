export type {
  InterestCategory,
  InterestGroup,
  InterestWithCategory,
} from './models/interest.interface';
export { interestsKeys } from './helpers/interests.keys';
export { getInterests } from './services/interests.service';
export {
  useGetInterestsQuery,
  usePrefetchInterests,
} from './queries/use-get-interests.query';
