import { createQuery } from '@farfetched/core';
import { query } from '@/shared/libs/query';

export const accountQuery = createQuery({
  name: 'accountQuery',
  handler: async () => await query('user.account')
});

export const changeStatusQuery = createQuery({
  name: 'changeStatusQuery',
  handler: async (value: string) =>
    await query('user.statusText', 'put', {
      value: value
    })
});
