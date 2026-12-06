import type DateObject from 'react-date-object';

export const toIsoDateTime = (value: Pick<DateObject, 'toDate'> | null): string =>
  value ? value.toDate().toISOString() : '';
